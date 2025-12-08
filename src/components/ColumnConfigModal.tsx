import { useState, useEffect } from 'react'
import { useApp } from '../contexts/AppContext'
import type { ContentType } from '../models'
import styles from './ColumnConfigModal.module.css'

interface ColumnConfigModalProps {
  contentType: ContentType
  onClose: () => void
}

function ColumnConfigModal({ contentType, onClose }: ColumnConfigModalProps) {
  const { contentTypes, updateContentTypes } = useApp()
  
  // Initialize with current visible columns or default to all fields
  const [selectedColumns, setSelectedColumns] = useState<Set<string>>(() => {
    if (contentType.visibleColumns && contentType.visibleColumns.length > 0) {
      return new Set(contentType.visibleColumns)
    }
    // Default: show all fields
    return new Set(contentType.fields.map(f => f.name))
  })

  // Initialize with current copyable fields or default to title, description, tags
  const [selectedCopyableFields, setSelectedCopyableFields] = useState<Set<string>>(() => {
    if (contentType.copyableFields && contentType.copyableFields.length > 0) {
      return new Set(contentType.copyableFields)
    }
    // Default: title, description, tags, hashtags (backward compatible)
    const defaultCopyable = ['title', 'description', 'tags', 'hashtags']
    return new Set(
      contentType.fields
        .filter(f => defaultCopyable.includes(f.name))
        .map(f => f.name)
    )
  })

  const handleToggleColumn = (fieldName: string) => {
    setSelectedColumns(prev => {
      const newSet = new Set(prev)
      if (newSet.has(fieldName)) {
        newSet.delete(fieldName)
      } else {
        newSet.add(fieldName)
      }
      return newSet
    })
  }

  const handleSelectAll = () => {
    setSelectedColumns(new Set(contentType.fields.map(f => f.name)))
  }

  const handleDeselectAll = () => {
    setSelectedColumns(new Set())
  }

  const handleToggleCopyable = (fieldName: string) => {
    setSelectedCopyableFields(prev => {
      const newSet = new Set(prev)
      if (newSet.has(fieldName)) {
        newSet.delete(fieldName)
      } else {
        newSet.add(fieldName)
      }
      return newSet
    })
  }

  const handleSelectAllCopyable = () => {
    setSelectedCopyableFields(new Set(contentType.fields.map(f => f.name)))
  }

  const handleDeselectAllCopyable = () => {
    setSelectedCopyableFields(new Set())
  }

  const handleSave = async () => {
    // Update the content type with the new visible columns and copyable fields configuration
    const updatedContentType = {
      ...contentType,
      visibleColumns: Array.from(selectedColumns),
      copyableFields: Array.from(selectedCopyableFields)
    }

    const updatedContentTypes = contentTypes.map(ct => 
      ct.id === contentType.id ? updatedContentType : ct
    )

    try {
      await updateContentTypes(updatedContentTypes)
      onClose()
    } catch (error) {
      console.error('Failed to update column configuration:', error)
      alert('Failed to save column configuration')
    }
  }

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <h3 className={styles.title}>Configure Display & Copy Options</h3>
        <p className={styles.subtitle}>Select which fields to display in the table and which fields should have copy buttons</p>
        
        {/* Table Columns Section */}
        <div className={styles.section}>
          <h4 className={styles.sectionTitle}>Table Columns</h4>
          <p className={styles.sectionSubtitle}>Fields to display in the entries table</p>
          <div className={styles.actions}>
            <button 
              type="button" 
              className={styles.bulkButton} 
              onClick={handleSelectAll}
            >
              Select All
            </button>
            <button 
              type="button" 
              className={styles.bulkButton} 
              onClick={handleDeselectAll}
            >
              Deselect All
            </button>
          </div>

          <div className={styles.fieldsList}>
            {contentType.fields.map((field) => (
              <label key={field.id} className={styles.fieldItem}>
                <input
                  type="checkbox"
                  checked={selectedColumns.has(field.name)}
                  onChange={() => handleToggleColumn(field.name)}
                  className={styles.checkbox}
                />
                <span className={styles.fieldLabel}>
                  {field.label}
                  <span className={styles.fieldType}>({field.type})</span>
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Copyable Fields Section */}
        <div className={styles.section}>
          <h4 className={styles.sectionTitle}>Copy Buttons</h4>
          <p className={styles.sectionSubtitle}>Fields that will have copy buttons in entry details view</p>
          <div className={styles.actions}>
            <button 
              type="button" 
              className={styles.bulkButton} 
              onClick={handleSelectAllCopyable}
            >
              Select All
            </button>
            <button 
              type="button" 
              className={styles.bulkButton} 
              onClick={handleDeselectAllCopyable}
            >
              Deselect All
            </button>
          </div>

          <div className={styles.fieldsList}>
            {contentType.fields.map((field) => (
              <label key={`copy-${field.id}`} className={styles.fieldItem}>
                <input
                  type="checkbox"
                  checked={selectedCopyableFields.has(field.name)}
                  onChange={() => handleToggleCopyable(field.name)}
                  className={styles.checkbox}
                />
                <span className={styles.fieldLabel}>
                  {field.label}
                  <span className={styles.fieldType}>({field.type})</span>
                </span>
              </label>
            ))}
          </div>
        </div>

        {contentType.fields.length === 0 && (
          <p className={styles.emptyMessage}>No fields defined for this content type</p>
        )}

        <div className={styles.footer}>
          <button type="button" className={styles.cancelButton} onClick={onClose}>
            Cancel
          </button>
          <button 
            type="button" 
            className={styles.saveButton} 
            onClick={handleSave}
          >
            Save Configuration
          </button>
        </div>
      </div>
    </div>
  )
}

export default ColumnConfigModal

