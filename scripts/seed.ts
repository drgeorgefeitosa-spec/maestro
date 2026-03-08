/**
 * Maestro — Script de Seed
 * Gera dados de compositores e obras via Claude API e insere no Supabase.
 *
 * Uso:
 *   npx tsx scripts/seed.ts
 *   npx tsx scripts/seed.ts --only="Bach,Mozart"   (seed parcial)
 *   npx tsx scripts/seed.ts --influences-only       (apenas influências)
 */

import Anthropic from '@anthropic-ai/sdk'
import { createClient } from '@supabase/supabase-js'
import { composerPrompt, influencesPrompt } from '../lib/claude/prompts'

// ── Config ────────────────────────────────────────────────────────────────────
require('dotenv').config({ path: '.env.local' })

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
const supabase  = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

// ── Lista de compositores do MVP ──────────────────────────────────────────────
const COMPOSERS = [
  // Baroque
  'Johann Sebastian Bach',
  'George Frideric Handel',
  'Antonio Vivaldi',
  'Henry Purcell',
  'Claudio Monteverdi',
  // Classical
  'Wolfgang Amadeus Mozart',
  'Ludwig van Beethoven',
  'Franz Joseph Haydn',
  'Christoph Willibald Gluck',
  // Romantic
  'Franz Schubert',
  'Frédéric Chopin',
  'Robert Schumann',
  'Johannes Brahms',
  'Pyotr Ilyich Tchaikovsky',
  'Richard Wagner',
  'Giuseppe Verdi',
  'Franz Liszt',
  'Hector Berlioz',
  // Modern
  'Claude Debussy',
  'Antonín Dvořák',
]

// ── Helpers ───────────────────────────────────────────────────────────────────
async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

async function callClaude(prompt: string): Promise<string> {
  const msg = await anthropic.messages.create({
    model: 'claude-opus-4-6',
    max_tokens: 4096,
    messages: [{ role: 'user', content: prompt }],
  })
  const content = msg.content[0]
  if (content.type !== 'text') throw new Error('Claude returned non-text content')
  return content.text.trim()
}

function parseJSON<T>(raw: string): T {
  // Remove possíveis code fences se Claude incluiu
  const cleaned = raw.replace(/^```json?\n?/m, '').replace(/\n?```$/m, '').trim()
  return JSON.parse(cleaned) as T
}

async function chunkAsync<T, R>(
  items: T[],
  size: number,
  fn: (item: T) => Promise<R>
): Promise<R[]> {
  const results: R[] = []
  for (let i = 0; i < items.length; i += size) {
    const chunk = items.slice(i, i + size)
    const chunkResults = await Promise.all(chunk.map(fn))
    results.push(...chunkResults)
    if (i + size < items.length) await sleep(1000) // rate limit pause
  }
  return results
}

// ── Seed composers ────────────────────────────────────────────────────────────
interface ComposerData {
  name: string
  birth_year: number
  death_year: number | null
  nationality: string
  period: string
  bio: string
  birth_city: string
  birth_lat: number
  birth_lng: number
  wikipedia_url: string
  works: WorkData[]
}

interface WorkData {
  title: string
  year: number | null
  genre: string
  duration: number
  instrumentation: string[]
  catalogue_num: string | null
  key_signature: string | null
  description: string
}

