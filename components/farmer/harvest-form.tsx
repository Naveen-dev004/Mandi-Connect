"use client"

import { useState, useRef } from 'react'
import { useLanguage } from '@/components/providers/language-provider'
import { useOffline } from '@/components/providers/offline-provider'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { compressImage, formatFileSize } from '@/lib/image-compressor'
import { 
  ArrowLeft, 
  Camera, 
  ImageIcon,
  Loader2,
  CheckCircle2,
  X
} from 'lucide-react'
import type { HarvestListing } from './farmer-dashboard'

interface HarvestFormProps {
  onSubmit: (listing: Omit<HarvestListing, 'id' | 'status' | 'createdAt'>) => void
  onCancel: () => void
}

const cropTypes = [
  { value: 'sugarcane', labelHi: 'गन्ना', labelEn: 'Sugarcane' },
  { value: 'tobacco', labelHi: 'निपाणी तंबाकू', labelEn: 'Nipani Tobacco' },
  { value: 'jaggery', labelHi: 'गुड़', labelEn: 'Jaggery' },
  { value: 'onion', labelHi: 'प्याज', labelEn: 'Onion' },
  { value: 'soybean', labelHi: 'सोयाबीन', labelEn: 'Soybean' },
  { value: 'cotton', labelHi: 'कपास', labelEn: 'Cotton' },
  { value: 'groundnut', labelHi: 'मूंगफली', labelEn: 'Groundnut' },
]

const units = [
  { value: 'kg', labelHi: 'किलो', labelEn: 'Kg' },
  { value: 'quintal', labelHi: 'क्विंटल', labelEn: 'Quintal' },
  { value: 'ton', labelHi: 'टन', labelEn: 'Ton' },
]

