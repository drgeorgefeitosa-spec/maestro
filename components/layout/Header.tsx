'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { SearchBar } from '@/components/search/SearchBar'

const NAV_LINKS = [
  { href: '/composers', label: 'Compositores' },
  { href: '/works',     label: 'Obras' },
  { href: '/explore',   label: 'Explorar' },
  { href: '/timeline',  label: 'Timeline' },
  { href: '/map',       label: 'Mapa' },
]

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()

  return (
    <>
      {/* Skip link — acessibilidade por teclado */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:rounded-lg focus:bg-amber-500 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-navy-950 focus:outline-none"
      >
        Pular para o conteúdo
      </a>

      <header className="sticky top-0 z-40 border-b border-navy-700 bg-navy-900/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-screen-xl items-center gap-4 px-4 py-3">

          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2 shrink-0 hover:opacity-80 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
          >
            <span className="text-xl text-amber-400" aria-hidden="true">♩</span>
            <span className="text-lg font-bold tracking-tight text-cream-100">Maestro</span>
          </Link>

          {/* Nav — desktop */}
          <nav className="hidden md:flex items-center gap-0.5" aria-label="Navegação principal">
            {NAV_LINKS.map(({ href, label }) => (
              <NavLink key={href} href={href} active={pathname.startsWith(href)}>
                {label}
              </NavLink>
            ))}
          </nav>

          {/* Search */}
          <div className="flex-1 max-w-xs sm:max-w-sm md:max-w-md">
            <SearchBar />
          </div>

          {/* Hamburger — mobile */}
          <button
            onClick={() => setMobileOpen(v => !v)}
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={mobileOpen}
            className="md:hidden shrink-0 p-2 rounded-lg text-cream-300 hover:text-cream-100 hover:bg-navy-700 active:bg-navy-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            {mobileOpen ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-5 h-5" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-5 h-5" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16"/>
              </svg>
            )}
          </button>
        </div>

        {/* Nav — mobile dropdown */}
        {mobileOpen && (
          <nav
            className="md:hidden border-t border-navy-700 bg-navy-900 px-4 py-3 space-y-1 animate-fade-in"
            aria-label="Menu mobile"
          >
            {NAV_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className={[
                  'flex items-center rounded-lg px-3 py-2 text-sm transition-colors',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400',
                  pathname.startsWith(href)
                    ? 'bg-amber-500/10 text-amber-400 font-medium'
                    : 'text-cream-300 hover:text-cream-100 hover:bg-navy-700',
                ].join(' ')}
              >
                {label}
              </Link>
            ))}
          </nav>
        )}
      </header>
    </>
  )
}

function NavLink({ href, active, children }: {
  href: string
  active: boolean
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      className={[
        'relative px-3 py-1.5 rounded-lg text-sm transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400',
        active
          ? 'text-amber-400 font-medium bg-amber-500/10'
          : 'text-cream-300 hover:text-cream-100 hover:bg-navy-700',
      ].join(' ')}
      aria-current={active ? 'page' : undefined}
    >
      {children}
      {/* Underline ativo */}
      {active && (
        <span className="absolute bottom-0 left-3 right-3 h-0.5 rounded-full bg-amber-400" />
      )}
    </Link>
  )
}
