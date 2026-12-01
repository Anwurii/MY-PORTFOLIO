import type { CSSProperties } from 'react'
import { site } from '../../data/site'
import { Reveal } from '../Reveal/Reveal'
import './Process.css'

const { process: proc } = site

/**
 * "IDEAS IN, RESULTS OUT." — the process grid.
 *
 * A centred headline over one rounded panel holding a lattice of thin
 * rules and four numbered stages, measured from the supplied reference
 * (2000 × 1299 for the 1512 CSS frame, so image px ÷ 1.32275). The
 * measurement table is at the top of Process.css.
 *
 * The lattice is not a centre cross. Each column carries a close-set pair
 * of vertical rules between its number and its text, and the two rows are
 * parted by a matching horizontal pair — the gutters are what is ruled,
 * which is what gives the panel its architectural read. Every rule position
 * is derived from the same tokens the grid is built from, so a rule can
 * never drift away from the track it belongs to.
 *
 * A server component: the whole entrance is CSS, driven only by the
 * `is-in` class that Reveal toggles on the section.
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
        <span className="proc__clip">
          <span className="proc__ink">{proc.heading}</span>
        </span>
      </h2>

      <div className="proc__panel">
        {/*
          The rules are their own layer rather than borders on the cells:
          each one has to draw itself — the horizontals from the left, the
          verticals from the top — and a border cannot be scaled on its own.
        */}
        <div className="proc__rules" aria-hidden="true">
          <span className="proc__v proc__v--a" />
          <span className="proc__v proc__v--b" />
          <span className="proc__v proc__v--c" />
          <span className="proc__v proc__v--d" />
          <span className="proc__h proc__h--a" />
          <span className="proc__h proc__h--b" />
          <span className="proc__h proc__h--c" />
        </div>

        <ol className="proc__grid">
          {proc.stages.map((s, i) => (
            <li className="proc__cell" key={s.n} style={{ '--i': i } as CSSProperties}>
              {/* the list already carries the order; the digits are the
                  visual marker for it, so they are not read twice */}
              <span className="proc__n" aria-hidden="true">
                <span className="proc__n-ink">{s.n}</span>
              </span>

              <div className="proc__text">
                <h3 className="proc__title">
                  <span className="proc__ink">{s.title}</span>
                </h3>
                <p className="proc__body">
                  <span className="proc__ink">{s.body}</span>
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Reveal>
  )
}
