// ── Database Types ────────────────────────────────────────────────────────────

export interface Period {
  id: string
  name: string
  start_year: number
  end_year: number
  description: string | null
  color_hex: string
  created_at?: string
}

export interface Composer {
  id: string
  name: string
  birth_year: number | null
  death_year: number | null
  nationality: string | null
  period_id: string | null
  bio: string | null
  image_url: string | null
  birth_city: string | null
  birth_lat: number | null
  birth_lng: number | null
  wikipedia_url: string | null
  created_at?: string
  updated_at?: string
  // joined fields
  period?: Period | null
}

export interface Work {
  id: string
  composer_id: string
  title: string
  year: number | null
  genre: string | null
  duration: number | null          // seconds
  instrumentation: string[] | null
  audio_url: string | null
  source: string | null            // 'musopen' | 'internet_archive' | 'imslp'
  external_id: string | null
  description: string | null
  key_signature: string | null
  catalogue_num: string | null
  created_at?: string
  updated_at?: string
  // joined fields
  composer?: Composer | null
}

export interface Influence {
  composer_id: string
  influenced_by_id: string
  strength: number
  source_note: string | null
  created_at?: string
}

// ── Graph Types ───────────────────────────────────────────────────────────────

export interface GraphNode {
  id: string
  name: string
  period: string | null
  color: string
  image_url: string | null
  birth_year: number | null
  // D3 simulation fields (added at runtime)
  x?: number
  y?: number
  vx?: number
  vy?: number
  fx?: number | null
  fy?: number | null
}

export interface GraphEdge {
  source: string | GraphNode
  target: string | GraphNode
  strength: number
}

export interface GraphData {
  nodes: GraphNode[]
  edges: GraphEdge[]
}

// ── Player Types ──────────────────────────────────────────────────────────────

export interface PlayerState {
  currentTrack: Work | null
  queue: Work[]
  queueIndex: number
  isPlaying: boolean
  currentTime: number
  duration: number
  volume: number
  isMuted: boolean
}

export interface PlayerActions {
  play: (track: Work, queue?: Work[]) => void
  pause: () => void
  resume: () => void
  seek: (seconds: number) => void
  next: () => void
  prev: () => void
  setVolume: (vol: number) => void
  toggleMute: () => void
  addToQueue: (track: Work) => void
}

// ── Search Types ──────────────────────────────────────────────────────────────

export interface SearchResults {
  composers: Composer[]
  works: Work[]
  query: string
}

// ── Genre Options ─────────────────────────────────────────────────────────────

export const GENRES = [
  'Symphony', 'Concerto', 'Sonata', 'Opera', 'Mass', 'Suite',
  'Prelude', 'Fugue', 'Quartet', 'Quintet', 'Cantata', 'Oratorio',
  'Etude', 'Nocturne', 'Waltz', 'Overture', 'Variations', 'Other',
] as const

export type Genre = typeof GENRES[number]
