/** Prompt para gerar dados de um compositor e suas obras */
export function composerPrompt(name: string): string {
  return `You are a classical music database assistant. Return ONLY valid JSON with no explanation, no markdown, no code blocks.

Generate a complete database record for the classical composer "${name}" with this exact structure:
{
  "name": "${name}",
  "birth_year": <number>,
  "death_year": <number or null if still alive>,
  "nationality": "<country>",
  "period": "<one of: Medieval, Renaissance, Baroque, Classical, Romantic, Modern, Contemporary>",
  "bio": "<3-4 sentences about musical style, historical significance, and major contributions>",
  "birth_city": "<city name>",
  "birth_lat": <latitude as decimal number>,
  "birth_lng": <longitude as decimal number>,
  "wikipedia_url": "https://en.wikipedia.org/wiki/<Article_Name>",
  "works": [
    {
      "title": "<full title of the work>",
      "year": <year of composition, number or null>,
      "genre": "<one of: Symphony, Concerto, Sonata, Opera, Mass, Suite, Prelude, Fugue, Quartet, Quintet, Cantata, Oratorio, Etude, Nocturne, Waltz, Overture, Variations, Other>",
      "duration": <approximate duration in seconds, e.g. 1800 for 30 minutes>,
      "instrumentation": ["<instrument1>", "<instrument2>"],
      "catalogue_num": "<catalogue number like BWV 565, K. 331, Op. 67 or null>",
      "key_signature": "<e.g. C major, D minor, or null>",
      "description": "<1-2 sentences about this specific work>"
    }
  ]
}

Include exactly 20 of the composer's most significant and well-known works.
Use accurate historical data. Instrumentation should be an array of strings.`
}

/** Prompt para detectar relações de influência entre compositores */
export function influencesPrompt(composerNames: string[]): string {
  return `You are a musicologist. Given this list of classical composers:
${composerNames.map((n, i) => `${i + 1}. ${n}`).join('\n')}

Return ONLY valid JSON with no explanation, no markdown, no code blocks.

Identify influence relationships where one composer was clearly influenced by another.
Only include pairs where there is strong historical evidence.
Only include composers from the provided list.

{
  "influences": [
    {
      "composer": "<name of the composer who was influenced>",
      "influenced_by": "<name of the composer who influenced them>",
      "strength": <1-5, where 5 is strongest influence>,
      "note": "<one sentence explaining the influence>"
    }
  ]
}`
}

/** Prompt para recomendar obras com base no histórico */
export function recommendationsPrompt(
  listenedWorks: { title: string; composer: string; genre: string }[],
  availableWorks: { id: string; title: string; composer: string; genre: string }[]
): string {
  return `You are a classical music recommendation system. Based on a user's listening history, recommend 5 works they might enjoy.

User has listened to:
${listenedWorks.map(w => `- "${w.title}" by ${w.composer} (${w.genre})`).join('\n')}

Available works to recommend from:
${availableWorks.map(w => `- ID: ${w.id} | "${w.title}" by ${w.composer} (${w.genre})`).join('\n')}

Return ONLY valid JSON with no explanation:
{
  "recommendations": [
    {
      "work_id": "<exact ID from the available works list>",
      "reason": "<1 sentence explaining why this work matches the user's taste>"
    }
  ]
}`
}
