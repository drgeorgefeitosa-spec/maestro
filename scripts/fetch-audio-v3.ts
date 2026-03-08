/**
 * Maestro — Busca áudio no Internet Archive (v3 — query simplificada)
 * Uso: npx tsx scripts/fetch-audio-v3.ts
 */

import { createClient } from '@supabase/supabase-js'
require('dotenv').config({ path: '.env.local' })

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 Maestro/1.0 classical music educational app'
}

// Obras prioritárias — pesquisa por título simplificado
// Se o título no DB for diferente, ajuste aqui
const PRIORITY_WORKS = [
  'Moonlight Sonata',
  'Clair de Lune',
  'Air on the G String',
  'Eine kleine Nachtmusik',
  'Four Seasons',
  'Swan Lake',
  'Nocturne',
  'Gymnopedie',
  'Bolero',
  'Canon in D',
]

async function searchIA(title: string): Promise<string | null> {
  // Query simples: apenas título + mediatype=audio
  const q = encodeURIComponent(`title:"${title}" AND mediatype:audio`)
  const url = `https://archive.org/advancedsearch.php?q=${q}&fl=identifier,title&rows=10&output=json&sort=downloads+desc`

  try {
    const res = await fetch(url, { headers: HEADERS })
    if (!res.ok) {
      console.error(`    HTTP ${res.status}`)
      return null
    }
    const data = await res.json()
    const docs = data?.response?.docs ?? []

    if (docs.length === 0) return null

    // Tenta cada resultado até encontrar um MP3 válido
    for (const doc of docs.slice(0, 5)) {
      const mp3 = await getFirstMp3(doc.identifier)
      if (mp3) return mp3
    }
    return null
  } catch (e) {
    console.error(`    Erro: ${e}`)
    return null
  }
}

async function getFirstMp3(identifier: string): Promise<string | null> {
  try {
    const res = await fetch(`https://archive.org/metadata/${identifier}`, { headers: HEADERS })
    if (!res.ok) return null
    const data = await res.json()
    const files: Array<{ name: string; format?: string; size?: string }> = data?.files ?? []

    const mp3s = files
      .filter(f => f.name.toLowerCase().endsWith('.mp3') || f.format === 'MP3')
      .filter(f => !f.name.toLowerCase().includes('sample'))
      .sort((a, b) => Number(b.size ?? 0) - Number(a.size ?? 0))

    if (!mp3s.length) return null
    const file = mp3s[0]
    return `https://archive.org/download/${identifier}/${encodeURIComponent(file.name)}`
  } catch {
    return null
  }
}

async function main() {
  console.log('🎵 Buscando áudio no Internet Archive (v3)...\n')

  // Testa com as obras prioritárias primeiro
  console.log('── Obras prioritárias ──────────────────────\n')
  for (const title of PRIORITY_WORKS) {
    process.stdout.write(`  ${title}... `)
    const url = await searchIA(title)
    if (url) {
      console.log(`✅\n     ${url}\n`)
    } else {
      console.log('❌')
    }
    await new Promise(r => setTimeout(r, 800))
  }

  // Pergunta se quer continuar para todas as obras sem áudio
  console.log('\n── Actualizando banco de dados ─────────────\n')

  const { data: works } = await supabase
    .from('works')
    .select('id, title, composers(name)')
    .is('audio_url', null)
    .limit(200)

  if (!works?.length) { console.log('Sem obras para actualizar.'); return }

  let found = 0, notFound = 0

  for (const work of works) {
    process.stdout.write(`  ${work.title}... `)

    // Usa título simplificado (remove Op./BWV/etc para melhor match)
    const simplifiedTitle = work.title
      .replace(/\s+(Op\.|BWV|K\.|No\.|in\s+\w+|major|minor).*/i, '')
      .trim()

    const url = await searchIA(simplifiedTitle)

    if (url) {
      await supabase.from('works').update({ audio_url: url, source: 'internet_archive' }).eq('id', work.id)
      console.log('✅')
      found++
    } else {
      console.log('❌')
      notFound++
    }

    await new Promise(r => setTimeout(r, 800))
  }

  console.log(`\n🎉 Concluído! ✅ ${found} encontrados · ❌ ${notFound} não encontrados`)
}

main()
