'use client'

import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import * as d3 from 'd3'

interface TimelineComposer {
  id: string
  name: string
  birth_year: number | null
  death_year: number | null
  image_url: string | null
  periods?: { name: string; color_hex: string } | null
}

interface TimelinePeriod {
  id: string
  name: string
  start_year: number
  end_year: number
  color_hex: string
}

interface Props {
  composers: TimelineComposer[]
  periods: TimelinePeriod[]
}

const YEAR_START = 1400
const YEAR_END = 2000
const PX_PER_YEAR = 12
const TOTAL_WIDTH = (YEAR_END - YEAR_START) * PX_PER_YEAR
const LANE_HEIGHT = 60
const ERA_BAND_HEIGHT = 24
const TOP_OFFSET = 48

export function TimelineClient({ composers, periods }: Props) {
  const svgRef = useRef<SVGSVGElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const router = useRouter()

  const validComposers = composers.filter(c => c.birth_year)

  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return

    const containerH = containerRef.current.clientHeight
    const svgHeight = Math.max(containerH, TOP_OFFSET + ERA_BAND_HEIGHT + validComposers.length * LANE_HEIGHT + 40)

    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()
    svg.attr('width', TOTAL_WIDTH + 80).attr('height', svgHeight)

    const g = svg.append('g').attr('transform', 'translate(40,0)')

    // Scale
    const xScale = d3.scaleLinear()
      .domain([YEAR_START, YEAR_END])
      .range([0, TOTAL_WIDTH])

    // Era bands
    const erasGroup = g.append('g')
    periods.forEach(period => {
      const x = xScale(Math.max(period.start_year, YEAR_START))
      const w = xScale(Math.min(period.end_year, YEAR_END)) - x
      if (w <= 0) return

      erasGroup.append('rect')
        .attr('x', x).attr('y', TOP_OFFSET)
        .attr('width', w).attr('height', ERA_BAND_HEIGHT)
        .attr('fill', period.color_hex)
        .attr('opacity', 0.2)

      erasGroup.append('text')
        .attr('x', x + w / 2).attr('y', TOP_OFFSET + 16)
        .attr('text-anchor', 'middle')
        .attr('fill', period.color_hex)
        .attr('font-size', '10px')
        .attr('font-weight', 'bold')
        .text(period.name)
    })

    // Axis
    const xAxis = d3.axisTop(xScale)
      .tickValues(d3.range(YEAR_START, YEAR_END + 1, 50))
      .tickFormat(d => `${d}`)

    g.append('g')
      .attr('transform', `translate(0, ${TOP_OFFSET})`)
      .call(xAxis)
      .call(a => a.select('.domain').attr('stroke', '#243046'))
      .call(a => a.selectAll('text').attr('fill', '#ede3c0').attr('font-size', '10px'))
      .call(a => a.selectAll('line').attr('stroke', '#243046'))

    // Vertical grid
    g.append('g').attr('class', 'grid')
      .selectAll('line')
      .data(d3.range(YEAR_START, YEAR_END + 1, 50))
      .join('line')
      .attr('x1', d => xScale(d)).attr('x2', d => xScale(d))
      .attr('y1', TOP_OFFSET).attr('y2', svgHeight - 20)
      .attr('stroke', '#1a2535')
      .attr('stroke-width', 1)

    // Composer lanes
    const composersGroup = g.append('g')
    validComposers.forEach((composer, i) => {
      const y = TOP_OFFSET + ERA_BAND_HEIGHT + i * LANE_HEIGHT + LANE_HEIGHT / 2
      const birthX = xScale(composer.birth_year!)
      const deathX = xScale(Math.min(composer.death_year ?? YEAR_END, YEAR_END))
      const color = composer.periods?.color_hex ?? '#4b5563'

      // Life span line
      composersGroup.append('line')
        .attr('x1', birthX).attr('x2', deathX)
        .attr('y1', y).attr('y2', y)
        .attr('stroke', color).attr('stroke-width', 2).attr('opacity', 0.4)

      // Birth circle
      const nodeG = composersGroup.append('g')
        .attr('transform', `translate(${birthX},${y})`)
        .attr('cursor', 'pointer')
        .on('click', () => router.push(`/composers/${composer.id}`))

      nodeG.append('circle')
        .attr('r', 12)
        .attr('fill', color).attr('fill-opacity', 0.3)
        .attr('stroke', color).attr('stroke-width', 1.5)

      nodeG.append('text')
        .attr('x', 16).attr('y', 4)
        .attr('fill', '#faf8ef').attr('font-size', '10px')
        .text(composer.name)

      // Hover
      nodeG
        .on('mouseenter', function() {
          d3.select(this).select('circle')
            .attr('fill-opacity', 0.6).attr('stroke-width', 3)
        })
        .on('mouseleave', function() {
          d3.select(this).select('circle')
            .attr('fill-opacity', 0.3).attr('stroke-width', 1.5)
        })
    })

    // Zoom & pan (x-axis only)
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 8])
      .translateExtent([[0, 0], [TOTAL_WIDTH + 80, svgHeight]])
      .on('zoom', (event) => {
        g.attr('transform', `translate(${event.transform.x + 40},0) scale(${event.transform.k},1)`)
      })

    d3.select(svgRef.current).call(zoom)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [composers, periods])

  return (
    <div ref={containerRef} className="w-full h-full overflow-auto">
      <svg ref={svgRef} />
    </div>
  )
}
