'use client'

import { useEffect } from 'react'

import { pauseMusic, playMusic } from '@/lib/background-music'
import { setMusicMuted, useMusicMuted } from '@/lib/music-preference'

import styles from './background-music.module.css'

export function BackgroundMusic() {
    const muted = useMusicMuted()

    useEffect(() => {
        if (muted) {
            pauseMusic()
            return
        }

        const start = () => playMusic()
        window.addEventListener('click', start, { once: true })
        window.addEventListener('keydown', start, { once: true })

        return () => {
            window.removeEventListener('click', start)
            window.removeEventListener('keydown', start)
        }
    }, [muted])

    return (
        <button
            type="button"
            className={styles.button}
            aria-label={muted ? 'Play music' : 'Mute music'}
            aria-pressed={!muted}
            onKeyDown={(event) => event.stopPropagation()}
            onClick={(event) => {
                event.stopPropagation()
                if (muted) playMusic()
                setMusicMuted(!muted)
            }}
        >
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 9h4l5-4v14l-5-4H4z" />
                {muted ? (
                    <path d="M17 9l5 5m0-5l-5 5" />
                ) : (
                    <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />
                )}
            </svg>
        </button>
    )
}
