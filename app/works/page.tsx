import { createClient } from '@/lib/supabase/server'
import { WorksListUI } from '@/components/works/WorksListUI'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Obras' }

interface PageProps {
  searchParams: Promise<{ genre?: string }>
}

export default async function WorksPage({ searchParams }: PageProps) {
  const { genre } = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from('works')
    .select('id, title, year, genre, duration, audio_url, catalogue_num, composer_id, composers(id, name)')
    .order('year')
    .limit(200)

  if (genre) query = query.eq('genre', genre)

  const { data: works } = await query

  return <WorksListUI works={works ?? []} activeGenre={genre} />
}
