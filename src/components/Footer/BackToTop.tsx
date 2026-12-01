'use client'

/**
 * The mark inside the button, drawn to the reference rather than taken from
 * the icon set: a thin up arrow inside a ring that is broken at the upper
 * left. Nothing in lucide has that break, and a solid ring or a heavier
 * arrow both read as a different button.
 *
 * The ring is one 305° arc of a 9-unit circle in a 24 box, starting at 120°
 * and sweeping clockwise to 175°, which leaves the gap where the reference
 * has it.
 */
function TopMark() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path
        d="M7.5 4.21A9 9 0 1 1 3.03 11.22"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M12 16.4V8M8.6 11.4 12 8l3.4 3.4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Scrolls to the top, honouring the visitor's motion preference. */
export function BackToTop() {
  const toTop = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
    /*
     * preventScroll matters: <body id="top"> is not focusable, and without
     * it the browser scrolls the focus target into view under the page's
     * scroll-padding, which left the page 9px short of the top.
     */
    document.getElementById('top')?.focus?.({ preventScroll: true })
  }

  return (
    <button type="button" className="footer__totop" onClick={toTop}>
      <span className="footer__totop-mark">
        <TopMark />
      </span>
      <span className="u-sr-only">Back to top</span>
    </button>
  )
}
