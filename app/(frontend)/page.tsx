import { PhotoArch } from '@/components/photo-arch'
import { Timers } from '@/components/timers'
import { getGallery } from '@/lib/gallery'
import { milestones } from '@/lib/milestones'

import styles from './page.module.css'

export default async function Home() {
    const { photos } = await getGallery()

    return (
        <main className={styles.main}>
            {photos.length > 0 && <PhotoArch photos={photos} />}
            <div className={styles.family}>
                <h1 className={styles.monogram} aria-label="A and V">
                    <span aria-hidden="true" className={styles.a}>
                        A
                    </span>
                    <span aria-hidden="true" className={styles.v}>
                        V
                    </span>
                </h1>
                <Timers milestones={milestones} />
            </div>
        </main>
    )
}
