import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import type { ContentType, Entry } from '../models'
import { storage } from '../storage'
import { exportAppData, importAppDataFromFile } from '../utils/exportImport'

interface AppContextType {
  contentTypes: ContentType[]
  entries: Entry[]
  isLoading: boolean
  error: string | null
  refreshContentTypes: () => Promise<void>
  refreshEntries: () => Promise<void>
  updateContentTypes: (contentTypes: ContentType[]) => Promise<void>
  updateEntries: (entries: Entry[]) => Promise<void>
  exportData: () => void
  importData: (file: File) => Promise<void>
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export function AppProvider({ children }: { children: ReactNode }) {
  const [contentTypes, setContentTypes] = useState<ContentType[]>([])
  const [entries, setEntries] = useState<Entry[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadData = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const [loadedContentTypes, loadedEntries] = await Promise.all([
        storage.loadContentTypes(),
        storage.loadEntries(),
      ])
      setContentTypes(loadedContentTypes)
      setEntries(loadedEntries)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load data'
      setError(errorMessage)
      console.error('Error loading app data:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const refreshContentTypes = async () => {
    try {
      const loaded = await storage.loadContentTypes()
      setContentTypes(loaded)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to refresh content types'
      setError(errorMessage)
      console.error('Error refreshing content types:', err)
    }
  }

  const refreshEntries = async () => {
    try {
      const loaded = await storage.loadEntries()
      setEntries(loaded)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to refresh entries'
      setError(errorMessage)
      console.error('Error refreshing entries:', err)
    }
  }

  const updateContentTypes = async (newContentTypes: ContentType[]) => {
    try {
      await storage.saveContentTypes(newContentTypes)
      setContentTypes(newContentTypes)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to save content types'
      setError(errorMessage)
      throw err
    }
  }

  const updateEntries = async (newEntries: Entry[]) => {
    try {
      await storage.saveEntries(newEntries)
      setEntries(newEntries)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to save entries'
      setError(errorMessage)
      throw err
    }
  }

  const exportData = () => {
    try {
      exportAppData(contentTypes, entries)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to export data'
      setError(errorMessage)
      console.error('Error exporting data:', err)
    }
  }

  const importData = async (file: File) => {
    try {
      setError(null)
      const appData = await importAppDataFromFile(file)

      // Save imported data to storage
      await storage.saveContentTypes(appData.contentTypes)
      await storage.saveEntries(appData.entries)

      // Update state to reflect imported data
      setContentTypes(appData.contentTypes)
      setEntries(appData.entries)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to import data'
      setError(errorMessage)
      throw err
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  return (
    <AppContext.Provider
      value={{
        contentTypes,
        entries,
        isLoading,
        error,
        refreshContentTypes,
        refreshEntries,
        updateContentTypes,
        updateEntries,
        exportData,
        importData,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider')
  }
  return context
}

