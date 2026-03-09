'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useTranslation } from '@/lib/context/LanguageContext'
import { PERIOD_COLORS } from '@/lib/utils/periodColors'

const PERIODS = [
  { key: 'Medieval', dbName: 'Medieval', labelKey: 'period_medieval' as const, descKey: 'period_medieval_desc' as const },
  { key: 'Renaissance', dbName: 'Renaissance', labelKey: 'period_renaissance' as const, descKey: 'period_renaissance_desc' as const },
  { key: 'Baroque', dbName: 'Baroque', labelKey: 'period_baroque' as const, descKey: 'period_baroque_desc' as const },
  { key: 'Classical', dbName: 'Classical', labelKey: 'period_classical' as const, descKey: 'period_classical_desc' as const },
  { key: 'Romantic', dbName: 'Romantic', labelKey: 'period_romantic' as const, descKey: 'period_romantic_desc' as const },
  { key: 'Modern', dbName: 'Modern', labelKey: 'period_modern' as const, descKey: 'period_modern_desc' as const },
  { key: 'Contemporary', dbName: 'Contemporary', labelKey: 'period_contemporary' as const, descKey: 'period_contemporary_desc' as const },
]

export function PeriodsSection() {
  const { t } = useTranslation()

  return (
    <section>
      <h2
        className="text-2xl sm:text-3xl font-bold text-cream-100 mb-6"
        style={{ fontFamily: 'var(--font-playfair, serif)' }}
      >
        {t('section_periods')}
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
        {PERIODS.map(({ key, dbName, labelKey, descKey }) => {
          const color = PERIOD_COLORS[key] ?? '#4b5563'
          return (
            <Link
              key={key}
              href={`/composers?period=${encodeURIComponent(dbName)}`}
              className="group relative flex flex-col justify-end overflow-hidden rounded-2xl p-3 sm:p-4 min-h-[110px] sm:min-h-[140px] transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              style={{
                backgroundColor: `${color}15`,
                border: `1px solid ${color}40`
              }}
            >
              {/* Animated Background Glow */}
              <div
                className="absolute inset-x-0 bottom-0 h-2/3 opacity-20 group-hover:opacity-40 transition-opacity duration-500"
                style={{ background: `linear-gradient(to top, ${color}, transparent)` }}
              />

              {/* Decorative circle */}
              <div
                className="absolute -top-4 -right-4 w-16 h-16 rounded-full blur-2xl opacity-10 group-hover:opacity-30 transition-all duration-500"
                style={{ backgroundColor: color }}
              />

              {/* Content */}
              <div className="relative z-10">
                <p
                  className="font-bold text-base sm:text-lg leading-tight transition-colors duration-300"
                  style={{ color }}
                >
                  {t(labelKey as any)}
                </p>
                <p className="text-[10px] sm:text-xs text-cream-300 mt-1 leading-tight line-clamp-2 opacity-60 group-hover:opacity-100 transition-opacity duration-300">
                  {t(descKey as any)}
                </p>
              </div>

              {/* Inner Border on Hover */}
              <div
                className="absolute inset-0 border border-transparent group-hover:border-amber-400/20 rounded-2xl transition-colors duration-300"
              />
            </Link>
          )
        })}
      </div>
    </section>
  )
}
