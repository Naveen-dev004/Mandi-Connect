"use client"

import { useLanguage } from '@/components/providers/language-provider'
import { useOffline } from '@/components/providers/offline-provider'
import { useUser } from '@/lib/supabase/hooks'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { SyncStatus } from '@/components/ui/sync-status'
import { LowDataToggle } from '@/components/ui/low-data-toggle'
import { formatINR } from '@/lib/upi-generator'
import { 
  Wheat, 
  Store, 
  Truck, 
  Wallet,
  TrendingUp,
  Users,
  Package,
  ArrowRight,
  Star,
  LogIn,
  LogOut
} from 'lucide-react'
import type { View } from '@/components/navigation/bottom-nav'
import Link from 'next/link'

interface HomeViewProps {
  onNavigate: (view: View) => void
}

export function HomeView({ onNavigate }: HomeViewProps) {
  const { t, language } = useLanguage()
  const { pendingCount } = useOffline()
  const { user, profile, signOut } = useUser()
  const isEnglish = language === 'en'

  const roleLabels: Record<string, { hi: string; en: string }> = {
    kisan: { hi: 'किसान', en: 'Farmer' },
    vyapari: { hi: 'व्यापारी', en: 'Retailer' },
    driver: { hi: 'ड्राइवर', en: 'Driver' },
  }

  const quickActions = [
    {
      view: 'farmer' as View,
      icon: Wheat,
      title: isEnglish ? 'List Crop' : 'फसल सूचीबद्ध करें',
      description: isEnglish ? 'Add your harvest' : 'अपनी फसल जोड़ें',
      color: 'bg-primary/10 text-primary',
      bgGradient: 'from-primary/10 to-primary/5',
    },
    {
      view: 'marketplace' as View,
      icon: Store,
      title: isEnglish ? 'Buy Crops' : 'फसल खरीदें',
      description: isEnglish ? 'Browse marketplace' : 'बाज़ार देखें',
      color: 'bg-secondary/10 text-secondary',
      bgGradient: 'from-secondary/10 to-secondary/5',
    },
    {
      view: 'logistics' as View,
      icon: Truck,
      title: isEnglish ? 'Transport' : 'परिवहन',
      description: isEnglish ? 'Book trucks' : 'ट्रक बुक करें',
      color: 'bg-accent/10 text-accent',
      bgGradient: 'from-accent/10 to-accent/5',
    },
    {
      view: 'payments' as View,
      icon: Wallet,
      title: isEnglish ? 'Payments' : 'भुगतान',
      description: isEnglish ? 'UPI & history' : 'UPI और इतिहास',
      color: 'bg-online/10 text-online',
      bgGradient: 'from-online/10 to-online/5',
    },
  ]

  const stats = [
    { label: isEnglish ? 'Farmers' : 'किसान', value: '1,247', icon: Users },
    { label: isEnglish ? 'Listings' : 'लिस्टिंग', value: '3,892', icon: Package },
    { label: isEnglish ? 'Traded' : 'कारोबार', value: formatINR(2500000), icon: TrendingUp },
  ]

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <Card className="bg-gradient-to-br from-primary to-primary/80 border-0 text-primary-foreground overflow-hidden relative">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary-foreground/10 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-primary-foreground/5 rounded-full translate-y-1/2 -translate-x-1/2" />
        <CardContent className="p-5 relative">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm opacity-90">{t.welcome}</p>
              {user && profile ? (
                <>
                  <h2 className="text-2xl font-bold mt-1">{profile.full_name}</h2>
                  <p className="text-sm opacity-80 mt-1">
                    {isEnglish ? roleLabels[profile.role]?.en : roleLabels[profile.role]?.hi} - {profile.village}
                  </p>
                </>
              ) : (
                <>
                  <h2 className="text-2xl font-bold mt-1">KisanSetu</h2>
                  <p className="text-sm opacity-80 mt-2 max-w-[200px]">
                    {isEnglish 
                      ? 'Direct Farm to Retail Marketplace'
                      : 'सीधे खेत से खुदरा बाज़ार'
                    }
                  </p>
                </>
              )}
            </div>
            <div className="p-3 rounded-xl bg-primary-foreground/20">
              <Wheat className="size-8" />
            </div>
          </div>
          
          {/* Quick Stats */}
          <div className="flex items-center gap-4 mt-4 pt-4 border-t border-primary-foreground/20">
            {stats.map((stat, idx) => (
              <div key={idx} className="flex-1 text-center">
                <p className="text-lg font-bold">{stat.value}</p>
                <p className="text-[10px] opacity-80">{stat.label}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Auth Actions */}
      {!user ? (
        <Card className="bg-secondary/5 border-secondary/20">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-2 rounded-lg bg-secondary/20">
              <LogIn className="size-5 text-secondary" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-sm">
                {isEnglish ? 'Login to start selling' : 'बेचना शुरू करने के लिए लॉग इन करें'}
              </p>
              <p className="text-xs text-muted-foreground">
                {isEnglish ? 'Create an account to list your crops' : 'अपनी फसल सूचीबद्ध करने के लिए खाता बनाएं'}
              </p>
            </div>
            <Button asChild size="sm">
              <Link href="/auth/login">
                {isEnglish ? 'Login' : 'लॉग इन'}
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card className="bg-muted/30">
          <CardContent className="p-3 flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {isEnglish ? `Logged in as ${profile?.full_name}` : `${profile?.full_name} के रूप में लॉग इन`}
            </p>
            <Button variant="ghost" size="sm" onClick={signOut} className="text-destructive">
              <LogOut className="size-4 mr-1" />
              {isEnglish ? 'Logout' : 'लॉग आउट'}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Sync Status */}
      <SyncStatus />

      {/* Quick Actions Grid */}
      <div className="grid grid-cols-2 gap-3">
        {quickActions.map((action) => (
          <Card 
            key={action.view}
            className={`cursor-pointer hover:scale-[1.02] transition-transform bg-gradient-to-br ${action.bgGradient} border-0`}
            onClick={() => onNavigate(action.view)}
          >
            <CardContent className="p-4">
              <div className={`p-2.5 rounded-xl ${action.color} w-fit`}>
                <action.icon className="size-6" />
              </div>
              <h3 className="font-semibold mt-3 text-foreground">{action.title}</h3>
              <p className="text-xs text-muted-foreground mt-0.5">{action.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Low Data Mode */}
      <LowDataToggle />

      {/* Featured - Today's Prices */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold flex items-center gap-2">
              <TrendingUp className="size-4 text-primary" />
              {isEnglish ? "Today's Mandi Prices" : 'आज के मंडी भाव'}
            </h3>
            <Button variant="ghost" size="sm" className="text-primary">
              {isEnglish ? 'See all' : 'सभी देखें'}
              <ArrowRight className="size-4 ml-1" />
            </Button>
          </div>
          
          <div className="space-y-2">
            {[
              { crop: isEnglish ? 'Sugarcane' : 'गन्ना', price: 350, change: '+5%' },
              { crop: isEnglish ? 'Nipani Tobacco' : 'निपाणी तंबाकू', price: 12000, change: '+2%' },
              { crop: isEnglish ? 'Jaggery' : 'गुड़', price: 4500, change: '-1%' },
            ].map((item, idx) => (
              <div key={idx} className="flex items-center justify-between py-2 border-b last:border-0">
                <span className="text-sm">{item.crop}</span>
                <div className="flex items-center gap-3">
                  <span className="font-medium">{formatINR(item.price)}/q</span>
                  <span className={`text-xs ${
                    item.change.startsWith('+') ? 'text-online' : 'text-destructive'
                  }`}>
                    {item.change}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* App Rating CTA */}
      <Card className="bg-muted/50">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-warning/20">
              <Star className="size-5 text-warning-foreground" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-sm">
                {isEnglish ? 'Enjoying KisanSetu?' : 'KisanSetu पसंद आ रहा है?'}
              </p>
              <p className="text-xs text-muted-foreground">
                {isEnglish ? 'Rate us on Play Store' : 'Play Store पर हमें रेट करें'}
              </p>
            </div>
            <Button size="sm" variant="outline">
              {isEnglish ? 'Rate' : 'रेट कर���ं'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
