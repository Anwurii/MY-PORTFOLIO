'use client'

import { useEffect, useId, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X } from 'lucide-react'
import { site, type NavLink } from '../../data/site'
import { useScrollDirection } from '../../hooks/useScrollDirection'
import { ComposeIcon } from './NavIcons'
import './Nav.css'

/**
 * Compact centred navigation, measured from
 * design-reference/hero-reference-v2.webp at the 1512px design frame: a
 * 651.7 × 76.4 pill with a 3.8px border and a 20px radius, 62.7 from the
 * top, holding a 45px portrait avatar inset 15.9 from the left, the three
 * links, and a 116.4 × 45 "Write me" button inset 15.9 from the right. It
 * keeps those pixel dimensions above 1512px rather than growing.
 *
 * The bar holds only what the design shows. There is no theme control: the
 * site is dark only.
 *
 * It is direction-aware: it slides out of the way while the visitor reads
 * down the page and comes back the moment they scroll up, and it is always
 * there at the top. An open menu pins it, so the panel can never be left
 * hanging off the top of the screen.
 */
export function Nav() {
  const [open, setOpen] = useState(false)
  const scrolledAway = useScrollDirection()
  const pathname = usePathname()
  const hidden = scrolledAway && !open
  const menuId = useId()
  const toggleRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        toggleRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  useEffect(() => {
    if (open) panelRef.current?.querySelector<HTMLElement>('a, button')?.focus()
  }, [open])

  const mailto = site.email ? `mailto:${site.email}` : null

  /**
   * One navigation destination.
   *
   * A `file` entry opens the document in a new tab. It is a plain link and
   * never carries `aria-current`: it does not take the visitor to another
   * page of this site, it hands them a PDF.
   *
   * An entry whose href is null is a label, not a link — the résumé file
   * has not been supplied, and a link to a 404 is worse than no link.
   */
  const renderLink = (item: NavLink, className: string, onNavigate?: () => void) => {
    if (item.href === null) {
      return (
        <span className={`${className} nav__link--off`} aria-disabled="true">
          {item.label}
          <span className="u-sr-only"> (file not supplied yet)</span>
        </span>
      )
    }

    const isFile = item.kind === 'file'

    /*
     * A `page` entry is a real route, so it goes through next/link and
     * carries aria-current when the visitor is already on it. Everything
     * else is a plain anchor.
     */
    if (item.kind === 'page') {
      const here = pathname === item.href
      return (
        <Link
          className={`${className}${here ? ' is-here' : ''}`}
          href={item.href}
          onClick={onNavigate}
          aria-current={here ? 'page' : undefined}
        >
          {item.label}
        </Link>
      )
    }

    return (
      <a
        className={className}
        href={item.href}
        onClick={onNavigate}
        {...(isFile
          ? { target: '_blank', rel: 'noopener noreferrer' }
          : {})}
      >
        {item.label}
        {isFile ? <span className="u-sr-only"> (PDF, opens in a new tab)</span> : null}
      </a>
    )
  }

  return (
    <header className={`nav${hidden ? ' nav--away' : ''}`} role="banner">
      <nav className="nav__bar" aria-label="Primary">
        <a className="nav__avatar" href="#top" aria-label={`${site.name} — back to top`}>
          <Image
            src={site.images.portraitHero}
            alt=""
            width={270}
            height={360}
            sizes="45px"
            priority
          />
        </a>

        <ul className="nav__links">
          {site.nav.map((item) => (
            <li key={item.label}>{renderLink(item, 'nav__link')}</li>
          ))}
        </ul>

        <div className="nav__actions">
          {mailto ? (
            <a className="nav__write" href={mailto}>
              <ComposeIcon />
              <span>{site.navCta}</span>
            </a>
          ) : (
            <span className="nav__write nav__write--off" aria-disabled="true">
              <ComposeIcon />
              <span>{site.navCta}</span>
            </span>
          )}
        </div>

        <button
          ref={toggleRef}
          type="button"
          className="nav__toggle"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
          <span className="u-sr-only">{open ? 'Close menu' : 'Open menu'}</span>
        </button>
      </nav>

      <div ref={panelRef} id={menuId} className="nav__panel" hidden={!open}>
        <ul>
          {site.nav.map((item) => (
            <li key={item.label}>
              {renderLink(item, 'nav__panel-link', () => setOpen(false))}
            </li>
          ))}
        </ul>

        {mailto && (
          <div className="nav__panel-actions">
            <a className="nav__panel-link nav__panel-link--row" href={mailto}>
              <span>{site.navCta}</span>
              <span className="nav__panel-icon" aria-hidden="true"><ComposeIcon /></span>
            </a>
          </div>
        )}
      </div>
    </header>
  )
}
