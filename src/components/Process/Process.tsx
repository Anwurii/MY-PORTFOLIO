import type { CSSProperties } from 'react'
import { site } from '../../data/site'
import { Reveal } from '../Reveal/Reveal'
import './Process.css'

const { process: proc } = site

/**
 * Ideas in, results out.
 *
 * A centred two-tone heading over four dark cards in a two-by-two grid,
 * each one carrying its number faintly in the top corner and its text low
 * in the box. Measured from the redesign reference (514 × 2000 for the
 * 1512 frame, so image px × 2.9416); the table is at the top of
 * Process.css.
 *
 * The card is the unit that moves: the brief asks for the number and the
 * text to feel part of it rather than to arrive separately, so nothing
 * inside a card is animated on its own.
 *
 * A server component — the whole entrance is CSS, driven by the `is-in`
 * class Reveal toggles on the section.
 */
export function Process() {
  return (
    <Reveal
      as="section"
      effect="none"
      className="proc"
      id="process"
      aria-labelledby="proc-title"
    >
      <h2 id="proc-title" className="proc__heading">
        <span className="proc__heading-lead">{proc.heading.lead}</span>
        <strong>{proc.heading.strong}</strong>
      </h2>

      <ol className="proc__grid">
        {proc.stages.map((s, i) => (
          <li className="proc__card" key={s.n} style={{ '--i': i } as CSSProperties}>
            {/* the list already carries the order, so the numeral is left
                to be what it looks like: a mark on the card */}
            <span className="proc__n" aria-hidden="true">{s.n}</span>
            <h3 className="proc__title">{s.title}</h3>
            <p className="proc__body">{s.body}</p>
          </li>
        ))}
      </ol>
    </Reveal>
  )
}
