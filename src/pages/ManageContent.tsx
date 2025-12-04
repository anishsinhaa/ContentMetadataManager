import { useState } from 'react'
import { useApp } from '../contexts/AppContext'
import ContentTypeCard from '../components/ContentTypeCard'
import ContentTypeEntries from '../components/ContentTypeEntries'
import styles from './ManageContent.module.css'

function ManageContent() {
  const { contentTypes, entries } = useApp()
  const [selectedContentTypeId, setSelectedContentTypeId] = useState<string | null>(null)

  const selectedContentType = selectedContentTypeId
    ? contentTypes.find((ct) => ct.id === selectedContentTypeId)
    : null

  if (selectedContentType) {
    return (
      <ContentTypeEntries
        contentType={selectedContentType}
        onBack={() => setSelectedContentTypeId(null)}
      />
    )
  }

  if (contentTypes.length === 0) {
    return (
      <div className={styles.emptyState}>
        <div className={styles.emptyContent}>
          <h2 className={styles.emptyTitle}>No Content Types Yet</h2>
          <p className={styles.emptyText}>
            Get started by creating your first content type in the Configuration page.
          </p>
          <p className={styles.emptySubtext}>
            You can start from a preset (YouTube Short, YouTube Video, etc.) or create a custom one.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2 className={styles.title}>Your Content Types</h2>
        <p className={styles.subtitle}>Select a content type to manage its entries</p>
      </div>
      <div className={styles.grid}>
        {contentTypes.map((contentType) => {
          const entryCount = entries.filter((e) => e.contentTypeId === contentType.id).length
          return (
            <ContentTypeCard
              key={contentType.id}
              contentType={contentType}
              entryCount={entryCount}
              onClick={() => setSelectedContentTypeId(contentType.id)}
            />
          )
        })}
      </div>
    </div>
  )
}

export default ManageContent

