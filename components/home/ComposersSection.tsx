'use client'

import Link from 'next/link'
import Image from 'next/image'
import { SafeImage } from '@/components/ui/SafeImage'
import { useTranslation } from '@/lib/context/LanguageContext'
import { getPeriodColor, getPeriodLabel } from '@/lib/utils/periodColors'
import { Badge } from '@/components/ui/Badge'
import type { Composer } from '@/lib/types'

interface Props {
  composers: Composer[]
}

export function ComposersSection({ composers }: Props) {
  const { t } = useTranslation()

  return (
    <section>
      <div className="flex items-center justify-between mb-5">
        <h2
          className="text-2xl sm:text-3xl font-bold text-cream-100"
          style={{ fontFamily: 'var(--font-playfair, serif)' }}
        >
          {t('section_composers')}
        </h2>
        <Link
          href="/composers"
          className="text-sm text-amber-400 hover:text-amber-300 transition-colors flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
        >
          {t('section_composers_see_all')}
          <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" aria-hidden="true">
            <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" />
          </svg>
        </Link>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 sm:gap-4">
        {composers.map(composer => (
          <ComposerCard key={composer.id} composer={composer} t={t} />
        ))}
      </div>
    </section>
  )
}

function ComposerCard({ composer, t }: { composer: Composer; t: (k: any) => string }) {
  const period = (composer as any).periods
  const color = getPeriodColor(period?.name)
  const years = [composer.birth_year, composer.death_year].filter(Boolean).join(' – ')

  return (
    <Link
      href={`/composers/${composer.id}`}
      className="group relative flex flex-col items-center gap-2.5 rounded-2xl p-3 hover:bg-navy-700/50 active:bg-navy-700 transition-colors text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900"
    >
      {/* Avatar */}
      <SafeImage
        src={composer.image_url}
        alt={composer.name}
        fallbackText={composer.name}
        fallbackColor={color}
        fill
        containerClassName="h-16 w-16 sm:h-20 sm:w-20 rounded-full ring-2 ring-navy-600 group-hover:ring-amber-400/50 transition-all duration-200"
        className="object-cover transition-transform duration-500 group-hover:scale-110"
      />

      {/* Hover overlay - absolutely positioned over SafeImage */}
      <div className="absolute top-3 left-1/2 -translate-x-1/2 h-16 w-16 sm:h-20 sm:w-20 bg-navy-900/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-full z-10">
        <span className="text-[10px] font-semibold text-amber-400">{t('composer_see_works')} →</span>
      </div>

      {/* Info */}
      <div className="space-y-0.5 w-full min-w-0">
        <p className="text-xs sm:text-sm font-semibold text-cream-100 leading-tight group-hover:text-amber-300 transition-colors line-clamp-2">
          {composer.name}
        </p>
        {years && <p className="text-[10px] text-cream-400">{years}</p>}
        {period && (
          <Badge variant="period" color={color} className="text-[9px] sm:text-[10px] mt-0.5">
            {getPeriodLabel(period.name)}
          </Badge>
        )}
      </div>
    </Link>
  )
}
