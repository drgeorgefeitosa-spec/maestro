'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { Composer, Work } from '@/lib/types'
import { useTranslation } from '@/lib/context/LanguageContext'
import { getPeriodLabel } from '@/lib/utils/periodColors'

interface SearchResultsData {
  composers: Composer[]
  works: Work[]
  query: string
}

export function SearchBar() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResultsData | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const debounceRef = useRef<NodeJS.Timeout | undefined>(undefined)
  const router = useRouter()
  const { t } = useTranslation()

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const search = useCallback(async (q: string) => {
    if (!q.trim()) { setResults(null); return }
    setIsLoading(true)
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`)
      const data = await res.json()
      setResults(data)
      setIsOpen(true)
    } catch {
      setResults(null)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    clearTimeout(debounceRef.current)
    if (query.length < 2) { setResults(null); setIsOpen(false); return }
    debounceRef.current = setTimeout(() => search(query), 300)
    return () => clearTimeout(debounceRef.current)
  }, [query, search])

  // Fechar ao clicar fora
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setIsOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && query.trim()) {
      setIsOpen(false)
      router.push(`/search?q=${encodeURIComponent(query)}`)
    }
    if (e.key === 'Escape') setIsOpen(false)
  }

  const hasResults = results && (results.composers.length > 0 || results.works.length > 0)

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
          className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cream-400">
          <circle cx={11} cy={11} r={8} /><path d="m21 21-4.35-4.35" />
        </svg>
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onFocus={() => hasResults && setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={t('search_placeholder')}
          className="w-full rounded-lg border border-navy-600 bg-navy-800 pl-9 pr-3 py-2 text-sm text-cream-100 placeholder:text-cream-400/50 focus:outline-none focus:border-amber-500 transition-colors"
        />
        {isLoading && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
        )}
      </div>

      {isOpen && hasResults && (
        <div className="absolute top-full left-0 right-0 mt-1 rounded-lg border border-navy-600 bg-navy-800 shadow-xl overflow-hidden z-50 max-h-80 overflow-y-auto">
          {results!.composers.length > 0 && (
            <div>
              <div className="px-3 py-1.5 text-xs font-medium text-cream-400 bg-navy-900">{t('search_composers')}</div>
              {results!.composers.slice(0, 4).map(c => (
                <Link key={c.id} href={`/composers/${c.id}`}
                  onClick={() => { setIsOpen(false); setQuery('') }}
                  className="flex items-center gap-3 px-3 py-2 hover:bg-navy-700 transition-colors"
                >
                  <span className="text-amber-400 text-sm">♪</span>
                  <div>
                    <p className="text-sm text-cream-100">{c.name}</p>
                    <p className="text-xs text-cream-400">{getPeriodLabel(c.period?.name)} · {c.nationality}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
          {results!.works.length > 0 && (
            <div>
              <div className="px-3 py-1.5 text-xs font-medium text-cream-400 bg-navy-900">{t('search_works')}</div>
              {results!.works.slice(0, 4).map(w => (
                <Link key={w.id} href={`/works/${w.id}`}
                  onClick={() => { setIsOpen(false); setQuery('') }}
                  className="flex items-center gap-3 px-3 py-2 hover:bg-navy-700 transition-colors"
                >
                  <span className="text-cream-400 text-sm">♫</span>
                  <div>
                    <p className="text-sm text-cream-100">{w.title}</p>
                    <p className="text-xs text-cream-400">{w.composer?.name} · {w.genre ? t(`genre_${w.genre.toLowerCase()}` as any) : ''}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {isOpen && query.length >= 2 && !hasResults && !isLoading && (
        <div className="absolute top-full left-0 right-0 mt-1 rounded-lg border border-navy-600 bg-navy-800 shadow-xl p-4 text-center text-sm text-cream-400 z-50">
          {t('search_no_results')}
        </div>
      )}
    </div>
  )
}
