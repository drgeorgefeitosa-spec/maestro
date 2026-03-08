'use client'

import { usePlayer } from '@/lib/context/PlayerContext'
import type { Work } from '@/lib/types'

interface PlayButtonProps {
  work: Work
}

export function PlayButton({ work }: PlayButtonProps) {
  const { play, pause, resume, currentTrack, isPlaying } = usePlayer()
  const isActive = currentTrack?.id === work.id

  if (!work.audio_url) {
    return (
      <div className="inline-flex items-center gap-2 rounded-lg border border-navy-600 bg-navy-800/50 px-4 py-2.5 text-sm text-cream-400">
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 opacity-40" aria-hidden="true">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
        </svg>
        Gravação não disponível
      </div>
    )
  }

  const handleClick = () => {
    if (isActive) {
      isPlaying ? pause() : resume()
    } else {
      play(work)
    }
  }

  return (
    <button
      onClick={handleClick}
      aria-label={isActive && isPlaying ? 'Pausar' : 'Reproduzir'}
      className="inline-flex items-center gap-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 active:bg-amber-600 active:scale-95 text-navy-950 font-semibold px-5 py-3 text-sm sm:text-base sm:px-6 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900"
    >
      {isActive && isPlaying ? (
        <>
          <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" aria-hidden="true">
            <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
          </svg>
          Pausar
        </>
      ) : (
        <>
          <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" aria-hidden="true">
            <path d="M8 5v14l11-7z"/>
          </svg>
          Ouvir
        </>
      )}
    </button>
  )
}
