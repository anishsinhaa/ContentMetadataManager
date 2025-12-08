import { useState, useEffect } from 'react'
import { useApp } from '../contexts/AppContext'
import FieldInput from './FieldInput'
import type { ContentType, Entry } from '../models'
import styles from './EntryForm.module.css'

interface EntryFormProps {
  contentType: ContentType
  entryId?: string | null
  onBack: () => void
}

function EntryForm({ contentType, entryId, onBack }: EntryFormProps) {
  const { entries, updateEntries } = useApp()
  const [formValues, setFormValues] = useState<Record<string, any>>({})

  const isEditMode = !!entryId
  const existingEntry = entryId ? entries.find((e) => e.id === entryId) : null

  useEffect(() => {
    if (isEditMode && existingEntry) {
      setFormValues({ ...existingEntry.values })
    } else {
      const initialValues: Record<string, any> = {}
      contentType.fields.forEach((field) => {
        // Use default value if provided, otherwise use type-specific defaults
        if (field.defaultValue !== undefined && field.defaultValue !== null) {
          initialValues[field.name] = field.defaultValue
        } else if (field.type === 'checkbox') {
          initialValues[field.name] = false
        } else if (field.type === 'tags') {
          initialValues[field.name] = []
        } else if (field.type === 'number') {
          initialValues[field.name] = 0
        } else {
          initialValues[field.name] = ''
        }
      })
      setFormValues(initialValues)
    }
  }, [contentType, entryId, isEditMode, existingEntry])

  const handleFieldChange = (fieldName: string, value: any) => {
    setFormValues((prev) => ({
      ...prev,
      [fieldName]: value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const missingFields = contentType.fields
      .filter((field) => field.required && !formValues[field.name])
      .map((field) => field.label)

    if (missingFields.length > 0) {
      alert(`Please fill in required fields: ${missingFields.join(', ')}`)
      return
    }

    if (isEditMode && existingEntry) {
      const updatedEntry: Entry = {
        ...existingEntry,
        values: { ...formValues },
        updatedAt: new Date().toISOString(),
      }
      const updatedEntriesList = entries.map((e) => (e.id === entryId ? updatedEntry : e))
      await updateEntries(updatedEntriesList)
    } else {
      const now = new Date().toISOString()
      const newEntry: Entry = {
        id: `entry_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        contentTypeId: contentType.id,
        values: { ...formValues },
        createdAt: now,
        updatedAt: now,
      }
      const updatedEntriesList = [...entries, newEntry]
      await updateEntries(updatedEntriesList)
    }

    onBack()
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <button className={styles.backButton} onClick={onBack}>
          ← Back to Entries
        </button>
        <h2 className={styles.title}>
          {isEditMode ? 'Edit' : 'New'} {contentType.name}
        </h2>
      </div>
      <form onSubmit={handleSubmit} className={styles.form}>
        {contentType.fields.map((field) => (
          <FieldInput
            key={field.id}
            field={field}
            value={formValues[field.name]}
            onChange={(value) => handleFieldChange(field.name, value)}
          />
        ))}
        <div className={styles.actions}>
          <button type="button" className={styles.cancelButton} onClick={onBack}>
            Cancel
          </button>
          <button type="submit" className={styles.saveButton}>
            {isEditMode ? 'Update Entry' : 'Save Entry'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default EntryForm

