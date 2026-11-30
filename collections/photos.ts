import type { CollectionConfig } from 'payload'

import {
    revalidateAfterChange,
    revalidateAfterDelete,
} from './revalidate-gallery'

export const Photos: CollectionConfig = {
    slug: 'photos',
    orderable: true,
    admin: {
        useAsTitle: 'filename',
        defaultColumns: ['filename', 'album', 'caption'],
    },
    access: {
        read: () => true,
    },
    hooks: {
        afterChange: [revalidateAfterChange],
        afterDelete: [revalidateAfterDelete],
    },
    upload: {
        mimeTypes: ['image/*'],
        adminThumbnail: ({ doc }) => {
            const sizes = doc.sizes as
                { display?: { url?: string | null } } | undefined
            return sizes?.display?.url ?? (doc.url as string | null) ?? null
        },
        imageSizes: [
            {
                name: 'display',
                width: 1600,
                height: 1600,
                fit: 'inside',
                withoutEnlargement: true,
                formatOptions: { format: 'webp', options: { quality: 80 } },
            },
            {
                name: 'download',
                width: 2560,
                height: 2560,
                fit: 'inside',
                withoutEnlargement: true,
                formatOptions: { format: 'jpeg', options: { quality: 84 } },
            },
        ],
    },
    fields: [
        {
            name: 'album',
            type: 'relationship',
            relationTo: 'albums',
            required: true,
        },
        {
            name: 'caption',
            type: 'text',
        },
    ],
}
