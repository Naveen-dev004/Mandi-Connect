import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertTriangle } from "lucide-react"

export default function AuthErrorPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader className="space-y-4">
          <div className="mx-auto p-3 rounded-2xl bg-destructive/10 w-fit">
            <AlertTriangle className="size-12 text-destructive" />
          </div>
          <div>
            <CardTitle className="text-2xl font-bold">कुछ गलत हो गया</CardTitle>
            <CardDescription className="text-base mt-2">
              Something went wrong
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          <p className="text-muted-foreground">
            प्रमाणीकरण के दौरान एक त्रुटि हुई। कृपया पुनः प्रयास करें।
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            An error occurred during authentication. Please try again.
          </p>
        </CardContent>

        <CardFooter className="flex flex-col gap-3">
          <Button asChild className="w-full h-14 text-lg font-semibold">
            <Link href="/auth/login">
              पुनः प्रयास करें (Try Again)
            </Link>
          </Button>
          <Button asChild variant="outline" className="w-full h-12">
            <Link href="/">
              होम पर जाएं (Go Home)
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
