/**
 * Maestro — Busca retratos de compositores via Wikipedia API
 * Uso: npx tsx scripts/fetch-images.ts
 */

import { createClient } from '@supabase/supabase-js'
require('dotenv').config({ path: '.env.local' })

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

async function fetchWikipediaImage(composerName: string): Promise<string | null> {
  try {
    // Tenta o nome completo primeiro, depois variações
    const names = [composerName, composerName.split(' ').slice(-2).join(' ')]

    for (const name of names) {
      const encoded = encodeURIComponent(name)
      const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encoded}`
      const res = await fetch(url, {
        headers: { 'User-Agent': 'Maestro/1.0 (classical music app; contact@maestro.app)' }
      })

      if (!res.ok) continue

      const data = await res.json()

      // Prefere originalimage (alta resolução), fallback para thumbnail
      const imageUrl = data.originalimage?.source ?? data.thumbnail?.source
      if (imageUrl) {
        // Garante resolução mínima de 300px
        return imageUrl.replace(/\/\d+px-/, '/400px-')
      }
    }
    return null
  } catch {
    return null
  }
}

async function main() {
  console.log('🖼  Buscando retratos via Wikipedia...\n')

  const { data: composers, error } = await supabase
    .from('composers')
    .select('id, name, image_url')
    .is('image_url', null)

  if (error) { console.error(error); process.exit(1) }
  if (!composers?.length) {
    console.log('✅ Todos os compositores já têm imagem!')
    return
  }

  console.log(`📷 ${composers.length} compositores sem imagem\n`)

  let found = 0, notFound = 0

  for (const composer of composers) {
    process.stdout.write(`  ${composer.name}... `)
    const imageUrl = await fetchWikipediaImage(composer.name)

    if (imageUrl) {
      await supabase.from('composers').update({ image_url: imageUrl }).eq('id', composer.id)
      console.log('✅')
      found++
    } else {
      console.log('❌ não encontrado')
      notFound++
    }

    // Pausa para não sobrecarregar a API da Wikipedia
    await new Promise(r => setTimeout(r, 300))
  }

  console.log(`\n🎉 Concluído! ${found} imagens encontradas, ${notFound} não encontradas.`)
}

main()
