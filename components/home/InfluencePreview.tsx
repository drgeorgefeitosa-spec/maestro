'use client'

import Link from 'next/link'
import { useTranslation } from '@/lib/context/LanguageContext'

const CHAIN = [
  { name: 'J.S. Bach',    period: 'Baroque',   color: '#7c3aed' },
  { name: 'W.A. Mozart',  period: 'Classical',  color: '#1d4ed8' },
  { name: 'Beethoven',    period: 'Classical',  color: '#1d4ed8' },
  { name: 'Brahms',       period: 'Romantic',   color: '#b91c1c' },
]

export function InfluencePreview() {
  const { t } = useTranslation()

  return (
    <section className="rounded-2xl border border-navy-700 bg-navy-800/60 p-6 sm:p-8">
      <h2
        className="text-2xl sm:text-3xl font-bold text-cream-100 mb-2"
        style={{ fontFamily: 'var(--font-playfair, serif)' }}
      >
        {t('section_influence')}
      </h2>
      <p className="text-sm text-cream-400 mb-8 max-w-xl">
        {t('section_influence_desc')}
      </p>

      {/* Chain visual */}
      <div className="flex items-center gap-2 sm:gap-4 flex-wrap mb-8">
        {CHAIN.map((node, i) => (
          <div key={node.name} className="flex items-center gap-2 sm:gap-4">
            <div className="flex flex-col items-center gap-2">
              <div
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center font-bold text-sm text-white shadow-lg"
                style={{ background: `${node.color}33`, border: `2px solid ${node.color}66` }}
              >
                <span style={{ color: node.color }}>{node.name.charAt(0)}</span>
              </div>
              <span className="text-[10px] sm:text-xs text-cream-300 font-medium text-center leading-tight max-w-[60px] sm:max-w-none">
                {node.name}
              </span>
            </div>
            {i < CHAIN.length - 1 && (
              <svg
                viewBox="0 0 24 12"
                className="w-6 h-3 sm:w-8 sm:h-4 shrink-0"
                aria-hidden="true"
              >
                <path d="M0 6 L18 6 M14 2 L22 6 L14 10" stroke="#F5B942" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            )}
          </div>
        ))}
      </div>

      <Link
        href="/explore"
        className="inline-flex items-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-300 active:bg-amber-500 active:scale-95 text-navy-900 font-semibold px-5 py-2.5 text-sm transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900"
      >
        <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" aria-hidden="true">
          <path fillRule="evenodd" d="M10 1a4.5 4.5 0 0 0-4.5 4.5V9H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-.5V5.5A4.5 4.5 0 0 0 10 1Zm3 8V5.5a3 3 0 1 0-6 0V9h6Z" clipRule="evenodd"/>
        </svg>
        {t('section_influence_cta')}
      </Link>
    </section>
  )
}
