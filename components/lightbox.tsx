'use client'

import Image from 'next/image'
import {
    type CSSProperties,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
} from 'react'

import type { Photo } from '@/lib/photos'

import styles from './lightbox.module.css'

export const thumbnailSizes = '(max-width: 640px) 60vw, 26rem'

const slideshowMs = 4500
const swipeDistance = 40

const icons = {
    previous: 'M15 5l-7 7 7 7',
    next: 'M9 5l7 7-7 7',
    close: 'M6 6l12 12M18 6L6 18',
    share: 'M12 15V4m0 0L8 8m4-4l4 4M6 11v8h12v-8',
    download: 'M12 4v11m0 0l-4-4m4 4l4-4M5 19h14',
    play: 'M8 5.5v13l10-6.5z',
    pause: 'M9 6v12M15 6v12',
}

function Icon({ name }: { name: keyof typeof icons }) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={icons[name]} />
        </svg>
    )
}

const ratioStyle = (photo: Photo) =>
    ({ '--ratio': photo.width / photo.height }) as CSSProperties

type LightboxProps = {
    photos: Photo[]
    index: number
    autoplay: boolean
    onShow: (index: number) => void
    onClose: () => void
}

export function Lightbox({
    photos,
    index,
    autoplay,
    onShow,
    onClose,
}: LightboxProps) {
    const dialog = useRef<HTMLDialogElement>(null)
    const strip = useRef<HTMLDivElement>(null)
    const swipeStart = useRef<number | null>(null)
    const [playing, setPlaying] = useState(autoplay)
    const [note, setNote] = useState<string | null>(null)
    const photo = photos[index]

    const step = (delta: number) =>
        onShow((index + delta + photos.length) % photos.length)

    useLayoutEffect(() => {
        const element = dialog.current
        element?.showModal()
        document.documentElement.style.overflow = 'hidden'

        return () => {
            element?.close()
            document.documentElement.style.overflow = ''
        }
    }, [])

    useEffect(() => {
        if (!playing) return
        const timer = setTimeout(
            () => onShow((index + 1) % photos.length),
            slideshowMs
        )
        return () => clearTimeout(timer)
    }, [playing, index, photos.length, onShow])

    useEffect(() => {
        strip.current?.querySelector('[aria-current="true"]')?.scrollIntoView({
            inline: 'center',
            block: 'nearest',
            behavior: 'smooth',
        })
    }, [index])

    useEffect(() => {
        if (!note) return
        const timer = setTimeout(() => setNote(null), 2000)
        return () => clearTimeout(timer)
    }, [note])

    const share = async () => {
        const url = `${location.origin}/gallery?photo=${photo.id}`
        try {
            if (navigator.share) {
                await navigator.share({ title: 'A & V', url })
                return
            }
            await navigator.clipboard.writeText(url)
            setNote('Link copied')
        } catch (error) {
            if (error instanceof DOMException && error.name === 'AbortError')
                return
            setNote('Could not share this photo')
        }
    }

    return (
        <dialog
            ref={dialog}
            className={styles.lightbox}
            aria-label="Photo viewer"
            onCancel={(event) => {
                event.preventDefault()
                onClose()
            }}
            onKeyDown={(event) => {
                if (event.key === 'ArrowRight') step(1)
                if (event.key === 'ArrowLeft') step(-1)
            }}
        >
            <div className={styles.bar}>
                <p className={styles.counter}>
                    {index + 1} / {photos.length}
                </p>
                <div className={styles.actions}>
                    <button
                        type="button"
                        className={styles.action}
                        aria-label={
                            playing ? 'Pause slideshow' : 'Play slideshow'
                        }
                        aria-pressed={playing}
                        onClick={() => setPlaying(!playing)}
                    >
                        <Icon name={playing ? 'pause' : 'play'} />
                    </button>
                    <button
                        type="button"
                        className={styles.action}
                        aria-label="Share"
                        onClick={share}
                    >
                        <Icon name="share" />
                    </button>
                    <a
                        className={styles.action}
                        href={photo.download}
                        download={`av-${photo.id}.jpg`}
                        aria-label="Download"
                    >
                        <Icon name="download" />
                    </a>
                    <button
                        type="button"
                        className={styles.action}
                        aria-label="Close"
                        onClick={onClose}
                    >
                        <Icon name="close" />
                    </button>
                </div>
            </div>

            <div
                className={styles.stage}
                onClick={(event) => {
                    if (event.target === event.currentTarget) onClose()
                }}
                onPointerDown={(event) => {
                    if (event.pointerType !== 'mouse')
                        swipeStart.current = event.clientX
                }}
                onPointerUp={(event) => {
                    const start = swipeStart.current
                    swipeStart.current = null
                    if (start === null) return
                    const distance = event.clientX - start
                    if (Math.abs(distance) > swipeDistance)
                        step(distance < 0 ? 1 : -1)
                }}
            >
                <button
                    type="button"
                    className={`${styles.arrow} ${styles.previous}`}
                    aria-label="Previous photo"
                    onClick={() => step(-1)}
                >
                    <Icon name="previous" />
                </button>
                <div className={styles.frame} style={ratioStyle(photo)}>
                    <Image
                        key={`preview-${photo.id}`}
                        src={photo.src}
                        alt=""
                        fill
                        sizes={thumbnailSizes}
                    />
                    <Image
                        key={photo.id}
                        className={styles.full}
                        src={photo.src}
                        alt={`Photo ${index + 1} of ${photos.length}`}
                        fill
                        sizes="(min-width: 1024px) 80vw, 100vw"
                        loading="eager"
                        onLoad={(event) => {
                            event.currentTarget.dataset.loaded = 'true'
                        }}
                    />
                </div>
                <button
                    type="button"
                    className={`${styles.arrow} ${styles.next}`}
                    aria-label="Next photo"
                    onClick={() => step(1)}
                >
                    <Icon name="next" />
                </button>
                {note && (
                    <p className={styles.note} role="status">
                        {note}
                    </p>
                )}
            </div>

            <div ref={strip} className={styles.strip}>
                {photos.map((item, itemIndex) => (
                    <button
                        key={item.id}
                        type="button"
                        className={styles.thumb}
                        style={ratioStyle(item)}
                        aria-label={`Show photo ${itemIndex + 1}`}
                        aria-current={itemIndex === index}
                        onClick={() => onShow(itemIndex)}
                    >
                        <Image src={item.src} alt="" fill sizes="96px" />
                    </button>
                ))}
            </div>
        </dialog>
    )
}
