'use client'

import { usePlayer } from '@/lib/context/PlayerContext'
import { formatDuration } from '@/lib/utils/formatDuration'
import { Badge } from '@/components/ui/Badge'
import Link from 'next/link'
import type { Work } from '@/lib/types'

interface WorkListClientProps {
  works: Work[]
}

export function WorkListClient({ works }: WorkListClientProps) {
  const { play, currentTrack, isPlaying, pause, resume } = usePlayer()

  const handlePlay = (work: Work) => {
    if (!work.audio_url) return
    if (currentTrack?.id === work.id) {
      isPlaying ? pause() : resume()
      return
    }
    play(work, works.filter(w => w.audio_url))
  }

  if (works.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center text-cream-400">
        <span className="text-3xl mb-3 opacity-40" aria-hidden="true">♩</span>
        <p className="text-sm">Nenhuma obra encontrada.</p>
      </div>
    )
  }

  return (
    <div className="space-y-0.5">
      {works.map((work, i) => {
        const isActive = currentTrack?.id === work.id
        const hasAudio = !!work.audio_url

        return (
          <div
            key={work.id}
            className={[
              'group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors',
              'active:bg-navy-700',
              isActive
                ? 'bg-amber-500/10 border border-amber-500/30'
                : 'hover:bg-navy-700/50 border border-transparent',
            ].join(' ')}
          >
            {/* Track number / play button */}
            <div className="w-7 text-center shrink-0">
              {hasAudio ? (
                <button
                  onClick={() => handlePlay(work)}
                  aria-label={isActive && isPlaying ? `Pausar ${work.title}` : `Reproduzir ${work.title}`}
                  className="w-7 h-7 flex items-center justify-center rounded-full text-xs transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 text-cream-400 group-hover:text-amber-400 hover:text-amber-300 active:scale-90"
                >
                  {isActive && isPlaying ? '⏸' : isActive ? '▶' : (
                    <>
                      <span className="group-hover:hidden text-cream-400 tabular-nums text-[11px]">{i + 1}</span>
                      <span className="hidden group-hover:inline text-amber-400">▶</span>
                    </>
                  )}
                </button>
              ) : (
                <span className="text-[11px] text-cream-400/50 tabular-nums">{i + 1}</span>
              )}
            </div>

            {/* Title & meta */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <Link
                  href={`/works/${work.id}`}
                  className={[
                    'text-sm font-medium truncate transition-colors',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded',
                    isActive ? 'text-amber-400' : 'text-cream-100 hover:text-amber-300',
                  ].join(' ')}
                >
                  {work.title}
                </Link>
                {work.catalogue_num && (
                  <span className="text-xs text-cream-400/60 shrink-0 hidden sm:inline">{work.catalogue_num}</span>
                )}
              </div>
              <div className="flex items-center gap-1.5 mt-0.5">
                {work.genre && (
                  <Badge variant="outline" className="text-xs">{work.genre}</Badge>
                )}
                {work.year && <span className="text-xs text-cream-400">{work.year}</span>}
              </div>
            </div>

            {/* Duration */}
            {work.duration ? (
              <span className="text-xs text-cream-400 shrink-0 tabular-nums">
                {formatDuration(work.duration)}
              </span>
            ) : null}

            {/* Source */}
            {work.source && (
              <span className="hidden lg:block text-[10px] text-cream-400/50 shrink-0 capitalize">
                {work.source.replace('_', ' ')}
              </span>
            )}
          </div>
        )
      })}
    </div>
  )
}
