import { useState, useEffect } from 'react'
import { useApp } from '../contexts/AppContext'
import { presetTemplates } from '../models'
import type { ContentType, FieldDefinition, FieldType } from '../models'
import styles from './ContentTypeModal.module.css'

interface ContentTypeModalProps {
  contentTypeId?: string | null
  onClose: () => void
}

function ContentTypeModal({ contentTypeId, onClose }: ContentTypeModalProps) {
  const { contentTypes, updateContentTypes } = useApp()
  const isEditMode = !!contentTypeId
  const existingContentType = contentTypeId
    ? contentTypes.find((ct) => ct.id === contentTypeId)
    : null

  const [name, setName] = useState(existingContentType?.name || '')
  const [description, setDescription] = useState(existingContentType?.description || '')
  const [fields, setFields] = useState<FieldDefinition[]>(existingContentType?.fields || [])
  const [selectedPreset, setSelectedPreset] = useState<string>('')

  useEffect(() => {
    if (selectedPreset && !isEditMode) {
      const preset = presetTemplates.find((p) => p.id === selectedPreset)
      if (preset) {
        setFields([...preset.fields])
      }
    }
  }, [selectedPreset, isEditMode])

  const handleAddField = () => {
    const newField: FieldDefinition = {
      id: `field_${Date.now()}`,
      name: `field${fields.length + 1}`,
      label: `Field ${fields.length + 1}`,
      type: 'text',
      required: false,
    }
    setFields([...fields, newField])
  }

  const handleUpdateField = (index: number, updates: Partial<FieldDefinition>) => {
    const updated = [...fields]
    updated[index] = { ...updated[index], ...updates }
    setFields(updated)
  }

  const handleRemoveField = (index: number) => {
    setFields(fields.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!name.trim()) {
      alert('Please enter a content type name')
      return
    }

    if (fields.length === 0) {
      alert('Please add at least one field')
      return
    }

    if (isEditMode && existingContentType) {
      const updated: ContentType = {
        ...existingContentType,
        name: name.trim(),
        description: description.trim(),
        fields,
      }
      const updatedList = contentTypes.map((ct) => (ct.id === contentTypeId ? updated : ct))
      await updateContentTypes(updatedList)
    } else {
      const newContentType: ContentType = {
        id: `ct_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name: name.trim(),
        description: description.trim(),
        fields,
      }
      await updateContentTypes([...contentTypes, newContentType])
    }

    onClose()
  }

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.title}>
            {isEditMode ? 'Edit Content Type' : 'Add Content Type'}
          </h2>
          <button className={styles.closeButton} onClick={onClose}>
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.basicInfo}>
            <div className={styles.field}>
              <label htmlFor="name" className={styles.label}>
                Name <span className={styles.required}>*</span>
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={styles.input}
                placeholder="e.g., YouTube Shorts - Main Channel"
                required
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="description" className={styles.label}>
                Description (optional)
              </label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className={styles.textarea}
                rows={2}
                placeholder="Brief description of this content type"
              />
            </div>

            {!isEditMode && (
              <div className={styles.field}>
                <label htmlFor="preset" className={styles.label}>
                  Start from preset
                </label>
                <select
                  id="preset"
                  value={selectedPreset}
                  onChange={(e) => setSelectedPreset(e.target.value)}
                  className={styles.select}
                >
                  <option value="">None (start from scratch)</option>
                  {presetTemplates.map((preset) => (
                    <option key={preset.id} value={preset.id}>
                      {preset.name}
                    </option>
                  ))}
                </select>
                {selectedPreset && (
                  <p className={styles.hint}>
                    {presetTemplates.find((p) => p.id === selectedPreset)?.description}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className={styles.fieldsSection}>
            <div className={styles.fieldsSectionHeader}>
              <h3 className={styles.fieldsTitle}>Fields</h3>
              <button
                type="button"
                className={styles.addFieldButton}
                onClick={handleAddField}
              >
                + Add Field
              </button>
            </div>

            {fields.length === 0 ? (
              <div className={styles.emptyFields}>
                <p>No fields yet. Click "Add Field" to create one.</p>
              </div>
            ) : (
              <div className={styles.fieldsList}>
                {fields.map((field, index) => (
                  <FieldEditor
                    key={field.id}
                    field={field}
                    onUpdate={(updates) => handleUpdateField(index, updates)}
                    onRemove={() => handleRemoveField(index)}
                  />
                ))}
              </div>
            )}
          </div>

          <div className={styles.actions}>
            <button type="button" className={styles.cancelButton} onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className={styles.saveButton}>
              {isEditMode ? 'Update Content Type' : 'Create Content Type'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

interface FieldEditorProps {
  field: FieldDefinition
  onUpdate: (updates: Partial<FieldDefinition>) => void
  onRemove: () => void
}

function FieldEditor({ field, onUpdate, onRemove }: FieldEditorProps) {
  const [showOptions, setShowOptions] = useState(field.type === 'select' || field.type === 'status')

  const handleTypeChange = (type: FieldType) => {
    onUpdate({ type })
    setShowOptions(type === 'select' || type === 'status')
  }

  const handleOptionsChange = (value: string) => {
    const options = value.split(',').map((opt) => opt.trim()).filter((opt) => opt.length > 0)
    onUpdate({ options })
  }

  return (
    <div className={styles.fieldEditor}>
      <div className={styles.fieldEditorRow}>
        <div className={styles.fieldEditorField}>
          <label className={styles.fieldEditorLabel}>Label</label>
          <input
            type="text"
            value={field.label}
            onChange={(e) => onUpdate({ label: e.target.value })}
            className={styles.fieldEditorInput}
            placeholder="Field Label"
          />
        </div>
        <div className={styles.fieldEditorField}>
          <label className={styles.fieldEditorLabel}>Internal Name</label>
          <input
            type="text"
            value={field.name}
            onChange={(e) => onUpdate({ name: e.target.value })}
            className={styles.fieldEditorInput}
            placeholder="fieldName"
          />
        </div>
        <div className={styles.fieldEditorField}>
          <label className={styles.fieldEditorLabel}>Type</label>
          <select
            value={field.type}
            onChange={(e) => handleTypeChange(e.target.value as FieldType)}
            className={styles.fieldEditorSelect}
          >
            <option value="text">Text</option>
            <option value="textarea">Textarea</option>
            <option value="tags">Tags</option>
            <option value="select">Select</option>
            <option value="number">Number</option>
            <option value="checkbox">Checkbox</option>
            <option value="date">Date</option>
            <option value="status">Status</option>
          </select>
        </div>
        <div className={styles.fieldEditorField}>
          <label className={styles.fieldEditorLabel}>Required</label>
          <input
            type="checkbox"
            checked={field.required || false}
            onChange={(e) => onUpdate({ required: e.target.checked })}
            className={styles.fieldEditorCheckbox}
          />
        </div>
        <button
          type="button"
          className={styles.removeFieldButton}
          onClick={onRemove}
          title="Remove field"
        >
          ×
        </button>
      </div>
      {showOptions && (
        <div className={styles.fieldEditorRow}>
          <div className={styles.fieldEditorFieldFull}>
            <label className={styles.fieldEditorLabel}>
              Options (comma-separated)
            </label>
            <input
              type="text"
              value={field.options?.join(', ') || ''}
              onChange={(e) => handleOptionsChange(e.target.value)}
              className={styles.fieldEditorInput}
              placeholder="Option 1, Option 2, Option 3"
            />
          </div>
        </div>
      )}
      <div className={styles.fieldEditorRow}>
        <div className={styles.fieldEditorFieldFull}>
          <label className={styles.fieldEditorLabel}>
            Default Value (optional)
          </label>
          {field.type === 'checkbox' ? (
            <select
              value={field.defaultValue === true ? 'true' : field.defaultValue === false ? 'false' : ''}
              onChange={(e) => {
                const value = e.target.value
                if (value === 'true') {
                  onUpdate({ defaultValue: true })
                } else if (value === 'false') {
                  onUpdate({ defaultValue: false })
                } else {
                  onUpdate({ defaultValue: undefined })
                }
              }}
              className={styles.fieldEditorSelect}
            >
              <option value="">No default</option>
              <option value="true">Checked (true)</option>
              <option value="false">Unchecked (false)</option>
            </select>
          ) : field.type === 'number' ? (
            <input
              type="number"
              value={field.defaultValue !== undefined && field.defaultValue !== null ? field.defaultValue : ''}
              onChange={(e) => {
                const value = e.target.value
                onUpdate({ defaultValue: value === '' ? undefined : parseFloat(value) || 0 })
              }}
              className={styles.fieldEditorInput}
              placeholder="e.g., 0, 100, -5"
            />
          ) : field.type === 'tags' ? (
            <input
              type="text"
              value={Array.isArray(field.defaultValue) ? field.defaultValue.join(', ') : (field.defaultValue || '')}
              onChange={(e) => {
                const value = e.target.value.trim()
                if (value === '') {
                  onUpdate({ defaultValue: undefined })
                } else {
                  const tags = value.split(',').map(t => t.trim()).filter(t => t.length > 0)
                  onUpdate({ defaultValue: tags })
                }
              }}
              className={styles.fieldEditorInput}
              placeholder="tag1, tag2, tag3"
            />
          ) : field.type === 'select' || field.type === 'status' ? (
            <select
              value={field.defaultValue || ''}
              onChange={(e) => {
                const value = e.target.value
                onUpdate({ defaultValue: value === '' ? undefined : value })
              }}
              className={styles.fieldEditorSelect}
            >
              <option value="">No default</option>
              {(field.options || []).map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          ) : (
            <input
              type="text"
              value={field.defaultValue !== undefined && field.defaultValue !== null ? field.defaultValue : ''}
              onChange={(e) => {
                const value = e.target.value
                onUpdate({ defaultValue: value === '' ? undefined : value })
              }}
              className={styles.fieldEditorInput}
              placeholder="Enter default value"
            />
          )}
        </div>
      </div>
    </div>
  )
}

export default ContentTypeModal

