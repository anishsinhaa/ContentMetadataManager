import type { FieldDefinition } from '../models'
import styles from './FieldInput.module.css'

interface FieldInputProps {
  field: FieldDefinition
  value: any
  onChange: (value: any) => void
}

function FieldInput({ field, value, onChange }: FieldInputProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const newValue = e.target.value
    onChange(newValue)
  }

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.checked)
  }

  const handleTagsChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value
    // Split by comma or newline, trim, and filter empty strings
    const tags = text
      .split(/[,\n]/)
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0)
    onChange(tags)
  }

  const renderInput = () => {
    switch (field.type) {
      case 'text':
        return (
          <input
            type="text"
            id={field.id}
            name={field.name}
            value={value || ''}
            onChange={handleChange}
            required={field.required}
            className={styles.input}
          />
        )

      case 'textarea':
        return (
          <textarea
            id={field.id}
            name={field.name}
            value={value || ''}
            onChange={handleChange}
            required={field.required}
            rows={4}
            className={styles.textarea}
          />
        )

      case 'tags':
        // Display tags as comma/newline-separated text
        const tagsDisplay = Array.isArray(value) ? value.join(', ') : value || ''
        return (
          <textarea
            id={field.id}
            name={field.name}
            value={tagsDisplay}
            onChange={handleTagsChange}
            required={field.required}
            rows={3}
            placeholder="Enter tags separated by commas or new lines"
            className={styles.textarea}
          />
        )

      case 'select':
      case 'status':
        const options = field.options || (field.type === 'status' 
          ? ['Idea', 'Scripted', 'Recording', 'Editing', 'Ready to Upload', 'Uploaded', 'Published']
          : [])
        return (
          <select
            id={field.id}
            name={field.name}
            value={value || ''}
            onChange={handleChange}
            required={field.required}
            className={styles.select}
          >
            <option value="">-- Select --</option>
            {options.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        )

      case 'number':
        return (
          <input
            type="number"
            id={field.id}
            name={field.name}
            value={value || ''}
            onChange={handleChange}
            required={field.required}
            className={styles.input}
          />
        )

      case 'checkbox':
        return (
          <input
            type="checkbox"
            id={field.id}
            name={field.name}
            checked={value || false}
            onChange={handleCheckboxChange}
            className={styles.checkbox}
          />
        )

      case 'date':
        return (
          <input
            type="date"
            id={field.id}
            name={field.name}
            value={value || ''}
            onChange={handleChange}
            required={field.required}
            className={styles.input}
          />
        )

      default:
        return (
          <input
            type="text"
            id={field.id}
            name={field.name}
            value={value || ''}
            onChange={handleChange}
            className={styles.input}
          />
        )
    }
  }

  return (
    <div className={styles.field}>
      <label htmlFor={field.id} className={styles.label}>
        {field.label}
        {field.required && <span className={styles.required}>*</span>}
      </label>
      {renderInput()}
    </div>
  )
}

export default FieldInput

