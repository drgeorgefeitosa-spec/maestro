import { getMeilisearchClient } from './client'

export async function configureIndexes() {
  const client = getMeilisearchClient()

  // ── Índice de compositores ────────────────────────────────────────────────
  const composersIndex = client.index('composers')
  await composersIndex.updateSettings({
    searchableAttributes: ['name', 'bio', 'nationality', 'birth_city'],
    filterableAttributes: ['period', 'nationality', 'birth_year'],
    sortableAttributes: ['birth_year', 'name'],
    rankingRules: ['words', 'typo', 'proximity', 'attribute', 'sort', 'exactness'],
    typoTolerance: {
      enabled: true,
      minWordSizeForTypos: { oneTypo: 4, twoTypos: 8 },
    },
  })

  // ── Índice de obras ───────────────────────────────────────────────────────
  const worksIndex = client.index('works')
  await worksIndex.updateSettings({
    searchableAttributes: ['title', 'description', 'genre', 'catalogue_num', 'composer_name'],
    filterableAttributes: ['genre', 'composer_id', 'year', 'source'],
    sortableAttributes: ['year', 'title'],
    typoTolerance: {
      enabled: true,
      minWordSizeForTypos: { oneTypo: 4, twoTypos: 8 },
    },
  })

  console.log('✅ Meilisearch indexes configured')
}

export type ComposerDocument = {
  id: string
  name: string
  bio: string | null
  nationality: string | null
  birth_city: string | null
  birth_year: number | null
  period: string | null
  image_url: string | null
}

export type WorkDocument = {
  id: string
  title: string
  composer_id: string
  composer_name: string
  year: number | null
  genre: string | null
  duration: number | null
  catalogue_num: string | null
  description: string | null
  source: string | null
}
