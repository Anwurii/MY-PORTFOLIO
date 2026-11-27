import Image from 'next/image'
import { site } from '../../data/site'
import { ProjectHighlight } from './ProjectHighlight'
import './Hero.css'

const { hero, images, email } = site

/**
 * Hero composition.
 *
 * Laid out on an explicit 1512 × 937.5 canvas — the design frame measured
 * from design-reference/hero-reference-v2.webp (2000 × 1240, so image px ÷
 * 1.32275 = CSS px at that frame). Every measured number is written as
 * `calc(<n> * var(--u))` in Hero.css, which is 1px at 1512 and scales
 * proportionally below it. Below 760px the canvas is dropped for a stacked
 * flow layout.
 *
 * Two headline lines, a small portrait beside the first, one rotating
 * project highlight, then the introduction with PUT ME TO WORK opposite it.
 *
 * The entrance is pure CSS and plays once on load. It is held at its first
 * frame while the opening intro is on screen — `.intro-active` on <html>
 * pauses every animation in here — so the two sequences never overlap.
 */
export function Hero() {
  const mailto = email ? `mailto:${email}` : null

  return (
    <section className="hero" id="intro" aria-labelledby="hero-title">
      <div className="hero__canvas">
        <h1 id="hero-title" className="hero__head">
          <span className="hero__line hero__line--1">
            <span className="hero__ink">{hero.headline.first}</span>
          </span>{' '}
          <span className="hero__line hero__line--2">
            <span className="hero__ink">{hero.headline.second}</span>
          </span>
        </h1>

        <div className="hero__portrait">
          <Image
            className="hero__portrait-img"
            src={images.portraitHero}
            alt={hero.portraitAlt}
            width={810}
            height={1080}
            sizes="(max-width: 759px) 40vw, 12vw"
            priority
            fetchPriority="high"
          />
        </div>

        <ProjectHighlight />

        <div className="hero__foot">
          <p className="hero__lead">{hero.intro}</p>
          {mailto ? (
            <a className="hero__cta" href={mailto}>
              {hero.cta}
            </a>
          ) : (
            <span className="hero__cta hero__cta--off" aria-disabled="true">
              {hero.cta}
            </span>
          )}
        </div>
      </div>
    </section>
  )
}
