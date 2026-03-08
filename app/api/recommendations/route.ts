import { NextRequest, NextResponse } from 'next/server'
import { getClaudeClient } from '@/lib/claude/client'
import { recommendationsPrompt } from '@/lib/claude/prompts'
import { createClient } from '@supabase/supabase-js'

export async function POST(req: NextRequest) {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
  try {
    const { workIds } = await req.json() as { workIds: string[] }

    if (!workIds?.length) {
      return NextResponse.json({ recommendations: [] })
    }

    // Buscar dados das obras ouvidas
    const { data: listenedWorks } = await supabase
      .from('works')
      .select('id, title, genre, composers(name)')
      .in('id', workIds)

    if (!listenedWorks?.length) {
      return NextResponse.json({ recommendations: [] })
    }

    // Buscar obras disponíveis (com áudio, excluindo as já ouvidas)
    const { data: availableWorks } = await supabase
      .from('works')
      .select('id, title, genre, composers(name)')
      .not('audio_url', 'is', null)
      .not('id', 'in', `(${workIds.join(',')})`)
      .limit(50)

    if (!availableWorks?.length) {
      return NextResponse.json({ recommendations: [] })
    }

    const claude = getClaudeClient()
    const prompt = recommendationsPrompt(
      listenedWorks.map(w => ({
        title: w.title,
        composer: (w as any).composers?.name ?? 'Unknown',
        genre: w.genre ?? 'Unknown',
      })),
      availableWorks.map(w => ({
        id: w.id,
        title: w.title,
        composer: (w as any).composers?.name ?? 'Unknown',
        genre: w.genre ?? 'Unknown',
      }))
    )

    const msg = await claude.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
    })

    const text = msg.content[0].type === 'text' ? msg.content[0].text : '{}'
    const parsed = JSON.parse(text.replace(/^```json?\n?/, '').replace(/\n?```$/, ''))

    // Buscar dados completos das obras recomendadas
    const recommendedIds = parsed.recommendations.map((r: any) => r.work_id)
    const { data: recommendedWorks } = await supabase
      .from('works')
      .select('*, composers(id, name, image_url)')
      .in('id', recommendedIds)

    const enriched = parsed.recommendations
      .map((r: any) => ({
        work: recommendedWorks?.find(w => w.id === r.work_id),
        reason: r.reason,
      }))
      .filter((r: any) => r.work)

    return NextResponse.json({ recommendations: enriched })
  } catch (err) {
    console.error('Recommendations error:', err)
    return NextResponse.json({ recommendations: [] }, { status: 500 })
  }
}
