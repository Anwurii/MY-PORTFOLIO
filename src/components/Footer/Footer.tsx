import Image from 'next/image'
import { site } from '../../data/site'
import { Figma, GitHub, OpenAI, Claude } from '../Brand/BrandMarks'
import { brandMap } from '../Brand/brandMap'
import { Reveal } from '../Reveal/Reveal'
import { CopyEmail } from './CopyEmail'
import { BackToTop } from './BackToTop'
import './Footer.css'

/**
 * The collage above the first divider.
 *
 * `rot` is the card's own rotation and `drop` pushes it down by a share of
 * its own height, so the arrangement keeps its shape at every card size.
 *
 * The redesign brief gives the rotations as 11, -6, 0, 7, -17. Those are
 * Figma's, where a positive angle turns anticlockwise; CSS turns the other
 * way, so each one is negated here. Tracing the cards' top edges in the
 * reference confirms it — measured -13.2, +4.3, 0, -8.5, +20.1 against the
 * -11, +6, 0, -7, +17 below, and nothing like the brief's signs as written.
 * It is not a symmetric fan: the outer two lean the same way.
 *
 * `step` is the entrance order and runs left to right, so the fan deals
 * itself out the way a hand of cards is laid down. `depth` is the stacking:
 * it rises towards the middle, which is what the reference shows — each
 * card tucked behind its inward neighbour, with the portrait on top of the
 * pile. The two are deliberately separate, because the card that arrives
 * first is not the card that sits furthest back.
 */
const cards = [
  { id: 'figma', mark: <Figma />, rot: -11, drop: 13, step: 0, depth: 0 },
  { id: 'github', mark: <GitHub />, rot: 6, drop: 6, step: 1, depth: 1 },
  { id: 'portrait', mark: null, rot: 0, drop: 0, step: 2, depth: 2 },
  { id: 'openai', mark: <OpenAI />, rot: -7, drop: 6, step: 3, depth: 1 },
  { id: 'claude', mark: <Claude />, rot: 17, drop: 13, step: 4, depth: 0 },
]

/**
 * Footer.
 *
 * One rounded panel inset 42 from the page on every side, measured from the
 * reference (2000 × 1165 for the 1512 frame, so image px ÷ 1.32275):
 *
 *   panel        inset 42, radius 20, #070707 on the page's black
 *   content      1304 wide — the site's own container — so 62 of padding
 *   headline     56 / 69.6, bold, -0.02em; "BETTER" white, the rest #999
 *   collage      837 wide, 164 of it above the divider, centred
 *   dividers     1px at y 452.8 and 665.3 from the panel's top
 *   portrait     54.4 square · socials 185.2 × 43.1 · chip 295.6 × 46.1
 *   back to top  63.5, centred on the content and between the dividers
 *
 * The whole panel reveals from one observer, and every part staggers off
 * `.is-in` underneath it, so the sequence is choreographed rather than five
 * components each noticing the viewport on their own.
 */
export function Footer() {
  const { socials, footer, closing, email, name, images } = site

  /* "More of Anwurii here…" goes where the rest of the work is. The URL is
     the Behance profile already verified in the data file — not a new one. */
  const behance = socials.find((s) => s.id === 'behance')?.href ?? null
  const mailto = email ? `mailto:${email}` : null

  return (
    <footer className="footer" id="contact">
      <Reveal as="div" effect="none" className="footer__panel">
        <h2 className="footer__headline">
          <span className="footer__hl-line">
            <span className="footer__hl-lead">BETTER</span> PRODUCTS BUILT
          </span>
          <span className="footer__hl-line">WITH ANWURII</span>
        </h2>

        {/* One image to assistive technology; the cards themselves are
            presentational, so the five marks are never read one by one. */}
        <div
          className="footer__collage"
          role="img"
          aria-label="Figma, GitHub, Anwurii, ChatGPT and Claude"
        >
          {cards.map((c) => (
            <span
              key={c.id}
              className={`footer__card footer__card--${c.id}`}
              style={
                {
                  '--rot': `${c.rot}deg`,
                  '--drop': `${c.drop}%`,
                  '--step': c.step,
                  zIndex: 5 + c.depth * 2,
                } as React.CSSProperties
              }
            >
              {c.id === 'portrait' ? (
                <Image src={images.portraitHero} alt="" width={372} height={440} />
              ) : (
                c.mark
              )}
            </span>
          ))}
        </div>

        <hr className="footer__rule" />

        <div className="footer__main">
          <div className="footer__left">
            {behance ? (
              <a
                className="footer__more"
                href={behance}
                target="_blank"
                rel="me noopener noreferrer"
              >
                <Image
                  className="footer__avatar"
                  src={images.portraitHero}
                  alt=""
                  width={160}
                  height={160}
                />
                <span className="footer__more-text">{closing.moreLabel}</span>
                <span className="u-sr-only"> (Behance, opens in a new tab)</span>
              </a>
            ) : (
              <span className="footer__more">
                <Image
                  className="footer__avatar"
                  src={images.portraitHero}
                  alt=""
                  width={160}
                  height={160}
                />
                <span className="footer__more-text">{closing.moreLabel}</span>
              </span>
            )}

            <ul className="footer__socials">
              {socials.map((s) => {
                const Mark = brandMap[s.id]
                return (
                  <li key={s.id}>
                    {s.href ? (
                      <a
                        className="footer__social"
                        href={s.href}
                        target="_blank"
                        rel="me noopener noreferrer"
                      >
                        {Mark && <Mark />}
                        <span className="u-sr-only">{s.label} (opens in a new tab)</span>
                      </a>
                    ) : (
                      <span className="footer__social footer__social--off">
                        {Mark && <Mark />}
                        <span className="u-sr-only">{s.label} — link not supplied yet</span>
                      </span>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>

          <BackToTop />

          <div className="footer__right">
            {mailto ? (
              <a className="footer__write" href={mailto}>
                <span className="footer__write-text">{closing.contactLabel}</span>
              </a>
            ) : (
              <p className="footer__write">
                <span className="footer__write-text">{closing.contactLabel}</span>
              </p>
            )}
            {email && <CopyEmail email={email} />}
          </div>
        </div>

        <hr className="footer__rule" />

        <div className="footer__credits">
          <p>{footer.credit}</p>
          <p>{footer.copyright}</p>
        </div>
      </Reveal>

      <span className="u-sr-only">{name}</span>
    </footer>
  )
}
