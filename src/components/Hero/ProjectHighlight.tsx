'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { site } from '../../data/site'
import { INTRO_CLASS } from '../../lib/intro'

const { highlights, highlightsLabel } = site.hero

/**
 * One highlight every four seconds.
 *
 * Measured from the supplied screen recording (1192 × 116, 29.7s): the line
 * changes at 0.0s, 3.94s, 7.94s … — a 4.0s period — and the swap itself runs
 * about 0.30s, the outgoing line leaving upward under a blur while the
 * incoming one arrives from below a beat later. The durations are in
 * Hero.css.
 */
const HOLD_MS = 4000

/**
 * If the intro overlay never clears its class — a torn-down component, a
 * blocked transition — the rotation still starts. Fail open: a frozen line
 * is worse than one that begins a little early.
 */
const INTRO_BACKSTOP_MS = 14000

/** The sentence as it reads standing still. */
const sentence = (h: (typeof highlights)[number]) =>
  `At ${h.company}${h.lead}${h.key}${h.tail}`

/**
 * The rotating project highlight under the headline.
 *
 * The only client component in the hero, so the rest of the section stays
 * server-rendered.
 *
 * All four entries are in the DOM, stacked in one grid cell, which is what
 * reserves the height of the longest at every breakpoint — nothing is
 * measured and nothing jumps when a shorter sentence takes over.
 *
 * The visible stack is `aria-hidden`; the four sentences are also rendered
 * once as a plain static list for assistive technology and crawlers, so the
 * rotation never announces itself.
 */
export function ProjectHighlight() {
  const [index, setIndex] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let timer = 0
    let started = false
    let offscreen = false
    let hidden = document.visibilityState === 'hidden'

    const tick = () => setIndex((i) => (i + 1) % highlights.length)

    const run = () => {
      if (timer || !started || offscreen || hidden) return
      timer = window.setInterval(tick, HOLD_MS)
    }
    const halt = () => {
      window.clearInterval(timer)
      timer = 0
    }

    /*
     * The entrance owns the first beat: the rotation waits for the opening
     * intro to hand the page over, which it does by dropping INTRO_CLASS
     * from <html>. Starting under the overlay would mean the visitor meets
     * the hero already on the second or third highlight.
     */
    const html = document.documentElement
    let watcher: MutationObserver | undefined
    let backstop = 0
    const begin = () => {
      if (started) return
      started = true
      watcher?.disconnect()
      window.clearTimeout(backstop)
      run()
    }

    if (!html.classList.contains(INTRO_CLASS)) {
      begin()
    } else {
      watcher = new MutationObserver(() => {
        if (!html.classList.contains(INTRO_CLASS)) begin()
      })
      watcher.observe(html, { attributes: true, attributeFilter: ['class'] })
      backstop = window.setTimeout(begin, INTRO_BACKSTOP_MS)
    }

    /* nothing rotates off screen, or in a tab nobody is looking at */
    let io: IntersectionObserver | undefined
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(([entry]) => {
        offscreen = !entry.isIntersecting
        if (offscreen) halt()
        else run()
      })
      io.observe(root)
    }

    const onVisibility = () => {
      hidden = document.visibilityState === 'hidden'
      if (hidden) halt()
      else run()
    }
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      halt()
      watcher?.disconnect()
      window.clearTimeout(backstop)
      io?.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  /* the one it replaced, which is still on its way out */
  const previous = (index - 1 + highlights.length) % highlights.length

  return (
    <div className="hero__hl" ref={rootRef}>
      <h2 className="u-sr-only">{highlightsLabel}</h2>
      <ul className="u-sr-only">
        {highlights.map((h) => (
          <li key={h.id}>{sentence(h)}</li>
        ))}
      </ul>

      <div className="hero__hl-stack" aria-hidden="true">
        {highlights.map((h, i) => (
          <p
            key={h.id}
            className={`hero__hl-item${
              i === index ? ' is-on' : i === previous ? ' is-out' : ''
            }`}
          >
            {/* "At <mark> Company" never breaks across lines */}
            <span className="hero__hl-lead">
              <span className="hero__hl-mute">At </span>
              <Image
                className="hero__hl-logo"
                src={h.logo}
                alt=""
                width={96}
                height={96}
                priority={i === 0}
              />
              <span className="hero__hl-co">{h.company}</span>
            </span>
            <span className="hero__hl-mute">{h.lead}</span>
            <span className="hero__hl-key">{h.key}</span>
            <span className="hero__hl-mute">{h.tail}</span>
          </p>
        ))}
      </div>
    </div>
  )
}
