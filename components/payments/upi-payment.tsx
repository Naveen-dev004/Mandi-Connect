"use client"

import { useState, useEffect } from 'react'
import { useLanguage } from '@/components/providers/language-provider'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { generateUPILink, formatINR } from '@/lib/upi-generator'
import { 
  QrCode, 
  IndianRupee,
  CheckCircle2,
  Clock,
  Wallet,
  CreditCard,
  Copy,
  Check,
  ExternalLink,
  Truck
} from 'lucide-react'

interface Transaction {
  id: string
  type: 'received' | 'pending'
  amount: number
  from: string
  crop: string
  date: string
  upiId?: string
}

const sampleTransactions: Transaction[] = [
  {
    id: '1',
    type: 'received',
    amount: 17500,
    from: 'अग्रवाल ट्रेडर्स',
    crop: 'गन्ना',
    date: '2026-03-10',
    upiId: 'agrawal@upi',
  },
  {
    id: '2',
    type: 'pending',
    amount: 24000,
    from: 'सांगली मंडी',
    crop: 'गुड़',
    date: '2026-03-11',
  },
  {
    id: '3',
    type: 'received',
    amount: 8500,
    from: 'पटेल स्टोर्स',
    crop: 'प्याज',
    date: '2026-03-09',
    upiId: 'patel@upi',
  },
]

