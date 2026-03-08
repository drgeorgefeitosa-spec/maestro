import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { WorkDetailUI } from '@/components/works/WorkDetailUI'
import type { Metadata } from 'next'

interface PageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params
  const supabase = await createClient()
  const { data } = await supabase.from('works').select('title').eq('id', id).single()
  return { title: data?.title ?? 'Obra' }
}

export default async function WorkPage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClient()

  const { data: work } = await supabase
    .from('works')
    .select('*, composers(id, name, image_url, nationality, periods(name, color_hex))')
    .eq('id', id)
    .single()

  if (!work) notFound()

  const { data: related } = await supabase
    .from('works')
    .select('id, title, composer_id, composers(name)')
    .eq('genre', work.genre ?? '')
    .neq('id', id)
    .not('audio_url', 'is', null)
    .limit(6)

  return <WorkDetailUI work={work} related={related ?? []} />
}
