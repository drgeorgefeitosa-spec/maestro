import { MeiliSearch } from 'meilisearch'

let _client: MeiliSearch | null = null

export function getMeilisearchClient(): MeiliSearch {
  if (!_client) {
    _client = new MeiliSearch({
      host: process.env.NEXT_PUBLIC_MEILISEARCH_URL || 'http://localhost:7700',
      apiKey: process.env.MEILISEARCH_MASTER_KEY,
    })
  }
  return _client
}

/** Cliente público (apenas busca) — usa search key, seguro para browser */
export function getPublicMeilisearchClient(): MeiliSearch {
  return new MeiliSearch({
    host: process.env.NEXT_PUBLIC_MEILISEARCH_URL || 'http://localhost:7700',
    // Sem API key: Meilisearch permite busca sem chave por padrão
    // Em produção, configure uma search-only key
  })
}
