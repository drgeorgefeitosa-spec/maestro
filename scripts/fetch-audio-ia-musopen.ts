/**
 * Maestro — Busca gravações do Musopen via Internet Archive
 * O Musopen publica todas as gravações no archive.org (creator:musopen)
 * Uso: npx tsx scripts/fetch-audio-ia-musopen.ts
 */

import { createClient } from '@supabase/supabase-js'
require('dotenv').config({ path: '.env.local' })

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

const HEADERS = { 'User-Agent': 'Maestro/1.0 (classical music; educational)' }

async function searchIAMusopen(workTitle: string, composerLastName: string): Promise<string | null> {
  try {
    // Pesquisa itens do Musopen no IA para esta obra
    const q = encodeURIComponent(
      `creator:"musopen" AND (title:"${workTitle}" OR subject:"${workTitle}") AND creator:"${composerLastName}"`
    )
    const searchUrl = `https://archive.org/advancedsearch.php?q=${q}&fl=identifier,title&rows=5&output=json`

    const res = await fetch(searchUrl, { headers: HEADERS })
    if (!res.ok) return null

    const data = await res.json()
    const docs: Array<{ identifier: string; title: string }> = data?.response?.docs ?? []

    for (const doc of docs) {
      const mp3 = await getFirstMp3FromItem(doc.identifier)
      if (mp3) return mp3
    }

    // Fallback: pesquisa mais ampla só pelo título
    const q2 = encodeURIComponent(`creator:"musopen" AND title:"${workTitle}"`)
    const res2 = await fetch(
      `https://archive.org/advancedsearch.php?q=${q2}&fl=identifier&rows=3&output=json`,
      { headers: HEADERS }
    )
    if (!res2.ok) return null
    const data2 = await res2.json()
    const docs2 = data2?.response?.docs ?? []
    for (const doc of docs2) {
      const mp3 = await getFirstMp3FromItem(doc.identifier)
      if (mp3) return mp3
    }

    return null
  } catch {
    return null
  }
}

async function getFirstMp3FromItem(identifier: string): Promise<string | null> {
  try {
    const res = await fetch(`https://archive.org/metadata/${identifier}/files`, { headers: HEADERS })
    if (!res.ok) return null
    const files: Array<{ name: string; format?: string; size?: string }> = await res.json()

    // Prefere MP3 de tamanho razoável (> 500KB = gravação real, não metadata)
    const mp3s = files.filter(f =>
      f.name.toLowerCase().endsWith('.mp3') ||
      f.format === 'MP3'
    )

    // Ordena por tamanho (maior primeiro = peça completa)
    const sorted = mp3s
      .filter(f => !f.name.includes('_64kb') && !f.name.includes('sample'))
      .sort((a, b) => Number(b.size ?? 0) - Number(a.size ?? 0))

    if (!sorted.length) return null

    return `https://archive.org/download/${identifier}/${encodeURIComponent(sorted[0].name)}`
  } catch {
    return null
  }
}

async function main() {
  console.log('🎵 Buscando gravações Musopen via Internet Archive...\n')

  const { data: works, error } = await supabase
    .from('works')
    .select('id, title, composer_id, composers(name)')
    .is('audio_url', null)
    .limit(200)

  if (error) { console.error(error); process.exit(1) }
  if (!works?.length) { console.log('✅ Todas as obras já têm áudio!'); return }

  console.log(`🔍 ${works.length} obras sem áudio\n`)

  let found = 0, notFound = 0

  for (const work of works) {
    const composerName = (work as any).composers?.name ?? ''
    const composerLastName = composerName.split(' ').at(-1) ?? composerName
    process.stdout.write(`  ${work.title} (${composerLastName})... `)

    const audioUrl = await searchIAMusopen(work.title, composerLastName)

    if (audioUrl) {
      await supabase
        .from('works')
        .update({ audio_url: audioUrl, source: 'musopen' })
        .eq('id', work.id)
      console.log(`✅  ${audioUrl.split('/').at(-1)}`)
      found++
    } else {
      console.log('❌')
      notFound++
    }

    await new Promise(r => setTimeout(r, 600))
  }

  console.log(`
🎉 Concluído!
   ✅ Encontrados: ${found}
   ❌ Não encontrados: ${notFound}
  `)
}

main()
