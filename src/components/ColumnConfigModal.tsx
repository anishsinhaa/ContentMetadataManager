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

  const handleSave = async () => {
    // Update the content type with the new visible columns configuration
    const updatedContentType = {
      ...contentType,
      visibleColumns: Array.from(selectedColumns)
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
        <h3 className={styles.title}>Configure Table Columns</h3>
        <p className={styles.subtitle}>Select which fields to display in the table</p>
        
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

