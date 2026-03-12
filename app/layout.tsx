import type { Metadata, Viewport } from 'next'
import { Noto_Sans } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'
import { OfflineProvider } from '@/components/providers/offline-provider'
import { LanguageProvider } from '@/components/providers/language-provider'

const notoSans = Noto_Sans({ 
  subsets: ["latin", "devanagari"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-sans"
});

export const metadata: Metadata = {
  title: 'KisanSetu - Direct Farm to Retail Marketplace',
  description: 'Nipani AgroDirect - Connect farmers directly with retailers. Offline-first marketplace for rural India.',
  generator: 'KisanSetu',
  manifest: '/manifest.json',
  keywords: ['farming', 'agriculture', 'marketplace', 'Nipani', 'rural India', 'offline', 'kisan'],
  authors: [{ name: 'KisanSetu Team' }],
  icons: {
    icon: '/icon.svg',
    apple: '/apple-icon.png',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'KisanSetu',
  },
}

export const viewport: Viewport = {
  themeColor: '#D4A853',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="hi" className={notoSans.variable}>
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="mobile-web-app-capable" content="yes" />
      </head>
      <body className="font-sans antialiased">
        <LanguageProvider>
          <OfflineProvider>
            {children}
          </OfflineProvider>
        </LanguageProvider>
        <Analytics />
      </body>
    </html>
  )
}
