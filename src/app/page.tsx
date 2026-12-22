import { Nav } from '../components/Nav/Nav'
import { Hero } from '../components/Hero/Hero'
import { Art } from '../components/Art/Art'
import { Companies } from '../components/Companies/Companies'
import { Statement } from '../components/Statement/Statement'
import { SelectedWork } from '../components/SelectedWork/SelectedWork'
import { Experience } from '../components/Experience/Experience'
import { Process } from '../components/Process/Process'
import { Faq } from '../components/Faq/Faq'
import { Footer } from '../components/Footer/Footer'
import { Intro } from '../components/Intro/Intro'

export default function HomePage() {
  return (
    <>
      {/* Homepage only — a return from a case study is the same session,
          so the intro does not replay. */}
      <Intro />
      <a className="u-skip-link" href="#main">Skip to content</a>
      <Nav />
      <main id="main">
        <Hero />
        <Art />
        {/* The new reference has no company carousel here — the teams move
            into the experience panel when that section is rebuilt. */}
        <Companies />
        <SelectedWork />
        <Statement />
        <Process />
        <Experience />
        <Faq />
      </main>
      <Footer />
    </>
  )
}
