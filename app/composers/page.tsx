import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import Image from 'next/image'
import { getPeriodColor } from '@/lib/utils/periodColors'
import { Badge } from '@/components/ui/Badge'
import type { Metadata } from 'next'
import type { Composer } from '@/lib/types'

export const metadata: Metadata = { title: 'Compositores' }

interface PageProps {
  searchParams: Promise<{ period?: string }>
}

const FOCUS_RING = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900'

export default async function ComposersPage({ searchParams }: PageProps) {
  const { period } = await searchParams
  const supabase = await createClient()

  const [{ data: periods }, { data: composers }] = await Promise.all([
    supabase.from('periods').select('id, name, color_hex').order('start_year'),
    supabase
      .from('composers')
      .select('id, name, birth_year, death_year, nationality, image_url, periods(id, name, color_hex)')
      .order('birth_year'),
  ])

  const allComposers = (composers ?? []) as unknown as Composer[]
  const filtered = period
    ? allComposers.filter(c => (c as any).periods?.name === period)
    : allComposers

  return (
    <div className="mx-auto max-w-screen-xl px-4 py-8 sm:py-10">
      <div className="mb-8 space-y-4">
        <div className="flex items-baseline gap-3">
          <h1 className="text-2xl sm:text-3xl font-bold text-cream-100">Compositores</h1>
          <span className="text-sm font-medium text-cream-400">
            {filtered.length} {filtered.length === 1 ? 'resultado' : 'resultados'}
          </span>
        </div>

        {/* Period filter */}
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por período">
          <Link
            href="/composers"
            aria-pressed={!period}
            className={[
              'px-3 py-1.5 rounded-full text-sm transition-colors',
              FOCUS_RING,
              !period
                ? 'bg-amber-500 text-navy-950 font-semibold'
                : 'border border-navy-600 text-cream-300 hover:border-amber-500/70 hover:bg-navy-700/30 hover:text-cream-100',
            ].join(' ')}
          >
            Todos
          </Link>

          {(periods ?? []).map(p => {
            const isActive = period === p.name
            return (
              <Link
                key={p.id}
                href={`/composers?period=${encodeURIComponent(p.name)}`}
                aria-pressed={isActive}
                className={[
                  'px-3 py-1.5 rounded-full text-sm transition-all',
                  FOCUS_RING,
                  !isActive && 'border border-navy-600 text-cream-300 hover:text-cream-100 hover:bg-navy-700/30',
                ].join(' ')}
                style={isActive
                  ? { backgroundColor: p.color_hex + '22', color: p.color_hex, border: `1px solid ${p.color_hex}55`, fontWeight: 600 }
                  : undefined
                }
              >
                {p.name}
              </Link>
            )
          })}
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center space-y-3 text-cream-400">
          <span className="text-4xl opacity-30" aria-hidden="true">♩</span>
          <p className="text-base font-medium text-cream-300">Nenhum compositor encontrado</p>
          {period && (
            <p className="text-sm">
              Tente outro período ou{' '}
              <Link href="/composers" className="text-amber-400 hover:text-amber-300 underline">
                veja todos
              </Link>
            </p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-5">
          {filtered.map(composer => {
            const p = (composer as any).periods
            const color = getPeriodColor(p?.name)
            return (
              <Link
                key={composer.id}
                href={`/composers/${composer.id}`}
                className={[
                  'group flex flex-col items-center gap-3 rounded-xl p-3 sm:p-4',
                  'hover:bg-navy-700/50 active:bg-navy-700 transition-colors text-center',
                  FOCUS_RING,
                ].join(' ')}
              >
                {/* Avatar */}
                <div className="relative h-16 w-16 sm:h-20 sm:w-20 overflow-hidden rounded-full ring-2 ring-navy-600 group-hover:ring-amber-500 transition-colors duration-200">
                  {composer.image_url ? (
                    <Image
                      src={composer.image_url}
                      alt={composer.name}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div
                      className="h-full w-full flex items-center justify-center text-2xl font-bold text-cream-100 select-none"
                      style={{ background: `${color}33` }}
                      aria-hidden="true"
                    >
                      {composer.name.charAt(0)}
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="space-y-1 w-full">
                  <p className="text-xs sm:text-sm font-semibold text-cream-100 leading-tight group-hover:text-amber-300 transition-colors line-clamp-2">
                    {composer.name}
                  </p>
                  <p className="text-xs text-cream-400">
                    {composer.birth_year}
                    {composer.death_year ? ` — ${composer.death_year}` : ''}
                  </p>
                  {p && (
                    <Badge variant="period" color={color} className="text-[10px]">
                      {p.name}
                    </Badge>
                  )}
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
