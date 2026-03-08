'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { PERIOD_LABELS } from '@/lib/utils/periodColors'

interface MapComposer {
  id: string
  name: string
  birth_year: number | null
  birth_city: string | null
  birth_lat: number
  birth_lng: number
  nationality: string | null
  image_url: string | null
  period_name: string | null
  period_color: string | null
}

interface Props {
  composers: MapComposer[]
}

export function MapClient({ composers }: Props) {
  const mapRef = useRef<HTMLDivElement>(null)
  const [selectedPeriod, setSelectedPeriod] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    if (!mapRef.current) return
    if (!process.env.NEXT_PUBLIC_MAPBOX_TOKEN) {
      // Sem token: mostrar mensagem
      return
    }

    let map: any
    let mapboxgl: any

    import('mapbox-gl').then(async (module) => {
      mapboxgl = module.default
      mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN

      map = new mapboxgl.Map({
        container: mapRef.current!,
        style: 'mapbox://styles/mapbox/dark-v11',
        center: [10, 48],
        zoom: 3.5,
      })

      map.on('load', () => {
        const filtered = selectedPeriod
          ? composers.filter(c => c.period_name === selectedPeriod)
          : composers

        filtered.forEach(composer => {
          if (!composer.birth_lat || !composer.birth_lng) return

          const el = document.createElement('div')
          el.style.cssText = `
            width: 32px; height: 32px; border-radius: 50%;
            background: ${composer.period_color ?? '#4b5563'}33;
            border: 2px solid ${composer.period_color ?? '#4b5563'};
            display: flex; align-items: center; justify-content: center;
            cursor: pointer; font-size: 16px; color: #faf8ef;
            transition: transform 0.15s;
          `
          el.textContent = '♪'
          el.title = composer.name

          el.addEventListener('mouseenter', () => { el.style.transform = 'scale(1.3)' })
          el.addEventListener('mouseleave', () => { el.style.transform = 'scale(1)' })
          el.addEventListener('click', () => router.push(`/composers/${composer.id}`))

          const popup = new mapboxgl.Popup({ offset: 20 })
            .setHTML(`
              <div style="color:#0a0f1e;font-family:system-ui;">
                <strong>${composer.name}</strong><br/>
                <span style="color:#555;">${composer.birth_city ?? ''} · ${composer.birth_year ?? ''}</span><br/>
                <span style="color:${composer.period_color};">${composer.period_name ?? ''}</span>
              </div>
            `)

          new mapboxgl.Marker(el)
            .setLngLat([composer.birth_lng, composer.birth_lat])
            .setPopup(popup)
            .addTo(map)
        })
      })
    })

    return () => { map?.remove() }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPeriod])

  const hasToken = !!process.env.NEXT_PUBLIC_MAPBOX_TOKEN

  if (!hasToken) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="text-4xl text-amber-400">◉</div>
          <p className="text-cream-300 font-medium">Configure NEXT_PUBLIC_MAPBOX_TOKEN</p>
          <p className="text-cream-400 text-sm">
            Adicione seu token Mapbox no arquivo .env.local para habilitar o mapa.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative h-full">
      {/* Period filter */}
      <div className="absolute top-4 left-4 z-10 flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedPeriod(null)}
          className={`px-3 py-1 rounded-full text-xs transition-colors ${
            !selectedPeriod ? 'bg-amber-500 text-navy-950 font-medium' : 'bg-navy-800/90 text-cream-300 border border-navy-600'
          }`}>
          Todos
        </button>
        {PERIOD_LABELS.map(p => (
          <button key={p}
            onClick={() => setSelectedPeriod(selectedPeriod === p ? null : p)}
            className={`px-3 py-1 rounded-full text-xs transition-colors ${
              selectedPeriod === p ? 'bg-amber-500 text-navy-950 font-medium' : 'bg-navy-800/90 text-cream-300 border border-navy-600'
            }`}>
            {p}
          </button>
        ))}
      </div>
      <div ref={mapRef} className="w-full h-full" />
    </div>
  )
}
