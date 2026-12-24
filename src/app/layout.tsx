import type { Metadata } from 'next'
import { IBM_Plex_Sans } from 'next/font/google'
import './globals.css'
import { Footer } from '@/components/layout/Footer'
import { Navigation } from '@/components/layout/Navigation'
import { ThemeProvider } from '@/components/layout/ThemeProvider'

// Downloaded at build time and served from this site
const plexSans = IBM_Plex_Sans({ subsets: ['latin'], variable: '--font-plex-sans', display: 'swap' })

export const metadata: Metadata = {
  title: 'H1B Compass - Policy Tracker & Wage Strategy',
  description: 'Track official H-1B policy changes and plan your wage/role strategy using verified government data sources.',
  keywords: 'H-1B, F-1, OPT, STEM OPT, prevailing wage, immigration, visa',
  authors: [{ name: 'Dheeraj Shetty', url: 'https://github.com/dheerajshetty07' }],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={plexSans.variable} suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <a href="#main" className="btn btn-primary absolute left-4 top-2 z-20 -translate-y-20 focus:translate-y-0">
            Skip to content
          </a>
          <div className="mx-auto flex min-h-screen max-w-[78rem] flex-col px-4 sm:px-6">
            <Navigation />
            <main id="main" className="flex-1 pb-16 pt-6 sm:pt-8">{children}</main>
            <Footer />
          </div>
        </ThemeProvider>
      </body>
    </html>
  )
}
