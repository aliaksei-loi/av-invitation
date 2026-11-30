import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import { galleryTag } from '@/collections/revalidate-gallery'
import type { Photo as PhotoDoc } from '@/payload-types'

import type { Album, Photo } from './photos'

const toPhoto = (doc: PhotoDoc): Photo | null => {
    const display = doc.sizes?.display
    const download = doc.sizes?.download
    const src = display?.url ?? doc.url
    const width = display?.width ?? doc.width
    const height = display?.height ?? doc.height
    if (!src || !width || !height) return null

    const album = typeof doc.album === 'number' ? doc.album : doc.album.id

    return {
        id: String(doc.id),
        album: String(album),
        src,
        download: `${download?.url ?? doc.url ?? src}?download=1`,
        width,
        height,
    }
}

export const getGallery = unstable_cache(
    async () => {
        const payload = await getPayload({ config })
        const [albumDocs, photoDocs] = await Promise.all([
            payload.find({
                collection: 'albums',
                sort: '_order',
                pagination: false,
                depth: 0,
            }),
            payload.find({
                collection: 'photos',
                sort: '_order',
                pagination: false,
                depth: 0,
            }),
        ])

        const albums: Album[] = albumDocs.docs.map((album) => ({
            id: String(album.id),
            title: album.title,
            date: album.date ?? null,
        }))
        const photos = photoDocs.docs
            .map(toPhoto)
            .filter((photo): photo is Photo => photo !== null)

        return { albums, photos }
    },
    ['gallery', process.env.VERCEL_DEPLOYMENT_ID ?? 'local'],
    { tags: [galleryTag] }
)
