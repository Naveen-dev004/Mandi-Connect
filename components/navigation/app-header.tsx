"use client"

import { useLanguage } from '@/components/providers/language-provider'
import { useOffline } from '@/components/providers/offline-provider'
import { LanguageSelector } from '@/components/ui/language-selector'
import { NetworkIndicator } from '@/components/ui/network-indicator'
import { Button } from '@/components/ui/button'
import { 
  Wheat, 
  Bell
} from 'lucide-react'
import type { View } from './bottom-nav'

interface AppHeaderProps {
  activeView: View
}

export function AppHeader({ activeView }: AppHeaderProps) {
  const { language } = useLanguage()
  const { pendingItems } = useOffline()
  const isEnglish = language === 'en'

  const getTitle = () => {
    switch (activeView) {
      case 'home':
        return 'KisanSetu'
      case 'farmer':
        return isEnglish ? 'List Harvest' : 'फसल सूचीबद्ध करें'
      case 'marketplace':
        return isEnglish ? 'Apni Mandi' : 'अपनी मंडी'
      case 'logistics':
        return isEnglish ? 'Mandi Connect' : 'मंडी कनेक्ट'
      case 'payments':
        return isEnglish ? 'Payments' : 'भुगतान'
      default:
        return 'KisanSetu'
    }
  }

  return (
    <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-lg border-b border-border safe-area-pt">
      <div className="flex items-center justify-between px-4 h-14 max-w-lg mx-auto">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-primary/10">
            <Wheat className="size-5 text-primary" />
          </div>
          <h1 className="font-bold text-lg text-foreground">{getTitle()}</h1>
        </div>

        <div className="flex items-center gap-2">
          {/* Network Strength Indicator */}
          <NetworkIndicator />

          {/* Notifications */}
          <Button variant="ghost" size="icon" className="relative size-8">
            <Bell className="size-4" />
            {pendingItems.length > 0 && (
              <span className="absolute top-1 right-1 size-2 bg-primary rounded-full" />
            )}
          </Button>

          {/* Language Selector */}
          <LanguageSelector />
        </div>
      </div>
    </header>
  )
}
