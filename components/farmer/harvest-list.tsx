"use client"

import { useLanguage } from '@/components/providers/language-provider'
import { useOffline } from '@/components/providers/offline-provider'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatINR } from '@/lib/upi-generator'
import { Package, Clock, CheckCircle2, Cloud } from 'lucide-react'
import type { HarvestListing } from './farmer-dashboard'

interface HarvestListProps {
  listings: HarvestListing[]
}

export function HarvestList({ listings }: HarvestListProps) {
  const { t, language } = useLanguage()
  const { lowDataMode } = useOffline()
  const isEnglish = language === 'en'

  if (listings.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Package className="size-12 mx-auto text-muted-foreground/50 mb-4" />
          <p className="text-muted-foreground">
            {isEnglish ? 'No listings yet' : 'अभी तक कोई लिस्टिंग नहीं'}
          </p>
        </CardContent>
      </Card>
    )
  }

  const getStatusBadge = (status: HarvestListing['status']) => {
    switch (status) {
      case 'pending':
        return (
          <Badge variant="secondary" className="gap-1 bg-warning/10 text-warning-foreground border-warning/30">
            <Clock className="size-3" />
            {t.pending}
          </Badge>
        )
      case 'synced':
        return (
          <Badge variant="secondary" className="gap-1 bg-online/10 text-online border-online/30">
            <Cloud className="size-3" />
            {t.synced}
          </Badge>
        )
      case 'sold':
        return (
          <Badge variant="secondary" className="gap-1 bg-secondary/10 text-secondary border-secondary/30">
            <CheckCircle2 className="size-3" />
            Sold
          </Badge>
        )
    }
  }

  const formatUnit = (unit: string) => {
    const unitMap: Record<string, { hi: string; en: string }> = {
      kg: { hi: 'किलो', en: 'Kg' },
      quintal: { hi: 'क्विंटल', en: 'Quintal' },
      ton: { hi: 'टन', en: 'Ton' },
    }
    return isEnglish ? unitMap[unit]?.en || unit : unitMap[unit]?.hi || unit
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Package className="size-5 text-primary" />
          {isEnglish ? 'My Listings' : 'मेरी लिस्टिंग'}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {listings.map((listing) => (
          <div
            key={listing.id}
            className="flex items-start gap-4 p-4 rounded-xl bg-muted/50 border border-border hover:border-primary/30 transition-colors"
          >
            {/* Photo or Placeholder */}
            {!lowDataMode && listing.photo ? (
              <img
                src={listing.photo}
                alt={listing.cropName}
                className="size-16 rounded-lg object-cover shrink-0"
              />
            ) : (
              <div className="size-16 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <Package className="size-8 text-primary/50" />
              </div>
            )}

            {/* Details */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold text-foreground truncate">
                  {listing.cropName}
                </h3>
                {getStatusBadge(listing.status)}
              </div>
              
              <div className="mt-1 flex items-center gap-3 text-sm text-muted-foreground">
                <span>{listing.quantity} {formatUnit(listing.unit)}</span>
                <span className="text-primary font-semibold">
                  {formatINR(listing.pricePerKg)}/{isEnglish ? 'Kg' : 'किलो'}
                </span>
              </div>
              
              <p className="mt-1 text-xs text-muted-foreground">
                {new Date(listing.harvestDate).toLocaleDateString(
                  isEnglish ? 'en-IN' : 'hi-IN',
                  { day: 'numeric', month: 'short', year: 'numeric' }
                )}
              </p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
