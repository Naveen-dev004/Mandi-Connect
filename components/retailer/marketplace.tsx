"use client"

import { useState, useMemo } from 'react'
import { useLanguage } from '@/components/providers/language-provider'
import { useOffline } from '@/components/providers/offline-provider'
import { useHarvests, useBulkBuyGroups, type Harvest } from '@/lib/supabase/hooks'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { formatINR } from '@/lib/upi-generator'
import { 
  Search, 
  Filter,
  Package,
  MapPin,
  Users,
  ShoppingCart,
  ChevronRight,
  Truck,
  Loader2
} from 'lucide-react'

interface CropListing {
  id: string
  cropName: string
  cropNameEn: string
  farmerName: string
  village: string
  quantity: number
  unit: string
  pricePerKg: number
  harvestDate: string
  photo?: string
  distance: number
  bulkBuyProgress?: number
  bulkBuyTarget?: number
}

const cropNameMap: Record<string, { hi: string; en: string }> = {
  sugarcane: { hi: 'गन्ना', en: 'Sugarcane' },
  tobacco: { hi: 'निपाणी तंबाकू', en: 'Nipani Tobacco' },
  jaggery: { hi: 'गुड़', en: 'Jaggery' },
  onion: { hi: 'प्याज', en: 'Onion' },
  soybean: { hi: 'सोयाबीन', en: 'Soybean' },
  cotton: { hi: 'कपास', en: 'Cotton' },
  groundnut: { hi: 'मूंगफली', en: 'Groundnut' },
}

// Sample data for demo purposes when database is empty
const sampleListings: CropListing[] = [
  {
    id: 'sample-1',
    cropName: 'गन्ना',
    cropNameEn: 'Sugarcane',
    farmerName: 'रामू पाटिल',
    village: 'निपाणी',
    quantity: 500,
    unit: 'quintal',
    pricePerKg: 3.5,
    harvestDate: '2026-03-15',
    distance: 5,
    bulkBuyProgress: 350,
    bulkBuyTarget: 500,
  },
  {
    id: 'sample-2',
    cropName: 'निपाणी तंबाकू',
    cropNameEn: 'Nipani Tobacco',
    farmerName: 'सुरेश जाधव',
    village: 'अथणी',
    quantity: 200,
    unit: 'kg',
    pricePerKg: 120,
    harvestDate: '2026-03-10',
    distance: 12,
  },
  {
    id: 'sample-3',
    cropName: 'गुड़',
    cropNameEn: 'Jaggery',
    farmerName: 'विजय कुलकर्णी',
    village: 'चिकोडी',
    quantity: 100,
    unit: 'quintal',
    pricePerKg: 45,
    harvestDate: '2026-03-08',
    distance: 8,
    bulkBuyProgress: 80,
    bulkBuyTarget: 100,
  },
  {
    id: 'sample-4',
    cropName: 'प्याज',
    cropNameEn: 'Onion',
    farmerName: 'अनिल मोरे',
    village: 'सांगली',
    quantity: 300,
    unit: 'quintal',
    pricePerKg: 25,
    harvestDate: '2026-03-12',
    distance: 20,
  },
]

