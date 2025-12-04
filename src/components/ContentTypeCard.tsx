import type { ContentType } from '../models'
import styles from './ContentTypeCard.module.css'

interface ContentTypeCardProps {
  contentType: ContentType
  entryCount: number
  onClick: () => void
}

function ContentTypeCard({ contentType, entryCount, onClick }: ContentTypeCardProps) {
  return (
    <div className={styles.card} onClick={onClick}>
      <div className={styles.header}>
        <h3 className={styles.name}>{contentType.name}</h3>
      </div>
      {contentType.description && (
        <p className={styles.description}>{contentType.description}</p>
      )}
      <div className={styles.footer}>
        <span className={styles.count}>
          {entryCount} {entryCount === 1 ? 'entry' : 'entries'}
        </span>
        <span className={styles.arrow}>→</span>
      </div>
    </div>
  )
}

export default ContentTypeCard

