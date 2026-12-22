'use client'

import { useCallback, useEffect, useRef } from 'react'
import Image from 'next/image'
import { site } from '../../data/site'
import './Art.css'

const { art } = site

/** How many times the sequence is laid down. Two is enough to wrap. */
const COPIES = 2
/** Auto-advance, px per second at the design frame. */
const SPEED = 52
/** One arrow press, in ms. */
const STEP_MS = 560

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)

/**
 * A display of my art.
 *
 * An endless row inside the white panel. It runs on the viewport's own
 * `scrollLeft` rather than on a transform, which is what makes a swipe, a
 * trackpad flick and the arrows all drive the same thing — and the wrap is
 * then one subtraction, invisible because the sequence either side of it
 * is identical.
 *
 * One rAF loop owns the position: it advances it while nothing else is,
 * interpolates it while an arrow press is in flight, and simply reads back
 * whatever the visitor's own scrolling left behind. Hover and keyboard
 * focus pause the advance; the arrows keep working while it is paused.
 *
 * The only client component in this section, and it has to be: the
 * carousel the brief describes has controls, and a server component
 * cannot have them.
 */
export function Art() {
  const viewport = useRef<HTMLDivElement>(null)
  const paused = useRef(false)
  /* one sequence's width — the distance a wrap moves */
  const seq = useRef(0)
  const tween = useRef<{ from: number; to: number; start: number } | null>(null)

  const measure = useCallback(() => {
    const el = viewport.current
    if (el) seq.current = el.scrollWidth / COPIES
  }, [])

  useEffect(() => {
    const el = viewport.current
    if (!el) return

    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    /* the row's width is only final once the pictures have decoded */
    const imgs = [...el.querySelectorAll('img')]
    imgs.forEach((img) => img.addEventListener('load', measure))

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let last = performance.now()

    const step = (now: number) => {
      frame = requestAnimationFrame(step)
      const dt = Math.min(now - last, 64) / 1000
      last = now
      const width = seq.current
      if (!width) return

      let x = el.scrollLeft
      const t = tween.current

      if (t) {
        const p = Math.min(1, (now - t.start) / STEP_MS)
        x = t.from + (t.to - t.from) * easeOut(p)
        if (p === 1) tween.current = null
      } else if (!paused.current && !reduced.matches) {
        x += SPEED * dt
      } else {
        return /* nothing of ours is moving it; leave the visitor's scroll alone */
      }

      /* wrap, carrying any press in flight with it so it does not jump */
      if (x >= width) {
        x -= width
        if (tween.current) { tween.current.from -= width; tween.current.to -= width }
      } else if (x < 0) {
        x += width
        if (tween.current) { tween.current.from += width; tween.current.to += width }
      }
      el.scrollLeft = x
    }

    frame = requestAnimationFrame(step)
    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
      imgs.forEach((img) => img.removeEventListener('load', measure))
    }
  }, [measure])

  /** One press moves the row by one card and its gap. */
  const nudge = (dir: 1 | -1) => {
    const el = viewport.current
    if (!el) return
    const card = el.querySelector<HTMLElement>('.art__card')
    const pitch = card ? card.getBoundingClientRect().width + gapOf(el) : el.clientWidth * 0.6
    tween.current = {
      from: el.scrollLeft,
      to: el.scrollLeft + dir * pitch,
      start: performance.now(),
    }
  }

  return (
    <section className="art" aria-labelledby="art-title">
      <div className="art__panel">
        <div className="art__head">
          <h2 id="art-title" className="art__heading">
            <span className="art__heading-lead">{art.heading.lead}</span>
            <strong>{art.heading.strong}</strong>
          </h2>

          <div className="art__controls">
            <button type="button" className="art__btn" onClick={() => nudge(-1)}>
              <Chevron dir="left" />
              <span className="u-sr-only">{art.prev}</span>
            </button>
            <button type="button" className="art__btn" onClick={() => nudge(1)}>
              <Chevron dir="right" />
              <span className="u-sr-only">{art.next}</span>
            </button>
          </div>
        </div>

        {/*
          The row is scrollable in its own right, so a swipe or a trackpad
          works without any of this code, and it keeps a tab stop so the
          same is true from the keyboard.
        */}
        <div
          className="art__viewport"
          ref={viewport}
          tabIndex={0}
          role="group"
          aria-label={`${art.heading.lead}${art.heading.strong}`}
          onPointerEnter={() => { paused.current = true }}
          onPointerLeave={() => { paused.current = false }}
          onFocus={() => { paused.current = true }}
          onBlur={() => { paused.current = false }}
        >
          <div className="art__track">
            {Array.from({ length: COPIES }, (_, copy) =>
              art.items.map((item) => (
                <figure className="art__card" key={`${copy}-${item.src}`}>
                  <Image
                    src={item.src}
                    /* the second lap is the same pictures again, so it is
                       never read out a second time */
                    alt={copy === 0 ? item.alt : ''}
                    aria-hidden={copy === 0 ? undefined : true}
                    width={1500}
                    height={2000}
                    sizes="(max-width: 759px) 70vw, (max-width: 1023px) 46vw, 605px"
                  />
                </figure>
              )),
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

/** The gap the stylesheet put between the cards, whatever it currently is. */
function gapOf(el: HTMLElement) {
  const track = el.firstElementChild
  if (!track) return 0
  return parseFloat(getComputedStyle(track).columnGap || '0') || 0
}

function Chevron({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path
        d={dir === 'left' ? 'M14.5 6 9 12l5.5 6' : 'M9.5 6l5.5 6-5.5 6'}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
