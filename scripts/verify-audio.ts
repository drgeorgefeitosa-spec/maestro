/**
 * Maestro — Verifica URLs de áudio e remove as inválidas
 * Uso: npx tsx scripts/verify-audio.ts
 */

import { createClient } from '@supabase/supabase-js'
require('dotenv').config({ path: '.env.local' })

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

async function isUrlValid(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(8000) })
    return res.ok
  } catch {
    return false
  }
}

async function main() {
  console.log('🔍 Verificando URLs de áudio...\n')

  const { data: works, error } = await supabase
    .from('works')
    .select('id, title, audio_url')
    .not('audio_url', 'is', null)

  if (error) { console.error(error); process.exit(1) }
  if (!works?.length) { console.log('Nenhuma obra com áudio.'); return }

  console.log(`🎵 ${works.length} obras com audio_url\n`)

  let valid = 0, invalid = 0, cleared = 0

  for (const work of works) {
    process.stdout.write(`  ${work.title}... `)
    const ok = await isUrlValid(work.audio_url!)

    if (ok) {
      console.log('✅ OK')
      valid++
    } else {
      console.log('❌ INVÁLIDO — a limpar')
      await supabase.from('works').update({ audio_url: null, source: null }).eq('id', work.id)
      invalid++
      cleared++
    }

    // Pausa para não sobrecarregar
    await new Promise(r => setTimeout(r, 200))
  }

  console.log(`
📊 Resultado:
   ✅ Válidos:  ${valid}
   ❌ Inválidos: ${invalid} (audio_url limpo)
   🗑  Removidos: ${cleared}
  `)
}

main()
