import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { formatDuration } from '@/lib/utils/formatDuration'
import { Badge } from '@/components/ui/Badge'
import { PlayButton } from '@/components/works/PlayButton'
import type { Metadata } from 'next'
import type { Work } from '@/lib/types'

interface PageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params
  const supabase = await createClient()
  const { data } = await supabase.from('works').select('title').eq('id', id).single()
  return { title: data?.title ?? 'Obra' }
}

export default async function WorkPage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: work }, ] = await Promise.all([
    supabase
      .from('works')
      .select('*, composers(id, name, image_url, nationality, periods(name, color_hex))')
      .eq('id', id)
      .single(),
  ])

  if (!work) notFound()

  const composer = (work as any).composers
  const period = composer?.periods

  // Obras relacionadas (mesmo gênero, compositor diferente)
  const { data: related } = await supabase
    .from('works')
    .select('id, title, composer_id, composers(name)')
    .eq('genre', work.genre ?? '')
    .neq('id', id)
    .not('audio_url', 'is', null)
    .limit(6)

  const workWithComposer = { ...work, composer } as unknown as Work

  return (
    <div className="mx-auto max-w-screen-xl px-4 py-10">
      <div className="max-w-2xl space-y-6">
        {/* Breadcrumb */}
        {composer && (
          <nav className="text-sm text-cream-400">
            <Link href="/composers" className="hover:text-amber-400 transition-colors">Compositores</Link>
            {' · '}
            <Link href={`/composers/${composer.id}`} className="hover:text-amber-400 transition-colors">{composer.name}</Link>
          </nav>
        )}

        {/* Título e controles */}
        <div className="space-y-3">
          {work.genre && <Badge variant="outline">{work.genre}</Badge>}
          <h1 className="text-3xl font-bold text-cream-100">{work.title}</h1>

          <div className="flex flex-wrap gap-4 text-sm text-cream-400">
            {composer && (
              <Link href={`/composers/${composer.id}`}
                className="hover:text-amber-400 transition-colors font-medium">
                {composer.name}
              </Link>
            )}
            {work.year && <span>{work.year}</span>}
            {work.catalogue_num && <span>{work.catalogue_num}</span>}
            {work.key_signature && <span>{work.key_signature}</span>}
            {work.duration && <span>{formatDuration(work.duration)}</span>}
          </div>
        </div>

        {/* Player */}
        <PlayButton work={workWithComposer} />

        {/* Fonte do áudio */}
        {work.source && (
          <p className="text-xs text-cream-400">
            Gravação: <span className="capitalize font-medium text-cream-300">{work.source.replace('_', ' ')}</span>
            {' · '}Domínio público
          </p>
        )}

        {/* Descrição */}
        {work.description && (
          <p className="text-cream-300 leading-relaxed">{work.description}</p>
        )}

        {/* Instrumentação */}
        {work.instrumentation && work.instrumentation.length > 0 && (
          <div>
            <p className="text-xs font-medium text-cream-400 uppercase tracking-wider mb-2">Instrumentação</p>
            <div className="flex flex-wrap gap-2">
              {work.instrumentation.map((instr: string) => (
                <Badge key={instr} variant="outline" className="capitalize">{instr}</Badge>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Obras relacionadas */}
      {(related?.length ?? 0) > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-bold text-cream-100 mb-4">Outras obras do mesmo gênero</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {(related ?? []).map((w: any) => (
              <Link key={w.id} href={`/works/${w.id}`}
                className="rounded-xl border border-navy-700 bg-navy-800 p-4 hover:border-amber-500/50 transition-all">
                <p className="text-sm font-medium text-cream-100 line-clamp-2 hover:text-amber-300 transition-colors">
                  {w.title}
                </p>
                {w.composers && (
                  <p className="text-xs text-cream-400 mt-1">{w.composers.name}</p>
                )}
                <span className="text-amber-400 text-xs mt-2 block">▶ Ouvir</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
