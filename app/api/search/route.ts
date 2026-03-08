import { NextRequest, NextResponse } from 'next/server'
import { getMeilisearchClient } from '@/lib/meilisearch/client'

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q')?.trim()

  if (!q || q.length < 2) {
    return NextResponse.json({ composers: [], works: [], query: q ?? '' })
  }

  try {
    const client = getMeilisearchClient()

    const [composersResult, worksResult] = await Promise.all([
      client.index('composers').search(q, { limit: 5, attributesToHighlight: ['name'] }),
      client.index('works').search(q, { limit: 5, attributesToHighlight: ['title'] }),
    ])

    return NextResponse.json({
      composers: composersResult.hits,
      works: worksResult.hits,
      query: q,
    })
  } catch (err) {
    // Fallback para Supabase se Meilisearch não estiver disponível
    console.warn('Meilisearch unavailable, falling back to Supabase', err)
    return fallbackToSupabase(q)
  }
}

async function fallbackToSupabase(q: string) {
  const { createClient } = await import('@supabase/supabase-js')
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  const [{ data: composers }, { data: works }] = await Promise.all([
    supabase
      .from('composers')
      .select('id, name, nationality, birth_year, image_url, periods(name)')
      .ilike('name', `%${q}%`)
      .limit(5),
    supabase
      .from('works')
      .select('id, title, genre, composer_id, composers(name)')
      .ilike('title', `%${q}%`)
      .limit(5),
  ])

  return NextResponse.json({
    composers: composers ?? [],
    works: works ?? [],
    query: q,
  })
}
