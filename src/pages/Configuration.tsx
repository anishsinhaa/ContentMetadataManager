import { useState } from 'react'
import { useApp } from '../contexts/AppContext'
import ContentTypeModal from '../components/ContentTypeModal'
import styles from './Configuration.module.css'

function Configuration() {
  const { contentTypes, updateContentTypes } = useApp()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingContentTypeId, setEditingContentTypeId] = useState<string | null>(null)

  const handleAdd = () => {
    setEditingContentTypeId(null)
    setIsModalOpen(true)
  }

  const handleEdit = (id: string) => {
    setEditingContentTypeId(id)
    setIsModalOpen(true)
  }

  const handleDelete = async (id: string) => {
    const contentType = contentTypes.find((ct) => ct.id === id)
    if (!contentType) return

    if (window.confirm(`Are you sure you want to delete "${contentType.name}"? This will not delete associated entries.`)) {
      const updated = contentTypes.filter((ct) => ct.id !== id)
      await updateContentTypes(updated)
    }
  }

  const handleModalClose = () => {
    setIsModalOpen(false)
    setEditingContentTypeId(null)
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>Configuration</h2>
          <p className={styles.subtitle}>Manage your content types and their field definitions</p>
        </div>
      </div>

      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <h3 className={styles.sectionTitle}>Content Types</h3>
          <button className={styles.addButton} onClick={handleAdd}>
            + Add Content Type
          </button>
        </div>

        {contentTypes.length === 0 ? (
          <div className={styles.emptyState}>
            <p className={styles.emptyText}>
              No content types yet. Click "Add Content Type" to create your first one.
            </p>
            <p className={styles.emptySubtext}>
              You can start from a preset template or build a custom content type from scratch.
            </p>
          </div>
        ) : (
          <div className={styles.list}>
            {contentTypes.map((contentType) => (
              <div key={contentType.id} className={styles.card}>
                <div className={styles.cardContent}>
                  <h4 className={styles.cardTitle}>{contentType.name}</h4>
                  {contentType.description && (
                    <p className={styles.cardDescription}>{contentType.description}</p>
                  )}
                  <div className={styles.cardMeta}>
                    {contentType.fields.length} field{contentType.fields.length !== 1 ? 's' : ''}
                  </div>
                </div>
                <div className={styles.cardActions}>
                  <button
                    className={styles.editButton}
                    onClick={() => handleEdit(contentType.id)}
                  >
                    Edit
                  </button>
                  <button
                    className={styles.deleteButton}
                    onClick={() => handleDelete(contentType.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {isModalOpen && (
        <ContentTypeModal
          contentTypeId={editingContentTypeId}
          onClose={handleModalClose}
        />
      )}
    </div>
  )
}

export default Configuration

