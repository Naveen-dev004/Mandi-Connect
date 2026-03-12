"use client"

const DB_NAME = 'kisansetu_offline'
const DB_VERSION = 1

export interface PendingOperation {
  id: string
  type: 'create' | 'update' | 'delete'
  table: string
  data: Record<string, unknown>
  timestamp: number
  retries: number
}

export interface OfflineHarvest {
  id: string
  farmer_id: string
  crop_type: string
  quantity_kg: number
  price_per_kg: number
  description: string | null
  image_url: string | null
  location: string
  available_from: string
  status: string
  created_at: string
  synced: boolean
}

export interface OfflineOrder {
  id: string
  harvest_id: string
  buyer_id: string
  quantity_kg: number
  total_amount: number
  status: string
  payment_method: string
  payment_status: string
  created_at: string
  synced: boolean
}

let db: IDBDatabase | null = null

export async function initDB(): Promise<IDBDatabase> {
  if (db) return db

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onerror = () => reject(request.error)
    
    request.onsuccess = () => {
      db = request.result
      resolve(db)
    }

    request.onupgradeneeded = (event) => {
      const database = (event.target as IDBOpenDBRequest).result

      // Store for pending operations (to sync when online)
      if (!database.objectStoreNames.contains('pending_operations')) {
        const pendingStore = database.createObjectStore('pending_operations', { keyPath: 'id' })
        pendingStore.createIndex('table', 'table', { unique: false })
        pendingStore.createIndex('timestamp', 'timestamp', { unique: false })
      }

      // Cache for harvests
      if (!database.objectStoreNames.contains('harvests_cache')) {
        const harvestsStore = database.createObjectStore('harvests_cache', { keyPath: 'id' })
        harvestsStore.createIndex('farmer_id', 'farmer_id', { unique: false })
        harvestsStore.createIndex('status', 'status', { unique: false })
        harvestsStore.createIndex('synced', 'synced', { unique: false })
      }

      // Cache for orders
      if (!database.objectStoreNames.contains('orders_cache')) {
        const ordersStore = database.createObjectStore('orders_cache', { keyPath: 'id' })
        ordersStore.createIndex('buyer_id', 'buyer_id', { unique: false })
        ordersStore.createIndex('status', 'status', { unique: false })
        ordersStore.createIndex('synced', 'synced', { unique: false })
      }

      // Cache for user profile
      if (!database.objectStoreNames.contains('profile_cache')) {
        database.createObjectStore('profile_cache', { keyPath: 'id' })
      }

      // Store for compressed images awaiting upload
      if (!database.objectStoreNames.contains('image_queue')) {
        const imageStore = database.createObjectStore('image_queue', { keyPath: 'id' })
        imageStore.createIndex('harvest_id', 'harvest_id', { unique: false })
      }
    }
  })
}

// Generic CRUD operations for IndexedDB
export async function addToStore<T extends { id: string }>(storeName: string, data: T): Promise<void> {
  const database = await initDB()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readwrite')
    const store = transaction.objectStore(storeName)
    const request = store.put(data)
    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error)
  })
}

export async function getFromStore<T>(storeName: string, id: string): Promise<T | undefined> {
  const database = await initDB()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readonly')
    const store = transaction.objectStore(storeName)
    const request = store.get(id)
    request.onsuccess = () => resolve(request.result as T | undefined)
    request.onerror = () => reject(request.error)
  })
}

export async function getAllFromStore<T>(storeName: string): Promise<T[]> {
  const database = await initDB()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readonly')
    const store = transaction.objectStore(storeName)
    const request = store.getAll()
    request.onsuccess = () => resolve(request.result as T[])
    request.onerror = () => reject(request.error)
  })
}

export async function getByIndex<T>(
  storeName: string, 
  indexName: string, 
  value: IDBValidKey
): Promise<T[]> {
  const database = await initDB()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readonly')
    const store = transaction.objectStore(storeName)
    const index = store.index(indexName)
    const request = index.getAll(value)
    request.onsuccess = () => resolve(request.result as T[])
    request.onerror = () => reject(request.error)
  })
}

export async function deleteFromStore(storeName: string, id: string): Promise<void> {
  const database = await initDB()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readwrite')
    const store = transaction.objectStore(storeName)
    const request = store.delete(id)
    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error)
  })
}

export async function clearStore(storeName: string): Promise<void> {
  const database = await initDB()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readwrite')
    const store = transaction.objectStore(storeName)
    const request = store.clear()
    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error)
  })
}

// Pending operations management
export async function addPendingOperation(operation: Omit<PendingOperation, 'id' | 'timestamp' | 'retries'>): Promise<string> {
  const id = `pending_${Date.now()}_${Math.random().toString(36).substring(7)}`
  const fullOperation: PendingOperation = {
    ...operation,
    id,
    timestamp: Date.now(),
    retries: 0
  }
  await addToStore('pending_operations', fullOperation)
  return id
}

export async function getPendingOperations(): Promise<PendingOperation[]> {
  return getAllFromStore<PendingOperation>('pending_operations')
}

export async function removePendingOperation(id: string): Promise<void> {
  await deleteFromStore('pending_operations', id)
}

export async function incrementOperationRetry(id: string): Promise<void> {
  const operation = await getFromStore<PendingOperation>('pending_operations', id)
  if (operation) {
    operation.retries += 1
    await addToStore('pending_operations', operation)
  }
}

// Harvest-specific operations
export async function cacheHarvest(harvest: OfflineHarvest): Promise<void> {
  await addToStore('harvests_cache', harvest)
}

export async function getCachedHarvests(): Promise<OfflineHarvest[]> {
  return getAllFromStore<OfflineHarvest>('harvests_cache')
}

export async function getUnsyncedHarvests(): Promise<OfflineHarvest[]> {
  const harvests = await getAllFromStore<OfflineHarvest>('harvests_cache')
  return harvests.filter(h => !h.synced)
}

export async function markHarvestSynced(id: string): Promise<void> {
  const harvest = await getFromStore<OfflineHarvest>('harvests_cache', id)
  if (harvest) {
    harvest.synced = true
    await addToStore('harvests_cache', harvest)
  }
}

// Helper function to convert boolean to number for IndexedDB queries
function boolToNumber(value: boolean): number {
  return value ? 1 : 0
}

// Image queue operations
export interface QueuedImage {
  id: string
  harvest_id: string
  blob: Blob
  filename: string
  timestamp: number
}

export async function queueImageForUpload(harvestId: string, blob: Blob, filename: string): Promise<string> {
  const id = `img_${Date.now()}_${Math.random().toString(36).substring(7)}`
  const queuedImage: QueuedImage = {
    id,
    harvest_id: harvestId,
    blob,
    filename,
    timestamp: Date.now()
  }
  await addToStore('image_queue', queuedImage)
  return id
}

export async function getQueuedImages(): Promise<QueuedImage[]> {
  return getAllFromStore<QueuedImage>('image_queue')
}

export async function removeQueuedImage(id: string): Promise<void> {
  await deleteFromStore('image_queue', id)
}

// Sync status
export async function getSyncStatus(): Promise<{
  pendingOperations: number
  unsyncedHarvests: number
  queuedImages: number
}> {
  const [pendingOps, unsyncedHarvests, queuedImages] = await Promise.all([
    getPendingOperations(),
    getUnsyncedHarvests(),
    getQueuedImages()
  ])

  return {
    pendingOperations: pendingOps.length,
    unsyncedHarvests: unsyncedHarvests.length,
    queuedImages: queuedImages.length
  }
}
