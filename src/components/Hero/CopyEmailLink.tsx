'use client'

import { useEffect, useRef, useState } from 'react'

type State = 'idle' | 'copied' | 'failed'

/**
 * "my email" inside the hero sentence.
 *
 * A leaf client component on purpose: it is the only interactive word in an
 * otherwise static paragraph, so the hero itself stays a server component
 * and the sentence is still real HTML in the response.
 *
 * It copies and never opens a mail client, which is what the brief asks
 * for. A blocked clipboard (insecure context, denied permission, no API)
 * falls back to selecting the address so it can still be copied by hand,
 * and both outcomes are announced politely.
 */
export function CopyEmailLink({
  email,
  label,
  copied,
  failed,
}: {
  email: string
  label: string
  copied: string
  failed: string
}) {
  const [state, setState] = useState<State>('idle')
  const holder = useRef<HTMLSpanElement>(null)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const announce = (next: State) => {
    setState(next)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setState('idle'), 2600)
  }

  const copy = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('clipboard unavailable')
      await navigator.clipboard.writeText(email)
      announce('copied')
    } catch {
      const node = holder.current
      if (node) {
        const range = document.createRange()
        range.selectNodeContents(node)
        const sel = window.getSelection()
        sel?.removeAllRanges()
        sel?.addRange(range)
      }
      announce('failed')
    }
  }

  return (
    <span className="hero__copy-wrap">
      <button type="button" className="hero__link hero__copy" onClick={copy}>
        {label}
      </button>
      {/* the address itself, off-screen, so the fallback has something to
          select when the clipboard is unavailable */}
      <span className="u-sr-only" ref={holder}>{email}</span>
      <span className="u-sr-only" role="status" aria-live="polite">
        {state === 'copied' && copied}
        {state === 'failed' && failed}
      </span>
      {state !== 'idle' && (
        <span className={`hero__toast hero__toast--${state}`} aria-hidden="true">
          {state === 'copied' ? copied : failed}
        </span>
      )}
    </span>
  )
}
