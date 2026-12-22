'use client'

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import Image from 'next/image'
import { Pause, Play, RotateCcw, X } from 'lucide-react'
import { site } from '../../data/site'
import './VoicePlayer.css'

const { about } = site
const cfg = about.audio

type Period = 'morning' | 'afternoon' | 'evening'
type Leg = 'greeting' | 'main'

const BARS = 96
const RATES = [0.75, 1, 1.25, 1.5, 2]

/**
 * Which greeting belongs to this visitor, by their own clock.
 *
 * Never called during render. The server has no idea what time it is where
 * the visitor is, so reading it while rendering would throw the prerendered
 * HTML away and re-render the whole tree — see the hydration rules in
 * CLAUDE.md. It runs in an effect instead, after the page is already there.
 */
function periodFor(hour: number): Period {
  if (hour >= cfg.morningFrom && hour < cfg.afternoonFrom) return 'morning'
  if (hour >= cfg.afternoonFrom && hour < cfg.eveningFrom) return 'afternoon'
  return 'evening'
}

/*
 * The clock as an external store. The server's snapshot is null — it
 * genuinely does not know what time it is where the visitor is — and the
 * browser's is the period. This is the pattern CLAUDE.md prescribes for
 * anything browser-only: React renders the server's answer, hydrates
 * against it, and only then swaps in the real one, so the prerendered
 * HTML is never thrown away.
 */
const NO_CLOCK_UPDATES = () => () => {}
const readPeriod = (): Period => periodFor(new Date().getHours())
const noPeriod = (): Period | null => null

function clock(seconds: number) {
  const s = Number.isFinite(seconds) && seconds > 0 ? seconds : 0
  const m = Math.floor(s / 60)
  return `${m}:${String(Math.floor(s % 60)).padStart(2, '0')}`
}

/**
 * The resting waveform.
 *
 * Real peaks belong in `about.audio.peaks` once the recording exists. Until
 * then this stands in, and it is deliberately not random: the same integer
 * hash runs on the server and in the browser, so the bars match and React
 * keeps the prerendered markup.
 */
const FALLBACK_PEAKS = Array.from({ length: BARS }, (_, i) => {
  const n = Math.sin(i * 12.9898) * 43758.5453
  const a = n - Math.floor(n)
  const swell = 0.55 + 0.45 * Math.sin((i / BARS) * Math.PI * 3.2)
  const h = Math.min(1, Math.max(0.18, a * 0.72 * swell + 0.26))
  /*
   * Rounded, and that matters. Math.sin is not required to be
   * correctly-rounded, so Node and the browser can disagree in the last
   * bits and React then sees two different style strings and throws the
   * prerendered page away. Three decimals is finer than a pixel at any
   * bar height and serialises identically on both sides.
   */
  return Math.round(h * 1000) / 1000
})

