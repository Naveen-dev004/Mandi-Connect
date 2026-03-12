"use client"

import { useOffline } from '@/components/providers/offline-provider'
import { useLanguage } from '@/components/providers/language-provider'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Zap } from 'lucide-react'

export function LowDataToggle() {
  const { lowDataMode, setLowDataMode } = useOffline()
  const { t } = useLanguage()

  return (
    <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 border border-border">
      <Zap className="size-5 text-primary" />
      <div className="flex-1">
        <Label htmlFor="low-data" className="text-sm font-medium cursor-pointer">
          {t.lowDataMode}
        </Label>
        <p className="text-xs text-muted-foreground mt-0.5">
          {lowDataMode ? 'Images disabled' : 'Images enabled'}
        </p>
      </div>
      <Switch
        id="low-data"
        checked={lowDataMode}
        onCheckedChange={setLowDataMode}
      />
    </div>
  )
}
