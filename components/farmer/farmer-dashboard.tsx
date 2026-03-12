"use client"

import { useState } from 'react'
import { useLanguage } from '@/components/providers/language-provider'
import { useOffline } from '@/components/providers/offline-provider'
import { useUser, useHarvests, type Harvest } from '@/lib/supabase/hooks'
import { createClient } from '@/lib/supabase/client'
import { createHarvestOfflineFirst } from '@/lib/offline/sync-service'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { SyncStatus } from '@/components/ui/sync-status'
import { LowDataToggle } from '@/components/ui/low-data-toggle'
import { HarvestForm } from './harvest-form'
import { HarvestList } from './harvest-list'
import { USSDFallback } from './ussd-fallback'
import { 
  Wheat, 
  ListPlus, 
  Package, 
  TrendingUp,
  MessageSquare,
  ChevronRight,
  LogIn
} from 'lucide-react'
import Link from 'next/link'

export interface HarvestListing {
  id: string
  cropType: string
  cropName: string
  quantity: number
  unit: string
  pricePerKg: number
  harvestDate: string
  photo?: string
  status: 'pending' | 'synced' | 'sold'
  createdAt: number
}

export function FarmerDashboard() {
  const { t } = useLanguage()
  const { pendingCount, refreshPendingCount } = useOffline()
  const { user, profile, loading: userLoading } = useUser()
  const { harvests, loading: harvestsLoading } = useHarvests({ 
    farmer_id: user?.id 
  })
  const [showForm, setShowForm] = useState(false)
  const [showUSSD, setShowUSSD] = useState(false)

  // Convert Supabase harvests to local format
  const listings: HarvestListing[] = harvests.map((h: Harvest) => ({
    id: h.id,
    cropType: h.crop_type,
    cropName: h.crop_type,
    quantity: h.quantity_kg,
    unit: 'kg',
    pricePerKg: h.price_per_kg,
    harvestDate: h.available_from,
    photo: h.image_url || undefined,
    status: h.synced ? (h.status === 'sold' ? 'sold' : 'synced') : 'pending',
    createdAt: new Date(h.created_at).getTime(),
  }))

  const handleAddListing = async (listing: Omit<HarvestListing, 'id' | 'status' | 'createdAt'>) => {
    if (!user) return

    const harvestId = crypto.randomUUID()
    
    await createHarvestOfflineFirst({
      id: harvestId,
      farmer_id: user.id,
      crop_type: listing.cropType,
      quantity_kg: listing.quantity,
      price_per_kg: listing.pricePerKg,
      description: null,
      image_url: listing.photo || null,
      location: profile?.village || 'Nipani',
      available_from: listing.harvestDate || new Date().toISOString().split('T')[0],
      status: 'available',
      created_at: new Date().toISOString(),
    })

    await refreshPendingCount()
    setShowForm(false)
  }

  const totalListings = listings.length
  const pendingListings = listings.filter(l => l.status === 'pending').length + pendingCount

  // Show login prompt if not authenticated
  if (!userLoading && !user) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-6">
        <div className="p-4 rounded-2xl bg-primary/10">
          <Wheat className="size-12 text-primary" />
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-xl font-bold">{t.listMyHarvest}</h2>
          <p className="text-muted-foreground max-w-xs">
            अपनी फसल बेचने के लिए लॉग इन करें
            <br />
            <span className="text-sm">Login to sell your harvest</span>
          </p>
        </div>
        <Button asChild size="lg" className="h-14 px-8 text-lg">
          <Link href="/auth/login">
            <LogIn className="size-5 mr-2" />
            लॉग इन करें (Login)
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/auth/sign-up">
            नया खाता बनाएं (Create Account)
          </Link>
        </Button>
      </div>
    )
  }

  if (showForm) {
    return <HarvestForm onSubmit={handleAddListing} onCancel={() => setShowForm(false)} />
  }

  if (showUSSD) {
    return <USSDFallback onBack={() => setShowUSSD(false)} />
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-primary/20">
                <Package className="size-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{totalListings}</p>
                <p className="text-xs text-muted-foreground">{t.totalListings}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-warning/10 to-warning/5 border-warning/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-warning/20">
                <TrendingUp className="size-6 text-warning-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{pendingListings}</p>
                <p className="text-xs text-muted-foreground">{t.pendingSync}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions - Large Icon Navigation */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Wheat className="size-5 text-primary" />
            {t.listMyHarvest}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button 
            onClick={() => setShowForm(true)}
            className="w-full h-16 text-lg gap-4 bg-primary hover:bg-primary/90 text-primary-foreground"
            size="lg"
          >
            <div className="p-2 rounded-lg bg-primary-foreground/20">
              <ListPlus className="size-6" />
            </div>
            <span className="flex-1 text-left">{t.listHarvest}</span>
            <ChevronRight className="size-5" />
          </Button>

          <Button 
            onClick={() => setShowUSSD(true)}
            variant="outline"
            className="w-full h-14 text-base gap-4 border-2 border-dashed"
            size="lg"
          >
            <div className="p-2 rounded-lg bg-muted">
              <MessageSquare className="size-5 text-muted-foreground" />
            </div>
            <span className="flex-1 text-left">{t.ussdFallback}</span>
            <ChevronRight className="size-4 text-muted-foreground" />
          </Button>
        </CardContent>
      </Card>

      {/* Sync Status */}
      <SyncStatus />

      {/* Low Data Mode Toggle */}
      <LowDataToggle />

      {/* Current Listings */}
      <HarvestList listings={listings} />
    </div>
  )
}
