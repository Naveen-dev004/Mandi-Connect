"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Wheat, Loader2, Phone } from "lucide-react"

export default function LoginPage() {
  const [phone, setPhone] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    // Debug logging
    console.log('Login attempt:', { phone, password })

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
    
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    console.log('Login response:', { error })

    if (error) {
      setError("गलत फ़ोन नंबर या पासवर्ड (Invalid phone or password)")
      setLoading(false)
      return
    }

    router.push("/")
    router.refresh()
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
              अपने खाते में लॉग इन करें
              <br />
              <span className="text-sm text-muted-foreground">Login to your account</span>
            </CardDescription>
          </div>
        </CardHeader>

        <form onSubmit={handleLogin}>
          <CardContent className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm text-center">
                {error}
              </div>
            )}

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
              <Label htmlFor="password" className="text-base">
                पासवर्ड (Password)
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-12 text-lg"
                required
              />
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
                  लॉग इन हो रहा है...
                </>
              ) : (
                "लॉग इन करें (Login)"
              )}
            </Button>

            <p className="text-center text-muted-foreground">
              नया खाता बनाएं?{" "}
              <Link href="/auth/sign-up" className="text-primary font-semibold hover:underline">
                रजिस्टर करें (Register)
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
