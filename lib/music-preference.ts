import { useSyncExternalStore } from 'react'

const storageKey = 'av-music-muted'
const listeners = new Set<() => void>()

const readMuted = () => {
    try {
        return localStorage.getItem(storageKey) === 'true'
    } catch {
        return false
    }
}

const subscribe = (listener: () => void) => {
    listeners.add(listener)
    window.addEventListener('storage', listener)

    return () => {
        listeners.delete(listener)
        window.removeEventListener('storage', listener)
    }
}

export function setMusicMuted(muted: boolean) {
    try {
        localStorage.setItem(storageKey, String(muted))
    } catch {}
    listeners.forEach((listener) => listener())
}

export const useMusicMuted = () =>
    useSyncExternalStore(subscribe, readMuted, () => false)
