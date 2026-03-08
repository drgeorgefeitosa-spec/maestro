/**
 * Maestro — Busca gravações via Musopen API
 * Requer: MUSOPEN_API_KEY em .env.local
 * Registo gratuito: https://musopen.org/api/request-key
 * Uso: npx tsx scripts/fetch-audio-musopen.ts
 */

import { createClient } from '@supabase/supabase-js'
require('dotenv').config({ path: '.env.local' })

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

const MUSOPEN_KEY = process.env.MUSOPEN_API_KEY
if (!MUSOPEN_KEY) {
  console.error('❌ MUSOPEN_API_KEY não encontrada em .env.local')
  console.error('   Registe-se em: https://musopen.org/api/request-key')
  process.exit(1)
}

interface MusopenRecording {
  id: number
  title: string
  audio: string          // URL directa do MP3
  work: { title: string; composer: { complete_name: string } }
}

async function searchMusopen(workTitle: string, composerName: string): Promise<string | null> {
  try {
    // Busca por nome da obra
    const url = new URL('https://api.musopen.org/recordings')
    url.searchParams.set('apikey', MUSOPEN_KEY!)
    url.searchParams.set('title', workTitle)
    url.searchParams.set('limit', '5')

    const res = await fetch(url.toString())
    if (!res.ok) return null

    const recordings: MusopenRecording[] = await res.json()
    if (!recordings?.length) return null

    // Prefere gravação do compositor correcto
    const match = recordings.find(r =>
      r.work?.composer?.complete_name?.toLowerCase().includes(
        composerName.split(' ').at(-1)!.toLowerCase()
      )
    ) ?? recordings[0]

    return match?.audio ?? null
  } catch (e) {
    console.error('  Erro Musopen:', e)
    return null
  }
}

async function main() {
  console.log('🎵 Buscando gravações no Musopen...\n')

  // Busca obras sem áudio (ou todas, para actualizar com Musopen)
  const { data: works, error } = await supabase
    .from('works')
    .select('id, title, composer_id, composers(name)')
    .is('audio_url', null)
    .limit(200)

  if (error) { console.error(error); process.exit(1) }
  if (!works?.length) {
    console.log('✅ Todas as obras já têm áudio!')
    return
  }

  console.log(`🔍 ${works.length} obras sem áudio\n`)

  let found = 0, notFound = 0

  for (const work of works) {
    const composerName = (work as any).composers?.name ?? ''
    process.stdout.write(`  ${work.title} (${composerName})... `)

    const audioUrl = await searchMusopen(work.title, composerName)

    if (audioUrl) {
      await supabase
        .from('works')
        .update({ audio_url: audioUrl, source: 'musopen' })
        .eq('id', work.id)
      console.log('✅')
      found++
    } else {
      console.log('❌')
      notFound++
    }

    // Respeita rate limit da API
    await new Promise(r => setTimeout(r, 400))
  }

  console.log(`
🎉 Concluído!
   ✅ Encontrados: ${found}
   ❌ Não encontrados: ${notFound}
  `)
}

main()
