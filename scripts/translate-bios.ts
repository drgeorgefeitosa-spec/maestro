/**
 * Maestro — Tradução de biografias para Português
 * Uso: npx tsx scripts/translate-bios.ts
 */

import Anthropic from '@anthropic-ai/sdk'
import { createClient } from '@supabase/supabase-js'
require('dotenv').config({ path: '.env.local' })

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
const supabase  = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

async function translateBio(name: string, bio: string): Promise<string> {
  const msg = await anthropic.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 1024,
    messages: [{
      role: 'user',
      content: `Traduza a seguinte biografia do compositor ${name} para o Português do Brasil. Mantenha o mesmo estilo e nível de detalhe. Retorne APENAS a tradução, sem comentários adicionais.\n\n${bio}`
    }]
  })
  return (msg.content[0] as any).text.trim()
}

async function main() {
  console.log('🌎 Traduzindo biografias para Português...\n')

  const { data: composers, error } = await supabase
    .from('composers')
    .select('id, name, bio')
    .not('bio', 'is', null)
    .is('bio_pt', null)

  if (error) { console.error(error); process.exit(1) }
  if (!composers?.length) { console.log('Todas as biografias já estão traduzidas!'); return }

  console.log(`📝 ${composers.length} compositores para traduzir\n`)

  for (const composer of composers) {
    process.stdout.write(`  Traduzindo ${composer.name}...`)
    try {
      const bio_pt = await translateBio(composer.name, composer.bio)
      await supabase.from('composers').update({ bio_pt }).eq('id', composer.id)
      console.log(' ✅')
    } catch (e) {
      console.log(` ❌ ${e}`)
    }
    // Pequena pausa para não sobrecarregar a API
    await new Promise(r => setTimeout(r, 500))
  }

  console.log('\n🎉 Traduções concluídas!')
}

main()
