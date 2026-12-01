import type { CSSProperties } from 'react'
import { site } from '../../data/site'
import { Reveal } from '../Reveal/Reveal'
import './Faq.css'

const { faq, email } = site

/**
 * "BEFORE YOU ASK…".
 *
 * Centred heading, the CTA under it, then four cards on the page's black.
 * Measured from the supplied reference (2000 × 1431 for the 1512 CSS frame,
 * so image px ÷ 1.32275); the table is at the top of Faq.css.
 *
 * Deliberately NOT an accordion: the reference shows every answer open and
 * carries no disclosure control, so each card is static content and nothing
 * here is clickable except the CTA.
 *
 * A server component. The entrance is CSS, driven only by the `is-in` class
 * Reveal toggles on the section.
 */
export function Faq() {
  const mailto = email ? `mailto:${email}` : null

  return (
    <Reveal as="section" effect="none" className="faq" aria-labelledby="faq-title">
      <h2 id="faq-title" className="faq__heading">{faq.heading}</h2>

      {mailto ? (
        <a className="u-btn faq__cta" href={mailto}>{faq.cta}</a>
      ) : (
        <span className="u-btn u-btn--off faq__cta" aria-disabled="true">{faq.cta}</span>
      )}

      <ol className="faq__list">
        {faq.items.map((item, i) => (
          <li className="faq__item" key={item.n} style={{ '--i': i } as CSSProperties}>
            {/* the list carries the order; the braced numeral is the visual
                marker for it, and is clipped by the card on purpose */}
            <span className="faq__n" aria-hidden="true">{`{${item.n}}`}</span>
            <h3 className="faq__q">{item.q}</h3>
            <p className="faq__a">{item.a}</p>
          </li>
        ))}
      </ol>
    </Reveal>
  )
}
