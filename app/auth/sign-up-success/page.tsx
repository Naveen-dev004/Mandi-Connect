import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Wheat, CheckCircle } from "lucide-react"

export default function SignUpSuccessPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader className="space-y-4">
          <div className="mx-auto p-3 rounded-2xl bg-secondary/10 w-fit">
            <CheckCircle className="size-12 text-secondary" />
          </div>
          <div>
            <CardTitle className="text-2xl font-bold">स्वागत है!</CardTitle>
            <CardDescription className="text-base mt-2">
              Welcome to KisanSetu
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="p-4 rounded-xl bg-muted">
            <p className="text-foreground">
              आपका खाता सफलतापूर्वक बनाया गया है।
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Your account has been created successfully.
            </p>
          </div>

          <div className="flex items-center justify-center gap-2 text-muted-foreground">
            <Wheat className="size-5 text-primary" />
            <span>अब आप अपनी फसल बेच सकते हैं</span>
          </div>
        </CardContent>

        <CardFooter className="flex flex-col gap-3">
          <Button asChild className="w-full h-14 text-lg font-semibold">
            <Link href="/auth/login">
              लॉग इन करें (Login Now)
            </Link>
          </Button>
          <Button asChild variant="outline" className="w-full h-12">
            <Link href="/">
              होम पेज पर जाएं (Go to Home)
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
