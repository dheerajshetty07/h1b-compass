import type { Metadata } from 'next'
import { IBM_Plex_Sans } from 'next/font/google'
import Link from 'next/link'
import './globals.css'
import { Navigation } from '@/components/Navigation'
import { ThemeProvider } from '@/components/ThemeProvider'

// Downloaded at build time and served from this site
const plexSans = IBM_Plex_Sans({ subsets: ['latin'], variable: '--font-plex-sans', display: 'swap' })

export const metadata: Metadata = {
  title: 'H1B Compass - Policy Tracker & Wage Strategy',
  description: 'Track official H-1B policy changes and plan your wage/role strategy using verified government data sources.',
  keywords: 'H-1B, F-1, OPT, STEM OPT, prevailing wage, immigration, visa',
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
            <footer className="flex flex-wrap justify-between gap-x-8 gap-y-2 border-t border-line py-6 text-sm text-mute">
              <p>H1B Compass uses official government data only. <Link href="/data-status" className="link">Data status</Link></p>
              <p>Not legal advice. Consult an immigration attorney.</p>
            </footer>
          </div>
        </ThemeProvider>
      </body>
    </html>
  )
}
