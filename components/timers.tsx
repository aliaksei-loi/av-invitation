'use client'

import { useState } from 'react'

import { chime } from '@/lib/chime'
import { elapsedSince } from '@/lib/elapsed'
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

const units = ['days', 'weeks'] as const

const pitch = { days: 659.25, weeks: 880 }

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
                {unit === 'days' ? (
                    <span
                        key="days"
                        className={`${styles.group} ${styles.swap}`}
                    >
                        <span className={styles.value}>
                            {days.toLocaleString('en-US')}
                        </span>
                        <span className={styles.unit}>
                            {plural(days, 'day')}
                        </span>
                    </span>
                ) : (
                    <span
                        key="weeks"
                        className={`${styles.group} ${styles.swap}`}
                    >
                        <span className={styles.value}>
                            {weeks.toLocaleString('en-US')}
                        </span>
                        <span className={styles.unit}>
                            {plural(weeks, 'week')}
                        </span>
                        <span className={styles.value}>{days % 7}</span>
                        <span className={styles.unit}>d</span>
                    </span>
                )}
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