export function HarvestForm({ onSubmit, onCancel }: HarvestFormProps) {
  const { t, language } = useLanguage()
  const { addPendingItem, lowDataMode } = useOffline()
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  const [cropType, setCropType] = useState('')
  const [quantity, setQuantity] = useState('')
  const [unit, setUnit] = useState('kg')
  const [pricePerKg, setPricePerKg] = useState('')
  const [harvestDate, setHarvestDate] = useState('')
  const [photo, setPhoto] = useState<string | null>(null)
  const [photoStats, setPhotoStats] = useState<{ original: number; compressed: number } | null>(null)
  const [isCompressing, setIsCompressing] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsCompressing(true)
    try {
      const compressed = await compressImage(file, 50) // Max 50KB
      setPhoto(compressed.dataUrl)
      setPhotoStats({
        original: compressed.originalSize,
        compressed: compressed.compressedSize,
      })
    } catch (error) {
      console.error('Failed to compress image:', error)
    } finally {
      setIsCompressing(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!cropType || !quantity || !pricePerKg) return

    setIsSubmitting(true)
    
    const selectedCrop = cropTypes.find(c => c.value === cropType)
    const cropName = selectedCrop 
      ? `${selectedCrop.labelHi} (${selectedCrop.labelEn})`
      : cropType

    const listing = {
      cropType,
      cropName,
      quantity: parseFloat(quantity),
      unit,
      pricePerKg: parseFloat(pricePerKg),
      harvestDate: harvestDate || new Date().toISOString().split('T')[0],
      photo: photo || undefined,
    }

    // Add to pending items for sync
    addPendingItem({
      type: 'harvest',
      data: listing,
    })

    // Simulate slight delay for UX
    await new Promise(resolve => setTimeout(resolve, 500))
    
    onSubmit(listing)
    setIsSubmitting(false)
  }

  const isEnglish = language === 'en'

  return (
    <Card className="border-2 border-primary/20">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <Button 
            variant="ghost" 
            size="icon"
            onClick={onCancel}
            className="shrink-0"
          >
            <ArrowLeft className="size-5" />
          </Button>
          <CardTitle className="text-xl">{t.listMyHarvest}</CardTitle>
        </div>
      </CardHeader>
      
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Crop Selection - Large Touch Target */}
          <div className="space-y-2">
            <Label className="text-base font-medium">{t.cropName}</Label>
            <Select value={cropType} onValueChange={setCropType}>
              <SelectTrigger className="h-14 text-base">
                <SelectValue placeholder={isEnglish ? "Select crop" : "फसल चुनें"} />
              </SelectTrigger>
              <SelectContent>
                {cropTypes.map((crop) => (
                  <SelectItem 
                    key={crop.value} 
                    value={crop.value}
                    className="h-12 text-base"
                  >
                    <span className="flex items-center gap-2">
                      <span>{crop.labelHi}</span>
                      <span className="text-muted-foreground">({crop.labelEn})</span>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Quantity and Unit */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label className="text-base font-medium">{t.quantity}</Label>
              <Input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="100"
                className="h-14 text-lg"
                inputMode="numeric"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-base font-medium">&nbsp;</Label>
              <Select value={unit} onValueChange={setUnit}>
                <SelectTrigger className="h-14 text-base">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {units.map((u) => (
                    <SelectItem key={u.value} value={u.value} className="h-12">
                      {isEnglish ? u.labelEn : u.labelHi}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Price */}
          <div className="space-y-2">
            <Label className="text-base font-medium">{t.pricePerKg} (₹)</Label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-muted-foreground">₹</span>
              <Input
                type="number"
                value={pricePerKg}
                onChange={(e) => setPricePerKg(e.target.value)}
                placeholder="50"
                className="h-14 text-lg pl-10"
                inputMode="decimal"
              />
            </div>
          </div>

          {/* Harvest Date */}
          <div className="space-y-2">
            <Label className="text-base font-medium">{t.harvestDate}</Label>
            <Input
              type="date"
              value={harvestDate}
              onChange={(e) => setHarvestDate(e.target.value)}
              className="h-14 text-base"
            />
          </div>

          {/* Photo Upload - Edge Compression */}
          {!lowDataMode && (
            <div className="space-y-2">
              <Label className="text-base font-medium">{t.addPhoto}</Label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handlePhotoSelect}
                className="hidden"
              />
              
              {photo ? (
                <div className="relative rounded-xl overflow-hidden border-2 border-primary/20">
                  <img 
                    src={photo} 
                    alt="Crop preview" 
                    className="w-full h-40 object-cover"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2 size-8"
                    onClick={() => {
                      setPhoto(null)
                      setPhotoStats(null)
                    }}
                  >
                    <X className="size-4" />
                  </Button>
                  {photoStats && (
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3">
                      <div className="flex items-center justify-between text-white text-xs">
                        <span className="flex items-center gap-1">
                          <CheckCircle2 className="size-3 text-green-400" />
                          Compressed
                        </span>
                        <span>
                          {formatFileSize(photoStats.original)} → {formatFileSize(photoStats.compressed)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  className="w-full h-32 flex-col gap-3 border-2 border-dashed hover:border-primary/50"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isCompressing}
                >
                  {isCompressing ? (
                    <>
                      <Loader2 className="size-8 animate-spin text-primary" />
                      <span className="text-sm">Compressing...</span>
                    </>
                  ) : (
                    <>
                      <div className="flex gap-4">
                        <div className="p-3 rounded-full bg-primary/10">
                          <Camera className="size-6 text-primary" />
                        </div>
                        <div className="p-3 rounded-full bg-muted">
                          <ImageIcon className="size-6 text-muted-foreground" />
                        </div>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {isEnglish ? 'Tap to add photo' : 'फोटो जोड़ने के लिए टैप करें'}
                      </span>
                    </>
                  )}
                </Button>
              )}
              <p className="text-xs text-muted-foreground text-center">
                {isEnglish 
                  ? 'Photos are compressed to save data'
                  : 'डेटा बचाने के लिए फोटो कम्प्रेस किए जाते हैं'
                }
              </p>
            </div>
          )}

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full h-14 text-lg bg-secondary hover:bg-secondary/90 text-secondary-foreground"
            disabled={!cropType || !quantity || !pricePerKg || isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-5 animate-spin mr-2" />
                {isEnglish ? 'Saving...' : 'सहेज रहा है...'}
              </>
            ) : (
              <>
                <CheckCircle2 className="size-5 mr-2" />
                {t.submit}
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
