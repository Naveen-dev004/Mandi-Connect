"use client"

import { useState } from 'react'
import { useLanguage } from '@/components/providers/language-provider'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { formatINR } from '@/lib/upi-generator'
import { 
  Truck, 
  MapPin, 
  Package, 
  Clock,
  Phone,
  Navigation,
  CheckCircle2,
  Circle,
  Users,
  IndianRupee
} from 'lucide-react'

interface PickupStop {
  id: string
  farmerName: string
  village: string
  cropName: string
  quantity: number
  unit: string
  status: 'pending' | 'collected' | 'next'
  phone: string
}

interface TruckRoute {
  id: string
  driverName: string
  driverPhone: string
  vehicleNumber: string
  capacity: number
  filled: number
  stops: PickupStop[]
  destination: string
  estimatedArrival: string
}

const sampleRoute: TruckRoute = {
  id: '1',
  driverName: 'महेश यादव',
  driverPhone: '9876543210',
  vehicleNumber: 'MH 09 AB 1234',
  capacity: 10,
  filled: 6.5,
  destination: 'सांगली मंडी',
  estimatedArrival: '2:30 PM',
  stops: [
    {
      id: '1',
      farmerName: 'रामू पाटिल',
      village: 'निपाणी',
      cropName: 'गन्ना (Sugarcane)',
      quantity: 200,
      unit: 'quintal',
      status: 'collected',
      phone: '9876543211',
    },
    {
      id: '2',
      farmerName: 'सुरेश जाधव',
      village: 'अथणी',
      cropName: 'गुड़ (Jaggery)',
      quantity: 150,
      unit: 'quintal',
      status: 'collected',
      phone: '9876543212',
    },
    {
      id: '3',
      farmerName: 'विजय कुलकर्णी',
      village: 'चिकोडी',
      cropName: 'प्याज (Onion)',
      quantity: 100,
      unit: 'quintal',
      status: 'next',
      phone: '9876543213',
    },
    {
      id: '4',
      farmerName: 'अनिल मोरे',
      village: 'कागवाड',
      cropName: 'सोयाबीन (Soybean)',
      quantity: 200,
      unit: 'quintal',
      status: 'pending',
      phone: '9876543214',
    },
  ],
}

const availableTrucks = [
  {
    id: '1',
    driverName: 'राजू शर्मा',
    vehicleNumber: 'MH 09 CD 5678',
    capacity: 8,
    currentLocation: 'निपाणी',
    pricePerKm: 12,
    rating: 4.5,
  },
  {
    id: '2',
    driverName: 'संजय पवार',
    vehicleNumber: 'KA 01 EF 9012',
    capacity: 12,
    currentLocation: 'बेलगाम',
    pricePerKm: 15,
    rating: 4.8,
  },
]

