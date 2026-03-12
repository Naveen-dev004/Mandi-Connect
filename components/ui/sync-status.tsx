"use client"

import { useOffline } from '@/components/providers/offline-provider'
import { useLanguage } from '@/components/providers/language-provider'
import { cn } from '@/lib/utils'
import { Cloud, CloudOff, RefreshCw, Check, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function SyncStatus() {
  const { isOnline, syncStatus, pendingItems, syncNow } = useOffline()
  const { t } = useLanguage()

  const getStatusIcon = () => {
    if (!isOnline) return <CloudOff className="size-5" />
    if (syncStatus === 'syncing') return <RefreshCw className="size-5 animate-spin" />
    if (syncStatus === 'error') return <AlertCircle className="size-5" />
    if (syncStatus === 'pending') return <Cloud className="size-5" />
    return <Check className="size-5" />
  }

  const getStatusText = () => {
    if (!isOnline) return t.offline
    if (syncStatus === 'syncing') return t.syncing
    if (syncStatus === 'error') return 'Sync Error'
    if (syncStatus === 'pending') return `${t.pending} (${pendingItems.length})`
    return t.synced
  }

  const getStatusColor = () => {
    if (!isOnline) return 'bg-offline/10 text-offline border-offline/30'
    if (syncStatus === 'syncing') return 'bg-primary/10 text-primary border-primary/30'
    if (syncStatus === 'error') return 'bg-destructive/10 text-destructive border-destructive/30'
    if (syncStatus === 'pending') return 'bg-warning/10 text-warning-foreground border-warning/30'
    return 'bg-online/10 text-online border-online/30'
  }

  return (
    <div className={cn(
      "flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors",
      getStatusColor()
    )}>
      {getStatusIcon()}
      <div className="flex flex-col">
        <span className="text-sm font-medium">{getStatusText()}</span>
        {!isOnline && (
          <span className="text-xs opacity-80">{t.savedLocally}</span>
        )}
        {isOnline && syncStatus === 'pending' && (
          <span className="text-xs opacity-80">{t.waitingForSignal}</span>
        )}
      </div>
      {isOnline && syncStatus === 'pending' && (
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={syncNow}
          className="ml-2 h-7 px-2"
        >
          <RefreshCw className="size-4" />
        </Button>
      )}
    </div>
  )
}
