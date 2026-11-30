import { revalidateTag } from 'next/cache'
import type {
    CollectionAfterChangeHook,
    CollectionAfterDeleteHook,
} from 'payload'

export const galleryTag = 'gallery'

export const revalidateAfterChange: CollectionAfterChangeHook = ({
    context,
    doc,
}) => {
    if (!context.skipRevalidate) revalidateTag(galleryTag, { expire: 0 })
    return doc
}

export const revalidateAfterDelete: CollectionAfterDeleteHook = ({
    context,
    doc,
}) => {
    if (!context.skipRevalidate) revalidateTag(galleryTag, { expire: 0 })
    return doc
}
