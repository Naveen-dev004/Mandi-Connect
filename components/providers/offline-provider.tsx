"use client"

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import { initDB, getSyncStatus, getPendingOperations, type PendingOperation } from '@/lib/offline/indexeddb'
import { syncAllPendingData, setupOnlineListener, type SyncResult } from '@/lib/offline/sync-service'

type SyncStatus = 'synced' | 'pending' | 'syncing' | 'error'

interface PendingItem {
  id: string
  type: 'harvest' | 'order' | 'payment'
  data: Record<string, unknown>
  timestamp: number
}

interface OfflineContextType {
  isOnline: boolean
  syncStatus: SyncStatus
  pendingItems: PendingItem[]
  pendingCount: number
  lowDataMode: boolean
  lastSyncResult: SyncResult | null
  setLowDataMode: (value: boolean) => void
  addPendingItem: (item: Omit<PendingItem, 'id' | 'timestamp'>) => void
  removePendingItem: (id: string) => void
  syncNow: () => Promise<void>
  refreshPendingCount: () => Promise<void>
}

const OfflineContext = createContext<OfflineContextType | undefined>(undefined)

export function OfflineProvider({ children }: { children: ReactNode }) {
  const [isOnline, setIsOnline] = useState(true)
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('synced')
  const [pendingItems, setPendingItems] = useState<PendingItem[]>([])
  const [pendingCount, setPendingCount] = useState(0)
  const [lowDataMode, setLowDataMode] = useState(false)
  const [lastSyncResult, setLastSyncResult] = useState<SyncResult | null>(null)

  // Initialize IndexedDB and load pending count
  useEffect(() => {
    const init = async () => {
      try {
        await initDB()
        const status = await getSyncStatus()
        setPendingCount(status.pendingOperations + status.unsyncedHarvests + status.queuedImages)
        if (status.pendingOperations > 0 || status.unsyncedHarvests > 0) {
          setSyncStatus('pending')
        }
        
        // Load pending operations as items for backward compatibility
        const ops = await getPendingOperations()
        const items: PendingItem[] = ops.map((op: PendingOperation) => ({
          id: op.id,
          type: op.table === 'harvests' ? 'harvest' as const : 
                op.table === 'orders' ? 'order' as const : 'payment' as const,
          data: op.data,
          timestamp: op.timestamp
        }))
        setPendingItems(items)
        
        // Load low data mode preference
        const lowData = localStorage.getItem('kisansetu_lowdata')
        if (lowData) {
          setLowDataMode(JSON.parse(lowData))
        }
      } catch (error) {
        console.error('Failed to initialize offline storage:', error)
      }
    }
    init()
  }, [])

  // Save low data mode preference
  useEffect(() => {
    localStorage.setItem('kisansetu_lowdata', JSON.stringify(lowDataMode))
  }, [lowDataMode])

  // Monitor online status
  useEffect(() => {
    setIsOnline(navigator.onLine)

    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  // Setup automatic sync when coming online
  useEffect(() => {
    const cleanup = setupOnlineListener(async (result) => {
      setLastSyncResult(result)
      if (result.success) {
        setSyncStatus('synced')
        setPendingCount(0)
        setPendingItems([])
      } else {
        setSyncStatus('error')
      }
    })

    return cleanup
  }, [])

  // Auto-sync when coming online with pending items
  useEffect(() => {
    if (isOnline && pendingCount > 0 && syncStatus === 'pending') {
      syncNow()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOnline, pendingCount])

  const refreshPendingCount = useCallback(async () => {
    try {
      const status = await getSyncStatus()
      setPendingCount(status.pendingOperations + status.unsyncedHarvests + status.queuedImages)
      if (status.pendingOperations > 0 || status.unsyncedHarvests > 0) {
        setSyncStatus('pending')
      } else {
        setSyncStatus('synced')
      }
    } catch (error) {
      console.error('Failed to refresh pending count:', error)
    }
  }, [])

  const addPendingItem = useCallback((item: Omit<PendingItem, 'id' | 'timestamp'>) => {
    const newItem: PendingItem = {
      ...item,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    }
    setPendingItems(prev => [...prev, newItem])
    setPendingCount(prev => prev + 1)
    setSyncStatus('pending')
  }, [])

  const removePendingItem = useCallback((id: string) => {
    setPendingItems(prev => prev.filter(item => item.id !== id))
    setPendingCount(prev => Math.max(0, prev - 1))
  }, [])

  const syncNow = useCallback(async () => {
    if (!isOnline) return

    setSyncStatus('syncing')
    
    try {
      const result = await syncAllPendingData()
      setLastSyncResult(result)
      
      if (result.success) {
        setPendingItems([])
        setPendingCount(0)
        setSyncStatus('synced')
      } else {
        // Refresh actual count after sync attempt
        await refreshPendingCount()
        setSyncStatus(result.failed > 0 ? 'error' : 'synced')
      }
    } catch (error) {
      console.error('Sync failed:', error)
      setSyncStatus('error')
    }
  }, [isOnline, refreshPendingCount])

  return (
    <OfflineContext.Provider value={{
      isOnline,
      syncStatus,
      pendingItems,
      pendingCount,
      lowDataMode,
      lastSyncResult,
      setLowDataMode,
      addPendingItem,
      removePendingItem,
      syncNow,
      refreshPendingCount,
    }}>
      {children}
    </OfflineContext.Provider>
  )
}

export function useOffline() {
  const context = useContext(OfflineContext)
  if (context === undefined) {
    throw new Error('useOffline must be used within an OfflineProvider')
  }
  return context
}
