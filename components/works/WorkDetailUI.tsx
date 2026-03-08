'use client'

import Link from 'next/link'
import { formatDuration } from '@/lib/utils/formatDuration'
import { Badge } from '@/components/ui/Badge'
import { PlayButton } from '@/components/works/PlayButton'
import { useTranslation } from '@/lib/context/LanguageContext'
import type { Work } from '@/lib/types'

interface Props {
  work: any
  related: any[]
}

export function WorkDetailUI({ work, related }: Props) {
  const { t, lang } = useTranslation()
  const composer = work.composers ?? work.composer
  const workWithComposer = { ...work, composer } as unknown as Work

  return (
    <div className="mx-auto max-w-screen-xl px-4 py-10">
      <div className="max-w-2xl space-y-6">
        {/* Breadcrumb */}
        {composer && (
          <nav className="text-sm text-cream-400">
            <Link href="/composers" className="hover:text-amber-400 transition-colors">
              {t('nav_composers')}
            </Link>
            {' · '}
            <Link href={`/composers/${composer.id}`} className="hover:text-amber-400 transition-colors">
              {composer.name}
            </Link>
          </nav>
        )}

        {/* Título e controles */}
        <div className="space-y-3">
          {work.genre && <Badge variant="outline">{t(`genre_${work.genre.toLowerCase()}` as any)}</Badge>}
          <h1
            className="text-3xl sm:text-4xl font-bold text-cream-100 leading-tight"
            style={{ fontFamily: 'var(--font-playfair, serif)' }}
          >
            {work.title}
          </h1>
          <div className="flex flex-wrap gap-4 text-sm text-cream-400">
            {composer && (
              <Link href={`/composers/${composer.id}`} className="hover:text-amber-400 transition-colors font-medium">
                {composer.name}
              </Link>
            )}
            {work.year && <span>{work.year}</span>}
            {work.catalogue_num && <span>{work.catalogue_num}</span>}
            {work.key_signature && <span>{work.key_signature}</span>}
            {work.duration && <span>{formatDuration(work.duration)}</span>}
          </div>
        </div>

        {/* Player */}
        <PlayButton work={workWithComposer} />

        {/* Fonte do áudio */}
        {work.source && (
          <p className="text-xs text-cream-400">
            {t('work_recording')}: <span className="capitalize font-medium text-cream-300">{t(`source_${work.source.toLowerCase()}` as any)}</span>
            {' · '}{t('work_public_domain')}
          </p>
        )}

        {/* Descrição */}
        {(work.description || work.description_pt) && (
          <p className="text-cream-300 leading-relaxed">
            {lang === 'pt' && work.description_pt ? work.description_pt : work.description}
          </p>
        )}

        {/* Instrumentação */}
        {work.instrumentation && work.instrumentation.length > 0 && (
          <div>
            <p className="text-xs font-medium text-cream-400 uppercase tracking-wider mb-2">
              {t('work_instrumentation')}
            </p>
            <div className="flex flex-wrap gap-2">
              {work.instrumentation.map((instr: string) => (
                <Badge key={instr} variant="outline" className="capitalize">{instr}</Badge>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Obras relacionadas */}
      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-bold text-cream-100 mb-4">{t('work_related_genre')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {related.map((w: any) => (
              <Link key={w.id} href={`/works/${w.id}`}
                className="rounded-xl border border-navy-700 bg-navy-800 p-4 hover:border-amber-500/50 transition-all">
                <p className="text-sm font-medium text-cream-100 line-clamp-2 hover:text-amber-300 transition-colors">
                  {w.title}
                </p>
                {w.composers && (
                  <p className="text-xs text-cream-400 mt-1">{w.composers.name}</p>
                )}
                <span className="text-amber-400 text-xs mt-2 block">{t('work_listen')}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
