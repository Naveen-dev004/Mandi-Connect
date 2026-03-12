"use client"

import { createClient } from '@/lib/supabase/client'
import {
  getPendingOperations,
  removePendingOperation,
  incrementOperationRetry,
  getUnsyncedHarvests,
  markHarvestSynced,
  getQueuedImages,
  removeQueuedImage,
  cacheHarvest,
  addPendingOperation,
  type PendingOperation,
  type OfflineHarvest,
  type QueuedImage
} from './indexeddb'

const MAX_RETRIES = 3

export interface SyncResult {
  success: boolean
  synced: number
  failed: number
  errors: string[]
}

// Main sync function - call this when online
export async function syncAllPendingData(): Promise<SyncResult> {
  const result: SyncResult = {
    success: true,
    synced: 0,
    failed: 0,
    errors: []
  }

  try {
    // 1. Sync pending operations
    const opResult = await syncPendingOperations()
    result.synced += opResult.synced
    result.failed += opResult.failed
    result.errors.push(...opResult.errors)

    // 2. Sync unsynced harvests
    const harvestResult = await syncUnsyncedHarvests()
    result.synced += harvestResult.synced
    result.failed += harvestResult.failed
    result.errors.push(...harvestResult.errors)

    // 3. Upload queued images
    const imageResult = await uploadQueuedImages()
    result.synced += imageResult.synced
    result.failed += imageResult.failed
    result.errors.push(...imageResult.errors)

    result.success = result.failed === 0
  } catch (error) {
    result.success = false
    result.errors.push(error instanceof Error ? error.message : 'Unknown sync error')
  }

  return result
}

async function syncPendingOperations(): Promise<SyncResult> {
  const result: SyncResult = { success: true, synced: 0, failed: 0, errors: [] }
  const supabase = createClient()
  const operations = await getPendingOperations()

  for (const op of operations) {
    if (op.retries >= MAX_RETRIES) {
      result.failed++
      result.errors.push(`Operation ${op.id} exceeded max retries`)
      continue
    }

    try {
      await executeOperation(supabase, op)
      await removePendingOperation(op.id)
      result.synced++
    } catch (error) {
      await incrementOperationRetry(op.id)
      result.failed++
      result.errors.push(`Failed to sync operation ${op.id}: ${error instanceof Error ? error.message : 'Unknown'}`)
    }
  }

  return result
}

async function executeOperation(supabase: ReturnType<typeof createClient>, op: PendingOperation): Promise<void> {
  switch (op.type) {
    case 'create':
      const { error: createError } = await supabase
        .from(op.table)
        .insert(op.data)
      if (createError) throw createError
      break

    case 'update':
      const { error: updateError } = await supabase
        .from(op.table)
        .update(op.data)
        .eq('id', op.data.id as string)
      if (updateError) throw updateError
      break

    case 'delete':
      const { error: deleteError } = await supabase
        .from(op.table)
        .delete()
        .eq('id', op.data.id as string)
      if (deleteError) throw deleteError
      break
  }
}

async function syncUnsyncedHarvests(): Promise<SyncResult> {
  const result: SyncResult = { success: true, synced: 0, failed: 0, errors: [] }
  const supabase = createClient()
  const harvests = await getUnsyncedHarvests()

  for (const harvest of harvests) {
    try {
      // Check if harvest exists on server
      const { data: existing } = await supabase
        .from('harvests')
        .select('id')
        .eq('id', harvest.id)
        .single()

      if (existing) {
        // Update existing
        const { error } = await supabase
          .from('harvests')
          .update({
            crop_type: harvest.crop_type,
            quantity_kg: harvest.quantity_kg,
            price_per_kg: harvest.price_per_kg,
            description: harvest.description,
            image_url: harvest.image_url,
            location: harvest.location,
            available_from: harvest.available_from,
            status: harvest.status
          })
          .eq('id', harvest.id)
        
        if (error) throw error
      } else {
        // Insert new
        const { error } = await supabase
          .from('harvests')
          .insert({
            id: harvest.id,
            farmer_id: harvest.farmer_id,
            crop_type: harvest.crop_type,
            quantity_kg: harvest.quantity_kg,
            price_per_kg: harvest.price_per_kg,
            description: harvest.description,
            image_url: harvest.image_url,
            location: harvest.location,
            available_from: harvest.available_from,
            status: harvest.status
          })
        
        if (error) throw error
      }

      await markHarvestSynced(harvest.id)
      result.synced++
    } catch (error) {
      result.failed++
      result.errors.push(`Failed to sync harvest ${harvest.id}: ${error instanceof Error ? error.message : 'Unknown'}`)
    }
  }

  return result
}

async function uploadQueuedImages(): Promise<SyncResult> {
  const result: SyncResult = { success: true, synced: 0, failed: 0, errors: [] }
  const supabase = createClient()
  const images = await getQueuedImages()

  for (const image of images) {
    try {
      // Upload to Supabase Storage
      const { data, error } = await supabase.storage
        .from('harvest-images')
        .upload(`${image.harvest_id}/${image.filename}`, image.blob, {
          cacheControl: '3600',
          upsert: true
        })

      if (error) throw error

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('harvest-images')
        .getPublicUrl(data.path)

      // Update harvest with image URL
      await supabase
        .from('harvests')
        .update({ image_url: publicUrl })
        .eq('id', image.harvest_id)

      await removeQueuedImage(image.id)
      result.synced++
    } catch (error) {
      result.failed++
      result.errors.push(`Failed to upload image ${image.id}: ${error instanceof Error ? error.message : 'Unknown'}`)
    }
  }

  return result
}

// Create a harvest (offline-first)
export async function createHarvestOfflineFirst(harvest: Omit<OfflineHarvest, 'synced'>): Promise<string> {
  const harvestWithSync: OfflineHarvest = {
    ...harvest,
    synced: false
  }

  // Always save to IndexedDB first
  await cacheHarvest(harvestWithSync)

  // Try to sync immediately if online
  if (navigator.onLine) {
    const supabase = createClient()
    const { error } = await supabase.from('harvests').insert({
      id: harvest.id,
      farmer_id: harvest.farmer_id,
      crop_type: harvest.crop_type,
      quantity_kg: harvest.quantity_kg,
      price_per_kg: harvest.price_per_kg,
      description: harvest.description,
      image_url: harvest.image_url,
      location: harvest.location,
      available_from: harvest.available_from,
      status: harvest.status
    })

    if (!error) {
      await markHarvestSynced(harvest.id)
    }
  } else {
    // Queue for later sync
    await addPendingOperation({
      type: 'create',
      table: 'harvests',
      data: harvest as unknown as Record<string, unknown>
    })
  }

  return harvest.id
}

// Setup background sync using Service Worker (if supported)
export function setupBackgroundSync(): void {
  if ('serviceWorker' in navigator && 'sync' in window.ServiceWorkerRegistration.prototype) {
    navigator.serviceWorker.ready.then((registration) => {
      // @ts-expect-error - sync is not in the type definitions
      registration.sync.register('kisansetu-sync')
    })
  }
}

// Listen for online event and sync
export function setupOnlineListener(callback?: (result: SyncResult) => void): () => void {
  const handleOnline = async () => {
    const result = await syncAllPendingData()
    callback?.(result)
  }

  window.addEventListener('online', handleOnline)
  return () => window.removeEventListener('online', handleOnline)
}
