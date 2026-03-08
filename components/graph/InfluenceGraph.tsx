'use client'

import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import * as d3 from 'd3'
import type { GraphData, GraphNode, GraphEdge } from '@/lib/types'

interface InfluenceGraphProps {
  data: GraphData
  width?: number
  height?: number
  mini?: boolean          // mini preview no perfil do compositor
  centerId?: string       // focar em um nó específico (mini mode)
}

export function InfluenceGraph({
  data,
  mini = false,
  centerId,
}: InfluenceGraphProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const router = useRouter()

  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return
    if (!data.nodes?.length) return

    const container = containerRef.current
    const width = container.clientWidth
    const height = container.clientHeight

    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    svg.attr('width', width).attr('height', height)

    // Zoom behavior
    const g = svg.append('g')
    if (!mini) {
      const zoom = d3.zoom<SVGSVGElement, unknown>()
        .scaleExtent([0.2, 4])
        .on('zoom', (event) => {
          g.attr('transform', event.transform.toString())
        })
      svg.call(zoom)
    }

    // Filtrar nós relevantes em modo mini
    let nodes: GraphNode[]
    let edges: GraphEdge[]

    if (mini && centerId) {
      const neighborIds = new Set<string>()
      neighborIds.add(centerId)
      ;(data.edges ?? []).forEach(e => {
        const src = typeof e.source === 'object' ? e.source.id : e.source as string
        const tgt = typeof e.target === 'object' ? e.target.id : e.target as string
        if (src === centerId) neighborIds.add(tgt)
        if (tgt === centerId) neighborIds.add(src)
      })
      nodes = data.nodes.filter(n => neighborIds.has(n.id))
      edges = (data.edges ?? []).filter(e => {
        const src = typeof e.source === 'object' ? e.source.id : e.source as string
        const tgt = typeof e.target === 'object' ? e.target.id : e.target as string
        return neighborIds.has(src) && neighborIds.has(tgt)
      })
    } else {
      nodes = [...data.nodes]
      edges = [...(data.edges ?? [])]
    }

    // Clonar para D3 não mutar os dados originais
    const simNodes = nodes.map(n => ({ ...n }))
    const simEdges = edges.map(e => ({
      ...e,
      source: typeof e.source === 'object' ? e.source.id : e.source,
      target: typeof e.target === 'object' ? e.target.id : e.target,
    }))

    // Simulação de força
    const simulation = d3.forceSimulation(simNodes as any)
      .force('link', d3.forceLink(simEdges as any)
        .id((d: any) => d.id)
        .distance(mini ? 60 : 120)
        .strength(0.3)
      )
      .force('charge', d3.forceManyBody().strength(mini ? -100 : -400))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide(mini ? 20 : 35))

    // Arestas
    const link = g.append('g').attr('class', 'links')
      .selectAll('line')
      .data(simEdges)
      .join('line')
      .attr('stroke', '#243046')
      .attr('stroke-width', (d: any) => Math.max(1, (d.strength ?? 3) * 0.5))
      .attr('stroke-opacity', 0.6)
      .attr('marker-end', 'url(#arrowhead)')

    // Marcador de seta
    svg.append('defs').append('marker')
      .attr('id', 'arrowhead')
      .attr('viewBox', '0 -3 6 6')
      .attr('refX', mini ? 16 : 22)
      .attr('refY', 0)
      .attr('markerWidth', 4)
      .attr('markerHeight', 4)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-3L6,0L0,3')
      .attr('fill', '#243046')

    // Nós (grupos)
    const nodeRadius = mini ? 14 : 22
    const node = g.append('g').attr('class', 'nodes')
      .selectAll('g')
      .data(simNodes)
      .join('g')
      .attr('cursor', 'pointer')
      .on('click', (_event, d: any) => {
        router.push(`/composers/${d.id}`)
      })

    // Círculo de fundo colorido por período
    node.append('circle')
      .attr('r', nodeRadius)
      .attr('fill', (d: any) => d.color ?? '#4b5563')
      .attr('fill-opacity', 0.3)
      .attr('stroke', (d: any) => d.color ?? '#4b5563')
      .attr('stroke-width', 1.5)

    // Label
    if (!mini) {
      node.append('text')
        .attr('y', nodeRadius + 12)
        .attr('text-anchor', 'middle')
        .attr('fill', '#faf8ef')
        .attr('font-size', '10px')
        .attr('pointer-events', 'none')
        .text((d: any) => {
          const parts = d.name.split(' ')
          return parts[parts.length - 1] // só o sobrenome
        })
    }

    // Highlight do nó central em modo mini
    if (mini && centerId) {
      node.filter((d: any) => d.id === centerId)
        .select('circle')
        .attr('stroke', '#fbbf24')
        .attr('stroke-width', 3)
        .attr('fill-opacity', 0.5)
    }

    // Drag behavior
    const drag = d3.drag<SVGGElement, any>()
      .on('start', (event, d) => {
        if (!event.active) simulation.alphaTarget(0.3).restart()
        d.fx = d.x; d.fy = d.y
      })
      .on('drag', (event, d) => {
        d.fx = event.x; d.fy = event.y
      })
      .on('end', (event, d) => {
        if (!event.active) simulation.alphaTarget(0)
        d.fx = null; d.fy = null
      })

    node.call(drag as any)

    // Hover tooltip
    node
      .on('mouseenter', function(_event, d: any) {
        d3.select(this).select('circle')
          .attr('stroke-width', 3)
          .attr('fill-opacity', 0.6)
        // Mostrar tooltip
        const tip = g.append('text')
          .attr('class', 'tooltip')
          .attr('x', d.x ?? 0)
          .attr('y', (d.y ?? 0) - nodeRadius - 4)
          .attr('text-anchor', 'middle')
          .attr('fill', '#faf8ef')
          .attr('font-size', '11px')
          .attr('font-weight', 'bold')
          .attr('pointer-events', 'none')
          .text(d.name)
      })
      .on('mouseleave', function(_event, d: any) {
        if (mini && d.id === centerId) {
          d3.select(this).select('circle').attr('stroke-width', 3).attr('fill-opacity', 0.5)
        } else {
          d3.select(this).select('circle').attr('stroke-width', 1.5).attr('fill-opacity', 0.3)
        }
        g.selectAll('.tooltip').remove()
      })

    // Atualiza posições a cada tick
    simulation.on('tick', () => {
      link
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y)

      node.attr('transform', (d: any) => `translate(${d.x ?? 0},${d.y ?? 0})`)
    })

    return () => { simulation.stop() }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, mini, centerId])

  return (
    <div ref={containerRef} className="w-full h-full">
      <svg ref={svgRef} className="w-full h-full" />
    </div>
  )
}