export function Marketplace() {
  const { language, t } = useLanguage()
  const { lowDataMode } = useOffline()
  const { harvests, loading: harvestsLoading } = useHarvests({ status: 'available' })
  const { groups: bulkBuyGroups, loading: bulkLoading } = useBulkBuyGroups({ status: 'open' })
  const isEnglish = language === 'en'
  
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

  // Convert Supabase harvests to display format
  const dbListings: CropListing[] = useMemo(() => {
    return harvests.map((h: Harvest) => {
      const cropInfo = cropNameMap[h.crop_type] || { hi: h.crop_type, en: h.crop_type }
      const bulkGroup = bulkBuyGroups.find(g => g.harvest_id === h.id)
      
      return {
        id: h.id,
        cropName: cropInfo.hi,
        cropNameEn: cropInfo.en,
        farmerName: h.farmer?.full_name || 'Unknown Farmer',
        village: h.location,
        quantity: h.quantity_kg,
        unit: 'kg',
        pricePerKg: h.price_per_kg,
        harvestDate: h.available_from,
        photo: h.image_url || undefined,
        distance: Math.floor(Math.random() * 30) + 1, // Simulated distance
        bulkBuyProgress: bulkGroup?.current_quantity_kg,
        bulkBuyTarget: bulkGroup?.target_quantity_kg,
      }
    })
  }, [harvests, bulkBuyGroups])

  // Use sample data if no real data exists
  const allListings = dbListings.length > 0 ? dbListings : sampleListings

  const filteredListings = useMemo(() => {
    return allListings.filter(listing => {
      const matchesSearch = listing.cropName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        listing.cropNameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
        listing.farmerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        listing.village.toLowerCase().includes(searchQuery.toLowerCase())
      
      const matchesCategory = !selectedCategory || 
        listing.cropNameEn.toLowerCase() === selectedCategory.toLowerCase()
      
      return matchesSearch && matchesCategory
    })
  }, [allListings, searchQuery, selectedCategory])

  const categories = [
    { key: 'sugarcane', label: isEnglish ? 'Sugarcane' : 'गन्ना' },
    { key: 'tobacco', label: isEnglish ? 'Tobacco' : 'तंबाकू' },
    { key: 'jaggery', label: isEnglish ? 'Jaggery' : 'गुड़' },
    { key: 'onion', label: isEnglish ? 'Onion' : 'प्याज' },
  ]

  const formatUnit = (unit: string) => {
    const unitMap: Record<string, { hi: string; en: string }> = {
      kg: { hi: 'किलो', en: 'Kg' },
      quintal: { hi: 'क्विंटल', en: 'Quintal' },
      ton: { hi: 'टन', en: 'Ton' },
    }
    return isEnglish ? unitMap[unit]?.en || unit : unitMap[unit]?.hi || unit
  }

  return (
    <div className="space-y-5">
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" />
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={isEnglish ? "Search crops, farmers, villages..." : "फसल, किसान, गाँव खोजें..."}
          className="h-12 pl-12 pr-12 text-base"
        />
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-1 top-1/2 -translate-y-1/2"
        >
          <Filter className="size-5 text-muted-foreground" />
        </Button>
      </div>

      {/* Category Chips */}
      <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
        <Button
          variant={selectedCategory === null ? "default" : "outline"}
          size="sm"
          onClick={() => setSelectedCategory(null)}
          className="shrink-0"
        >
          {isEnglish ? 'All' : 'सभी'}
        </Button>
        {categories.map((cat) => (
          <Button
            key={cat.key}
            variant={selectedCategory === cat.key ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory(selectedCategory === cat.key ? null : cat.key)}
            className="shrink-0"
          >
            {cat.label}
          </Button>
        ))}
      </div>

      {/* Bulk Buy Section */}
      <Card className="bg-gradient-to-r from-secondary/10 to-secondary/5 border-secondary/30">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Users className="size-5 text-secondary" />
            {t.communityBulkBuying}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-3">
            {isEnglish 
              ? 'Join other retailers to fill a truck and save on transport costs!'
              : 'अन्य खुदरा विक्रेताओं के साथ मिलकर ट्रक भरें और परिवहन लागत बचाएं!'
            }
          </p>
          <div className="space-y-2">
            {filteredListings.filter(l => l.bulkBuyTarget).slice(0, 2).map((listing) => (
              <div key={listing.id} className="flex items-center gap-3 p-3 rounded-lg bg-background/80 border">
                <Package className="size-8 text-secondary shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">
                    {listing.cropName} - {listing.village}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-secondary rounded-full transition-all"
                        style={{ width: `${((listing.bulkBuyProgress || 0) / (listing.bulkBuyTarget || 1)) * 100}%` }}
                      />
                    </div>
                    <span className="text-xs text-muted-foreground shrink-0">
                      {listing.bulkBuyProgress}/{listing.bulkBuyTarget}
                    </span>
                  </div>
                </div>
                <Button size="sm" variant="secondary" className="shrink-0">
                  {isEnglish ? 'Join' : 'ज���ड़ें'}
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Listings */}
      <div className="space-y-3">
        <h2 className="font-semibold text-lg">
          {isEnglish ? 'Available Crops' : 'उपलब्ध फसलें'} ({filteredListings.length})
        </h2>
        
        {filteredListings.map((listing) => (
          <Card key={listing.id} className="overflow-hidden hover:border-primary/30 transition-colors">
            <CardContent className="p-0">
              <div className="flex">
                {/* Image/Placeholder */}
                {!lowDataMode ? (
                  <div className="w-24 h-28 bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center shrink-0">
                    <Package className="size-10 text-primary/50" />
                  </div>
                ) : null}
                
                {/* Details */}
                <div className="flex-1 p-3 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-foreground">
                        {isEnglish ? listing.cropNameEn : listing.cropName}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {listing.farmerName}
                      </p>
                    </div>
                    <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20 shrink-0">
                      {formatINR(listing.pricePerKg)}/{isEnglish ? 'Kg' : 'किलो'}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <MapPin className="size-3" />
                      {listing.village} ({listing.distance} km)
                    </span>
                    <span className="flex items-center gap-1">
                      <Package className="size-3" />
                      {listing.quantity} {formatUnit(listing.unit)}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2 mt-3">
                    <Button size="sm" variant="outline" className="flex-1 h-9">
                      <Truck className="size-4 mr-1" />
                      {isEnglish ? 'Logistics' : 'लॉजिस्टिक्स'}
                    </Button>
                    <Button size="sm" className="flex-1 h-9 bg-primary text-primary-foreground">
                      <ShoppingCart className="size-4 mr-1" />
                      {isEnglish ? 'Buy Now' : 'अभी खरीदें'}
                    </Button>
                  </div>
                </div>
                
                <ChevronRight className="size-5 text-muted-foreground self-center mr-2 shrink-0" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
