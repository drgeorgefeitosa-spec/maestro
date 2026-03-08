'use client'

import { useState, useEffect } from 'react'
import Image, { ImageProps } from 'next/image'
import { Skeleton } from './Skeleton'

interface SafeImageProps extends Omit<ImageProps, 'src' | 'onError'> {
    src: string | null | undefined
    fallbackText?: string
    fallbackColor?: string
    className?: string
    containerClassName?: string
}

export function SafeImage({
    src,
    alt,
    fallbackText,
    fallbackColor = '#3b82f6', // Default blue
    className = '',
    containerClassName = '',
    ...props
}: SafeImageProps) {
    const [error, setError] = useState(false)
    const [loading, setLoading] = useState(true)

    // Reset states if src changes
    useEffect(() => {
        setError(false)
        setLoading(true)
    }, [src])

    const showFallback = error || !src

    return (
        <div className={`relative overflow-hidden ${containerClassName}`}>
            {loading && !showFallback && (
                <Skeleton className="absolute inset-0 z-10" />
            )}

            {showFallback ? (
                <div
                    className={`flex h-full w-full items-center justify-center text-cream-100 select-none font-bold ${className}`}
                    style={{ background: `${fallbackColor}22` }}
                    aria-hidden="true"
                >
                    <span style={{ color: fallbackColor }}>
                        {fallbackText ? fallbackText.charAt(0) : '?'}
                    </span>
                </div>
            ) : (
                <Image
                    src={src!}
                    alt={alt}
                    className={`${className} transition-opacity duration-300 ${loading ? 'opacity-0' : 'opacity-100'
                        }`}
                    onLoad={() => setLoading(false)}
                    onError={() => {
                        setError(true)
                        setLoading(false)
                    }}
                    {...props}
                />
            )}
        </div>
    )
}
