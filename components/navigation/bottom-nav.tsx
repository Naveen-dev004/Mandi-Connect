"use client"

import { useLanguage } from '@/components/providers/language-provider'
import { cn } from '@/lib/utils'
import { 
  Home, 
  Wheat, 
  Store, 
  Truck, 
  Wallet 
} from 'lucide-react'

export type View = 'home' | 'farmer' | 'marketplace' | 'logistics' | 'payments'

interface BottomNavProps {
  activeView: View
  onViewChange: (view: View) => void
}

export function BottomNav({ activeView, onViewChange }: BottomNavProps) {
  const { t } = useLanguage()

  const navItems: { view: View; icon: typeof Home; label: string; shortLabel: string }[] = [
    { view: 'home', icon: Home, label: t.home, shortLabel: t.home },
    { view: 'farmer', icon: Wheat, label: t.listHarvest, shortLabel: 'Fasal' },
    { view: 'marketplace', icon: Store, label: t.marketplace, shortLabel: 'Mandi' },
    { view: 'logistics', icon: Truck, label: t.logistics, shortLabel: 'Vyapari' },
    { view: 'payments', icon: Wallet, label: t.payments, shortLabel: 'UPI' },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-lg border-t border-border safe-area-pb">
      <div className="flex items-center justify-around py-2 max-w-lg mx-auto">
        {navItems.map(({ view, icon: Icon, shortLabel }) => (
          <button
            key={view}
            onClick={() => onViewChange(view)}
            className={cn(
              "flex flex-col items-center gap-1 py-2 px-3 rounded-xl transition-all min-w-[64px]",
              activeView === view
                ? "text-primary bg-primary/10"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            )}
          >
            <Icon className={cn(
              "size-6 transition-transform",
              activeView === view && "scale-110"
            )} />
            <span className={cn(
              "text-[10px] font-medium truncate max-w-full",
              activeView === view && "text-primary"
            )}>
              {shortLabel}
            </span>
          </button>
        ))}
      </div>
    </nav>
  )
}
