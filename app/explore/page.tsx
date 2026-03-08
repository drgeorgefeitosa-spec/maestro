import { createClient } from '@/lib/supabase/server'
import { InfluenceGraph } from '@/components/graph/InfluenceGraph'
import type { Metadata } from 'next'
import type { GraphData } from '@/lib/types'

export const metadata: Metadata = { title: 'Explorar — Grafo de Influências' }

export default async function ExplorePage() {
  const supabase = await createClient()

  const { data: graphData } = await supabase.rpc('get_influence_graph')

  const data: GraphData = graphData ?? { nodes: [], edges: [] }

  return (
    <div className="relative h-[calc(100vh-64px-96px)]">
      <div className="absolute top-4 left-4 z-10 space-y-1">
        <h1 className="text-xl font-bold text-cream-100">Grafo de Influências</h1>
        <p className="text-sm text-cream-400">
          {data.nodes.length} compositores · {data.edges?.length ?? 0} relações
        </p>
      </div>
      <InfluenceGraph data={data} />
    </div>
  )
}
