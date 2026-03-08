'use client'

import Link from 'next/link'
import { useTranslation } from '@/lib/context/LanguageContext'
import { formatDuration } from '@/lib/utils/formatDuration'
import { Badge } from '@/components/ui/Badge'
import { GENRES } from '@/lib/types'

interface Props {
  works: any[]
  activeGenre?: string
}

export function WorksListUI({ works, activeGenre }: Props) {
  const { t } = useTranslation()

  return (
    <div className="mx-auto max-w-screen-xl px-4 py-10">
      <div className="mb-8 space-y-4">
        <div className="flex items-baseline gap-3">
          <h1
            className="text-2xl sm:text-3xl font-bold text-cream-100"
            style={{ fontFamily: 'var(--font-playfair, serif)' }}
          >
            {t('nav_works')}
          </h1>
          <span className="text-sm text-cream-400">
            {works.length} {t('works_total')}
          </span>
        </div>

        {/* Genre filter */}
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por género">
          <Link
            href="/works"
            aria-pressed={!activeGenre}
            className={[
              'px-3 py-1.5 rounded-full text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400',
              !activeGenre
                ? 'bg-amber-400 text-navy-900 font-semibold'
                : 'border border-navy-600 text-cream-300 hover:border-amber-400/70 hover:bg-navy-700/30',
            ].join(' ')}
          >
            {t('filter_all')}
          </Link>
          {GENRES.map(g => (
            <Link
              key={g}
              href={`/works?genre=${encodeURIComponent(g)}`}
              aria-pressed={activeGenre === g}
              className={[
                'px-3 py-1.5 rounded-full text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400',
                activeGenre === g
                  ? 'bg-amber-400 text-navy-900 font-semibold'
                  : 'border border-navy-600 text-cream-300 hover:border-amber-400/70 hover:bg-navy-700/30',
              ].join(' ')}
            >
              {t(`genre_${g.toLowerCase()}` as any)}
            </Link>
          ))}
        </div>
      </div>

      {works.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-cream-400 space-y-3">
          <span className="text-4xl opacity-30" aria-hidden="true">♩</span>
          <p>{t('search_no_results')}</p>
        </div>
      ) : (
        <div className="space-y-1">
          {works.map((work, i) => {
            const c = work.composers
            return (
              <Link key={work.id} href={`/works/${work.id}`}
                className="group flex items-center gap-4 rounded-lg px-3 py-2.5 hover:bg-navy-700/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400">
                <span className="w-8 text-xs text-cream-400 text-right tabular-nums shrink-0">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-cream-100 truncate group-hover:text-amber-300 transition-colors">
                    {work.title}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    {c && <span className="text-xs text-cream-400">{c.name}</span>}
                    {work.catalogue_num && <span className="text-xs text-cream-400/60">· {work.catalogue_num}</span>}
                  </div>
                </div>
                {work.genre && <Badge variant="outline" className="hidden md:flex text-[10px]">{t(`genre_${work.genre.toLowerCase()}` as any)}</Badge>}
                {work.year && <span className="text-xs text-cream-400 shrink-0">{work.year}</span>}
                {work.duration && <span className="text-xs text-cream-400 shrink-0 tabular-nums">{formatDuration(work.duration)}</span>}
                {work.audio_url && <span className="text-amber-400 text-xs shrink-0">▶</span>}
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
