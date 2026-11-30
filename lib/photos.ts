export type Photo = {
    src: string
    width: number
    height: number
}

const landscapeWedding = new Set([1, 2, 3, 4, 7, 12, 20, 21, 22])

const wedding = Array.from({ length: 33 }, (_, index): Photo => {
    const number = index + 1
    const landscape = landscapeWedding.has(number)

    return {
        src: `/photos/wedding-${String(number).padStart(2, '0')}.webp`,
        width: landscape ? 1600 : 1067,
        height: landscape ? 1067 : 1600,
    }
})

export const photos: Photo[] = [
    ...wedding,
    { src: '/photos/family-01.webp', width: 960, height: 1280 },
]
