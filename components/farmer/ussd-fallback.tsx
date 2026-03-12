"use client"

import { useState } from 'react'
import { useLanguage } from '@/components/providers/language-provider'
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
import { generateUSSDString, generateSMSLink } from '@/lib/upi-generator'
import { ArrowLeft, MessageSquare, Copy, Check, Send } from 'lucide-react'

interface USSDFallbackProps {
  onBack: () => void
}

const crops = [
  { value: 'SUGARCANE', label: 'गन्ना (Sugarcane)' },
  { value: 'TOBACCO', label: 'निपाणी तंबाकू (Nipani Tobacco)' },
  { value: 'JAGGERY', label: 'गुड़ (Jaggery)' },
  { value: 'ONION', label: 'प्याज (Onion)' },
  { value: 'SOYBEAN', label: 'सोयाबीन (Soybean)' },
]

export function USSDFallback({ onBack }: USSDFallbackProps) {
  const { language } = useLanguage()
  const isEnglish = language === 'en'
  
  const [crop, setCrop] = useState('')
  const [quantity, setQuantity] = useState('')
  const [unit, setUnit] = useState('KG')
  const [price, setPrice] = useState('')
  const [phone, setPhone] = useState('')
  const [copied, setCopied] = useState(false)

  const canGenerate = crop && quantity && price && phone

  const smsMessage = canGenerate
    ? generateUSSDString({
        cropName: crop,
        quantity: parseFloat(quantity),
        unit,
        pricePerKg: parseFloat(price),
        farmerPhone: phone,
      })
    : ''

  const smsLink = canGenerate
    ? generateSMSLink({
        cropName: crop,
        quantity: parseFloat(quantity),
        unit,
        pricePerKg: parseFloat(price),
        farmerPhone: phone,
      })
    : ''

  const handleCopy = async () => {
    await navigator.clipboard.writeText(smsMessage)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Card className="border-2 border-accent/20">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <Button 
            variant="ghost" 
            size="icon"
            onClick={onBack}
            className="shrink-0"
          >
            <ArrowLeft className="size-5" />
          </Button>
          <CardTitle className="text-xl flex items-center gap-2">
            <MessageSquare className="size-5 text-accent" />
            {isEnglish ? 'List via SMS' : 'SMS द्वारा सूचीबद्ध करें'}
          </CardTitle>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-5">
        <div className="p-4 rounded-xl bg-accent/10 border border-accent/20">
          <p className="text-sm text-foreground">
            {isEnglish 
              ? 'No internet? Use this to generate an SMS that you can send from any basic phone to list your crop.'
              : 'इंटरनेट नहीं है? अपनी फसल सूचीबद्ध करने के लिए किसी भी साधारण फोन से SMS भेजने के लिए इसका उपयोग करें।'
            }
          </p>
        </div>

        {/* Form Fields */}
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>{isEnglish ? 'Crop' : 'फसल'}</Label>
            <Select value={crop} onValueChange={setCrop}>
              <SelectTrigger className="h-12">
                <SelectValue placeholder={isEnglish ? "Select crop" : "फसल चुनें"} />
              </SelectTrigger>
              <SelectContent>
                {crops.map((c) => (
                  <SelectItem key={c.value} value={c.value} className="h-11">
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>{isEnglish ? 'Quantity' : 'मात्रा'}</Label>
              <Input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="100"
                className="h-12"
                inputMode="numeric"
              />
            </div>
            <div className="space-y-2">
              <Label>{isEnglish ? 'Unit' : 'इकाई'}</Label>
              <Select value={unit} onValueChange={setUnit}>
                <SelectTrigger className="h-12">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="KG">Kg</SelectItem>
                  <SelectItem value="QTL">Quintal</SelectItem>
                  <SelectItem value="TON">Ton</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>{isEnglish ? 'Price per Kg (₹)' : 'प्रति किलो कीमत (₹)'}</Label>
            <Input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="50"
              className="h-12"
              inputMode="decimal"
            />
          </div>

          <div className="space-y-2">
            <Label>{isEnglish ? 'Your Phone Number' : 'आपका फोन नंबर'}</Label>
            <Input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="9876543210"
              className="h-12"
              inputMode="tel"
            />
          </div>
        </div>

        {/* Generated SMS */}
        {canGenerate && (
          <div className="space-y-3">
            <Label>{isEnglish ? 'SMS Message' : 'SMS संदेश'}</Label>
            <div className="p-4 rounded-xl bg-muted border border-border font-mono text-sm break-all">
              {smsMessage}
            </div>
            
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1 h-12"
                onClick={handleCopy}
              >
                {copied ? (
                  <>
                    <Check className="size-4 mr-2" />
                    {isEnglish ? 'Copied!' : 'कॉपी हो गया!'}
                  </>
                ) : (
                  <>
                    <Copy className="size-4 mr-2" />
                    {isEnglish ? 'Copy Message' : 'संदेश कॉपी करें'}
                  </>
                )}
              </Button>
              
              <Button
                asChild
                className="flex-1 h-12 bg-accent hover:bg-accent/90 text-accent-foreground"
              >
                <a href={smsLink}>
                  <Send className="size-4 mr-2" />
                  {isEnglish ? 'Send SMS' : 'SMS भेजें'}
                </a>
              </Button>
            </div>

            <p className="text-xs text-center text-muted-foreground">
              {isEnglish 
                ? 'Send this SMS to 56070 to list your crop'
                : 'अपनी फसल सूचीबद्ध करने के लिए यह SMS 56070 पर भेजें'
              }
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
