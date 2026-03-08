/**
 * Maestro — Busca áudio de domínio público no Internet Archive
 * Uso: npx tsx scripts/fetch-audio.ts
 */

import { createClient } from '@supabase/supabase-js'
require('dotenv').config({ path: '.env.local' })

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

// Identificadores conhecidos e verificados no Internet Archive
// Formato: { workTitleFragment: { id: 'ia-identifier', file: 'filename.mp3' } }
const KNOWN_IA: Record<string, { id: string; file: string }> = {
  'Moonlight Sonata': {
    id: 'beethoven-piano-sonata-no.-14-in-c-sharp-minor-op.-27-no.-2-moonlight',
    file: 'Beethoven_Piano_Sonata_No._14_in_C_sharp_minor_Op._27_No._2_Moonlight.mp3',
  },
  'Clair de Lune': {
    id: 'ClairDeLune_Debussy',
    file: 'Clair_de_lune.mp3',
  },
  'Air on the G String': {
    id: 'bach-air-on-g-string',
    file: 'bach-air-on-g-string.mp3',
  },
  'Eine kleine Nachtmusik': {
    id: 'EineKleineNachtmusik',
    file: 'Mozart_Eine_Kleine_Nachtmusik.mp3',
  },
  'Four Seasons': {
    id: 'VivaldiTheFourSeasons',
    file: 'Vivaldi_Four_Seasons_Spring.mp3',
  },
  'Swan Lake': {
    id: 'TchaikovskySWANLAKE',
    file: 'Tchaikovsky_Swan_Lake_Op20.mp3',
  },
  'Nocturne': {
    id: 'chopin-nocturne-op-9-no-2',
    file: 'Chopin_-_Nocturne_Op_9_No_2.mp3',
  },
  'Gymnopédie': {
    id: 'ErikSatieGymnopedies',
    file: 'Gymnopedie_No_1.mp3',
  },
  'Canon in D': {
    id: 'PachelbelCanonInD',
    file: 'Pachelbel_Canon_in_D.mp3',
  },
  'Symphony No. 5': {
    id: 'Beethoven5thSymphony',
    file: 'Beethoven_Symphony_No_5.mp3',
  },
  'Symphony No. 9': {
    id: 'beethoven-9th-symphony',
    file: 'beethoven_symphony_no_9.mp3',
  },
  'Well-Tempered Clavier': {
    id: 'JS_Bach_Well_Tempered_Clavier',
    file: 'Bach_WTC_Book1_Prelude1.mp3',
  },
  'Goldberg Variations': {
    id: 'Bach_GoldbergVariations',
    file: 'Bach_Goldberg_Variations.mp3',
  },
  'Brandenburg Concerto': {
    id: 'BachBrandenburg',
    file: 'Bach_Brandenburg_Concerto_3.mp3',
  },
  'Toccata and Fugue': {
    id: 'BachToccataAndFugue',
    file: 'Bach_Toccata_Fugue_Dm.mp3',
  },
  'Piano Concerto No. 1': {
    id: 'TchaikovskyPianoConcerto1',
    file: 'Tchaikovsky_Piano_Concerto_1.mp3',
  },
  'Nutcracker': {
    id: 'TchaikovskyNutcracker',
    file: 'Tchaikovsky_Nutcracker_Suite.mp3',
  },
  '1812 Overture': {
    id: 'Tchaikovsky1812Overture',
    file: 'Tchaikovsky_1812_Overture.mp3',
  },
  'Unfinished Symphony': {
    id: 'Schubert_Unfinished_Symphony',
    file: 'Schubert_Symphony_8_Unfinished.mp3',
  },
  'Ave Maria': {
    id: 'SchubertAveMaria',
    file: 'Schubert_Ave_Maria.mp3',
  },
  'Hungarian Rhapsody': {
    id: 'LisztHungarianRhapsody2',
    file: 'Liszt_Hungarian_Rhapsody_2.mp3',
  },
  'Liebestraum': {
    id: 'LisztLiebestraum',
    file: 'Liszt_Liebestraum_3.mp3',
  },
  'Symphonie Fantastique': {
    id: 'BerliozSymphonieFantastique',
    file: 'Berlioz_Symphonie_Fantastique.mp3',
  },
  'Für Elise': {
    id: 'FurElise_Beethoven',
    file: 'Fur_Elise.mp3',
  },
  'Ode to Joy': {
    id: 'beethoven-ode-to-joy',
    file: 'beethoven_ode_to_joy.mp3',
  },
  'Water Music': {
    id: 'HandelWaterMusic',
    file: 'Handel_Water_Music.mp3',
  },
  'Messiah': {
    id: 'HandelMessiah',
    file: 'Handel_Messiah_Hallelujah.mp3',
  },
  'Four Seasons Spring': {
    id: 'VivaldiSpring',
    file: 'Vivaldi_Spring.mp3',
  },
  'Requiem': {
    id: 'MozartRequiem',
    file: 'Mozart_Requiem.mp3',
  },
  'Symphony No. 40': {
    id: 'MozartSymphony40',
    file: 'Mozart_Symphony_40.mp3',
  },
  'Piano Sonata No. 11': {
    id: 'MozartTurkishMarch',
    file: 'Mozart_Turkish_March.mp3',
  },
}

