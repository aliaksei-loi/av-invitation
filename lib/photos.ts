export type Album = {
    id: string
    title: string
    date: string | null
}

export type Photo = {
    id: string
    album: string
    src: string
    download: string
    width: number
    height: number
}
