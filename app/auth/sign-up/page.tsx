"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Wheat, Loader2, Phone, User, MapPin, Tractor, Store, Truck } from "lucide-react"
import { cn } from "@/lib/utils"

type UserRole = 'kisan' | 'vyapari' | 'driver'

interface RoleOption {
  value: UserRole
  label: string
  labelHi: string
  icon: typeof Tractor
  description: string
}

const roles: RoleOption[] = [
  {
    value: 'kisan',
    label: 'Kisan',
    labelHi: 'किसान',
    icon: Tractor,
    description: 'Sell your harvest directly'
  },
  {
    value: 'vyapari',
    label: 'Vyapari',
    labelHi: 'व्यापारी',
    icon: Store,
    description: 'Buy from farmers'
  },
  {
    value: 'driver',
    label: 'Driver',
    labelHi: 'ड्राइवर',
    icon: Truck,
    description: 'Transport goods'
  },
]

export default function SignUpPage() {
  const [step, setStep] = useState<1 | 2>(1)
  const [role, setRole] = useState<UserRole | null>(null)
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [password, setPassword] = useState("")
  const [village, setVillage] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!role) return
    
    setLoading(true)
    setError(null)

    // Debug logging
    console.log('Form data:', { name, phone, password, village, role })
    
    const supabase = createClient()
    
    // Convert phone to email format for Supabase auth
    const cleanPhone = phone.replace(/\D/g, '')
    const email = `${cleanPhone}@kisansetu.local`
    
    console.log('Generated email:', email)
    console.log('Phone length:', cleanPhone.length)
    
    // Validate phone number
    if (cleanPhone.length < 10) {
      setError('Please enter a valid 10-digit phone number')
      setLoading(false)
      return
    }
    
    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      setLoading(false)
      return
    }
    
    const { error, data } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || 
          `${window.location.origin}/`,
        data: {
          full_name: name,
          phone: cleanPhone,
          role: role,
          village: village,
        },
        // Disable email confirmation for development
        email_confirm: false,
      },
    })

    console.log('Supabase response:', { error, data })

    if (error) {
      // If email rate limit is exceeded, try auto-login approach
      if (error.message.includes('rate limit')) {
        console.log('Rate limit exceeded, trying direct login...')
        const { error: loginError } = await supabase.auth.signInWithPassword({
          email,
          password,
        })
        
        if (!loginError) {
          router.push("/")
          router.refresh()
          return
        }
      }
      
      setError(error.message)
      setLoading(false)
      return
    }

    router.push("/auth/sign-up-success")
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto p-3 rounded-2xl bg-primary/10 w-fit">
            <Wheat className="size-10 text-primary" />
          </div>
          <div>
            <CardTitle className="text-2xl font-bold">KisanSetu</CardTitle>
            <CardDescription className="text-base mt-2">
              {step === 1 ? (
                <>
                  आप कौन हैं?
                  <br />
                  <span className="text-sm text-muted-foreground">Who are you?</span>
                </>
              ) : (
                <>
                  अपना विवरण दर्ज करें
                  <br />
                  <span className="text-sm text-muted-foreground">Enter your details</span>
                </>
              )}
            </CardDescription>
          </div>
        </CardHeader>

        {step === 1 ? (
          <CardContent className="space-y-4">
            <div className="grid gap-3">
              {roles.map((r) => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setRole(r.value)}
                  className={cn(
                    "flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left",
                    role === r.value
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  )}
                >
                  <div className={cn(
                    "p-3 rounded-xl",
                    role === r.value ? "bg-primary/20" : "bg-muted"
                  )}>
                    <r.icon className={cn(
                      "size-7",
                      role === r.value ? "text-primary" : "text-muted-foreground"
                    )} />
                  </div>
                  <div>
                    <p className="font-bold text-lg">
                      {r.labelHi} <span className="text-muted-foreground font-normal">({r.label})</span>
                    </p>
                    <p className="text-sm text-muted-foreground">{r.description}</p>
                  </div>
                </button>
              ))}
            </div>

            <Button 
              onClick={() => role && setStep(2)}
              className="w-full h-14 text-lg font-semibold mt-4"
              disabled={!role}
            >
              आगे बढ़ें (Continue)
            </Button>

            <p className="text-center text-muted-foreground">
              पहले से खाता है?{" "}
              <Link href="/auth/login" className="text-primary font-semibold hover:underline">
                लॉग इन करें (Login)
              </Link>
            </p>
          </CardContent>
        ) : (
          <form onSubmit={handleSignUp}>
            <CardContent className="space-y-4">
              {error && (
                <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm text-center">
                  {error}
                </div>
              )}

              <div className="p-3 rounded-xl bg-primary/5 border border-primary/20 flex items-center gap-3">
                {role && (
                  <>
                    {role === 'kisan' && <Tractor className="size-5 text-primary" />}
                    {role === 'vyapari' && <Store className="size-5 text-primary" />}
                    {role === 'driver' && <Truck className="size-5 text-primary" />}
                    <span className="font-medium">
                      {roles.find(r => r.value === role)?.labelHi} के रूप में रजिस्टर
                    </span>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="ml-auto text-sm text-primary hover:underline"
                    >
                      बदलें
                    </button>
                  </>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="name" className="text-base">
                  नाम (Name)
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" />
                  <Input
                    id="name"
                    type="text"
                    placeholder="राम शर्मा"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="pl-11 h-12 text-lg"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone" className="text-base">
                  फ़ोन नंबर (Phone Number)
                </Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" />
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="9876543210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="pl-11 h-12 text-lg"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="village" className="text-base">
                  गाँव / शहर (Village / City)
                </Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" />
                  <Input
                    id="village"
                    type="text"
                    placeholder="निपाणी, कर्नाटक"
                    value={village}
                    onChange={(e) => setVillage(e.target.value)}
                    className="pl-11 h-12 text-lg"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-base">
                  पासवर्ड बनाएं (Create Password)
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-12 text-lg"
                  minLength={6}
                  required
                />
                <p className="text-xs text-muted-foreground">कम से कम 6 अक्षर (At least 6 characters)</p>
              </div>
            </CardContent>

            <CardFooter className="flex flex-col gap-4">
              <Button 
                type="submit" 
                className="w-full h-14 text-lg font-semibold"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 size-5 animate-spin" />
                    रजिस्टर हो रहा है...
                  </>
                ) : (
                  "रजिस्टर करें (Register)"
                )}
              </Button>

              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-muted-foreground hover:text-foreground"
              >
                ← वापस जाएं (Go Back)
              </button>
            </CardFooter>
          </form>
        )}
      </Card>
    </div>
  )
}
