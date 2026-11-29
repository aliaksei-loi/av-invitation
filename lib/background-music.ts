const source = '/music/wedding-out.m4a'
const musicStartsAt = 3.1
const nextLoopAt = 93.2
const volume = 0.15
const fadeInSeconds = 4
const fadeOutSeconds = 0.8

let context: AudioContext | undefined
let gain: GainNode
let playing = false
let suspendTimer: ReturnType<typeof setTimeout> | undefined

function playLoop(buffer: AudioBuffer, when: number) {
    if (!context) return
    const track = context.createBufferSource()
    track.buffer = buffer
    track.connect(gain)
    track.start(when, musicStartsAt)

    const next = when + nextLoopAt - musicStartsAt
    const untilStart = Math.max(0, when - context.currentTime)
    setTimeout(() => playLoop(buffer, next), untilStart * 1000)
}

function setup() {
    context = new AudioContext()
    gain = context.createGain()
    gain.gain.value = 0
    gain.connect(context.destination)

    fetch(source)
        .then((response) => response.arrayBuffer())
        .then((data) => context!.decodeAudioData(data))
        .then((buffer) => playLoop(buffer, context!.currentTime + 0.05))

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) context?.suspend()
        else if (playing) context?.resume()
    })
}

export function playMusic() {
    if (!context) setup()
    playing = true
    clearTimeout(suspendTimer)
    context!.resume()
    gain.gain.cancelScheduledValues(context!.currentTime)
    gain.gain.setTargetAtTime(volume, context!.currentTime, fadeInSeconds / 3)
}

export function pauseMusic() {
    if (!context) return
    playing = false
    gain.gain.cancelScheduledValues(context.currentTime)
    gain.gain.setTargetAtTime(0, context.currentTime, fadeOutSeconds / 3)
    suspendTimer = setTimeout(() => context?.suspend(), fadeOutSeconds * 1000)
}
