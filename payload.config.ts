import path from 'path'
import { fileURLToPath } from 'url'

import { postgresAdapter } from '@payloadcms/db-postgres'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { buildConfig } from 'payload'
import sharp from 'sharp'

import { Albums } from './collections/albums'
import { Photos } from './collections/photos'
import { Users } from './collections/users'

const dirname = path.dirname(fileURLToPath(import.meta.url))

export default buildConfig({
    admin: {
        user: Users.slug,
        importMap: {
            baseDir: dirname,
        },
        meta: {
            titleSuffix: ' | A & V',
            icons: [{ rel: 'icon', url: '/favicon.ico' }],
        },
        theme: 'light',
        components: {
            graphics: {
                Logo: '/components/admin/brand#Logo',
                Icon: '/components/admin/brand#Icon',
            },
        },
    },
    collections: [Photos, Albums, Users],
    secret: process.env.PAYLOAD_SECRET ?? '',
    typescript: {
        outputFile: path.resolve(dirname, 'payload-types.ts'),
    },
    db: postgresAdapter({
        pool: {
            connectionString: process.env.DATABASE_URL,
        },
        push: false,
        migrationDir: path.resolve(dirname, 'migrations'),
    }),
    sharp,
    plugins: [
        vercelBlobStorage({
            collections: {
                photos: {
                    disablePayloadAccessControl: true,
                },
            },
            token: process.env.BLOB_READ_WRITE_TOKEN,
            clientUploads: true,
        }),
    ],
})
