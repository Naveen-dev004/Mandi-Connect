"use client"

import { useOffline } from '@/components/providers/offline-provider'
import { useLanguage } from '@/components/providers/language-provider'
import { Signal, SignalLow, SignalMedium, SignalZero, Wifi, WifiOff } from 'lucide-react'
import { useState, useEffect } from 'react'

type NetworkType = '4G' | '3G' | '2G' | 'Edge' | 'Offline'

export function NetworkIndicator() {
  const { isOnline } = useOffline()
  const { language } = useLanguage()
  const [networkType, setNetworkType] = useState<NetworkType>('2G')
  const [showDetails, setShowDetails] = useState(false)

  useEffect(() => {
    if (!isOnline) {
      setNetworkType('Offline')
      return
    }

    // Check for Network Information API (available in some mobile browsers)
    const connection = (navigator as Navigator & { 
      connection?: { 
        effectiveType?: string
        downlink?: number
        rtt?: number
      } 
    }).connection

    if (connection) {
      const updateNetworkType = () => {
        const effectiveType = connection.effectiveType
        if (effectiveType === '4g') {
          setNetworkType('4G')
        } else if (effectiveType === '3g') {
          setNetworkType('3G')
        } else if (effectiveType === '2g') {
          setNetworkType('2G')
        } else {
          setNetworkType('Edge')
        }
      }

      updateNetworkType()
      
      // Listen for changes
      connection.addEventListener?.('change', updateNetworkType)
      return () => {
        connection.removeEventListener?.('change', updateNetworkType)
      }
    } else {
      // Default to 2G for Nipani region simulation
      setNetworkType('2G')
    }
  }, [isOnline])

  const getNetworkInfo = () => {
    switch (networkType) {
      case '4G':
        return {
          icon: Signal,
          label: '4G',
          color: 'text-online',
          bgColor: 'bg-online/10',
          description: language === 'en' ? 'Good Signal' : 'अच्छा सिग्नल'
        }
      case '3G':
        return {
          icon: SignalMedium,
          label: '3G',
          color: 'text-primary',
          bgColor: 'bg-primary/10',
          description: language === 'en' ? 'Fair Signal' : 'ठीक सिग्नल'
        }
      case '2G':
        return {
          icon: SignalLow,
          label: '2G - Edge',
          color: 'text-warning',
          bgColor: 'bg-warning/10',
          description: language === 'en' ? 'Slow Connection' : 'धीमा कनेक्शन'
        }
      case 'Edge':
        return {
          icon: SignalLow,
          label: 'Edge',
          color: 'text-offline',
          bgColor: 'bg-offline/10',
          description: language === 'en' ? 'Very Slow' : 'बहुत धीमा'
        }
      case 'Offline':
        return {
          icon: SignalZero,
          label: language === 'en' ? 'Offline' : 'ऑफ़लाइन',
          color: 'text-destructive',
          bgColor: 'bg-destructive/10',
          description: language === 'en' ? 'No Signal' : 'कोई सिग्नल नहीं'
        }
    }
  }

  const networkInfo = getNetworkInfo()
  const Icon = networkInfo.icon

  return (
    <div className="relative">
      <button
        onClick={() => setShowDetails(!showDetails)}
        className={`flex items-center gap-1.5 px-2 py-1 rounded-lg ${networkInfo.bgColor} transition-colors`}
      >
        <Icon className={`size-3.5 ${networkInfo.color}`} />
        <span className={`text-[10px] font-semibold ${networkInfo.color}`}>
          {networkInfo.label}
        </span>
      </button>

      {/* Details Popup */}
      {showDetails && (
        <div className="absolute top-full right-0 mt-2 p-3 bg-card border border-border rounded-xl shadow-lg min-w-[160px] z-50">
          <div className="flex items-center gap-2 mb-2">
            {isOnline ? (
              <Wifi className="size-4 text-online" />
            ) : (
              <WifiOff className="size-4 text-destructive" />
            )}
            <span className="text-sm font-medium text-foreground">
              {isOnline 
                ? (language === 'en' ? 'Connected' : 'जुड़ा हुआ')
                : (language === 'en' ? 'Disconnected' : 'डिस्कनेक्ट')
              }
            </span>
          </div>
          
          <div className="space-y-1 text-xs text-muted-foreground">
            <p>{networkInfo.description}</p>
            {networkType === '2G' && (
              <p className="text-[10px] pt-1 border-t border-border mt-2">
                {language === 'en' 
                  ? 'Tip: Enable Low Data Mode for better experience'
                  : 'टिप: बेहतर अनुभव के लिए कम डेटा मोड चालू करें'
                }
              </p>
            )}
            {networkType === 'Offline' && (
              <p className="text-[10px] pt-1 border-t border-border mt-2">
                {language === 'en'
                  ? 'Changes saved locally, will sync when online'
                  : 'बदलाव स्थानीय रूप से सहेजे गए, ऑनलाइन होने पर सिंक होंगे'
                }
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