export function LogisticsDashboard() {
  const { language, t } = useLanguage()
  const isEnglish = language === 'en'
  const [activeTab, setActiveTab] = useState<'driver' | 'book'>('driver')

  const getStatusIcon = (status: PickupStop['status']) => {
    switch (status) {
      case 'collected':
        return <CheckCircle2 className="size-5 text-online" />
      case 'next':
        return <Navigation className="size-5 text-primary animate-pulse" />
      case 'pending':
        return <Circle className="size-5 text-muted-foreground" />
    }
  }

  const capacityPercentage = (sampleRoute.filled / sampleRoute.capacity) * 100

  return (
    <div className="space-y-5">
      {/* Tab Switcher */}
      <div className="flex gap-2 p-1 bg-muted rounded-lg">
        <Button
          variant={activeTab === 'driver' ? 'default' : 'ghost'}
          className="flex-1"
          onClick={() => setActiveTab('driver')}
        >
          <Truck className="size-4 mr-2" />
          {isEnglish ? 'Driver View' : 'ड्राइवर व्यू'}
        </Button>
        <Button
          variant={activeTab === 'book' ? 'default' : 'ghost'}
          className="flex-1"
          onClick={() => setActiveTab('book')}
        >
          <Package className="size-4 mr-2" />
          {isEnglish ? 'Book Truck' : 'ट्रक बुक करें'}
        </Button>
      </div>

      {activeTab === 'driver' ? (
        <>
          {/* Route Overview Card */}
          <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Truck className="size-5 text-primary" />
                  {t.mandiConnect}
                </CardTitle>
                <Badge variant="secondary" className="bg-online/10 text-online border-online/30">
                  {isEnglish ? 'Active' : 'सक्रिय'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Driver Info */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-background/80 border">
                <div>
                  <p className="font-semibold">{sampleRoute.driverName}</p>
                  <p className="text-sm text-muted-foreground">{sampleRoute.vehicleNumber}</p>
                </div>
                <Button size="sm" variant="outline" asChild>
                  <a href={`tel:${sampleRoute.driverPhone}`}>
                    <Phone className="size-4 mr-1" />
                    {isEnglish ? 'Call' : 'कॉल'}
                  </a>
                </Button>
              </div>

              {/* Capacity Progress */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    {isEnglish ? 'Truck Capacity' : 'ट्रक क्षमता'}
                  </span>
                  <span className="font-medium">
                    {sampleRoute.filled}/{sampleRoute.capacity} {isEnglish ? 'Ton' : 'टन'}
                  </span>
                </div>
                <Progress value={capacityPercentage} className="h-3" />
              </div>

              {/* Destination */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/10 border border-secondary/20">
                <div className="flex items-center gap-2">
                  <MapPin className="size-5 text-secondary" />
                  <div>
                    <p className="font-medium">{sampleRoute.destination}</p>
                    <p className="text-xs text-muted-foreground">
                      {isEnglish ? 'Estimated arrival' : 'अनुमानित आगमन'}: {sampleRoute.estimatedArrival}
                    </p>
                  </div>
                </div>
                <Clock className="size-5 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>

          {/* Pickup Stops */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">
                {isEnglish ? 'Pickup Stops' : 'पिकअप स्टॉप'} ({sampleRoute.stops.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              {sampleRoute.stops.map((stop, index) => (
                <div
                  key={stop.id}
                  className={`relative flex items-start gap-3 p-3 rounded-lg transition-colors ${
                    stop.status === 'next' 
                      ? 'bg-primary/10 border border-primary/30' 
                      : 'hover:bg-muted/50'
                  }`}
                >
                  {/* Timeline Line */}
                  {index < sampleRoute.stops.length - 1 && (
                    <div 
                      className={`absolute left-[26px] top-12 w-0.5 h-8 ${
                        stop.status === 'collected' ? 'bg-online' : 'bg-muted'
                      }`}
                    />
                  )}
                  
                  {/* Status Icon */}
                  <div className="shrink-0 pt-0.5">
                    {getStatusIcon(stop.status)}
                  </div>
                  
                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-medium">{stop.farmerName}</p>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <MapPin className="size-3" />
                          {stop.village}
                        </p>
                      </div>
                      {stop.status === 'next' && (
                        <Button size="sm" variant="outline" asChild>
                          <a href={`tel:${stop.phone}`}>
                            <Phone className="size-4" />
                          </a>
                        </Button>
                      )}
                    </div>
                    <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                      <span>{stop.cropName}</span>
                      <span>{stop.quantity} {stop.unit}</span>
                    </div>
                    
                    {stop.status === 'next' && (
                      <Button 
                        size="sm" 
                        className="mt-2 w-full bg-secondary hover:bg-secondary/90"
                      >
                        <CheckCircle2 className="size-4 mr-1" />
                        {isEnglish ? 'Mark as Collected' : 'एकत्र के रूप में चिह्नित करें'}
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </>
      ) : (
        <>
          {/* Available Trucks */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Truck className="size-5 text-primary" />
                {t.availableTrucks}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {availableTrucks.map((truck) => (
                <div
                  key={truck.id}
                  className="p-4 rounded-xl border hover:border-primary/30 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold">{truck.driverName}</p>
                      <p className="text-sm text-muted-foreground">{truck.vehicleNumber}</p>
                    </div>
                    <Badge variant="secondary">
                      {truck.rating} / 5
                    </Badge>
                  </div>
                  
                  <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Package className="size-4" />
                      {truck.capacity} {isEnglish ? 'Ton' : 'टन'}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="size-4" />
                      {truck.currentLocation}
                    </span>
                    <span className="flex items-center gap-1">
                      <IndianRupee className="size-4" />
                      {truck.pricePerKm}/km
                    </span>
                  </div>
                  
                  <div className="flex gap-2 mt-3">
                    <Button variant="outline" size="sm" className="flex-1" asChild>
                      <a href={`tel:${sampleRoute.driverPhone}`}>
                        <Phone className="size-4 mr-1" />
                        {isEnglish ? 'Call' : 'कॉल'}
                      </a>
                    </Button>
                    <Button size="sm" className="flex-1 bg-primary">
                      <Users className="size-4 mr-1" />
                      {isEnglish ? 'Book' : 'बुक करें'}
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Bulk Transport Info */}
          <Card className="bg-gradient-to-r from-secondary/10 to-secondary/5 border-secondary/30">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-secondary/20">
                  <Users className="size-6 text-secondary" />
                </div>
                <div>
                  <p className="font-medium">
                    {isEnglish ? 'Community Bulk Transport' : 'सामुदायिक थोक परिवहन'}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {isEnglish 
                      ? 'Share transport costs with nearby farmers going to the same mandi'
                      : 'एक ही मंडी जाने वाले आस-पास के किसानों के साथ परिवहन लागत साझा करें'
                    }
                  </p>
                  <Button size="sm" variant="secondary" className="mt-3">
                    {isEnglish ? 'Find Partners' : 'साथी खोजें'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
