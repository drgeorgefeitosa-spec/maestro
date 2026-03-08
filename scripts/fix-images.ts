/**
 * Maestro — Corrige URLs de imagens problemáticas
 * Uso: npx tsx scripts/fix-images.ts
 */

import { createClient } from '@supabase/supabase-js'
require('dotenv').config({ path: '.env.local' })

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

// Retratos conhecidos e fiáveis (thumbnails do Wikimedia)
const KNOWN_PORTRAITS: Record<string, string> = {
  'Wolfgang Amadeus Mozart':   'https://upload.wikimedia.org/wikipedia/commons/thumb/4/47/Croce-Mozart-Detail.jpg/400px-Croce-Mozart-Detail.jpg',
  'Ludwig van Beethoven':      'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/Beethoven.jpg/400px-Beethoven.jpg',
  'Franz Schubert':            'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5b/Schubert_by_Rieder_1825.jpg/400px-Schubert_by_Rieder_1825.jpg',
  'Johann Sebastian Bach':     'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6a/Johann_Sebastian_Bach.jpg/400px-Johann_Sebastian_Bach.jpg',
  'Frédéric Chopin':           'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Frederic_Chopin_photo.jpeg/400px-Frederic_Chopin_photo.jpeg',
  'Franz Joseph Haydn':        'https://upload.wikimedia.org/wikipedia/commons/thumb/0/05/Joseph_Haydn.jpg/400px-Joseph_Haydn.jpg',
  'Antonio Vivaldi':           'https://upload.wikimedia.org/wikipedia/commons/thumb/b/bd/Vivaldi.jpg/400px-Vivaldi.jpg',
  'George Frideric Handel':    'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/George_Frideric_Handel_by_Balthasar_Denner.jpg/400px-George_Frideric_Handel_by_Balthasar_Denner.jpg',
  'Johannes Brahms':           'https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/JohannesBrahms.jpg/400px-JohannesBrahms.jpg',
  'Richard Wagner':            'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/RichardWagner.jpg/400px-RichardWagner.jpg',
  'Pyotr Ilyich Tchaikovsky':  'https://upload.wikimedia.org/wikipedia/commons/thumb/2/20/Tchaikovsky_by_Reutlinger_%281892%29.jpg/400px-Tchaikovsky_by_Reutlinger_%281892%29.jpg',
  'Claude Debussy':            'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/Claude_Debussy_by_Atelier_Nadar_%281908%29.jpg/400px-Claude_Debussy_by_Atelier_Nadar_%281908%29.jpg',
  'Antonín Dvořák':            'https://upload.wikimedia.org/wikipedia/commons/thumb/1/12/Dvorak.jpg/400px-Dvorak.jpg',
  'Robert Schumann':           'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/Robert_Schumann_1839.jpg/400px-Robert_Schumann_1839.jpg',
  'Franz Liszt':               'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0d/Franz_Liszt_by_Herman_Biow-_crop.jpg/400px-Franz_Liszt_by_Herman_Biow-_crop.jpg',
  'Hector Berlioz':            'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fd/Hector-Berlioz-1845.png/400px-Hector-Berlioz-1845.png',
  'Giuseppe Verdi':            'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9a/Giuseppe_Verdi_by_Ferdinand_Mulnier.jpg/400px-Giuseppe_Verdi_by_Ferdinand_Mulnier.jpg',
  'Henry Purcell':             'https://upload.wikimedia.org/wikipedia/commons/thumb/d/df/Henry_Purcell_Closterman.jpg/400px-Henry_Purcell_Closterman.jpg',
  'Claudio Monteverdi':        'https://upload.wikimedia.org/wikipedia/commons/thumb/0/02/Bernardo_Strozzi_-_Claudio_Monteverdi_%28c.1630%29.jpg/400px-Bernardo_Strozzi_-_Claudio_Monteverdi_%28c.1630%29.jpg',
  'Christoph Willibald Gluck': 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/Joseph_Siffred_Duplessis_-_Christoph_Willibald_Gluck_-_Google_Art_Project.jpg/400px-Joseph_Siffred_Duplessis_-_Christoph_Willibald_Gluck_-_Google_Art_Project.jpg',
}

async function main() {
  console.log('🔧 Corrigindo URLs de imagens...\n')

  const { data: composers } = await supabase.from('composers').select('id, name')
  if (!composers) return

  for (const composer of composers) {
    const url = KNOWN_PORTRAITS[composer.name]
    if (url) {
      await supabase.from('composers').update({ image_url: url }).eq('id', composer.id)
      console.log(`  ✅ ${composer.name}`)
    }
  }

  console.log('\n🎉 Concluído!')
}

main()
