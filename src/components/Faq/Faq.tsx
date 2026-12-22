'use client'

import { useId, useState } from 'react'
import { site } from '../../data/site'
import './Faq.css'

const { faq, calUrl } = site

/**
 * Before you ask.
 *
 * The heading and the booking pill on the left, the questions on the
 * right. Measured from the redesign reference (514 × 2000 for the 1512
 * frame, so image px × 2.9416); the table is at the top of Faq.css.
 *
 * An accordion, one open at a time, which is what the reference shows.
 * The answer grows out of nothing on a `grid-template-rows` 0fr → 1fr
 * transition: no measuring, no height in pixels, and it is as smooth
 * closing as it is opening.
 *
 * A client component, and only for the one piece of state. Every
 * question and every answer is in the server's HTML, so the page reads
 * whole to anything that does not run scripts — and the one that starts
 * open is open in that HTML too.
 */
export function Faq() {
  const [open, setOpen] = useState<number | null>(faq.openByDefault)
  const base = useId()

  return (
    <section className="faq" aria-labelledby="faq-title">
      <div className="faq__grid">
        <div className="faq__aside">
          <h2 id="faq-title" className="faq__heading">
            <span className="faq__heading-lead">{faq.heading.lead}</span>
            <strong>{faq.heading.strong}</strong>
          </h2>

          {calUrl ? (
            <a className="faq__cta" href={calUrl} target="_blank" rel="noopener noreferrer">
              {faq.cta}
            </a>
          ) : (
            <span className="faq__cta faq__cta--off" aria-disabled="true">{faq.cta}</span>
          )}
        </div>

        <ul className="faq__list">
          {faq.items.map((item, i) => {
            const isOpen = open === i
            const panelId = `${base}-panel-${i}`
            const headId = `${base}-head-${i}`
            return (
              <li className={`faq__item${isOpen ? ' is-open' : ''}`} key={item.n}>
                <h3 className="faq__q">
                  <button
                    type="button"
                    id={headId}
                    className="faq__trigger"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen(isOpen ? null : i)}
                  >
                    <span className="faq__q-text">{item.q}</span>
                    {/* one mark that becomes the other, rather than two
                        glyphs swapping places */}
                    <span className="faq__sign" aria-hidden="true">
                      <span className="faq__sign-bar" />
                      <span className="faq__sign-bar faq__sign-bar--v" />
                    </span>
                  </button>
                </h3>

                <div
                  id={panelId}
                  className="faq__panel"
                  role="region"
                  aria-labelledby={headId}
                >
                  <div className="faq__panel-inner">
                    <p className="faq__a">{item.a}</p>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
