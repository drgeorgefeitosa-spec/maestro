import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import { PlayerProvider } from '@/lib/context/PlayerContext'
import { Header } from '@/components/layout/Header'
import { PlayerBar } from '@/components/player/PlayerBar'

const geistSans = Geist({
  variable: '--font-geist-sans',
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
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <PlayerProvider>
          <Header />
          <main id="main-content" className="min-h-screen pb-24">
            {children}
          </main>
          <PlayerBar />
        </PlayerProvider>
      </body>
    </html>
  )
}
