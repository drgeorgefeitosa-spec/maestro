/**
 * Maestro — Traduz descrições das obras para português
 * Uso: npx tsx scripts/translate-descriptions.ts
 */

import Anthropic from '@anthropic-ai/sdk'
import { createClient } from '@supabase/supabase-js'
require('dotenv').config({ path: '.env.local' })

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

async function translateToPt(text: string): Promise<string> {
  const msg = await anthropic.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 512,
    messages: [{
      role: 'user',
      content: `Traduza o seguinte texto sobre música clássica para o português do Brasil. Mantenha os nomes próprios, títulos de obras e termos musicais em itálico ou como estão. Responda APENAS com a tradução, sem explicações.\n\n${text}`,
    }],
  })
  return (msg.content[0] as any).text.trim()
}

async function main() {
  console.log('🌎 Traduzindo descrições das obras...\n')

  const { data: works, error } = await supabase
    .from('works')
    .select('id, title, description')
    .not('description', 'is', null)
    .is('description_pt', null)

  if (error) { console.error(error); process.exit(1) }
  if (!works?.length) {
    console.log('✅ Todas as obras já têm description_pt!')
    return
  }

  console.log(`📝 ${works.length} obras para traduzir\n`)

  let done = 0, failed = 0

  for (const work of works) {
    process.stdout.write(`  ${work.title}... `)
    try {
      const pt = await translateToPt(work.description!)
      await supabase.from('works').update({ description_pt: pt }).eq('id', work.id)
      console.log('✅')
      done++
    } catch (e) {
      console.log(`❌ ${e}`)
      failed++
    }
    await new Promise(r => setTimeout(r, 200))
  }

  console.log(`\n🎉 Concluído! ${done} traduzidas, ${failed} falharam.`)
}

main()
