export type Album = {
    id: 'family' | 'wedding'
    title: string
    date?: string
}

export type Photo = {
    id: string
    album: Album['id']
    src: string
    download: string
    width: number
    height: number
}

export const albums: Album[] = [
    { id: 'family', title: 'Family' },
    { id: 'wedding', title: 'Wedding', date: '21 November 2021' },
]

const photo = (
    album: Album['id'],
    number: number,
    width: number,
    height: number
): Photo => {
    const id = `${album}-${String(number).padStart(2, '0')}`

    return {
        id,
        album,
        src: `/photos/${id}.webp`,
        download: `/photos/download/${id}.jpg`,
        width,
        height,
    }
}

const landscapeWedding = new Set([1, 2, 3, 4, 7, 12, 20, 21, 22])

const wedding = Array.from({ length: 33 }, (_, index) => {
    const number = index + 1

    return landscapeWedding.has(number)
        ? photo('wedding', number, 1600, 1067)
        : photo('wedding', number, 1067, 1600)
})

export const photos: Photo[] = [...wedding, photo('family', 1, 960, 1280)]
