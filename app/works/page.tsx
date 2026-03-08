import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { formatDuration } from '@/lib/utils/formatDuration'
import { Badge } from '@/components/ui/Badge'
import { GENRES } from '@/lib/types'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Obras' }

interface PageProps {
  searchParams: Promise<{ genre?: string; composer?: string }>
}

export default async function WorksPage({ searchParams }: PageProps) {
  const { genre, composer: composerName } = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from('works')
    .select('id, title, year, genre, duration, audio_url, catalogue_num, composer_id, composers(id, name)')
    .order('year')
    .limit(200)

  if (genre) query = query.eq('genre', genre)

  const { data: works } = await query

  return (
    <div className="mx-auto max-w-screen-xl px-4 py-10">
      <div className="mb-8 space-y-4">
        <h1 className="text-3xl font-bold text-cream-100">Obras</h1>
        <p className="text-cream-400">{works?.length ?? 0} obras</p>

        {/* Genre filter */}
        <div className="flex flex-wrap gap-2">
          <Link href="/works"
            className={`px-3 py-1 rounded-full text-xs transition-colors ${
              !genre ? 'bg-amber-500 text-navy-950 font-medium' : 'border border-navy-600 text-cream-300 hover:border-amber-500'
            }`}>
            Todos
          </Link>
          {GENRES.map(g => (
            <Link key={g} href={`/works?genre=${encodeURIComponent(g)}`}
              className={`px-3 py-1 rounded-full text-xs transition-colors ${
                genre === g
                  ? 'bg-amber-500 text-navy-950 font-medium'
                  : 'border border-navy-600 text-cream-300 hover:border-amber-500'
              }`}>
              {g}
            </Link>
          ))}
        </div>
      </div>

      <div className="space-y-1">
        {(works ?? []).map((work, i) => {
          const c = (work as any).composers
          return (
            <Link key={work.id} href={`/works/${work.id}`}
              className="group flex items-center gap-4 rounded-lg px-3 py-2.5 hover:bg-navy-700/50 transition-colors">
              <span className="w-8 text-xs text-cream-400 text-right tabular-nums shrink-0">{i + 1}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-cream-100 truncate group-hover:text-amber-300 transition-colors">
                  {work.title}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  {c && <span className="text-xs text-cream-400">{c.name}</span>}
                  {work.catalogue_num && <span className="text-xs text-cream-400/60">· {work.catalogue_num}</span>}
                </div>
              </div>
              {work.genre && <Badge variant="outline" className="hidden md:flex text-[10px]">{work.genre}</Badge>}
              {work.year && <span className="text-xs text-cream-400 shrink-0">{work.year}</span>}
              {work.duration && <span className="text-xs text-cream-400 shrink-0 tabular-nums">{formatDuration(work.duration)}</span>}
              {work.audio_url && <span className="text-amber-400 text-xs shrink-0">▶</span>}
            </Link>
          )
        })}
      </div>
    </div>
  )
}
