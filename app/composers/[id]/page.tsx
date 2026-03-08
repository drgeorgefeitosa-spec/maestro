import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { getPeriodColor } from '@/lib/utils/periodColors'
import { Badge } from '@/components/ui/Badge'
import { WorkListClient } from '@/components/works/WorkListClient'
import type { Metadata } from 'next'
import type { Work } from '@/lib/types'

interface PageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params
  const supabase = await createClient()
  const { data } = await supabase
    .from('composers')
    .select('name, bio, image_url')
    .eq('id', id)
    .single()
  return {
    title: data?.name ?? 'Compositor',
    description: data?.bio?.slice(0, 155) ?? undefined,
    openGraph: data?.image_url ? { images: [data.image_url] } : undefined,
  }
}

const FOCUS_RING = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900'

export default async function ComposerPage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: composer }, { data: works }, { data: influencedBy }, { data: influenced }] =
    await Promise.all([
      supabase
        .from('composers')
        .select('*, periods(id, name, color_hex)')
        .eq('id', id)
        .single(),
      supabase
        .from('works')
        .select('*')
        .eq('composer_id', id)
        .order('year'),
      supabase
        .from('influences')
        .select('influenced_by_id, composers!influences_influenced_by_id_fkey(id, name)')
        .eq('composer_id', id),
      supabase
        .from('influences')
        .select('composer_id, composers!influences_composer_id_fkey(id, name)')
        .eq('influenced_by_id', id),
    ])

  if (!composer) notFound()

  const period = (composer as any).periods
  const color = getPeriodColor(period?.name)
  const worksWithComposer = (works ?? []).map(w => ({ ...w, composer })) as unknown as Work[]

  return (
    <div className="mx-auto max-w-screen-xl px-4 py-8 sm:py-10">

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-cream-400">
        <ol className="flex items-center gap-1.5">
          <li>
            <Link href="/" className={`hover:text-amber-400 transition-colors ${FOCUS_RING} rounded`}>
              Início
            </Link>
          </li>
          <li aria-hidden="true" className="text-cream-400/40">›</li>
          <li>
            <Link href="/composers" className={`hover:text-amber-400 transition-colors ${FOCUS_RING} rounded`}>
              Compositores
            </Link>
          </li>
          <li aria-hidden="true" className="text-cream-400/40">›</li>
          <li className="text-cream-200 font-medium truncate max-w-[180px]" aria-current="page">
            {composer.name}
          </li>
        </ol>
      </nav>

      {/* Header do compositor */}
      <div className="flex flex-col sm:flex-row gap-6 sm:gap-8 mb-10">

        {/* Portrait */}
        <div className="shrink-0 flex justify-center sm:justify-start">
          <div
            className="relative h-32 w-32 sm:h-40 sm:w-40 overflow-hidden rounded-2xl ring-4"
            style={{ borderColor: color + '55' }}
          >
            {composer.image_url ? (
              <Image
                src={composer.image_url}
                alt={`Retrato de ${composer.name}`}
                fill
                className="object-cover"
                priority
              />
            ) : (
              <div
                className="h-full w-full flex items-center justify-center text-5xl font-bold text-cream-100 select-none"
                style={{ background: `${color}22` }}
                aria-hidden="true"
              >
                {composer.name.charAt(0)}
              </div>
            )}
          </div>
        </div>

        {/* Info */}
        <div className="space-y-3 text-center sm:text-left">
          <div>
            {period && (
              <Badge variant="period" color={color} className="mb-2">{period.name}</Badge>
            )}
            <h1 className="text-3xl sm:text-4xl font-bold text-cream-100 leading-tight">
              {composer.name}
            </h1>
            <p className="text-sm text-cream-400 mt-1 space-x-1">
              {composer.birth_year && <span>{composer.birth_year}{composer.death_year ? ` — ${composer.death_year}` : ''}</span>}
              {composer.nationality && <span className="text-cream-400/50">·</span>}
              {composer.nationality && <span>{composer.nationality}</span>}
              {composer.birth_city && <span className="text-cream-400/50">·</span>}
              {composer.birth_city && <span>{composer.birth_city}</span>}
            </p>
          </div>

          {composer.bio && (
            <p className="max-w-2xl text-sm sm:text-base text-cream-300 leading-relaxed">
              {composer.bio}
            </p>
          )}

          {composer.wikipedia_url && (
            <a
              href={composer.wikipedia_url}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 text-sm text-amber-400 hover:text-amber-300 transition-colors ${FOCUS_RING} rounded`}
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
                <path d="M14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7zM5 5C3.9 5 3 5.9 3 7v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2v-5h-2v5H5V7h5V5H5z"/>
              </svg>
              Wikipedia
              <span className="sr-only">(abre em nova aba)</span>
            </a>
          )}
        </div>
      </div>

      {/* Influências */}
      {((influencedBy?.length ?? 0) > 0 || (influenced?.length ?? 0) > 0) && (
        <section className="mb-10" aria-label="Influências musicais">
          <h2 className="text-lg font-bold text-cream-100 mb-4">Influências Musicais</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(influencedBy?.length ?? 0) > 0 && (
              <div>
                <p className="text-xs font-medium text-cream-400 uppercase tracking-wider mb-2">Foi influenciado por</p>
                <div className="flex flex-wrap gap-2">
                  {influencedBy!.map((inf: any) => (
                    <Link
                      key={inf.influenced_by_id}
                      href={`/composers/${inf.influenced_by_id}`}
                      className={[
                        'rounded-full border border-navy-600 px-3 py-1.5',
                        'text-xs text-cream-200 hover:border-amber-500 hover:text-amber-300',
                        'active:bg-navy-700 transition-colors',
                        FOCUS_RING,
                      ].join(' ')}
                    >
                      {inf.composers?.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
            {(influenced?.length ?? 0) > 0 && (
              <div>
                <p className="text-xs font-medium text-cream-400 uppercase tracking-wider mb-2">Influenciou</p>
                <div className="flex flex-wrap gap-2">
                  {influenced!.map((inf: any) => (
                    <Link
                      key={inf.composer_id}
                      href={`/composers/${inf.composer_id}`}
                      className={[
                        'rounded-full border border-navy-600 px-3 py-1.5',
                        'text-xs text-cream-200 hover:border-amber-500 hover:text-amber-300',
                        'active:bg-navy-700 transition-colors',
                        FOCUS_RING,
                      ].join(' ')}
                    >
                      {inf.composers?.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Lista de obras */}
      <section aria-label={`Obras de ${composer.name}`}>
        <h2 className="text-lg font-bold text-cream-100 mb-4">
          Obras
          <span className="ml-2 text-sm font-normal text-cream-400">
            ({works?.length ?? 0})
          </span>
        </h2>
        <WorkListClient works={worksWithComposer} />
      </section>
    </div>
  )
}
