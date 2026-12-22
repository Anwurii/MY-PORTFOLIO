import Image from 'next/image'
import { site } from '../../data/site'
import { Reveal } from '../Reveal/Reveal'
import { NoteArrow } from './AboutMarks'
import { VoicePlayer } from './VoicePlayer'
import './About.css'

const { about } = site

/**
 * More about me.
 *
 * Measured from the About design (928 × 2000 for the 1512px frame, so CSS
 * = image px × 1.6293): a 920 column centred at 296, the avatar row and
 * the "Open to work" pill across its full width, the handwritten note
 * tucked in above the player, and the story in a 24/44 measure.
 *
 * The whole story is a server component. Nothing here reads the clock, the
 * viewport or the audio — the page is real HTML before a line of
 * JavaScript runs, which is the point of the Next.js move. The one client
 * leaf is the player, and it drives the read-along by putting classes on
 * these sentences rather than by owning them.
 */
export function About() {
  return (
    <main id="main" className="about">
      <Reveal className="about__head" effect="none">
        <div className="about__who">
          <span className="about__avatar">
            <Image
              src={site.images.portraitHero}
              alt={site.hero.portraitAlt}
              width={270}
              height={360}
              sizes="86px"
              priority
            />
          </span>
          <span className="about__names">
            <h1 className="about__title">{about.title}</h1>
            <p className="about__role">{site.hero.title}</p>
          </span>
        </div>

        <p className="about__open">
          <span className="about__dot" aria-hidden="true" />
          {site.hero.openToWork}
        </p>
      </Reveal>

      {/*
        * The note is decoration: it says out loud what the player already
        * announces, so a screen reader is told once, by the player.
        */}
      <p className="about__note" aria-hidden="true">
        <NoteArrow />
        <span className="about__note-ink">
          {about.note.lead}
          <strong>{about.note.name}</strong>
          <em>{about.note.tail}</em>
        </span>
      </p>

      <VoicePlayer />

      <div className="about__story">
        {about.story.map((para, i) => (
          <Reveal
            key={para.id}
            as="p"
            className={`about__p${para.gap ? ' about__p--gap' : ''}`}
            delay={Math.min(i, 2) * 60}
          >
            {para.text.map((sentence, j) => (
              <span
                key={`${para.id}s${j + 1}`}
                className="about__s"
                data-cue={`${para.id}s${j + 1}`}
              >
                {sentence}{' '}
              </span>
            ))}
          </Reveal>
        ))}

        <Reveal as="p" className="about__sign">
          {about.sign}
        </Reveal>
      </div>
    </main>
  )
}