// Busca no Internet Archive por nome da obra + compositor
async function searchInternetArchive(workTitle: string, composerName: string): Promise<string | null> {
  try {
    const query = encodeURIComponent(`"${workTitle}" AND creator:"${composerName}" AND mediatype:audio`)
    const url = `https://archive.org/advancedsearch.php?q=${query}&fl=identifier,title,creator&rows=3&output=json`

    const res = await fetch(url, {
      headers: { 'User-Agent': 'Maestro/1.0 (classical music; educational)' }
    })
    if (!res.ok) return null

    const data = await res.json()
    const docs = data?.response?.docs ?? []
    if (!docs.length) return null

    // Pega o primeiro resultado e busca ficheiros MP3
    const identifier = docs[0].identifier
    return await getFirstMp3(identifier)
  } catch {
    return null
  }
}

async function getFirstMp3(identifier: string): Promise<string | null> {
  try {
    const res = await fetch(`https://archive.org/metadata/${identifier}`)
    if (!res.ok) return null

    const data = await res.json()
    const files: Array<{ name: string; format: string }> = data?.files ?? []

    const mp3 = files.find(f =>
      f.format === 'MP3' ||
      f.name.toLowerCase().endsWith('.mp3')
    )
    if (!mp3) return null

    return `https://archive.org/download/${identifier}/${encodeURIComponent(mp3.name)}`
  } catch {
    return null
  }
}

function findKnownUrl(title: string): string | null {
  for (const [fragment, { id, file }] of Object.entries(KNOWN_IA)) {
    if (title.toLowerCase().includes(fragment.toLowerCase())) {
      return `https://archive.org/download/${id}/${encodeURIComponent(file)}`
    }
  }
  return null
}

async function main() {
  console.log('🎵 Buscando áudio no Internet Archive...\n')

  const { data: works, error } = await supabase
    .from('works')
    .select('id, title, composer_id, composers(name)')
    .is('audio_url', null)
    .limit(100)

  if (error) { console.error(error); process.exit(1) }
  if (!works?.length) {
    console.log('✅ Todas as obras já têm áudio!')
    return
  }

  console.log(`🔍 ${works.length} obras sem áudio\n`)

  let found = 0, notFound = 0

  for (const work of works) {
    const composerName = (work as any).composers?.name ?? ''
    process.stdout.write(`  ${work.title} (${composerName})... `)

    // 1. Tenta identificadores conhecidos primeiro
    let audioUrl = findKnownUrl(work.title)

    // 2. Se não encontrou, busca na API do Internet Archive
    if (!audioUrl) {
      audioUrl = await searchInternetArchive(work.title, composerName)
      // Pausa para não sobrecarregar a API
      await new Promise(r => setTimeout(r, 500))
    }

    if (audioUrl) {
      await supabase.from('works').update({ audio_url: audioUrl, source: 'internet_archive' }).eq('id', work.id)
      console.log('✅')
      found++
    } else {
      console.log('❌')
      notFound++
    }
  }

  console.log(`\n🎉 Concluído! ${found} áudios encontrados, ${notFound} não encontrados.`)
}

main()
