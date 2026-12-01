'use client'

import { ArrowUp } from 'lucide-react'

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
      <ArrowUp size={18} aria-hidden="true" />
      <span className="u-sr-only">Back to top</span>
    </button>
  )
}