'use client'

import Image from 'next/image'
import Link from 'next/link'
import { type CSSProperties, useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

import type { Album, Photo } from '@/lib/photos'

import styles from './gallery.module.css'
import { Lightbox, thumbnailSizes } from './lightbox'

const galleryUrl = (photo?: Photo) =>
    photo ? `/gallery?photo=${photo.id}` : '/gallery'

const indexIn = (ordered: Photo[], id: string | null) => {
    const index = ordered.findIndex((photo) => photo.id === id)
    return index === -1 ? null : index
}

const withTransition = (update: () => void) => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced || !('startViewTransition' in document)) {
        update()
        return null
    }
    return document.startViewTransition(() => flushSync(update))
}

type Tile = HTMLButtonElement | null | undefined

const morphFromTile = (tile: Tile, update: () => void) => {
    if (tile) tile.style.viewTransitionName = 'photo'
    withTransition(() => {
        if (tile) tile.style.viewTransitionName = ''
        update()
    })
}

const morphToTile = (tile: Tile, update: () => void) => {
    tile?.scrollIntoView({ block: 'center', behavior: 'instant' })
    const transition = withTransition(() => {
        update()
        if (tile) tile.style.viewTransitionName = 'photo'
    })
    const clear = () => {
        if (tile) tile.style.viewTransitionName = ''
    }
    if (transition) transition.finished.finally(clear)
    else clear()
}

type GalleryProps = {
    albums: Album[]
    photos: Photo[]
    initialPhoto: string | null
}

export function Gallery({ albums, photos, initialPhoto }: GalleryProps) {
    const ordered = useMemo(
        () =>
            albums.flatMap((album) =>
                photos.filter((photo) => photo.album === album.id)
            ),
        [albums, photos]
    )
    const sections = albums.map((album) => ({
        album,
        items: ordered
            .map((photo, index) => ({ photo, index }))
            .filter(({ photo }) => photo.album === album.id),
    }))
    const [active, setActive] = useState(() => indexIn(ordered, initialPhoto))
    const [autoplay, setAutoplay] = useState(false)
    const tiles = useRef<Tile[]>([])
    const activeNow = useRef(active)
    const pushedEntry = useRef(false)

    useEffect(() => {
        activeNow.current = active
    }, [active])

    useEffect(() => {
        const syncWithUrl = () => {
            const next = indexIn(
                ordered,
                new URLSearchParams(location.search).get('photo')
            )
            const current = activeNow.current
            if (next !== null) {
                setActive(next)
                return
            }
            pushedEntry.current = false
            if (current !== null) {
                morphToTile(tiles.current[current], () => setActive(null))
            }
        }

        window.addEventListener('popstate', syncWithUrl)
        return () => window.removeEventListener('popstate', syncWithUrl)
    }, [ordered])

    const open = (index: number, play = false) => {
        morphFromTile(tiles.current[index], () => {
            setAutoplay(play)
            setActive(index)
        })
        window.history.pushState(null, '', galleryUrl(ordered[index]))
        pushedEntry.current = true
    }

    const close = () => {
        if (active === null) return
        if (pushedEntry.current) {
            window.history.back()
            return
        }
        window.history.replaceState(null, '', galleryUrl())
        morphToTile(tiles.current[active], () => setActive(null))
    }

    const show = (index: number) => {
        withTransition(() => setActive(index))
        window.history.replaceState(null, '', galleryUrl(ordered[index]))
    }

    return (
        <>
            <header className={styles.header}>
                <Link href="/" className={styles.home} aria-label="Back home">
                    AV
                </Link>
                <div className={styles.intro}>
                    <h1 className={styles.title}>Photos</h1>
                    <p className={styles.count}>{ordered.length} photos</p>
                </div>
                <button
                    type="button"
                    className={styles.slideshow}
                    onClick={() => open(0, true)}
                >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M8 5.5v13l10-6.5z" />
                    </svg>
                    Slideshow
                </button>
            </header>

            {sections.map(({ album, items }) => (
                <section
                    key={album.id}
                    className={styles.section}
                    aria-labelledby={`album-${album.id}`}
                >
                    <div className={styles.albumHeading}>
                        <h2 id={`album-${album.id}`} className={styles.album}>
                            {album.title}
                        </h2>
                        {album.date && (
                            <p className={styles.date}>{album.date}</p>
                        )}
                    </div>
                    <ul className={styles.grid}>
                        {items.map(({ photo, index }) => (
                            <li
                                key={photo.id}
                                className={styles.tile}
                                style={
                                    {
                                        '--ratio': photo.width / photo.height,
                                    } as CSSProperties
                                }
                            >
                                <button
                                    ref={(element) => {
                                        tiles.current[index] = element
                                    }}
                                    type="button"
                                    className={styles.open}
                                    aria-label={`Open photo ${index + 1} of ${ordered.length}`}
                                    onClick={() => open(index)}
                                >
                                    <Image
                                        src={photo.src}
                                        alt=""
                                        fill
                                        sizes={thumbnailSizes}
                                        loading={index < 8 ? 'eager' : 'lazy'}
                                        onLoad={(event) => {
                                            event.currentTarget.dataset.loaded =
                                                'true'
                                        }}
                                    />
                                </button>
                            </li>
                        ))}
                    </ul>
                </section>
            ))}

            {active !== null && (
                <Lightbox
                    photos={ordered}
                    index={active}
                    autoplay={autoplay}
                    onShow={show}
                    onClose={close}
                />
            )}
        </>
    )
}
