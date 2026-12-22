import type { CSSProperties } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { site } from '../../data/site'
import { Reveal } from '../Reveal/Reveal'
import { ResumeModal } from './ResumeModal'
import './Experience.css'

const { experience } = site

/**
 * Selected experience.
 *
 * One white panel: the years figure, the line under it and the brand tile
 * on the left, the history on the right, and the résumé button below it.
 * Measured from the redesign reference (514 × 2000 for the 1512 frame, so
 * image px × 2.9416); the table is at the top of Experience.css.
 *
 * The tile shows the team whose row the pointer is on, and Senta when it
 * is on none. That is done with `:has()` rather than with state, which is
 * why this is still a server component — see the note in the stylesheet.
 * Where there is no hover to give, each row carries its own mark instead.
 *
 * Only entries with a working internal case study become links; the rest
 * are plain text rather than destinations that would go nowhere.
 */
export function Experience() {
  return (
    <Reveal as="section" effect="none" className="exp" id="experience" aria-labelledby="exp-title">
      <div className="exp__panel">
        <div className="exp__left">
          <p className="exp__count" aria-hidden="true">
            <span className="exp__num" />
            {experience.countSuffix}
          </p>
          <h2 id="exp-title" className="exp__teams">
            <span className="u-sr-only">
              {experience.label}. {experience.countTo}
              {experience.countSuffix}{' '}
            </span>
            {experience.teams}
          </h2>

          {/* every mark is in the DOM; the stylesheet shows one at a time */}
          <div className="exp__tile" aria-hidden="true">
            {experience.entries.map((e) => (
              <Image
                key={e.id}
                className={`exp__mark exp__mark--${e.id}`}
                src={e.logo}
                alt=""
                width={640}
                height={640}
                sizes="170px"
              />
            ))}
          </div>
        </div>

        <ol className="exp__list">
          {experience.entries.map((e, i) => (
            <li className={`exp__row exp__row--${e.id}`} key={e.id} style={{ '--i': i } as CSSProperties}>
              <div className="exp__head">
                <h3 className="exp__company">
                  <Company entry={e} />
                  <span className="exp__kind"> · {e.employment}</span>
                </h3>
                <p className="exp__years">{e.years}</p>
              </div>
              <p className="exp__summary">{e.summary}</p>

              {/* no pointer, no hover: the mark comes to the row instead */}
              <Image
                className="exp__row-mark"
                src={e.logo}
                alt=""
                width={640}
                height={640}
                sizes="40px"
              />
            </li>
          ))}
        </ol>

        <div className="exp__foot">
          <ResumeModal />
        </div>
      </div>
    </Reveal>
  )
}

/** The company name, a link only where a case study really exists. */
function Company({ entry }: { entry: (typeof experience.entries)[number] }) {
  if (!entry.caseStudySlug) return <>{entry.company}</>
  return (
    <Link className="exp__link" href={`/work/${entry.caseStudySlug}`}>
      {entry.company}
    </Link>
  )
}
