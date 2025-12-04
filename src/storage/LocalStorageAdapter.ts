import type { StorageAdapter } from './StorageAdapter'
import type { ContentType, Entry } from '../models'

const CONTENT_TYPES_KEY = 'ccmm_content_types'
const ENTRIES_KEY = 'ccmm_entries'

export class LocalStorageAdapter implements StorageAdapter {
  async loadContentTypes(): Promise<ContentType[]> {
    try {
      const stored = localStorage.getItem(CONTENT_TYPES_KEY)
      if (stored) {
        return JSON.parse(stored) as ContentType[]
      }
      // No stored content types - return empty array
      // User must create content types from Configuration page
      return []
    } catch (error) {
      console.error('Error loading content types:', error)
      return []
    }
  }

  async saveContentTypes(contentTypes: ContentType[]): Promise<void> {
    try {
      localStorage.setItem(CONTENT_TYPES_KEY, JSON.stringify(contentTypes))
    } catch (error) {
      console.error('Error saving content types:', error)
      throw error
    }
  }

  async loadEntries(): Promise<Entry[]> {
    try {
      const stored = localStorage.getItem(ENTRIES_KEY)
      if (stored) {
        return JSON.parse(stored) as Entry[]
      }
      return []
    } catch (error) {
      console.error('Error loading entries:', error)
      return []
    }
  }

  async saveEntries(entries: Entry[]): Promise<void> {
    try {
      localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries))
    } catch (error) {
      console.error('Error saving entries:', error)
      throw error
    }
  }
}

