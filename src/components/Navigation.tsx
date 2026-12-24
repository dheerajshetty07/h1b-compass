'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTheme } from 'next-themes'
import { Compass, Menu, Moon, Sun, X } from 'lucide-react'

const PAGES = [
  { href: '/', label: 'Dashboard' },
  { href: '/policy-radar', label: 'Policy Radar' },
  { href: '/wage-strategy', label: 'Wage Strategy' },
  { href: '/resources', label: 'Resources' },
]

export function Navigation() {
  const pathname = usePathname()
  const { resolvedTheme, setTheme } = useTheme()
  const [open, setOpen] = useState(false)

  return (
    <header className="flex flex-wrap items-center justify-between gap-x-2 border-b sm:gap-x-6 border-line py-3">
      <Link href="/" onClick={() => setOpen(false)} className="flex min-h-11 items-center gap-2 text-lg font-bold">
        <Compass className="size-5 text-mark" aria-hidden />
        H1B Compass
      </Link>

      <nav
        id="site-menu"
        aria-label="Main"
        className={`${open ? 'flex' : 'hidden'} order-last w-full flex-col pt-2 md:order-none md:flex md:w-auto md:flex-row md:gap-7 md:pt-0`}
      >
        {PAGES.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            onClick={() => setOpen(false)}
            aria-current={pathname === href ? 'page' : undefined}
            className="flex min-h-11 items-center border-b-2 border-transparent text-mute hover:text-ink aria-[current=page]:font-bold aria-[current=page]:text-ink md:aria-[current=page]:border-mark"
          >
            {label}
          </Link>
        ))}
      </nav>

      <div className="flex gap-2">
        {/* CSS picks the label, because the server cannot know the visitor's theme */}
        <button onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')} className="btn px-2.5 sm:px-3">
          <span className="flex items-center gap-2 dark:hidden"><Moon className="size-4" aria-hidden /><span className="max-md:sr-only">Dark<span className="sr-only"> mode</span></span></span>
          <span className="hidden items-center gap-2 dark:flex"><Sun className="size-4" aria-hidden /><span className="max-md:sr-only">Light<span className="sr-only"> mode</span></span></span>
        </button>
        <button onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="site-menu" className="btn px-2.5 sm:px-3 md:hidden">
          {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          Menu
        </button>
      </div>
    </header>
  )
}
