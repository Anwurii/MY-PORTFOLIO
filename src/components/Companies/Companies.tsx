import Image from 'next/image'
import { site } from '../../data/site'
import './Companies.css'

const { label, items } = site.companies

/**
 * How many times the row is repeated inside the track.
 *
 * The track is translated by exactly one row's width, so what is on screen
 * when the animation restarts must already be the SECOND copy — which means
 * the copies after the first have to cover the widest viewport this will
 * ever be seen on. One row of four companies measures ~830px at the design
 * frame, so six copies cover ~4.1k of viewport beyond the one that scrolls
 * away. Adding companies only makes that margin bigger.
 */
const COPIES = 6

/**
 * The company carousel under the hero: each company's own mark with its
 * name beside it, sliding left forever.
 *
 * Measured from the supplied recording (a 2746 × 178 crop at 2×, so halve
 * everything) and confirmed against the live reference section:
 *
 *   ink height   22px            logos normalised to it
 *   spacing      80px between items, and between the repeats
 *   speed        32px/s, linear, leftward, never pausing
 *   ink colour   #d1d1d6
 *   edges        masked out over the outer 8% on each side
 *
 * The loop is seamless because the gap belongs to the item (a trailing
 * margin) rather than to the flex row: the copies therefore abut exactly,
 * the track's width is a whole number of rows, and translating it by
 * -100/COPIES % lands copy 2 pixel-for-pixel where copy 1 began. Nothing is
 * measured at runtime and there is no client JavaScript — no controls, no
 * hover or click handling, so this stays a server component.
 *
 * The moving strip is hidden from assistive technology and the companies
 * are exposed once, as a plain list, so the repeats are never announced.
 */
export function Companies() {
  const row = (key: number) => (
    <span className="companies__row" key={key}>
      {items.map((c) => (
        <span className="companies__item" key={c.id}>
          <Image
            className="companies__logo"
            src={c.logo}
            alt=""
            width={128}
            height={128}
            sizes="32px"
          />
          <span className="companies__name">{c.name}</span>
        </span>
      ))}
    </span>
  )

  return (
    <section className="companies" aria-labelledby="companies-title">
      <h2 id="companies-title" className="u-sr-only">{label}</h2>
      <ul className="u-sr-only">
        {items.map((c) => (
          <li key={c.id}>{c.name}</li>
        ))}
      </ul>

      <div className="companies__viewport" aria-hidden="true">
        <div className="companies__track">
          {Array.from({ length: COPIES }, (_, i) => row(i))}
        </div>
      </div>
    </section>
  )
}
