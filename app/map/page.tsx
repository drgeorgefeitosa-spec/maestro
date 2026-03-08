import { createClient } from '@/lib/supabase/server'
import { MapClient } from '@/components/map/MapClient'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Mapa Musical' }

export default async function MapPage() {
  const supabase = await createClient()
  const { data } = await supabase.rpc('get_map_composers')

  return (
    <div className="h-[calc(100vh-64px-96px)] flex flex-col">
      <div className="px-6 py-4 border-b border-navy-700">
        <h1 className="text-xl font-bold text-cream-100">Mapa Musical</h1>
        <p className="text-sm text-cream-400 mt-1">
          Cidades natais dos grandes compositores clássicos
        </p>
      </div>
      <div className="flex-1">
        <MapClient composers={data ?? []} />
      </div>
    </div>
  )
}
