import { useApp } from '../contexts/AppContext'
import styles from './EntryDetails.module.css'

interface EntryDetailsProps {
  entryId: string
  onBack: () => void
  onEdit: () => void
}

function EntryDetails({ entryId, onBack, onEdit }: EntryDetailsProps) {
  const { entries, contentTypes, updateEntries } = useApp()

  const entry = entries.find((e) => e.id === entryId)
  const contentType = entry ? contentTypes.find((ct) => ct.id === entry.contentTypeId) : null

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this entry?')) {
      const updatedEntries = entries.filter((e) => e.id !== entryId)
      await updateEntries(updatedEntries)
      onBack()
    }
  }

  if (!entry || !contentType) {
    return (
      <div className={styles.container}>
        <p className={styles.error}>Entry not found.</p>
        <button className={styles.backButton} onClick={onBack}>
          ← Back
        </button>
      </div>
    )
  }

  const getFieldValue = (fieldName: string): any => {
    return entry.values[fieldName]
  }

  const formatFieldValue = (value: any, fieldType: string): string => {
    if (value === null || value === undefined || value === '') {
      return '-'
    }
    if (Array.isArray(value)) {
      return value.join(', ')
    }
    if (fieldType === 'checkbox') {
      return value ? 'Yes' : 'No'
    }
    if (fieldType === 'date') {
      try {
        return new Date(value).toLocaleDateString()
      } catch {
        return value.toString()
      }
    }
    return value.toString()
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      // Could add a toast notification here
      alert('Copied to clipboard!')
    } catch (err) {
      console.error('Failed to copy:', err)
      alert('Failed to copy to clipboard')
    }
  }

  const handleCopyTitle = () => {
    const title = getFieldValue('title')
    if (title) {
      copyToClipboard(title.toString())
    }
  }

  const handleCopyDescription = () => {
    const description = getFieldValue('description')
    if (description) {
      copyToClipboard(description.toString())
    }
  }

  const handleCopyTags = () => {
    const tags = getFieldValue('tags') || getFieldValue('hashtags')
    if (tags) {
      const tagsString = Array.isArray(tags) ? tags.join(', ') : tags.toString()
      copyToClipboard(tagsString)
    }
  }

  const handleCopyUploadPackage = () => {
    const title = getFieldValue('title')
    const description = getFieldValue('description')
    const tags = getFieldValue('tags') || getFieldValue('hashtags')

    const parts: string[] = []

    if (title) {
      parts.push(`Title: ${title.toString()}`)
    }
    if (description) {
      parts.push(`\nDescription:\n${description.toString()}`)
    }
    if (tags) {
      const tagsString = Array.isArray(tags) ? tags.join(', ') : tags.toString()
      parts.push(`\nTags: ${tagsString}`)
    }

    if (parts.length > 0) {
      copyToClipboard(parts.join('\n'))
    }
  }

  const hasTitle = contentType.fields.some((f) => f.name === 'title')
  const hasDescription = contentType.fields.some((f) => f.name === 'description')
  const hasTags = contentType.fields.some((f) => f.name === 'tags' || f.name === 'hashtags')
  const hasCopyableFields = hasTitle || hasDescription || hasTags

  return (
    <div className={styles.container}>
      <div className={styles.topBar}>
        <button className={styles.backButton} onClick={onBack}>
          ← Back to Entries
        </button>
        <div className={styles.topActions}>
          <button className={styles.editButton} onClick={onEdit}>
            Edit
          </button>
          <button className={styles.deleteButton} onClick={handleDelete}>
            Delete
          </button>
        </div>
      </div>

      <div className={styles.header}>
        <h2 className={styles.title}>{getFieldValue('title') || 'Entry Details'}</h2>
        {hasCopyableFields && (
          <div className={styles.copyButtons}>
            {hasTitle && getFieldValue('title') && (
              <button className={styles.copyButton} onClick={handleCopyTitle}>
                Copy Title
              </button>
            )}
            {hasDescription && getFieldValue('description') && (
              <button className={styles.copyButton} onClick={handleCopyDescription}>
                Copy Description
              </button>
            )}
            {hasTags && (getFieldValue('tags') || getFieldValue('hashtags')) && (
              <button className={styles.copyButton} onClick={handleCopyTags}>
                Copy Tags
              </button>
            )}
            {(getFieldValue('title') || getFieldValue('description') || getFieldValue('tags') || getFieldValue('hashtags')) && (
              <button className={styles.copyPackageButton} onClick={handleCopyUploadPackage}>
                Copy Upload Package
              </button>
            )}
          </div>
        )}
      </div>

      <div className={styles.content}>
        <div className={styles.metadata}>
          <div className={styles.metadataItem}>
            <span className={styles.metadataLabel}>Content Type:</span>
            <span className={styles.metadataValue}>{contentType.name}</span>
          </div>
          <div className={styles.metadataItem}>
            <span className={styles.metadataLabel}>Created:</span>
            <span className={styles.metadataValue}>
              {new Date(entry.createdAt).toLocaleString()}
            </span>
          </div>
          <div className={styles.metadataItem}>
            <span className={styles.metadataLabel}>Updated:</span>
            <span className={styles.metadataValue}>
              {new Date(entry.updatedAt).toLocaleString()}
            </span>
          </div>
        </div>

        <div className={styles.fields}>
          {contentType.fields.map((field) => {
            const value = getFieldValue(field.name)
            const displayValue = formatFieldValue(value, field.type)

            return (
              <div key={field.id} className={styles.field}>
                <label className={styles.fieldLabel}>{field.label}</label>
                <div className={styles.fieldValue}>
                  {field.type === 'textarea' ? (
                    <pre className={styles.textareaValue}>{displayValue}</pre>
                  ) : (
                    <span>{displayValue}</span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default EntryDetails