export function UPIPayment() {
  const { language, t } = useLanguage()
  const isEnglish = language === 'en'
  
  const [paymentMode, setPaymentMode] = useState<'prepay' | 'delivery'>('prepay')
  const [amount, setAmount] = useState('5000')
  const [upiId, setUpiId] = useState('farmer@upi')
  const [copied, setCopied] = useState(false)
  const [qrData, setQrData] = useState('')

  useEffect(() => {
    if (amount && upiId) {
      const link = generateUPILink({
        payeeVPA: upiId,
        payeeName: isEnglish ? 'Farmer' : 'किसान',
        amount: parseFloat(amount),
        transactionNote: `KisanSetu Payment - ${new Date().toISOString().split('T')[0]}`,
      })
      setQrData(link)
    }
  }, [amount, upiId, isEnglish])

  const handleCopyUPI = async () => {
    await navigator.clipboard.writeText(qrData)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const totalReceived = sampleTransactions
    .filter(tx => tx.type === 'received')
    .reduce((sum, tx) => sum + tx.amount, 0)

  const totalPending = sampleTransactions
    .filter(tx => tx.type === 'pending')
    .reduce((sum, tx) => sum + tx.amount, 0)

  return (
    <div className="space-y-5">
      {/* Payment Summary */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="bg-gradient-to-br from-online/10 to-online/5 border-online/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-online/20">
                <CheckCircle2 className="size-6 text-online" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{formatINR(totalReceived)}</p>
                <p className="text-xs text-muted-foreground">
                  {isEnglish ? 'Received' : 'प्राप्त'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-warning/10 to-warning/5 border-warning/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-warning/20">
                <Clock className="size-6 text-warning-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{formatINR(totalPending)}</p>
                <p className="text-xs text-muted-foreground">
                  {isEnglish ? 'Pending' : 'लंबित'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Payment Mode Toggle */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Wallet className="size-5 text-primary" />
            {isEnglish ? 'Payment Options' : 'भुगतान विकल्प'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-3 p-1 bg-muted rounded-lg">
            <Button
              variant={paymentMode === 'prepay' ? 'default' : 'ghost'}
              className="flex-1"
              onClick={() => setPaymentMode('prepay')}
            >
              <CreditCard className="size-4 mr-2" />
              {t.upiPrepay}
            </Button>
            <Button
              variant={paymentMode === 'delivery' ? 'default' : 'ghost'}
              className="flex-1"
              onClick={() => setPaymentMode('delivery')}
            >
              <Truck className="size-4 mr-2" />
              {t.payOnDelivery}
            </Button>
          </div>

          {paymentMode === 'prepay' && (
            <div className="space-y-4 p-4 rounded-xl bg-muted/50 border">
              <div className="space-y-2">
                <Label>{isEnglish ? 'Your UPI ID' : 'आपका UPI ID'}</Label>
                <Input
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="yourname@upi"
                  className="h-12"
                />
              </div>

              <div className="space-y-2">
                <Label>{isEnglish ? 'Amount (₹)' : 'राशि (₹)'}</Label>
                <div className="relative">
                  <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" />
                  <Input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="5000"
                    className="h-12 pl-12 text-lg"
                    inputMode="numeric"
                  />
                </div>
              </div>

              {/* QR Code Display */}
              <div className="flex flex-col items-center gap-4 p-6 rounded-xl bg-background border">
                <div className="size-48 bg-muted rounded-xl flex items-center justify-center border-2 border-dashed border-primary/30">
                  <div className="text-center">
                    <QrCode className="size-20 mx-auto text-primary/50" />
                    <p className="text-xs text-muted-foreground mt-2">
                      {isEnglish ? 'QR Code Preview' : 'QR कोड पूर्वावलोकन'}
                    </p>
                  </div>
                </div>

                <div className="w-full space-y-3">
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      className="flex-1 h-11"
                      onClick={handleCopyUPI}
                    >
                      {copied ? (
                        <>
                          <Check className="size-4 mr-2" />
                          {isEnglish ? 'Copied!' : 'कॉपी हो गया!'}
                        </>
                      ) : (
                        <>
                          <Copy className="size-4 mr-2" />
                          {isEnglish ? 'Copy Link' : 'लिंक कॉपी करें'}
                        </>
                      )}
                    </Button>
                    <Button
                      asChild
                      className="flex-1 h-11 bg-primary"
                    >
                      <a href={qrData}>
                        <ExternalLink className="size-4 mr-2" />
                        {isEnglish ? 'Open UPI' : 'UPI खोलें'}
                      </a>
                    </Button>
                  </div>

                  <p className="text-xs text-center text-muted-foreground">
                    {isEnglish 
                      ? 'Retailer can scan this QR or use the link to pay instantly'
                      : 'खुदरा विक्रेता इस QR को स्कैन कर सकते हैं या तुरंत भुगतान के लिए लिंक का उपयोग कर सकते हैं'
                    }
                  </p>
                </div>
              </div>
            </div>
          )}

          {paymentMode === 'delivery' && (
            <div className="p-4 rounded-xl bg-accent/10 border border-accent/20">
              <div className="flex items-start gap-3">
                <Truck className="size-6 text-accent shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">
                    {isEnglish ? 'Pay on Delivery' : 'डिलीवरी पर भुगतान'}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {isEnglish 
                      ? 'The retailer will pay using UPI when the truck arrives at the mandi. You will receive an instant notification.'
                      : 'ट्रक मंडी पहुंचने पर खुदरा विक्रेता UPI से भुगतान करेगा। आपको तुरंत सूचना मिलेगी।'
                    }
                  </p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Transaction History */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">
            {isEnglish ? 'Recent Transactions' : 'हाल के लेनदेन'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {sampleTransactions.map((tx) => (
            <div
              key={tx.id}
              className="flex items-center gap-4 p-3 rounded-lg bg-muted/50 border hover:border-primary/30 transition-colors"
            >
              <div className={`p-2 rounded-lg ${
                tx.type === 'received' 
                  ? 'bg-online/10' 
                  : 'bg-warning/10'
              }`}>
                {tx.type === 'received' ? (
                  <CheckCircle2 className="size-5 text-online" />
                ) : (
                  <Clock className="size-5 text-warning-foreground" />
                )}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="font-medium truncate">{tx.from}</p>
                  <p className={`font-semibold ${
                    tx.type === 'received' ? 'text-online' : 'text-warning-foreground'
                  }`}>
                    {tx.type === 'received' ? '+' : ''}{formatINR(tx.amount)}
                  </p>
                </div>
                <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                  <span>{tx.crop}</span>
                  <span>•</span>
                  <span>{new Date(tx.date).toLocaleDateString(
                    isEnglish ? 'en-IN' : 'hi-IN',
                    { day: 'numeric', month: 'short' }
                  )}</span>
                </div>
              </div>

              <Badge 
                variant="secondary"
                className={tx.type === 'received' 
                  ? 'bg-online/10 text-online border-online/30'
                  : 'bg-warning/10 text-warning-foreground border-warning/30'
                }
              >
                {tx.type === 'received' 
                  ? (isEnglish ? 'Received' : 'प्राप्त')
                  : (isEnglish ? 'Pending' : 'लंबित')
                }
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
