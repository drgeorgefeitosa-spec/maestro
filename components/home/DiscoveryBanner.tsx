'use client'

import { useState } from 'react'
import { useTranslation } from '@/lib/context/LanguageContext'

export function DiscoveryBanner() {
  const [dismissed, setDismissed] = useState(false)
  const { t } = useTranslation()

  if (dismissed) return null

  return (
    <div className="relative bg-amber-400/10 border-b border-amber-400/20">
      <div className="mx-auto max-w-screen-xl px-4 py-2.5 flex items-center justify-center gap-3 text-sm">
        <p className="text-cream-100 font-medium">{t('banner_text')}</p>
        <a
          href="#comece-ouvir"
          className="shrink-0 rounded-full bg-amber-400 hover:bg-amber-300 active:bg-amber-500 text-navy-900 font-semibold px-3.5 py-1 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900"
        >
          {t('banner_cta')}
        </a>
        <button
          onClick={() => setDismissed(true)}
          aria-label="Fechar"
          className="absolute right-4 top-1/2 -translate-y-1/2 text-cream-400 hover:text-cream-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" aria-hidden="true">
            <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z"/>
          </svg>
        </button>
      </div>
    </div>
  )
}
