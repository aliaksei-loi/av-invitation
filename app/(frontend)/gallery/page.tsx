import type { Metadata } from 'next'

import { Gallery } from '@/components/gallery'
import { getGallery } from '@/lib/gallery'

import styles from './page.module.css'

export const metadata: Metadata = {
    title: 'A & V photos',
    description: 'Our wedding and family photos.',
}

export default async function GalleryPage({
    searchParams,
}: PageProps<'/gallery'>) {
    const [{ photo }, { albums, photos }] = await Promise.all([
        searchParams,
        getGallery(),
    ])

    return (
        <main className={styles.main}>
            <Gallery
                albums={albums}
                photos={photos}
                initialPhoto={typeof photo === 'string' ? photo : null}
            />
        </main>
    )
}
