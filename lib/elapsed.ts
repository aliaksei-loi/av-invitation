const SECOND = 1000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

export type Elapsed = {
    days: number
    hours: number
    minutes: number
}

export function yearsSince(start: Date, now: Date) {
    let years = now.getFullYear() - start.getFullYear()
    const anniversary = new Date(start)
    anniversary.setFullYear(start.getFullYear() + years)
    if (anniversary > now) {
        years -= 1
        anniversary.setFullYear(start.getFullYear() + years)
    }

    return {
        years: Math.max(0, years),
        days: Math.max(
            0,
            Math.floor((now.getTime() - anniversary.getTime()) / DAY)
        ),
    }
}

export function elapsedSince(start: number, now: number): Elapsed {
    const ms = Math.max(0, now - start)

    return {
        days: Math.floor(ms / DAY),
        hours: Math.floor((ms % DAY) / HOUR),
        minutes: Math.floor((ms % HOUR) / MINUTE),
    }
}
