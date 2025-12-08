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

  // Get copyable fields from configuration, or use default (backward compatible)
  const copyableFields = contentType.copyableFields && contentType.copyableFields.length > 0
    ? contentType.copyableFields.filter(fieldName => 
        contentType.fields.some(f => f.name === fieldName)
      )
    : ['title', 'description', 'tags', 'hashtags'].filter(fieldName =>
        contentType.fields.some(f => f.name === fieldName)
      )

  const handleCopyField = (fieldName: string) => {
    const value = getFieldValue(fieldName)
    if (value !== null && value !== undefined && value !== '') {
      const field = contentType.fields.find(f => f.name === fieldName)
      const fieldType = field?.type || 'text'
      
      let textToCopy: string
      if (Array.isArray(value)) {
        textToCopy = value.join(', ')
      } else if (fieldType === 'checkbox') {
        textToCopy = value ? 'Yes' : 'No'
      } else {
        textToCopy = value.toString()
      }
      copyToClipboard(textToCopy)
    }
  }

  const handleCopyUploadPackage = () => {
    const parts: string[] = []

    copyableFields.forEach(fieldName => {
      const value = getFieldValue(fieldName)
      if (value !== null && value !== undefined && value !== '') {
        const field = contentType.fields.find(f => f.name === fieldName)
        const fieldLabel = field?.label || fieldName
        
        let formattedValue: string
        if (Array.isArray(value)) {
          formattedValue = value.join(', ')
        } else if (field?.type === 'checkbox') {
          formattedValue = value ? 'Yes' : 'No'
        } else {
          formattedValue = value.toString()
        }

        parts.push(`${fieldLabel}: ${formattedValue}`)
      }
    })

    if (parts.length > 0) {
      copyToClipboard(parts.join('\n\n'))
    }
  }

  const hasCopyableFields = copyableFields.length > 0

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
            {copyableFields.map((fieldName) => {
              const value = getFieldValue(fieldName)
              const field = contentType.fields.find(f => f.name === fieldName)
              const fieldLabel = field?.label || fieldName
              
              if (value === null || value === undefined || value === '') {
                return null
              }

              return (
                <button
                  key={fieldName}
                  className={styles.copyButton}
                  onClick={() => handleCopyField(fieldName)}
                >
                  Copy {fieldLabel}
                </button>
              )
            })}
            {copyableFields.some(fieldName => {
              const value = getFieldValue(fieldName)
              return value !== null && value !== undefined && value !== ''
            }) && (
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

