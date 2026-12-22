import type { CSSProperties } from 'react'
import Image from 'next/image'
import { site } from '../../data/site'
import { CopyEmailLink } from './CopyEmailLink'
import './Hero.css'

const { hero, images, email, socials, calUrl, aboutUrl } = site
const c = hero.contact

const find = (id: string) => socials.find((s) => s.id === id)?.href ?? null

/**
 * Hero.
 *
 * The redesign's opening: the avatar beside the name and role, "Open to
 * work" opposite, two paragraphs of introduction, then one sentence whose
 * five phrases are each their own control. Three handwritten notes are
 * pinned around it.
 *
 * Measured from the supplied reference (514 × 2000 for the 1512 frame, so
 * image px × 2.9416). That is a low-resolution reference — a fifth of the
 * density of every other export in this project — so the composition comes
 * from it and every type value comes from the brief's own spec, which is
 * gathered at the top of Hero.css.
 *
 * A server component. The sentence is real HTML; only the one word that
 * copies the address is a client leaf.
 */
export function Hero() {
  const twitter = find('twitter')
  const linkedin = find('linkedin')

  return (
    <section className="hero" id="intro" aria-labelledby="hero-title">
      <div className="hero__canvas">
        <div className="hero__id">
          <Image
            className="hero__avatar"
            src={images.portraitHero}
            alt={hero.portraitAlt}
            width={540}
            height={540}
            sizes="80px"
            priority
            fetchPriority="high"
          />
          <div className="hero__who">
            <h1 id="hero-title" className="hero__name">{site.name}</h1>
            <p className="hero__role">{hero.title}</p>
          </div>

          <p className="hero__open">
            <span className="hero__dot" aria-hidden="true" />
            {hero.openToWork}
          </p>
        </div>

        {hero.paragraphs.map((text) => (
          <p className="hero__p" key={text}>{text}</p>
        ))}

        <p className="hero__p hero__contact">
          {c.lead}
          <Action href={calUrl} label={c.call} external />
          {c.beforeTwitter}
          <Action href={twitter} label={c.twitter} external />
          {c.and}
          <Action href={linkedin} label={c.linkedin} external />
          {c.beforeEmail}
          {email ? (
            <CopyEmailLink
              email={email}
              label={c.email}
              copied={c.copied}
              failed={c.copyFailed}
            />
          ) : (
            <span>{c.email}</span>
          )}
          {c.beforeAbout}
          {/* No About route exists yet, so these words are plain text rather
              than a link to a 404. See site.aboutUrl. */}
          <Action href={aboutUrl} label={c.about} />
          {c.end}
        </p>

      </div>

      {/* Pinned to the section, not the column: two of the three sit outside
          the text's own width. Decorative throughout — they repeat nothing
          the sentences already say, so they are never read aloud. */}
      <div className="hero__notes" aria-hidden="true">
        {hero.annotations.map((n) => (
          <span
            key={n.id}
            className={`hero__note hero__note--${n.id} is-${n.tone}`}
            style={{ '--x': n.x, '--y': n.y, '--tilt': `${n.tilt}deg` } as CSSProperties}
          >
            <span className="hero__note-ink">{n.text}</span>
            <Squiggle id={n.id} />
          </span>
        ))}
      </div>
    </section>
  )
}

/** One phrase of the sentence: a link when its destination is known. */
function Action({
  href,
  label,
  external,
}: {
  href: string | null
  label: string
  external?: boolean
}) {
  if (!href) return <span className="hero__link hero__link--off">{label}</span>
  return (
    <a
      className="hero__link"
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {label}
    </a>
  )
}

/**
 * The hand-drawn arrow under each note.
 *
 * Drawn here rather than taken from an icon set: these are one-off marks,
 * each one pointing at the thing its note names — the avatar, the
 * paragraph, the sentence of links.
 */
function Squiggle({ id }: { id: string }) {
  const paths: Record<string, { box: string; d: string }> = {
    me: {
      box: '0 0 110 124',
      d: 'M6 6c28 32 52 60 70 86 8 12 2 24-10 20s-12-20 4-26',
    },
    work: {
      box: '0 0 240 124',
      d: 'M234 6 52 108c14-18 28-44 32-68 2-12-8-16-14-6-12 20-18 50-20 76',
    },
    reach: {
      box: '0 0 210 84',
      d: 'M204 72c-34 6-84 4-118-8-16-6-20-20-8-24s18 10 8 20c-18 18-50 14-80-2',
    },
  }
  const p = paths[id]
  if (!p) return null
  return (
    <svg className="hero__squiggle" viewBox={p.box} fill="none" focusable="false">
      <path d={p.d} stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}
