'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { SearchBar } from '@/components/search/SearchBar'
import { useTranslation } from '@/lib/context/LanguageContext'

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [langOpen, setLangOpen] = useState(false)
  const pathname = usePathname()
  const { lang, setLang, t } = useTranslation()

  const NAV_LINKS = [
    { href: '/composers', key: 'nav_composers' as const, exact: false },
    { href: '/works',     key: 'nav_works'     as const, exact: false },
    { href: '/composers', key: 'nav_periods'   as const, exact: false },
    { href: '/explore',   key: 'nav_explore'   as const, exact: false },
    { href: '/explore',   key: 'nav_influences'as const, exact: false },
    { href: '/timeline',  key: 'nav_timeline'  as const, exact: false },
    { href: '/map',       key: 'nav_map'       as const, exact: false },
  ]

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:rounded-lg focus:bg-amber-400 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-navy-900 focus:outline-none"
      >
        {t('nav_skip')}
      </a>

      <header className="sticky top-0 z-40 border-b border-navy-700 bg-navy-900/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-screen-xl items-center gap-3 px-4 py-3">

          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2 shrink-0 hover:opacity-80 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
          >
            <span className="text-xl text-amber-400" aria-hidden="true">♩</span>
            <span className="text-base font-bold tracking-tight text-cream-100" style={{ fontFamily: 'var(--font-playfair, serif)' }}>
              Maestro
            </span>
          </Link>

          {/* Nav — desktop */}
          <nav className="hidden lg:flex items-center gap-0.5 flex-1" aria-label="Navegação principal">
            {NAV_LINKS.map(({ href, key }) => (
              <NavLink key={key} href={href} active={pathname.startsWith(href)}>
                {t(key)}
              </NavLink>
            ))}
          </nav>

          {/* Search */}
          <div className="flex-1 lg:flex-none max-w-xs sm:max-w-sm lg:w-56">
            <SearchBar />
          </div>

          {/* Language switcher */}
          <div className="relative hidden sm:block">
            <button
              onClick={() => setLangOpen(v => !v)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm text-cream-400 hover:text-cream-100 hover:bg-navy-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              aria-label="Mudar idioma"
              aria-expanded={langOpen}
            >
              <span>{lang === 'pt' ? '🇧🇷' : '🇺🇸'}</span>
              <span className="font-medium">{lang.toUpperCase()}</span>
              <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 opacity-60" aria-hidden="true">
                <path fillRule="evenodd" d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z" clipRule="evenodd"/>
              </svg>
            </button>

            {langOpen && (
              <div className="absolute right-0 top-full mt-1 w-40 rounded-xl border border-navy-600 bg-navy-800 shadow-xl py-1 animate-fade-in z-50">
                {(['pt', 'en'] as const).map(l => (
                  <button
                    key={l}
                    onClick={() => { setLang(l); setLangOpen(false) }}
                    className={[
                      'w-full flex items-center gap-2.5 px-3 py-2 text-sm transition-colors',
                      lang === l
                        ? 'text-amber-400 bg-amber-500/10 font-medium'
                        : 'text-cream-300 hover:text-cream-100 hover:bg-navy-700',
                    ].join(' ')}
                  >
                    <span>{l === 'pt' ? '🇧🇷' : '🇺🇸'}</span>
                    <span>{l === 'pt' ? 'Português' : 'English'}</span>
                    {lang === l && (
                      <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 ml-auto" aria-hidden="true">
                        <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z" clipRule="evenodd"/>
                      </svg>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Hamburger — mobile */}
          <button
            onClick={() => setMobileOpen(v => !v)}
            aria-label={mobileOpen ? t('nav_close_menu') : t('nav_open_menu')}
            aria-expanded={mobileOpen}
            className="lg:hidden shrink-0 p-2 rounded-lg text-cream-300 hover:text-cream-100 hover:bg-navy-700 active:bg-navy-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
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
            className="lg:hidden border-t border-navy-700 bg-navy-900 px-4 py-3 space-y-1 animate-fade-in"
            aria-label="Menu mobile"
          >
            {NAV_LINKS.map(({ href, key }) => (
              <Link
                key={key}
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
                {t(key)}
              </Link>
            ))}
            <div className="pt-2 border-t border-navy-700 flex gap-2">
              {(['pt', 'en'] as const).map(l => (
                <button
                  key={l}
                  onClick={() => { setLang(l); setMobileOpen(false) }}
                  className={[
                    'flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm transition-colors',
                    lang === l
                      ? 'bg-amber-500/10 text-amber-400 font-medium'
                      : 'text-cream-400 hover:text-cream-100 hover:bg-navy-700',
                  ].join(' ')}
                >
                  <span>{l === 'pt' ? '🇧🇷' : '🇺🇸'}</span>
                  <span>{l === 'pt' ? 'PT' : 'EN'}</span>
                </button>
              ))}
            </div>
          </nav>
        )}
      </header>

      {langOpen && (
        <div className="fixed inset-0 z-30" onClick={() => setLangOpen(false)} aria-hidden="true" />
      )}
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
        'relative px-2.5 py-1.5 rounded-lg text-sm transition-colors whitespace-nowrap',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400',
        active
          ? 'text-amber-400 font-medium bg-amber-500/10'
          : 'text-cream-400 hover:text-cream-100 hover:bg-navy-700',
      ].join(' ')}
      aria-current={active ? 'page' : undefined}
    >
      {children}
      {active && (
        <span className="absolute bottom-0 left-2.5 right-2.5 h-0.5 rounded-full bg-amber-400" />
      )}
    </Link>
  )
}
