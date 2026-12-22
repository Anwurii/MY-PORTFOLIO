import type { CSSProperties } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { site } from '../../data/site'
import { Reveal } from '../Reveal/Reveal'
import './SelectedWork.css'

const { work } = site

/**
 * Selected work.
 *
 * Four previews in two columns with the heading set between the rows, as
 * the redesign reference arranges it. Measured from that reference
 * (514 × 2000 for the 1512 frame, so image px × 2.9416); the table is at
 * the top of SelectedWork.css.
 *
 * The heading has to sit between the two rows while still coming first in
 * the document, where it belongs as the section's own label. So the
 * section is the grid and the list is `display: contents`, with its items
 * placed in rows 1 and 3 and the heading in row 2. `role="list"` is on the
 * <ol> deliberately: `display: contents` drops list semantics in several
 * browsers, and the role puts them back.
 *
 * Each preview is one real link to its case study, and the whole card is
 * the link. The caption is parked below the card's own edge and rises into
 * it on hover or keyboard focus — the picture itself never moves, which is
 * what the brief asks for. On a phone it is simply always up.
 */
export function SelectedWork() {
  return (
    <Reveal as="section" effect="none" className="work" id="work" aria-labelledby="work-title">
      <h2 id="work-title" className="work__title">
        <span className="work__title-lead">{work.heading.lead}</span>
        <strong>{work.heading.strong}</strong>
      </h2>

      <ol className="work__list" role="list">
        {work.projects.map((p, i) => (
          <li className="work__item" key={p.id} style={{ '--i': i } as CSSProperties}>
            <Link
              className="work__link"
              href={`/work/${p.slug}`}
              aria-label={`${p.title} — ${work.cta}`}
              /* read by the custom cursor, which becomes the hover label */
              data-cursor-label={work.cta}
            >
              <Image
                className="work__img"
                src={p.image}
                alt={p.alt}
                fill
                /* the first preview is the page's LCP candidate here */
                priority={i === 0}
                style={{ objectPosition: p.objectPosition }}
                sizes="(max-width: 759px) 92vw, (max-width: 1023px) 46vw, 533px"
              />
              <span className="work__caption">
                <span className="work__name">{p.title}</span>
                <span className="work__desc">{p.caption}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </Reveal>
  )
}