export function VoicePlayer() {
  const labelId = useId()
  const menuId = useId()

  const period = useSyncExternalStore(NO_CLOCK_UPDATES, readPeriod, noPeriod)
  const [lengths, setLengths] = useState({ greeting: 0, main: 0 })
  const [at, setAt] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [rate, setRate] = useState(1)
  const [volume, setVolume] = useState(1)
  const [menuOpen, setMenuOpen] = useState(false)
  const [failed, setFailed] = useState(false)
  const [docked, setDocked] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const [adrift, setAdrift] = useState(false)
  /* state, not a ref: the dock's visibility is rendered from it */
  const [started, setStarted] = useState(false)

  const greetingEl = useRef<HTMLAudioElement | null>(null)
  const mainEl = useRef<HTMLAudioElement | null>(null)
  const leg = useRef<Leg>('greeting')
  const frame = useRef(0)
  const liveCue = useRef<string | null>(null)
  const following = useRef(true)
  const shellRef = useRef<HTMLDivElement>(null)

  const peaks = cfg.peaks ?? FALLBACK_PEAKS
  const supplied = cfg.main !== null
  const usable = supplied && !failed

  const greetingSrc = period ? cfg.greetings[period] : null
  const total = lengths.greeting + lengths.main

  /* ------------------------------------------------------------ the audio */

  /*
   * Two elements, one timeline. The greeting and the introduction are
   * separate recordings, so the virtual cursor is
   *
   *     greeting leg: t
   *     main leg:     greetingLength + t
   *
   * and every control — play, pause, seek, speed, volume — works on that
   * cursor rather than on either file. Nothing is fetched until the visitor
   * asks for it: both are preload="metadata", and metadata is all that is
   * needed to know how long the timeline is.
   */
  useEffect(() => {
    if (!supplied || period === null) return

    const mainAudio = new Audio()
    mainAudio.preload = 'metadata'
    mainAudio.src = cfg.main as string
    mainEl.current = mainAudio

    let greetingAudio: HTMLAudioElement | null = null
    if (greetingSrc) {
      greetingAudio = new Audio()
      greetingAudio.preload = 'metadata'
      greetingAudio.src = greetingSrc
      greetingEl.current = greetingAudio
    } else {
      greetingEl.current = null
      leg.current = 'main'
    }

    const readLengths = () =>
      setLengths({
        greeting: greetingAudio && Number.isFinite(greetingAudio.duration)
          ? greetingAudio.duration
          : 0,
        main: Number.isFinite(mainAudio.duration) ? mainAudio.duration : 0,
      })

    const onEnded = () => {
      /* the greeting runs straight into the introduction, same session */
      if (leg.current === 'greeting' && greetingAudio) {
        leg.current = 'main'
        mainAudio.currentTime = 0
        void mainAudio.play().catch(() => setFailed(true))
        return
      }
      setPlaying(false)
      setAt(0)
      leg.current = greetingAudio ? 'greeting' : 'main'
      if (greetingAudio) greetingAudio.currentTime = 0
      mainAudio.currentTime = 0
    }

    const onError = () => {
      setFailed(true)
      setPlaying(false)
    }

    mainAudio.addEventListener('loadedmetadata', readLengths)
    mainAudio.addEventListener('ended', onEnded)
    mainAudio.addEventListener('error', onError)
    greetingAudio?.addEventListener('loadedmetadata', readLengths)
    greetingAudio?.addEventListener('ended', onEnded)
    greetingAudio?.addEventListener('error', onError)

    return () => {
      mainAudio.pause()
      greetingAudio?.pause()
      mainAudio.removeEventListener('loadedmetadata', readLengths)
      mainAudio.removeEventListener('ended', onEnded)
      mainAudio.removeEventListener('error', onError)
      greetingAudio?.removeEventListener('loadedmetadata', readLengths)
      greetingAudio?.removeEventListener('ended', onEnded)
      greetingAudio?.removeEventListener('error', onError)
      mainAudio.src = ''
      if (greetingAudio) greetingAudio.src = ''
      mainEl.current = null
      greetingEl.current = null
    }
  }, [supplied, period, greetingSrc])

  /* speed and volume belong to the sequence, not to either recording */
  useEffect(() => {
    if (mainEl.current) mainEl.current.playbackRate = rate
    if (greetingEl.current) greetingEl.current.playbackRate = rate
  }, [rate, period])

  useEffect(() => {
    if (mainEl.current) mainEl.current.volume = volume
    if (greetingEl.current) greetingEl.current.volume = volume
  }, [volume, period])

  /* ------------------------------------------------------------ read-along */

  const paintCue = useCallback((mainSeconds: number) => {
    const cues = about.cues
    if (!cues || cues.length === 0) return

    let id: string | null = null
    for (const cue of cues) {
      if (cue.t <= mainSeconds) id = cue.id
      else break
    }
    if (id === liveCue.current) return
    liveCue.current = id

    document
      .querySelectorAll('.about__s.is-live')
      .forEach((el) => el.classList.remove('is-live'))
    document
      .querySelectorAll('.about__p.is-reading')
      .forEach((el) => el.classList.remove('is-reading'))

    if (!id) return
    const span = document.querySelector<HTMLElement>(`[data-cue="${id}"]`)
    if (!span) return
    span.classList.add('is-live')
    span.closest('.about__p')?.classList.add('is-reading')

    if (!following.current) return
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    span.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' })
  }, [])

  const clearCue = useCallback(() => {
    liveCue.current = null
    document
      .querySelectorAll('.about__s.is-live')
      .forEach((el) => el.classList.remove('is-live'))
    document
      .querySelectorAll('.about__p.is-reading')
      .forEach((el) => el.classList.remove('is-reading'))
  }, [])

  /*
   * One loop owns the cursor while something is playing. `timeupdate` fires
   * about four times a second, which is too coarse both for a progress bar
   * and for deciding which sentence is being spoken.
   */
  useEffect(() => {
    if (!playing) return
    const tick = () => {
      const g = greetingEl.current
      const m = mainEl.current
      const gLen = g && Number.isFinite(g.duration) ? g.duration : 0
      const cursor =
        leg.current === 'greeting' && g ? g.currentTime : gLen + (m?.currentTime ?? 0)
      setAt(cursor)
      paintCue(leg.current === 'greeting' ? -1 : (m?.currentTime ?? 0))
      frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame.current)
  }, [playing, paintCue])

  /*
   * Following the narration, and knowing when to stop. The page's own
   * smooth scroll fires scroll events, so listening for those would switch
   * following off the instant it switched on. These are the events only a
   * person produces.
   */
  useEffect(() => {
    if (!playing) return
    const drift = () => {
      if (!following.current) return
      following.current = false
      setAdrift(true)
    }
    const key = (e: KeyboardEvent) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(e.key)) {
        drift()
      }
    }
    window.addEventListener('wheel', drift, { passive: true })
    window.addEventListener('touchmove', drift, { passive: true })
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('wheel', drift)
      window.removeEventListener('touchmove', drift)
      window.removeEventListener('keydown', key)
    }
  }, [playing])

  /* ------------------------------------------------------------ the dock */

  useEffect(() => {
    const shell = shellRef.current
    if (!shell || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      ([entry]) => setDocked(!entry.isIntersecting),
      { rootMargin: '-40px 0px 0px 0px' },
    )
    io.observe(shell)
    return () => io.disconnect()
  }, [])

  /* close the speed menu on Escape or a click outside it */
  useEffect(() => {
    if (!menuOpen) return
    /*
     * Both players carry the same menu, so the test is "inside any of
     * them" rather than "inside one particular node" — which is what the
     * first version got wrong: the panel sits in the wrap, and a ref on
     * one of the two wraps made every click in the other panel an
     * outside click that shut it again.
     */
    const away = (e: MouseEvent) => {
      const el = e.target as Element | null
      if (!el?.closest?.('.vp__menu-wrap')) setMenuOpen(false)
    }
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('mousedown', away)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('mousedown', away)
      document.removeEventListener('keydown', esc)
    }
  }, [menuOpen])

  /* ---------------------------------------------------------- the controls */

  const pause = useCallback(() => {
    greetingEl.current?.pause()
    mainEl.current?.pause()
    setPlaying(false)
  }, [])

  const play = useCallback(() => {
    const g = greetingEl.current
    const m = mainEl.current
    if (!m) return
    const el = leg.current === 'greeting' && g ? g : m
    setStarted(true)
    following.current = true
    setAdrift(false)
    setDismissed(false)
    void el
      .play()
      .then(() => setPlaying(true))
      .catch(() => {
        setFailed(true)
        setPlaying(false)
      })
  }, [])

  const seek = useCallback(
    (seconds: number) => {
      const g = greetingEl.current
      const m = mainEl.current
      if (!m) return
      const gLen = g && Number.isFinite(g.duration) ? g.duration : 0
      const cursor = Math.max(0, Math.min(seconds, gLen + (m.duration || 0)))

      if (g && cursor < gLen) {
        leg.current = 'greeting'
        g.currentTime = cursor
        m.currentTime = 0
        m.pause()
        if (playing) void g.play().catch(() => setFailed(true))
      } else {
        leg.current = 'main'
        if (g) {
          g.pause()
          g.currentTime = gLen
        }
        m.currentTime = cursor - gLen
        if (playing) void m.play().catch(() => setFailed(true))
      }
      setAt(cursor)
      paintCue(cursor - gLen)
    },
    [playing, paintCue],
  )

  const restart = useCallback(() => {
    clearCue()
    following.current = true
    setAdrift(false)
    seek(0)
  }, [clearCue, seek])

  const rejoin = useCallback(() => {
    following.current = true
    setAdrift(false)
    const id = liveCue.current
    const span = id ? document.querySelector<HTMLElement>(`[data-cue="${id}"]`) : null
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ;(span ?? shellRef.current)?.scrollIntoView({
      block: 'center',
      behavior: calm ? 'auto' : 'smooth',
    })
  }, [])

  const stopAndHide = useCallback(() => {
    pause()
    setDismissed(true)
  }, [pause])

  const progress = total > 0 ? at / total : 0

  const onBarKey = (e: React.KeyboardEvent) => {
    if (!usable || total === 0) return
    const step = e.shiftKey ? 15 : 5
    if (e.key === 'ArrowRight') { e.preventDefault(); seek(at + step) }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); seek(at - step) }
    else if (e.key === 'Home') { e.preventDefault(); seek(0) }
    else if (e.key === 'End') { e.preventDefault(); seek(total) }
  }

  const onBarPoint = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!usable || total === 0) return
    const box = e.currentTarget.getBoundingClientRect()
    seek(((e.clientX - box.left) / box.width) * total)
  }

  const status = !supplied
    ? about.missing
    : failed
      ? 'That recording could not be loaded.'
      : null

  const wave = useMemo(
    () => (
      <>
        {peaks.map((h, i) => (
          <span
            key={i}
            className="vp__bar"
            style={{ '--h': h } as React.CSSProperties}
            data-on={i / peaks.length <= progress ? '' : undefined}
          />
        ))}
      </>
    ),
    [peaks, progress],
  )

  const transport = (compact: boolean) => (
    <>
      <button
        type="button"
        className="vp__play"
        onClick={playing ? pause : play}
        disabled={!usable}
        aria-label={playing ? 'Pause' : about.listen}
      >
        {playing ? <Pause strokeWidth={0} fill="currentColor" /> : <Play strokeWidth={0} fill="currentColor" />}
      </button>

      <div
        className="vp__wave"
        role="slider"
        tabIndex={usable ? 0 : -1}
        aria-label="Playback position"
        aria-valuemin={0}
        aria-valuemax={Math.round(total)}
        aria-valuenow={Math.round(at)}
        aria-valuetext={`${clock(at)} of ${clock(total)}`}
        aria-disabled={!usable}
        onPointerDown={onBarPoint}
        onKeyDown={onBarKey}
        style={{ '--p': progress } as React.CSSProperties}
      >
        {wave}
        <span className="vp__head" aria-hidden="true" />
      </div>

      {total > 0 && (
        <p className="vp__time" aria-hidden="true">
          {clock(at)}<span> / {clock(total)}</span>
        </p>
      )}

      <div className="vp__menu-wrap">
        <button
          type="button"
          className="vp__chip"
          onClick={() => setMenuOpen((v) => !v)}
          disabled={!usable}
          aria-expanded={menuOpen}
          aria-controls={compact ? undefined : menuId}
          aria-label={`Playback settings, currently ${rate}× speed`}
        >
          <span className="vp__chip-face">
            <Image
              src={site.images.portraitHero}
              alt=""
              width={270}
              height={360}
              sizes="38px"
            />
          </span>
          <span className="vp__chip-rate">{rate}x</span>
        </button>

        {menuOpen && (
          <div
            className="vp__menu"
            id={compact ? undefined : menuId}
            role="group"
            aria-label="Playback settings"
          >
            <p className="vp__menu-title">Speed</p>
            <div className="vp__rates">
              {RATES.map((r) => (
                <button
                  key={r}
                  type="button"
                  className="vp__rate"
                  aria-pressed={r === rate}
                  onClick={() => setRate(r)}
                >
                  {r}x
                </button>
              ))}
            </div>

            <label className="vp__menu-title" htmlFor={`${menuId}-vol${compact ? '-d' : ''}`}>
              Volume
            </label>
            <input
              id={`${menuId}-vol${compact ? '-d' : ''}`}
              className="vp__vol"
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
            />

            <button type="button" className="vp__restart" onClick={restart}>
              <RotateCcw size={15} aria-hidden="true" />
              Start again
            </button>
          </div>
        )}
      </div>
    </>
  )

  return (
    <>
      <div className="vp" ref={shellRef}>
        <p id={labelId} className="u-sr-only">
          {about.listen}
          {period ? ` — ${period} greeting, then the introduction.` : ''}
        </p>

        <div className="vp__row" aria-labelledby={labelId}>{transport(false)}</div>

        {status && <p className="vp__status">{status}</p>}
      </div>

      {/*
        * The dock. It follows the visitor down the page once the inline
        * player has scrolled away, and only after they have actually
        * started listening — it never appears on a page nobody has played.
        */}
      <div
        className={`vp vp--dock${docked && started && !dismissed ? ' is-up' : ''}`}
        aria-hidden={!(docked && started && !dismissed)}
      >
        {adrift && (
          <button type="button" className="vp__now" onClick={rejoin}>
            <RotateCcw size={14} aria-hidden="true" />
            Now
          </button>
        )}
        <div className="vp__row">
          {transport(true)}
          <button
            type="button"
            className="vp__close"
            onClick={stopAndHide}
            aria-label="Stop listening and close the player"
          >
            <X size={16} />
          </button>
        </div>
      </div>
    </>
  )
}
