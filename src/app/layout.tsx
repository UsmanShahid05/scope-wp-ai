import type { Metadata } from 'next'
import { ClerkProvider } from '@clerk/nextjs'
import '@/styles/globals.css'

export const metadata: Metadata = {
  title: 'ScopeWP AI',
  description: 'AI-powered WordPress website production system',
  keywords: ['WordPress', 'AI', 'automation', 'web development'],
  authors: [{ name: 'ScopeWP AI' }],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
    siteName: 'ScopeWP AI',
    title: 'ScopeWP AI',
    description: 'AI-powered WordPress website production system',
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
    },
  },
  icons: {
    icon: '/favicon.ico',
  },
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
}

interface RootLayoutProps {
  children: React.ReactNode
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning>
        <head>
          {/* Prevent favicon errors */}
          <link rel="icon" href="/data:image/x-icon;base64,AA" />
        </head>
        <body className="bg-white text-neutral-900 antialiased">
          {/* Main content */}
          <main className="min-h-screen">{children}</main>

          {/* Footer */}
          <footer className="border-t border-neutral-200 bg-neutral-50 py-8 text-center text-sm text-neutral-600">
            <p>&copy; {new Date().getFullYear()} ScopeWP AI. All rights reserved.</p>
          </footer>
        </body>
      </html>
    </ClerkProvider>
  )
}