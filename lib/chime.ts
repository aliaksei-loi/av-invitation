let context: AudioContext | undefined

export function chime(frequency: number) {
    context ??= new AudioContext()
    const start = context.currentTime
    const gain = context.createGain()
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(0.12, start + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.6)
    gain.connect(context.destination)

    for (const [ratio, level] of [
        [1, 1],
        [2, 0.25],
    ]) {
        const tone = context.createOscillator()
        const partial = context.createGain()
        tone.type = 'sine'
        tone.frequency.value = frequency * ratio
        partial.gain.value = level
        tone.connect(partial).connect(gain)
        tone.start(start)
        tone.stop(start + 0.6)
    }
}