async function seedComposer(name: string): Promise<void> {
  console.log(`\n🎼 Gerando dados para: ${name}`)

  // Verificar se já existe
  const { data: existing } = await supabase
    .from('composers')
    .select('id, name')
    .ilike('name', name)
    .single()

  if (existing) {
    console.log(`  ⏭ Já existe: ${existing.name} (${existing.id})`)
    return
  }

  // Gerar via Claude
  let data: ComposerData
  try {
    const raw = await callClaude(composerPrompt(name))
    data = parseJSON<ComposerData>(raw)
  } catch (err) {
    console.error(`  ❌ Erro ao gerar ${name}:`, err)
    return
  }

  // Buscar period_id
  const { data: period } = await supabase
    .from('periods')
    .select('id')
    .eq('name', data.period)
    .single()

  // Inserir compositor
  const { data: composer, error: composerError } = await supabase
    .from('composers')
    .insert({
      name:          data.name,
      birth_year:    data.birth_year,
      death_year:    data.death_year,
      nationality:   data.nationality,
      period_id:     period?.id ?? null,
      bio:           data.bio,
      birth_city:    data.birth_city,
      birth_lat:     data.birth_lat,
      birth_lng:     data.birth_lng,
      wikipedia_url: data.wikipedia_url,
    })
    .select('id')
    .single()

  if (composerError || !composer) {
    console.error(`  ❌ Erro ao inserir compositor:`, composerError)
    return
  }

  console.log(`  ✅ Compositor inserido: ${data.name} (${composer.id})`)

  // Inserir obras
  const worksToInsert = data.works.map(w => ({
    composer_id:     composer.id,
    title:           w.title,
    year:            w.year,
    genre:           w.genre,
    duration:        w.duration,
    instrumentation: w.instrumentation,
    catalogue_num:   w.catalogue_num,
    key_signature:   w.key_signature,
    description:     w.description,
    audio_url:       null,
    source:          null,
  }))

  const { error: worksError } = await supabase.from('works').insert(worksToInsert)

  if (worksError) {
    console.error(`  ❌ Erro ao inserir obras:`, worksError)
  } else {
    console.log(`  ✅ ${worksToInsert.length} obras inseridas`)
  }
}

// ── Seed influences ───────────────────────────────────────────────────────────
async function seedInfluences(): Promise<void> {
  console.log('\n🕸️  Gerando relações de influência...')

  // Buscar todos os compositores no banco
  const { data: composers } = await supabase
    .from('composers')
    .select('id, name')
    .order('birth_year')

  if (!composers?.length) {
    console.error('❌ Nenhum compositor encontrado')
    return
  }

  const names = composers.map(c => c.name)

  let raw: string
  try {
    raw = await callClaude(influencesPrompt(names))
  } catch (err) {
    console.error('❌ Erro ao gerar influências:', err)
    return
  }

  interface InfluenceData {
    influences: { composer: string; influenced_by: string; strength: number; note: string }[]
  }

  let parsed: InfluenceData
  try {
    parsed = parseJSON<InfluenceData>(raw)
  } catch (err) {
    console.error('❌ Erro ao parsear influências JSON:', err)
    console.error('Raw:', raw)
    return
  }

  const nameToId = new Map(composers.map(c => [c.name, c.id]))

  const influencesToInsert = parsed.influences
    .filter(inf => nameToId.has(inf.composer) && nameToId.has(inf.influenced_by))
    .map(inf => ({
      composer_id:      nameToId.get(inf.composer)!,
      influenced_by_id: nameToId.get(inf.influenced_by)!,
      strength:         Math.min(5, Math.max(1, inf.strength)),
      source_note:      inf.note ?? 'Claude-generated',
    }))

  if (!influencesToInsert.length) {
    console.warn('⚠️  Nenhuma influência mapeada')
    return
  }

  const { error } = await supabase
    .from('influences')
    .upsert(influencesToInsert, { onConflict: 'composer_id,influenced_by_id' })

  if (error) {
    console.error('❌ Erro ao inserir influências:', error)
  } else {
    console.log(`✅ ${influencesToInsert.length} relações de influência inseridas`)
  }
}

// ── Main ──────────────────────────────────────────────────────────────────────
async function main() {
  const args = process.argv.slice(2)
  const influencesOnly = args.includes('--influences-only')
  const onlyArg = args.find(a => a.startsWith('--only='))
  const onlyNames = onlyArg
    ? onlyArg.replace('--only=', '').split(',').map(s => s.trim())
    : null

  const composersToSeed = onlyNames
    ? COMPOSERS.filter(c => onlyNames.some(n => c.toLowerCase().includes(n.toLowerCase())))
    : COMPOSERS

  if (!influencesOnly) {
    console.log(`\n🎵 Maestro Seed — ${composersToSeed.length} compositores\n`)
    await chunkAsync(composersToSeed, 3, seedComposer)
  }

  await seedInfluences()

  console.log('\n🎉 Seed concluído!')
}

main().catch(err => {
  console.error('Fatal:', err)
  process.exit(1)
})
