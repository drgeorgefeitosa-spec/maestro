import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import Image from 'next/image'
import { getPeriodColor } from '@/lib/utils/periodColors'
import { Badge } from '@/components/ui/Badge'
import type { Composer, Work } from '@/lib/types'

export default async function HomePage() {
  const supabase = await createClient()

  const [{ data: composers }, { data: works }] = await Promise.all([
    supabase
      .from('composers')
      .select('id, name, birth_year, death_year, nationality, image_url, periods(id, name, color_hex)')
      .order('birth_year')
      .limit(12),
    supabase
      .from('works')
      .select('id, title, genre, duration, audio_url, composer_id, composers(id, name)')
      .not('audio_url', 'is', null)
      .order('created_at', { ascending: false })
      .limit(8),
  ])

  const featuredComposers = (composers ?? []) as unknown as Composer[]
  const recentWorks = (works ?? []) as unknown as Work[]

  return (
    <div className="mx-auto max-w-screen-xl px-4 py-8 sm:py-12 space-y-12 sm:space-y-16">

      {/* Hero */}
      <section className="text-center space-y-6 py-6 sm:py-10">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-cream-100 leading-tight">
          A música clássica é um
          <span className="text-amber-400"> patrimônio de todos.</span>
        </h1>
        <p className="mx-auto max-w-2xl text-base sm:text-lg text-cream-300 leading-relaxed">
          Explore séculos de história musical — descubra compositores, escute obras em domínio
          público e compreenda as relações que moldaram a música ocidental.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link href="/composers"
            className="w-full sm:w-auto rounded-lg bg-amber-500 hover:bg-amber-400 active:bg-amber-600 active:scale-95 text-navy-950 font-semibold px-6 py-3 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900">
            Explorar Compositores
          </Link>
          <Link href="/explore"
            className="w-full sm:w-auto rounded-lg border border-navy-600 hover:border-amber-500 hover:bg-navy-700/30 active:bg-navy-700 active:scale-95 text-cream-200 hover:text-amber-400 font-medium px-6 py-3 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900">
            Ver Grafo de Influências
          </Link>
        </div>
      </section>

      {/* Compositores em destaque */}
      {featuredComposers.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl sm:text-2xl font-bold text-cream-100">Compositores</h2>
            <Link href="/composers"
              className="text-sm text-amber-400 hover:text-amber-300 transition-colors flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded">
              Ver todos
              <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" aria-hidden="true">
                <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd"/>
              </svg>
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
            {featuredComposers.map(composer => (
              <ComposerCard key={composer.id} composer={composer} />
            ))}
          </div>
        </section>
      )}

      {/* Obras com áudio */}
      {recentWorks.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl sm:text-2xl font-bold text-cream-100">Obras para Ouvir</h2>
            <Link href="/works"
              className="text-sm text-amber-400 hover:text-amber-300 transition-colors flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded">
              Ver todas
              <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" aria-hidden="true">
                <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd"/>
              </svg>
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {recentWorks.map(work => (
              <WorkCard key={work.id} work={work} />
            ))}
          </div>
        </section>
      )}

      {/* Feature cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        <FeatureCard
          icon="◎"
          title="Grafo de Influências"
          description="Visualize como Bach influenciou Mozart, que influenciou Beethoven — uma rede viva de conexões musicais."
          href="/explore"
        />
        <FeatureCard
          icon="◷"
          title="Timeline Interativa"
          description="Navegue por 500 anos de história musical em uma linha do tempo que conecta compositores a seus contextos históricos."
          href="/timeline"
        />
        <FeatureCard
          icon="◉"
          title="Mapa Musical"
          description="Descubra onde nasceram os grandes compositores e os centros musicais que moldaram cada período."
          href="/map"
        />
      </section>
    </div>
  )
}

function ComposerCard({ composer }: { composer: Composer }) {
  const period = (composer as any).periods
  const periodColor = getPeriodColor(period?.name)

  return (
    <Link href={`/composers/${composer.id}`}
      className="group flex flex-col items-center gap-2 rounded-xl p-3 hover:bg-navy-700/50 active:bg-navy-700 transition-colors text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900">
      <div className="relative h-16 w-16 overflow-hidden rounded-full ring-2 ring-navy-600 group-hover:ring-amber-500 transition-colors duration-200">
        {composer.image_url ? (
          <Image src={composer.image_url} alt={composer.name} fill className="object-cover" />
        ) : (
          <div className="h-full w-full flex items-center justify-center bg-navy-700 text-xl text-cream-400 font-bold select-none">
            {composer.name.charAt(0)}
          </div>
        )}
      </div>
      <div>
        <p className="text-xs font-medium text-cream-100 leading-tight">{composer.name}</p>
        <p className="text-xs text-cream-400">{composer.birth_year}</p>
        {period && (
          <Badge variant="period" color={periodColor} className="mt-1 text-[10px]">
            {period.name}
          </Badge>
        )}
      </div>
    </Link>
  )
}

function WorkCard({ work }: { work: Work }) {
  const composer = (work as any).composers
  return (
    <Link href={`/works/${work.id}`}
      className="group flex flex-col rounded-xl border border-navy-700 bg-navy-800 p-4 hover:border-amber-500/50 active:border-amber-500 transition-colors min-h-[110px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900">
      <div className="flex items-start justify-between gap-2 mb-auto">
        <h3 className="text-sm font-medium text-cream-100 leading-tight line-clamp-2 group-hover:text-amber-300 transition-colors">
          {work.title}
        </h3>
        {work.audio_url && (
          <span className="shrink-0 text-amber-400 text-xs mt-0.5" aria-label="Áudio disponível">▶</span>
        )}
      </div>
      <div className="mt-2 flex items-center justify-between gap-2">
        {composer && (
          <p className="text-xs text-cream-400 truncate">{composer.name}</p>
        )}
        {work.genre && (
          <Badge variant="outline" className="text-xs shrink-0">{work.genre}</Badge>
        )}
      </div>
    </Link>
  )
}

function FeatureCard({ icon, title, description, href }: {
  icon: string; title: string; description: string; href: string
}) {
  return (
    <Link href={href}
      className="group flex flex-col rounded-xl border border-navy-700 bg-navy-800 p-5 sm:p-6 hover:border-amber-500/50 active:border-amber-500 transition-colors space-y-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900">
      <div className="text-2xl text-amber-400">{icon}</div>
      <h3 className="font-semibold text-cream-100 group-hover:text-amber-300 transition-colors">{title}</h3>
      <p className="text-sm text-cream-400 leading-relaxed">{description}</p>
    </Link>
  )
}
