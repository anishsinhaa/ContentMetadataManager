import { useState } from 'react'
import { useApp } from '../contexts/AppContext'
import styles from './UpdateViewsModal.module.css'

interface UpdateViewsModalProps {
  entryId: string
  onClose: () => void
  onUpdated: () => void
}

function UpdateViewsModal({ entryId, onClose, onUpdated }: UpdateViewsModalProps) {
  const { entries, updateEntries } = useApp()
  const entry = entries.find((e) => e.id === entryId)
  const currentViews = entry?.values.views?.toString() || '0'
  
  const [viewsValue, setViewsValue] = useState(currentViews)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!entry) return

    const numericValue = parseInt(viewsValue, 10)
    if (isNaN(numericValue) || numericValue < 0) {
      alert('Please enter a valid number')
      return
    }

    const updatedEntry = {
      ...entry,
      values: {
        ...entry.values,
        views: numericValue,
      },
      updatedAt: new Date().toISOString(),
    }

    const updatedEntriesList = entries.map((e) => (e.id === entryId ? updatedEntry : e))
    await updateEntries(updatedEntriesList)
    onUpdated()
    onClose()
  }

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <h3 className={styles.title}>Update Views</h3>
        <form onSubmit={handleSubmit}>
          <div className={styles.field}>
            <label htmlFor="views" className={styles.label}>
              Views Count
            </label>
            <input
              id="views"
              type="number"
              min="0"
              value={viewsValue}
              onChange={(e) => setViewsValue(e.target.value)}
              className={styles.input}
              autoFocus
            />
          </div>
          <div className={styles.actions}>
            <button type="button" className={styles.cancelButton} onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className={styles.saveButton}>
              Update
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default UpdateViewsModal

