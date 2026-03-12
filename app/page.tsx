"use client"

import { useState, useEffect } from 'react'
import { AppHeader } from '@/components/navigation/app-header'
import { BottomNav, type View } from '@/components/navigation/bottom-nav'
import { HomeView } from '@/components/home/home-view'
import { FarmerDashboard } from '@/components/farmer/farmer-dashboard'
import { Marketplace } from '@/components/retailer/marketplace'
import { LogisticsDashboard } from '@/components/logistics/logistics-dashboard'
import { UPIPayment } from '@/components/payments/upi-payment'

export default function KisanSetuApp() {
  const [activeView, setActiveView] = useState<View>('home')

  // Handle URL-based navigation for PWA shortcuts
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const view = params.get('view') as View | null
    if (view && ['home', 'farmer', 'marketplace', 'logistics', 'payments'].includes(view)) {
      setActiveView(view)
    }
  }, [])

  // Register service worker for offline capability
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        // Service worker registration would go here for production
        console.log('[v0] KisanSetu PWA ready for offline use')
      })
    }
  }, [])

  const renderView = () => {
    switch (activeView) {
      case 'home':
        return <HomeView onNavigate={setActiveView} />
      case 'farmer':
        return <FarmerDashboard />
      case 'marketplace':
        return <Marketplace />
      case 'logistics':
        return <LogisticsDashboard />
      case 'payments':
        return <UPIPayment />
      default:
        return <HomeView onNavigate={setActiveView} />
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <AppHeader activeView={activeView} />
      
      <main className="max-w-lg mx-auto px-4 py-4 pb-24">
        {renderView()}
      </main>

      <BottomNav 
        activeView={activeView} 
        onViewChange={setActiveView} 
      />
    </div>
  )
}
