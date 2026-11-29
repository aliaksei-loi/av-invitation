'use client'

import { Fragment, useState } from 'react'

import { chime } from '@/lib/chime'
import { elapsedSince, yearsSince } from '@/lib/elapsed'
import type { Milestone } from '@/lib/milestones'
import { useNow } from '@/lib/use-now'

import styles from './timers.module.css'

const sinceFormat = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
})

const two = (value: number) => String(value).padStart(2, '0')

const units = ['days', 'weeks', 'years'] as const

const pitch = { days: 659.25, weeks: 880, years: 1108.73 }

type Unit = (typeof units)[number]

const plural = (value: number, word: string) =>
    value === 1 ? word : `${word}s`

type TimerProps = {
    milestone: Milestone
    now: number | null
    unit: Unit
}

function Timer({ milestone, now, unit }: TimerProps) {
    const start = new Date(milestone.since)
    const { days, hours, minutes } = elapsedSince(
        start.getTime(),
        now ?? start.getTime()
    )
    const weeks = Math.floor(days / 7)
    const sinceAnniversary = yearsSince(start, new Date(now ?? start.getTime()))
    const lead: Record<Unit, [number, string][]> = {
        days: [[days, plural(days, 'day')]],
        weeks: [
            [weeks, plural(weeks, 'week')],
            [days % 7, 'd'],
        ],
        years: [
            [sinceAnniversary.years, plural(sinceAnniversary.years, 'year')],
            [sinceAnniversary.days, 'd'],
        ],
    }

    return (
        <li className={styles.row}>
            <div className={styles.meta}>
                <h2 className={styles.label}>{milestone.label}</h2>
                <p className={styles.since}>
                    since{' '}
                    <time dateTime={milestone.since}>
                        {sinceFormat.format(start)}
                    </time>
                </p>
            </div>
            <p className={styles.counter} data-ready={now !== null}>
                <span key={unit} className={`${styles.group} ${styles.swap}`}>
                    {lead[unit].map(([value, label]) => (
                        <Fragment key={label}>
                            <span className={styles.value}>
                                {value.toLocaleString('en-US')}
                            </span>
                            <span className={styles.unit}>{label}</span>
                        </Fragment>
                    ))}
                </span>
                <span className={styles.group}>
                    <span className={styles.value}>{two(hours)}</span>
                    <span className={styles.unit}>h</span>
                    <span className={styles.value}>{two(minutes)}</span>
                    <span className={styles.unit}>m</span>
                </span>
            </p>
        </li>
    )
}

type TimersProps = {
    milestones: Milestone[]
}

export function Timers({ milestones }: TimersProps) {
    const now = useNow()
    const [unit, setUnit] = useState<Unit>('days')

    return (
        <>
            <div
                className={styles.toggle}
                data-unit={unit}
                role="group"
                aria-label="Count in"
            >
                {units.map((option) => (
                    <button
                        key={option}
                        type="button"
                        className={styles.option}
                        aria-pressed={unit === option}
                        onClick={() => {
                            if (option === unit) return
                            setUnit(option)
                            chime(pitch[option])
                        }}
                    >
                        {option}
                    </button>
                ))}
            </div>
            <ul className={styles.list}>
                {milestones.map((milestone) => (
                    <Timer
                        key={milestone.since}
                        milestone={milestone}
                        now={now}
                        unit={unit}
                    />
                ))}
            </ul>
        </>
    )
}
