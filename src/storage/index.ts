import { LocalStorageAdapter } from './LocalStorageAdapter'
import type { StorageAdapter } from './StorageAdapter'

// Singleton instance - can be swapped for a different adapter in Phase 2
export const storage: StorageAdapter = new LocalStorageAdapter()

