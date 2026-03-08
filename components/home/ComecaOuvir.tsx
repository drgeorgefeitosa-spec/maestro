'use client'

import Link from 'next/link'
import Image from 'next/image'
import { SafeImage } from '@/components/ui/SafeImage'
import { useTranslation } from '@/lib/context/LanguageContext'
import { usePlayer } from '@/lib/context/PlayerContext'
import type { Work, Composer } from '@/lib/types'

interface Props {
  works: Work[]
  composers?: Composer[]
}

// Obras curadas para exibição mesmo sem match no DB
const CURATED_FALLBACK = [
  { num: '01', title: 'Moonlight Sonata', composer: 'Ludwig van Beethoven' },
  { num: '02', title: 'Clair de Lune', composer: 'Claude Debussy' },
  { num: '03', title: 'Air on the G String', composer: 'Johann Sebastian Bach' },
  { num: '04', title: 'Eine kleine Nachtmusik', composer: 'Wolfgang Amadeus Mozart' },
  { num: '05', title: 'Spring (The Four Seasons)', composer: 'Antonio Vivaldi' },
  { num: '06', title: 'Swan Lake', composer: 'Pyotr Ilyich Tchaikovsky' },
  { num: '07', title: 'Nocturne Op.9 No.2', composer: 'Frédéric Chopin' },
  { num: '08', title: 'Gymnopédie No.1', composer: 'Erik Satie', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/be/Erik_Satie.jpg/400px-Erik_Satie.jpg' },
  { num: '09', title: 'Boléro', composer: 'Maurice Ravel', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d3/Maurice_Ravel_1912.jpg/400px-Maurice_Ravel_1912.jpg' },
  { num: '10', title: 'Canon in D', composer: 'Johann Pachelbel', image: 'https://upload.wikimedia.org/wikipedia/commons/4/4b/Pachelbel_Johann.jpg' },
]

export function ComecaOuvir({ works, composers = [] }: Props) {
  const { t } = useTranslation()
  const { play, pause, resume, currentTrack, isPlaying } = usePlayer()

  // Merge DB works with fallback list by title matching
  const items = CURATED_FALLBACK.map((fb) => ({
    ...fb,
    dbWork: works.find(w => w.title.toLowerCase().includes(fb.title.toLowerCase())) ?? null,
  }))

  return (
    <section id="comece-ouvir">
      <div className="mb-5">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xl">🎧</span>
          <h2
            className="text-2xl sm:text-3xl font-bold text-cream-100"
            style={{ fontFamily: 'var(--font-playfair, serif)' }}
          >
            {t('section_start_here')}
          </h2>
        </div>
        <p className="text-sm text-cream-400 max-w-2xl">{t('section_start_here_desc')}</p>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-4 scroll-smooth-x snap-x snap-mandatory -mx-4 px-4 scrollbar-hide">
        {items.map((fb) => {
          const { num, title, composer, dbWork } = fb
          const isActive = currentTrack?.id === dbWork?.id
          const canPlay = !!dbWork?.audio_url

          const handlePlay = () => {
            if (!dbWork) return
            if (isActive) {
              isPlaying ? pause() : resume()
            } else {
              play(dbWork)
            }
          }

          // Robust composer name lookup
          const composerFromWork = (dbWork as any)?.composers?.name || (dbWork as any)?.composer?.name
          const composerName = composerFromWork || composer
          const composerInitial = composerName.charAt(0).toUpperCase()

          // Robust image lookup sequence:
          // 1. Join from database work
          // 2. Search in conductors/composers list
          // 3. Manual fallback from curated list
          const imageUrl = (dbWork as any)?.composers?.image_url ||
            (dbWork as any)?.composer?.image_url ||
            composers.find(c => c.name.toLowerCase().includes(composer.toLowerCase()))?.image_url ||
            (fb as any).image

          return (
            <div
              key={num}
              className="group snap-start shrink-0 w-40 sm:w-44 flex flex-col rounded-2xl border border-navy-700 bg-navy-800/50 overflow-hidden hover:border-amber-400/40 transition-all duration-300"
            >
              {/* Artwork Container */}
              <div className="relative h-40 sm:h-44 bg-navy-700/50 flex items-center justify-center overflow-hidden">
                <SafeImage
                  src={imageUrl}
                  alt={composerName}
                  fallbackText={composerInitial}
                  fallbackColor="#F5B942"
                  fill
                  className="object-cover brightness-[0.9] transition-all duration-700 group-hover:scale-110 group-hover:brightness-100"
                  style={{ objectPosition: 'center 10%' }}
                  sizes="(max-width: 640px) 160px, 176px"
                />
                {!imageUrl && (
                  <div className="absolute inset-0 bg-navy-800" />
                )}
                {imageUrl && (
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-900/80 via-transparent to-transparent opacity-60 pointer-events-none" />
                )}

                {/* Index Badge */}
                <div className="absolute top-2 left-2 z-20">
                  <span className="text-[10px] font-bold text-amber-400/80 bg-navy-900/60 px-1.5 py-0.5 rounded backdrop-blur-sm tabular-nums">
                    {num}
                  </span>
                </div>

                {/* Play overlay */}
                <button
                  onClick={handlePlay}
                  disabled={!canPlay}
                  aria-label={isActive && isPlaying ? t('player_pause') : t('player_play')}
                  className={[
                    'absolute inset-0 flex items-center justify-center transition-all duration-300 z-30',
                    canPlay ? 'cursor-pointer' : 'cursor-default',
                    isActive ? 'opacity-100 bg-navy-900/20' : 'opacity-0 group-hover:opacity-100 group-hover:bg-navy-900/40',
                  ].join(' ')}
                >
                  <div
                    className={[
                      'w-12 h-12 rounded-full flex items-center justify-center shadow-2xl transition-all duration-200 backdrop-blur-sm',
                      canPlay
                        ? 'bg-amber-400 text-navy-900 hover:scale-110 active:scale-95'
                        : 'bg-navy-700/80 text-cream-400/40',
                    ].join(' ')}
                  >
                    {isActive && isPlaying ? (
                      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" aria-hidden="true">
                        <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 ml-1" aria-hidden="true">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    )}
                  </div>
                </button>
              </div>

              {/* Info Card */}
              <div className="p-3.5 flex-1 flex flex-col gap-1 bg-gradient-to-b from-navy-800/80 to-navy-900/80">
                <div className="min-h-[2rem]">
                  {dbWork ? (
                    <Link href={`/works/${dbWork.id}`} className="hover:text-amber-400 transition-colors">
                      <p className="text-xs font-bold text-cream-100 leading-tight line-clamp-2">{title}</p>
                    </Link>
                  ) : (
                    <p className="text-xs font-bold text-cream-100 leading-tight line-clamp-2">{title}</p>
                  )}
                </div>

                <p className="text-[10px] font-medium text-cream-400/80 truncate">{composerName}</p>

                <div className="mt-auto pt-2 flex items-center justify-between">
                  {!canPlay ? (
                    <span className="text-[9px] font-semibold text-navy-400 uppercase tracking-wider">
                      Audio em breve
                    </span>
                  ) : (
                    <span className="text-[9px] font-semibold text-emerald-400/80 uppercase tracking-wider flex items-center gap-1">
                      <span className="w-1 h-1 rounded-full bg-emerald-400 animate-pulse" />
                      Ouvir agora
                    </span>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
