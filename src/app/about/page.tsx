import type { Metadata } from 'next'
import { Nav } from '../../components/Nav/Nav'
import { About } from '../../components/About/About'
import { Footer } from '../../components/Footer/Footer'
import { site } from '../../data/site'

const description = site.about.story[0].text.join(' ')

export const metadata: Metadata = {
  title: 'More about me',
  description,
  alternates: { canonical: '/about' },
  openGraph: {
    type: 'profile',
    url: '/about',
    title: `More about me — ${site.name}`,
    description,
  },
}

/*
 * The About page. No intro curtain here — that belongs to the homepage and
 * the first arrival, and replaying it on a second page would be a toll on
 * the way in. Everything else is the site's own furniture.
 */
export default function AboutPage() {
  return (
    <>
      <a className="u-skip-link" href="#main">Skip to content</a>
      <Nav />
      <About />
      <Footer />
    </>
  )
}
