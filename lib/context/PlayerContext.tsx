'use client'

import React, { createContext, useContext, useRef, useState, useCallback, useEffect } from 'react'
import type { Work, PlayerState, PlayerActions } from '@/lib/types'

type PlayerContextType = PlayerState & PlayerActions

const PlayerContext = createContext<PlayerContextType | null>(null)

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null)

  const [currentTrack, setCurrentTrack] = useState<Work | null>(null)
  const [queue, setQueue] = useState<Work[]>([])
  const [queueIndex, setQueueIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolumeState] = useState(0.8)
  const [isMuted, setIsMuted] = useState(false)

  // Inicializar o elemento <audio> uma única vez
  useEffect(() => {
    audioRef.current = new Audio()
    const audio = audioRef.current

    audio.volume = 0.8
    audio.preload = 'metadata'

    const onTimeUpdate = () => setCurrentTime(audio.currentTime)
    const onDurationChange = () => setDuration(audio.duration || 0)
    const onEnded = () => handleEnded()
    const onPlay = () => setIsPlaying(true)
    const onPause = () => setIsPlaying(false)

    audio.addEventListener('timeupdate', onTimeUpdate)
    audio.addEventListener('durationchange', onDurationChange)
    audio.addEventListener('ended', onEnded)
    audio.addEventListener('play', onPlay)
    audio.addEventListener('pause', onPause)

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate)
      audio.removeEventListener('durationchange', onDurationChange)
      audio.removeEventListener('ended', onEnded)
      audio.removeEventListener('play', onPlay)
      audio.removeEventListener('pause', onPause)
      audio.pause()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleEnded = useCallback(() => {
    setQueue(currentQueue => {
      setQueueIndex(idx => {
        const nextIdx = idx + 1
        if (nextIdx < currentQueue.length) {
          const nextTrack = currentQueue[nextIdx]
          if (audioRef.current && nextTrack.audio_url) {
            audioRef.current.src = nextTrack.audio_url
            audioRef.current.play().catch(() => {})
          }
          setCurrentTrack(nextTrack)
          return nextIdx
        }
        setIsPlaying(false)
        return idx
      })
      return currentQueue
    })
  }, [])

  const play = useCallback((track: Work, newQueue?: Work[]) => {
    if (!track.audio_url) return
    const audio = audioRef.current!
    audio.src = track.audio_url
    audio.play().catch(console.error)
    setCurrentTrack(track)
    if (newQueue) {
      setQueue(newQueue)
      setQueueIndex(newQueue.findIndex(w => w.id === track.id))
    }
  }, [])

  const pause = useCallback(() => {
    audioRef.current?.pause()
  }, [])

  const resume = useCallback(() => {
    audioRef.current?.play().catch(console.error)
  }, [])

  const seek = useCallback((seconds: number) => {
    if (audioRef.current) audioRef.current.currentTime = seconds
  }, [])

  const next = useCallback(() => {
    setQueue(q => {
      setQueueIndex(idx => {
        const nextIdx = idx + 1
        if (nextIdx < q.length) {
          const nextTrack = q[nextIdx]
          if (audioRef.current && nextTrack.audio_url) {
            audioRef.current.src = nextTrack.audio_url
            audioRef.current.play().catch(() => {})
          }
          setCurrentTrack(nextTrack)
          return nextIdx
        }
        return idx
      })
      return q
    })
  }, [])

  const prev = useCallback(() => {
    // Se passou mais de 3s, reinicia a faixa atual
    if (audioRef.current && audioRef.current.currentTime > 3) {
      audioRef.current.currentTime = 0
      return
    }
    setQueue(q => {
      setQueueIndex(idx => {
        const prevIdx = idx - 1
        if (prevIdx >= 0) {
          const prevTrack = q[prevIdx]
          if (audioRef.current && prevTrack.audio_url) {
            audioRef.current.src = prevTrack.audio_url
            audioRef.current.play().catch(() => {})
          }
          setCurrentTrack(prevTrack)
          return prevIdx
        }
        return idx
      })
      return q
    })
  }, [])

  const setVolume = useCallback((vol: number) => {
    const clamped = Math.min(1, Math.max(0, vol))
    setVolumeState(clamped)
    if (audioRef.current) audioRef.current.volume = clamped
    if (clamped > 0) setIsMuted(false)
  }, [])

  const toggleMute = useCallback(() => {
    setIsMuted(prev => {
      const next = !prev
      if (audioRef.current) audioRef.current.muted = next
      return next
    })
  }, [])

  const addToQueue = useCallback((track: Work) => {
    setQueue(q => [...q, track])
  }, [])

  return (
    <PlayerContext.Provider value={{
      currentTrack, queue, queueIndex,
      isPlaying, currentTime, duration, volume, isMuted,
      play, pause, resume, seek, next, prev,
      setVolume, toggleMute, addToQueue,
    }}>
      {children}
    </PlayerContext.Provider>
  )
}

export function usePlayer(): PlayerContextType {
  const ctx = useContext(PlayerContext)
  if (!ctx) throw new Error('usePlayer must be used inside <PlayerProvider>')
  return ctx
}
