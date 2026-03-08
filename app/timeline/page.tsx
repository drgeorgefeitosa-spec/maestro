import { createClient } from '@/lib/supabase/server'
import { TimelineClient } from '@/components/timeline/TimelineClient'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Timeline Musical' }

export default async function TimelinePage() {
  const supabase = await createClient()

  const [{ data: composers }, { data: periods }] = await Promise.all([
    supabase
      .from('composers')
      .select('id, name, birth_year, death_year, image_url, periods(name, color_hex)')
      .order('birth_year'),
    supabase
      .from('periods')
      .select('id, name, start_year, end_year, color_hex')
      .order('start_year'),
  ])

  return (
    <div className="h-[calc(100vh-64px-96px)] flex flex-col">
      <div className="px-6 py-4 border-b border-navy-700">
        <h1 className="text-xl font-bold text-cream-100">Timeline da Música Clássica</h1>
        <p className="text-sm text-cream-400 mt-1">
          500 anos de história musical em uma linha do tempo interativa
        </p>
      </div>
      <div className="flex-1 overflow-hidden">
        <TimelineClient composers={(composers ?? []) as any[]} periods={periods ?? []} />
      </div>
    </div>
  )
}
