import type { ContentType, Entry } from '../models'

export interface StorageAdapter {
  loadContentTypes(): Promise<ContentType[]>
  saveContentTypes(contentTypes: ContentType[]): Promise<void>
  loadEntries(): Promise<Entry[]>
  saveEntries(entries: Entry[]): Promise<void>
}

