import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { DiscoveryBanner } from '@/components/home/DiscoveryBanner'
import { ComecaOuvir } from '@/components/home/ComecaOuvir'
import { ComposersSection } from '@/components/home/ComposersSection'
import { PeriodsSection } from '@/components/home/PeriodsSection'
import { InfluencePreview } from '@/components/home/InfluencePreview'
import type { Composer, Work } from '@/lib/types'

const CURATED_TITLES = [
  'Moonlight Sonata', 'Clair de Lune', 'Air on the G String',
  'Eine kleine Nachtmusik', 'Four Seasons', 'Swan Lake',
  'Nocturne', 'Gymnopédie', 'Boléro', 'Canon',
]

export default async function HomePage() {
  const supabase = await createClient()

  const [{ data: composers }, { data: curatedWorks }, { data: fallbackWorks }] = await Promise.all([
    supabase
      .from('composers')
      .select('id, name, birth_year, death_year, nationality, image_url, periods(id, name, color_hex)')
      .order('birth_year')
      .limit(100),
    supabase
      .from('works')
      .select('id, title, audio_url, composer_id, year, genre, duration, instrumentation, source, description, key_signature, catalogue_num, composers(id, name, image_url)')
      .or(CURATED_TITLES.map(t => `title.ilike.%${t}%`).join(','))
      .limit(10),
    supabase
      .from('works')
      .select('id, title, audio_url, composer_id, year, genre, duration, instrumentation, source, description, key_signature, catalogue_num, composers(id, name, image_url)')
      .not('audio_url', 'is', null)
      .order('created_at', { ascending: false })
      .limit(10),
  ])

  const featuredComposers = (composers ?? []) as unknown as Composer[]
  const startHereWorks = ((curatedWorks?.length ?? 0) >= 5 ? curatedWorks : fallbackWorks) as unknown as Work[]

  return (
    <div>
      <DiscoveryBanner />

      <div className="mx-auto max-w-screen-xl px-4 py-8 sm:py-12 space-y-14 sm:space-y-20">

        {/* Hero */}
        <section className="text-center space-y-6 pt-4 sm:pt-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3.5 py-1 text-xs font-medium text-amber-400">
            <span aria-hidden="true">♩</span>
            Maestro — Música Clássica para Todos
          </div>
          <h1
            className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-cream-100 leading-tight mx-auto max-w-3xl"
            style={{ fontFamily: 'var(--font-playfair, serif)' }}
          >
            A música clássica é um{' '}
            <span style={{ color: '#F5B942' }}>patrimônio de todos.</span>
          </h1>
          <p className="mx-auto max-w-2xl text-base sm:text-lg text-cream-400 leading-relaxed">
            Explore séculos de história musical — descubra compositores, escute obras em domínio
            público e compreenda as relações que moldaram a música ocidental.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/composers"
              className="w-full sm:w-auto rounded-xl font-semibold px-7 py-3 text-sm sm:text-base transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900 active:scale-95"
              style={{ background: '#F5B942', color: '#0B1220' }}
            >
              Explorar Compositores
            </Link>
            <a
              href="#comece-ouvir"
              className="w-full sm:w-auto rounded-xl border border-navy-600 hover:border-amber-400/50 hover:bg-navy-700/30 active:bg-navy-700 active:scale-95 text-cream-200 hover:text-amber-400 font-medium px-7 py-3 text-sm sm:text-base transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900"
            >
              Ouvir obras populares
            </a>
          </div>
        </section>

        {/* Comece a Ouvir */}
        <ComecaOuvir works={startHereWorks} composers={featuredComposers} />

        {/* Compositores */}
        {featuredComposers.length > 0 && (
          <ComposersSection composers={featuredComposers} />
        )}

        {/* Períodos */}
        <PeriodsSection />

        {/* Rede de influências */}
        <InfluencePreview />

      </div>
    </div>
  )
}
