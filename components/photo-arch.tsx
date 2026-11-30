'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

import type { Photo } from '@/lib/photos'

import styles from './photo-arch.module.css'

const firstPhoto = 0
const holdMs = 6000

type Frame = {
    photo: number
    loaded: boolean
}

const takeLeastRecent = (queue: number[]) => {
    const pick = Math.floor(Math.random() * Math.ceil(queue.length / 2))
    return queue.splice(pick, 1)[0]
}

type PhotoArchProps = {
    photos: Photo[]
}

export function PhotoArch({ photos }: PhotoArchProps) {
    const [frames, setFrames] = useState<Frame[]>([
        { photo: firstPhoto, loaded: false },
    ])
    const waiting = useRef(
        photos.map((_, index) => index).filter((index) => index !== firstPhoto)
    )
    const current = frames[frames.length - 1]

    useEffect(() => {
        if (!current.loaded) return

        const timer = setTimeout(() => {
            const queue = waiting.current
            const next = takeLeastRecent(queue)
            queue.push(current.photo)
            setFrames([current, { photo: next, loaded: false }])
        }, holdMs)

        return () => clearTimeout(timer)
    }, [current])

    const markLoaded = (photo: number) =>
        setFrames((all) =>
            all.map((frame) =>
                frame.photo === photo ? { ...frame, loaded: true } : frame
            )
        )

    return (
        <div className={styles.figure}>
            <Link
                href={`/gallery?photo=${photos[current.photo].id}`}
                className={styles.arch}
                aria-label="Open this photo in the gallery"
            >
                <div className={styles.window}>
                    {frames.map((frame) => {
                        const photo = photos[frame.photo]

                        return (
                            <Image
                                key={frame.photo}
                                className={styles.photo}
                                data-loaded={frame.loaded}
                                src={photo.src}
                                alt=""
                                fill
                                loading="eager"
                                sizes="(min-width: 1024px) 30rem, 64vw"
                                onLoad={() => markLoaded(frame.photo)}
                            />
                        )
                    })}
                </div>
            </Link>
            <Link href="/gallery" className={styles.all}>
                All {photos.length} photos
            </Link>
        </div>
    )
}
