import type { Metadata } from 'next'

import { Gallery } from '@/components/gallery'

import styles from './page.module.css'

export const metadata: Metadata = {
    title: 'A & V photos',
    description: 'Our wedding and family photos.',
}

export default async function GalleryPage({
    searchParams,
}: PageProps<'/gallery'>) {
    const { photo } = await searchParams

    return (
        <main className={styles.main}>
            <Gallery initialPhoto={typeof photo === 'string' ? photo : null} />
        </main>
    )
}
