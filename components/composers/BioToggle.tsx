'use client'

import { useState } from 'react'

interface BioToggleProps {
  bioPt: string | null
  bioEn: string | null
}

export function BioToggle({ bioPt, bioEn }: BioToggleProps) {
  const [showEn, setShowEn] = useState(false)

  const bio = showEn ? bioEn : (bioPt ?? bioEn)
  if (!bio) return null

  return (
    <div className="space-y-2">
      <p className="max-w-2xl text-sm sm:text-base text-cream-300 leading-relaxed">
        {bio}
      </p>
      {bioPt && bioEn && (
        <button
          onClick={() => setShowEn(v => !v)}
          className="text-xs text-cream-400 hover:text-amber-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
        >
          {showEn ? '🇧🇷 Ver em Português' : '🇬🇧 Read in English'}
        </button>
      )}
    </div>
  )
}
