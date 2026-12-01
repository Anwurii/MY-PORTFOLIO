import { useEffect, useState } from 'react'

/** Below this many px from the top the bar is always shown. */
const TOP_ZONE = 90
/** Sustained travel, in px, before the bar changes state. */
const HIDE_AFTER = 14
const SHOW_AFTER = 10

/**
 * Direction-aware chrome: `true` once the visitor has scrolled down far
 * enough to want the content, `false` again as soon as they scroll back up.
 *
 * Three things keep it from flickering:
 *
 *  1. travel is *accumulated* and the total is compared against a threshold,
 *     so trackpad noise and the small bounce at the end of a flick never
 *     reach it — a direction change resets the total rather than adding to
 *     it, which is the hysteresis;
 *  2. near the top the bar is pinned open, so the first few px of a page
 *     never snatch it away;
 *  3. the work happens in one requestAnimationFrame per burst, and `setState`
 *     is only called when the answer actually changes, so a long scroll is a
 *     couple of renders rather than hundreds.
 *
 * It starts `false` — visible — which is exactly what the server rendered,
 * so there is nothing for React to reconcile on hydration.
 */
export function useScrollDirection() {
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    let last = window.scrollY
    let travel = 0
    let frame = 0

    const read = () => {
      frame = 0
      const y = Math.max(0, window.scrollY)
      const delta = y - last
      last = y

      if (y <= TOP_ZONE) {
        travel = 0
        setHidden(false)
        return
      }

      /* a turn resets the tally, so only sustained travel counts */
      travel = Math.sign(delta) === Math.sign(travel) ? travel + delta : delta

      if (travel > HIDE_AFTER) {
        travel = 0
        setHidden(true)
      } else if (travel < -SHOW_AFTER) {
        travel = 0
        setHidden(false)
      }
    }

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(read)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  return hidden
}
