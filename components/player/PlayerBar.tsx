'use client'

import { usePlayer } from '@/lib/context/PlayerContext'
import { formatDuration } from '@/lib/utils/formatDuration'
import Link from 'next/link'
import Image from 'next/image'
import { SafeImage } from '@/components/ui/SafeImage'

// Classes reutilizáveis para botões do player
const PLAYER_BTN = 'text-cream-400 hover:text-cream-100 active:text-cream-100 p-2.5 rounded-full hover:bg-navy-700 active:bg-navy-600 active:scale-95 transition-all duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400'

export function PlayerBar() {
  const {
    currentTrack, isPlaying, currentTime, duration,
    volume, isMuted, pause, resume, seek, next, prev,
    setVolume, toggleMute,
  } = usePlayer()

  if (!currentTrack) return null

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-navy-700 bg-navy-900/95 backdrop-blur-md player-bar-safe">
      <div className="mx-auto flex max-w-screen-xl items-center gap-2 sm:gap-4 px-3 sm:px-4 py-2 sm:py-3">

        {/* Now Playing */}
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="h-10 w-10 shrink-0 rounded bg-navy-700 overflow-hidden">
            <SafeImage
              src={currentTrack.composer?.image_url}
              alt={currentTrack.composer?.name || ''}
              fallbackText={currentTrack.composer?.name?.charAt(0) || '♪'}
              fallbackColor="#F5B942"
              width={40}
              height={40}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs sm:text-sm font-medium text-cream-100 max-w-[110px] sm:max-w-none">
              {currentTrack.title}
            </p>
            {currentTrack.composer && (
              <Link
                href={`/composers/${currentTrack.composer_id}`}
                className="truncate text-xs text-cream-400 hover:text-amber-400 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-400 rounded"
              >
                {currentTrack.composer.name}
              </Link>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
          <div className="flex items-center gap-2">

            {/* Prev */}
            <button
              onClick={prev}
              aria-label="Faixa anterior"
              className={PLAYER_BTN}
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4" aria-hidden="true">
                <path d="M6 6h2v12H6zm3.5 6 8.5 6V6z" />
              </svg>
            </button>

            {/* Play/Pause */}
            <button
              onClick={isPlaying ? pause : resume}
              aria-label={isPlaying ? 'Pausar' : 'Reproduzir'}
              className="w-9 h-9 rounded-full bg-amber-500 hover:bg-amber-400 active:bg-amber-600 active:scale-95 text-navy-950 flex items-center justify-center transition-all duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900"
            >
              {isPlaying ? (
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" aria-hidden="true">
                  <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 ml-0.5" aria-hidden="true">
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </button>

            {/* Next */}
            <button
              onClick={next}
              aria-label="Próxima faixa"
              className={PLAYER_BTN}
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4" aria-hidden="true">
                <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
              </svg>
            </button>
          </div>

          {/* Progress */}
          <div className="flex items-center gap-1.5 sm:gap-2 w-36 sm:w-56 md:w-72">
            <span className="text-xs text-cream-400 tabular-nums w-8 text-right">
              {formatDuration(currentTime)}
            </span>

            {/* Seek bar — aumentada para 8px no hover para facilitar clique */}
            <div
              role="progressbar"
              aria-label="Progresso da faixa"
              aria-valuenow={Math.round(progress)}
              aria-valuemin={0}
              aria-valuemax={100}
              className="relative flex-1 h-1 group-hover:h-1.5 rounded-full bg-navy-600 cursor-pointer group"
              onClick={e => {
                const rect = e.currentTarget.getBoundingClientRect()
                seek((e.clientX - rect.left) / rect.width * duration)
              }}
            >
              {/* Track preenchido */}
              <div
                className="h-full rounded-full bg-amber-500 transition-[width] duration-100"
                style={{ width: `${progress}%` }}
              />
              {/* Hover — expande altura para 6px */}
              <div className="absolute inset-0 -top-1 -bottom-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>

            <span className="text-xs text-cream-400 tabular-nums w-8">
              {duration > 0 ? formatDuration(duration) : '—'}
            </span>
          </div>
        </div>

        {/* Volume (desktop) + mute (mobile) */}
        <div className="flex items-center gap-2 flex-1 justify-end">
          <button
            onClick={toggleMute}
            aria-label={isMuted || volume === 0 ? 'Ativar som' : 'Silenciar'}
            className={PLAYER_BTN}
          >
            {isMuted || volume === 0 ? (
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4" aria-hidden="true">
                <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3 3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4 9.91 6.09 12 8.18V4z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4" aria-hidden="true">
                <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z" />
              </svg>
            )}
          </button>
          <input
            type="range"
            min={0} max={1} step={0.01}
            value={isMuted ? 0 : volume}
            onChange={e => setVolume(parseFloat(e.target.value))}
            aria-label="Volume"
            className="hidden md:block w-20 h-1 cursor-pointer accent-amber-500"
          />
        </div>
      </div>
    </div>
  )
}
