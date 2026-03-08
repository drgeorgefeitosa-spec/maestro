/**
 * Maestro — Indexar dados no Meilisearch
 * Uso: npx tsx scripts/index-search.ts
 */

import { createClient } from '@supabase/supabase-js'
import { getMeilisearchClient } from '../lib/meilisearch/client'
import { configureIndexes } from '../lib/meilisearch/indexes'
import type { ComposerDocument, WorkDocument } from '../lib/meilisearch/indexes'

require('dotenv').config({ path: '.env.local' })

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

async function indexComposers() {
  console.log('📦 Indexando compositores...')
  const { data, error } = await supabase
    .from('composers')
    .select('id, name, bio, nationality, birth_city, birth_year, image_url, periods(name)')

  if (error || !data) { console.error(error); return }

  const docs: ComposerDocument[] = data.map(c => ({
    id:          c.id,
    name:        c.name,
    bio:         c.bio,
    nationality: c.nationality,
    birth_city:  c.birth_city,
    birth_year:  c.birth_year,
    image_url:   c.image_url,
    period:      (c as any).periods?.name ?? null,
  }))

  const client = getMeilisearchClient()
  await client.index('composers').addDocuments(docs)
  console.log(`✅ ${docs.length} compositores indexados`)
}

async function indexWorks() {
  console.log('📦 Indexando obras...')
  const { data, error } = await supabase
    .from('works')
    .select('id, title, composer_id, year, genre, duration, catalogue_num, description, source, composers(name)')

  if (error || !data) { console.error(error); return }

  const docs: WorkDocument[] = data.map(w => ({
    id:            w.id,
    title:         w.title,
    composer_id:   w.composer_id,
    composer_name: (w as any).composers?.name ?? '',
    year:          w.year,
    genre:         w.genre,
    duration:      w.duration,
    catalogue_num: w.catalogue_num,
    description:   w.description,
    source:        w.source,
  }))

  const client = getMeilisearchClient()
  await client.index('works').addDocuments(docs)
  console.log(`✅ ${docs.length} obras indexadas`)
}

async function main() {
  await configureIndexes()
  await indexComposers()
  await indexWorks()
  console.log('\n🎉 Indexação completa!')
}

main().catch(err => { console.error(err); process.exit(1) })
