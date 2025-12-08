import { useState, useMemo } from 'react'
import { useApp } from '../contexts/AppContext'
import type { ContentType, Entry } from '../models'
import EntryForm from './EntryForm'
import EntryDetails from '../pages/EntryDetails'
import UpdateViewsModal from './UpdateViewsModal'
import ColumnConfigModal from './ColumnConfigModal'
import styles from './ContentTypeEntries.module.css'

interface ContentTypeEntriesProps {
  contentType: ContentType
  onBack: () => void
}

type View = 'list' | 'add' | 'edit' | 'details'

function ContentTypeEntries({ contentType, onBack }: ContentTypeEntriesProps) {
  const { entries } = useApp()
  const [currentView, setCurrentView] = useState<View>('list')
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null)
  const [viewingEntryId, setViewingEntryId] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [updateViewsEntryId, setUpdateViewsEntryId] = useState<string | null>(null)
  const [showColumnConfig, setShowColumnConfig] = useState(false)

  // Get visible columns from configuration, or use default behavior
  const visibleColumns = useMemo(() => {
    if (contentType.visibleColumns && contentType.visibleColumns.length > 0) {
      // Filter to only include columns that still exist in fields
      const existingFieldNames = new Set(contentType.fields.map(f => f.name))
      return contentType.visibleColumns.filter(col => existingFieldNames.has(col))
    }
    // Default: show all fields
    return contentType.fields.map(f => f.name)
  }, [contentType.fields, contentType.visibleColumns])

  const visibleFields = useMemo(() => {
    return contentType.fields.filter(f => visibleColumns.includes(f.name))
  }, [contentType.fields, visibleColumns])

  const hasTitle = contentType.fields.some((f) => f.name === 'title')
  const hasStatus = contentType.fields.some((f) => f.type === 'status' || f.name === 'status')
  const hasViews = visibleFields.some((f) => f.name.toLowerCase() === 'views' && f.type === 'number')

  const statusOptions = useMemo(() => {
    if (!hasStatus) return []
    const allEntries = entries.filter((entry) => entry.contentTypeId === contentType.id)
    const statuses = new Set<string>()
    allEntries.forEach((entry) => {
      const status = entry.values.status
      if (status) statuses.add(status.toString())
    })
    return Array.from(statuses).sort()
  }, [entries, contentType.id, hasStatus])

  const filteredEntries = useMemo(() => {
    let result = entries.filter((entry) => entry.contentTypeId === contentType.id)

    if (searchQuery.trim() && hasTitle) {
      const query = searchQuery.toLowerCase()
      result = result.filter((entry) => {
        const title = entry.values.title?.toString().toLowerCase() || ''
        return title.includes(query)
      })
    }

    if (statusFilter && hasStatus) {
      result = result.filter((entry) => {
        const status = entry.values.status?.toString() || ''
        return status === statusFilter
      })
    }

    return result
  }, [entries, contentType.id, searchQuery, statusFilter, hasTitle, hasStatus])

  const handleView = (entryId: string) => {
    setViewingEntryId(entryId)
    setCurrentView('details')
  }

  const handleUpdateViews = (entryId: string, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation()
    }
    setUpdateViewsEntryId(entryId)
  }

  const handleViewsUpdated = () => {
    setUpdateViewsEntryId(null)
  }

  const getFieldValue = (entry: Entry, fieldName: string): string => {
    const value = entry.values[fieldName]
    if (Array.isArray(value)) {
      return value.join(', ')
    }
    return value?.toString() || '-'
  }

  const formatDate = (dateString: string): string => {
    try {
      return new Date(dateString).toLocaleDateString()
    } catch {
      return dateString
    }
  }

  if (currentView === 'add' || currentView === 'edit') {
    return (
      <EntryForm
        contentType={contentType}
        entryId={currentView === 'edit' ? editingEntryId : null}
        onBack={() => {
          setCurrentView('list')
          setEditingEntryId(null)
        }}
      />
    )
  }

  if (currentView === 'details' && viewingEntryId) {
    return (
      <EntryDetails
        entryId={viewingEntryId}
        onBack={() => {
          setCurrentView('list')
          setViewingEntryId(null)
        }}
        onEdit={() => {
          setEditingEntryId(viewingEntryId)
          setCurrentView('edit')
        }}
      />
    )
  }

  const columnCount = visibleFields.length + 1 + (hasViews ? 1 : 0) // +1 for Created, +1 for Actions if hasViews

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <button className={styles.backButton} onClick={onBack}>
          ← Back to Content Types
        </button>
        <h2 className={styles.title}>{contentType.name}</h2>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.leftActions}>
          <button className={styles.addButton} onClick={() => setCurrentView('add')}>
            + Add Entry
          </button>
          <button className={styles.configButton} onClick={() => setShowColumnConfig(true)}>
            ⚙️ Configure Columns
          </button>
        </div>
        <div className={styles.filters}>
          {hasTitle && (
            <input
              type="text"
              placeholder="Search by title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={styles.searchInput}
            />
          )}
          {hasStatus && statusOptions.length > 0 && (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={styles.select}
            >
              <option value="">All Statuses</option>
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              {visibleFields.map((field) => (
                <th key={field.id} className={styles.th}>
                  {field.label}
                </th>
              ))}
              <th className={styles.th}>Created</th>
              {hasViews && <th className={styles.th}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {filteredEntries.length === 0 ? (
              <tr>
                <td colSpan={columnCount} className={styles.emptyCell}>
                  {searchQuery || statusFilter
                    ? 'No entries match your filters.'
                    : 'No entries yet. Click "Add Entry" to create your first one!'}
                </td>
              </tr>
            ) : (
              filteredEntries.map((entry) => (
                <tr key={entry.id} className={styles.row} onClick={() => handleView(entry.id)}>
                  {visibleFields.map((field) => (
                    <td key={field.id} className={styles.td}>
                      {getFieldValue(entry, field.name)}
                    </td>
                  ))}
                  <td className={styles.td}>{formatDate(entry.createdAt)}</td>
                  {hasViews && (
                    <td className={styles.td} onClick={(e) => e.stopPropagation()}>
                      <button
                        className={styles.updateViewsButton}
                        onClick={(e) => handleUpdateViews(entry.id, e)}
                        title="Update views"
                      >
                        Update Views
                      </button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {updateViewsEntryId && (
        <UpdateViewsModal
          entryId={updateViewsEntryId}
          onClose={() => setUpdateViewsEntryId(null)}
          onUpdated={handleViewsUpdated}
        />
      )}

      {showColumnConfig && (
        <ColumnConfigModal
          contentType={contentType}
          onClose={() => setShowColumnConfig(false)}
        />
      )}
    </div>
  )
}

export default ContentTypeEntries

