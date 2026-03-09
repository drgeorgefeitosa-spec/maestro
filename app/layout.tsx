import type { Metadata } from 'next'
import { Inter, Playfair_Display, Geist_Mono } from 'next/font/google'
import './globals.css'
import { PlayerProvider } from '@/lib/context/PlayerContext'
import { LanguageProvider } from '@/lib/context/LanguageContext'
import { Header } from '@/components/layout/Header'
import { PlayerBar } from '@/components/player/PlayerBar'

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
})

const playfair = Playfair_Display({
  variable: '--font-playfair',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: { default: 'Maestro', template: '%s · Maestro' },
  description: 'Explore a história da música clássica — compositores, obras e influências.',
  keywords: ['música clássica', 'compositores', 'obras', 'história da música'],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className={`${inter.variable} ${playfair.variable} ${geistMono.variable} antialiased`}>
        <LanguageProvider>
          <PlayerProvider>
            <Header />
            <main id="main-content" className="min-h-dvh pb-28 sm:pb-24">
              {children}
            </main>
            <PlayerBar />
          </PlayerProvider>
        </LanguageProvider>
      </body>
    </html>
  )
}
