import type { AppData, ContentType, Entry } from '../models'

/**
 * Validates that imported data has the correct shape
 */
export function validateAppData(data: any): data is AppData {
  if (!data || typeof data !== 'object') {
    return false
  }

  // Check contentTypes array
  if (!Array.isArray(data.contentTypes)) {
    return false
  }

  // Basic validation for content types
  for (const ct of data.contentTypes) {
    if (!ct || typeof ct !== 'object') return false
    if (typeof ct.id !== 'string' || typeof ct.name !== 'string') return false
    if (!Array.isArray(ct.fields)) return false

    // Basic validation for fields
    for (const field of ct.fields) {
      if (!field || typeof field !== 'object') return false
      if (
        typeof field.id !== 'string' ||
        typeof field.name !== 'string' ||
        typeof field.label !== 'string' ||
        typeof field.type !== 'string'
      ) {
        return false
      }
    }
  }

  // Check entries array
  if (!Array.isArray(data.entries)) {
    return false
  }

  // Basic validation for entries
  for (const entry of data.entries) {
    if (!entry || typeof entry !== 'object') return false
    if (
      typeof entry.id !== 'string' ||
      typeof entry.contentTypeId !== 'string' ||
      typeof entry.createdAt !== 'string' ||
      typeof entry.updatedAt !== 'string'
    ) {
      return false
    }
    if (!entry.values || typeof entry.values !== 'object') return false
  }

  return true
}

/**
 * Exports app data to a JSON file
 */
export function exportAppData(contentTypes: ContentType[], entries: Entry[]): void {
  const appData: AppData = {
    contentTypes,
    entries,
  }

  const jsonString = JSON.stringify(appData, null, 2)
  const blob = new Blob([jsonString], { type: 'application/json' })
  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')
  link.href = url
  link.download = `content-metadata-export-${new Date().toISOString().split('T')[0]}.json`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)

  URL.revokeObjectURL(url)
}

/**
 * Reads and parses a JSON file
 */
export function importAppDataFromFile(file: File): Promise<AppData> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      try {
        const text = e.target?.result
        if (typeof text !== 'string') {
          reject(new Error('Failed to read file'))
          return
        }

        const data = JSON.parse(text)

        if (!validateAppData(data)) {
          reject(new Error('Invalid file format. Expected AppData with contentTypes and entries arrays.'))
          return
        }

        resolve(data)
      } catch (err) {
        if (err instanceof SyntaxError) {
          reject(new Error('Invalid JSON file'))
        } else {
          reject(err)
        }
      }
    }

    reader.onerror = () => {
      reject(new Error('Failed to read file'))
    }

    reader.readAsText(file)
  })
}

