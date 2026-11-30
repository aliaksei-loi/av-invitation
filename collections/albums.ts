import type { CollectionConfig } from 'payload'

import {
    revalidateAfterChange,
    revalidateAfterDelete,
} from './revalidate-gallery'

export const Albums: CollectionConfig = {
    slug: 'albums',
    orderable: true,
    admin: {
        useAsTitle: 'title',
        defaultColumns: ['title', 'date'],
    },
    access: {
        read: () => true,
    },
    hooks: {
        afterChange: [revalidateAfterChange],
        afterDelete: [revalidateAfterDelete],
    },
    fields: [
        {
            name: 'title',
            type: 'text',
            required: true,
        },
        {
            name: 'date',
            type: 'text',
            admin: {
                description:
                    'Shown next to the title in the gallery, for example 21 November 2021',
            },
        },
    ],
}
