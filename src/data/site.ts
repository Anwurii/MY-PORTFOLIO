/**
 * Single source of truth for editable copy and destinations.
 *
 * Copy is transcribed from design-reference/homepage-reference.png.
 * Anything that could NOT be read from the reference is `null` and is
 * listed in ASSET-CHECKLIST.md. Nothing here is invented.
 */

export type Unconfirmed<T> = T | null

/**
 * The résumé document.
 *
 * Defined above `site` so the nav entry and `site.resumeUrl` are literally
 * the same value — the navigation link and the résumé dialog can never
 * disagree about whether the file exists.
 *
 * The file is `public/resume/anwuri-alabi-resume.pdf` — the owner's own
 * "Anwuriii Resume.pdf", copied in byte for byte and renamed for the URL.
 *
 * Set this back to `null` if the file is ever removed: the nav then renders
 * "Resume" as a non-interactive label rather than a link to a 404, and the
 * résumé dialog says the file is missing.
 */
const RESUME_URL = '/resume/anwuri-alabi-resume.pdf' as Unconfirmed<string>

export interface NavLink {
  label: string
  /** in-page anchor, or null when the destination is not yet supplied */
  href: Unconfirmed<string>
  kind: 'anchor' | 'file' | 'page'
}

/** One handwritten note pinned to the hero. */
export interface Annotation {
  id: string
  text: string
  tone: 'cyan' | 'green' | 'orange'
  /** position in the hero box, as a percentage */
  x: number
  y: number
  /** degrees the note is written at */
  tilt: number
}

/** One paragraph of the About story, split into sentences for read-along. */
export interface StoryParagraph {
  id: string
  /** sentences, in order; each one can carry a cue */
  text: string[]
  /** true where the design leaves a wider gap before this paragraph */
  gap?: boolean
}

/**
 * One cue: `id` is "<paragraph id>s<sentence number>", `t` is seconds into
 * the MAIN recording. Deliberately not the combined timeline — a greeting
 * can be re-recorded at a different length without touching any of these.
 */
export interface Cue {
  id: string
  t: number
}

/** One picture in the art carousel. */
export interface ArtItem {
  src: string
  alt: string
}

/** One company in the carousel under the hero. */
export interface Company {
  id: string
  /** Shown beside the mark, in the site's own face. */
  name: string
  /** The company's own supplied mark. */
  logo: string
}

export interface Project {
  id: string
  /** URL segment for the internal case study at /work/<slug> */
  slug: string
  /** Accessible name. Read from the artwork in the reference. */
  title: string
  /** Verified project title as published on Behance. */
  behanceTitle: string
  /** The full project, verified reachable. */
  behanceUrl: string
  /** Tools and topics, taken from the project's own Behance tags. */
  tags: readonly string[]
  image: string
  alt: string
  /**
   * Short caption shown beside the project name. Composed only from that
   * project's own Behance tags — no year, because none is published.
   */
  caption: string
  /**
   * object-position for the preview, chosen per artwork so the consistent
   * container never crops a screen or a wordmark that matters.
   */
  objectPosition: string
}

export interface ExperienceEntry {
  /** the brand tile shown in the panel while this entry is hovered */
  logo: string
  id: string
  company: string
  /**
   * Full-time · Part-time · Contract · Freelance. Supplied by the owner:
   * the design reference records a job ROLE instead, and no resume exists.
   */
  employment: Unconfirmed<string>
  /** Years only, no months — derived from the timelines in the reference. */
  years: string
  /** One plain sentence, transcribed from the supplied design reference. */
  summary: string
  /** Internal case study, only where a working route exists. */
  caseStudySlug: Unconfirmed<string>
}

export interface ProcessStage {
  n: string
  title: string
  body: string
}

export interface IntroShot {
  src: string
  alt: string
}

export interface FaqItem {
  n: string
  q: string
  a: string
}

export interface SocialLink {
  id: string
  label: string
  /** null = not yet verified; rendered disabled rather than guessed. */
  href: Unconfirmed<string>
}

export const site = {
  name: 'Anwurii',
  monogram: 'AA',
  role: 'Product Designer',
  /** Used for <title> and meta description. */
  meta: {
    title: 'Anwurii — Product Designer',
    description:
      'An experienced product designer with over 5 years of experience. I help businesses and individuals turn ideas into digital experiences that feel easy.',
  },

  /**
   * Contact address — confirmed by the owner, and matching both the Behance
   * profile and the design reference footer. One 'g' in "amazingrace".
   *
   * This is the single place it is defined. The nav compose icon, both
   * "PUT ME TO WORK" buttons, "Write me here", the footer chip and its copy
   * control, and the schema.org Person all read from here.
   */
  email: 'alabiamazingrace3@gmail.com' as Unconfirmed<string>,

  /** The booking page, supplied with the redesign brief. */
  calUrl: 'https://cal.com/anwurii' as Unconfirmed<string>,

  /*
   * "More about me". There is no About route yet — the project is homepage
   * only — so the words render as plain text rather than as a link to a 404.
   * Give me the route and this becomes a link with nothing else to change.
   */
  aboutUrl: '/about' as Unconfirmed<string>,

  /** The supplied résumé. See RESUME_URL above. */
  resumeUrl: RESUME_URL,

  /** The contact button in the navigation, as the design labels it. */
  navCta: 'Write me',

  nav: [
    { label: 'About', href: '/about', kind: 'page' },
    { label: 'Projects', href: '/#work', kind: 'anchor' },
    /*
     * A plain link to the document, opened in a new tab. It is never marked
     * as the current page: it does not navigate the site, it opens a file.
     */
    { label: 'Resume', href: RESUME_URL, kind: 'file' },
  ] satisfies NavLink[],

  /*
   * A display of my art.
   *
   * The eighteen pictures supplied with the redesign brief, in the order
   * they were given, which is the order the carousel runs them in. The
   * descriptions are of what each picture shows \u2014 no captions were
   * supplied, so none are claimed.
   */
  art: {
    heading: { lead: 'A DISPLAY OF ', strong: 'MY ART' },
    prev: 'Previous pictures',
    next: 'Next pictures',
    items: [
      { src: '/images/art/art-01.jpg', alt: 'Circles discovery screens open in Figma on a laptop' },
      { src: '/images/art/art-02.jpg', alt: 'A dark settings screen with badges, shown beside its Figma frames' },
      { src: '/images/art/art-03.jpg', alt: 'The same settings screen in its light theme, beside its Figma frames' },
      { src: '/images/art/art-04.jpg', alt: 'Circles onboarding screens in Figma, with photo collages and pink type' },
      { src: '/images/art/art-05.jpg', alt: 'Circles messaging screens in Figma, a conversation beside the inbox' },
      { src: '/images/art/art-06.jpg', alt: 'A finance dashboard held on a phone in front of the design file' },
      { src: '/images/art/art-07.jpg', alt: 'A finance app welcome screen held on a phone in front of the design file' },
      { src: '/images/art/art-08.jpg', alt: 'An events screen held on a phone in front of the design file' },
      { src: '/images/art/art-09.jpg', alt: 'Podcast screens laid out in Figma on a laptop' },
      { src: '/images/art/art-10.jpg', alt: 'A progress screen with streaks and badges, beside its Figma frames' },
      { src: '/images/art/art-11.jpg', alt: 'A podcast player screen, beside its Figma frames' },
      { src: '/images/art/art-12.jpg', alt: 'Four app screens arranged in a grid on orange and white' },
      { src: '/images/art/art-13.jpg', alt: 'Quiz screens in Figma, a sticky note pinned to a blue card' },
      { src: '/images/art/art-14.jpg', alt: 'Three onboarding screens for a money transfer app, side by side' },
      { src: '/images/art/art-15.jpg', alt: 'An events app onboarding screen open in Figma on a laptop' },
      { src: '/images/art/art-16.jpg', alt: 'A job-search website redesign laid out in Figma on a laptop' },
      { src: '/images/art/art-17.jpg', alt: 'Events app screens in Figma, a listing beside its detail view' },
      { src: '/images/art/art-18.jpg', alt: 'Money transfer onboarding and sign-up screens open in Figma' },
    ] satisfies ArtItem[],
  },

  /*
   * More about me.
   *
   * The copy is the design's own, transcribed from it word for word.
   *
   * `audio` is the one place the recordings are named. All four are null
   * until the files are supplied, and the player renders as a disabled
   * control saying so rather than pretending to have something to play.
   *
   * `cues` drives the read-along. Its times are seconds into the MAIN
   * recording, never the combined timeline, so re-recording a greeting at
   * a different length cannot invalidate a single one of them. Null until
   * the timings exist, and with it null nothing is highlighted \u2014 no
   * guessing from word counts.
   */
  about: {
    title: 'More about me \u2013 Anwurii',
    note: {
      lead: 'you\u2019re now listening to ',
      name: 'Anwurii.',
      tail: ' let me know what you think',
    },
    sign: '\u2014 Anwurii',
    listen: 'Listen to this page',
    missing: 'The recording has not been supplied yet.',

    audio: {
      /** chosen by the visitor\u2019s own clock, never the server\u2019s */
      greetings: {
        morning: null as Unconfirmed<string>,
        afternoon: null as Unconfirmed<string>,
        evening: null as Unconfirmed<string>,
      },
      main: null as Unconfirmed<string>,
      /*
       * Bar heights 0\u20131 for the waveform, one per bar. Null until the
       * recording exists, and until then the player draws a fixed pattern
       * of its own \u2014 the same one on the server and in the browser, so
       * it cannot cause a hydration mismatch.
       */
      peaks: null as Unconfirmed<number[]>,
      /** morning 05:00\u201311:59, afternoon 12:00\u201316:59, evening the rest */
      morningFrom: 5,
      afternoonFrom: 12,
      eveningFrom: 17,
    },

    cues: null as Unconfirmed<Cue[]>,

    story: [
      {
        id: 'p1',
        text: [
          'I\u2019m Anwurii, a Designer Engineer with over five years of experience in product design.',
          'My background is in marketing, which I studied in school, but my journey into the digital world took a slightly different direction.',
        ],
      },
      {
        id: 'p2',
        text: [
          'I\u2019ve always been fascinated by how things are made, particularly digital products.',
          'How does an idea become a website or an application?',
          'How do people bring all the different pieces together?',
          'Why does one product look and feel different from another?',
          'I found myself becoming more interested in the process behind these things, and that curiosity eventually led me to UI/UX and product design.',
        ],
      },
      {
        id: 'p3',
        text: [
          'I started learning, experimenting and finding my way around the craft.',
          'The more I got into it, the more I enjoyed it.',
          'What started as an interest gradually became something I wanted to get really good at.',
          'I put a lot into learning, improving my eye for detail and understanding what makes a product work, both visually and functionally.',
        ],
      },
      {
        id: 'p4',
        text: [
          'Since then, I\u2019ve had the opportunity to work across different industries and businesses, designing products, solving problems and turning sometimes complicated requirements into experiences that feel simple and intuitive.',
          'Every project has taught me something different, and I\u2019ve come to appreciate just how much thought goes into building something people enjoy using.',
        ],
      },
      {
        id: 'p5',
        text: [
          'Along the way, my interest in how products are made never really went away.',
          'If anything, it grew.',
          'I became increasingly curious about what happens beyond the design file, how interfaces are developed, how interactions come together and how the things I designed could become real, working products.',
        ],
      },
      {
        id: 'p6',
        text: ['That curiosity is what gradually brought me into design engineering.'],
      },
      {
        id: 'p7',
        gap: true,
        text: [
          'These days, I enjoy bringing design and code together, working through ideas and taking them beyond the canvas.',
          'I\u2019m interested in the entire process, from figuring out what needs to be built to refining the smallest details of the finished experience.',
        ],
      },
      {
        id: 'p8',
        text: [
          'I care about good design, but I also care about how things work.',
          'The typography, the spacing, the interactions, the transitions and all those little details that might go unnoticed but make a difference.',
        ],
      },
      {
        id: 'p9',
        text: [
          'I\u2019m still learning, exploring and pushing myself to get better.',
          'There\u2019s always something new to figure out, and I quite like that.',
        ],
      },
      {
        id: 'p10',
        text: [
          'Outside of work, I\u2019m drawn to taking on side quest, reading fictional books and creativity in different forms.',
          'I enjoy good design, interesting ideas, discovering new things and spending time making things of my own.',
        ],
      },
      {
        id: 'p11',
        text: [
          'At the heart of it, I just enjoy creating things, understanding how they work and finding ways to make them better.',
        ],
      },
    ] satisfies StoryParagraph[],
  },

  hero: {
    /*
     * These two lines are now the open-graph card's only; the page itself
     * no longer carries a display headline. Changing them changes the card.
     */
    headline: { first: 'HEY, I\u2019M', second: 'ANWURII' },
    portraitAlt: 'Anwurii, a product designer, looking straight at the camera',

    title: 'Product Designer',
    openToWork: 'Open to work',

    /** Supplied with the redesign brief and kept verbatim. */
    paragraphs: [
      'An engineer at heart, a designer by craft. I turn ideas into digital experiences that look considered, feel intuitive, and work beautifully.',
      'I design and build websites and products for startups and ambitious businesses. Always open to interesting projects.',
    ],

    /*
     * The contact sentence, supplied verbatim and split so that each action
     * is its own control. The connecting words are data too, so the whole
     * sentence reads as one piece of copy rather than being assembled out
     * of fragments in the markup.
     */
    contact: {
      lead: 'You can ',
      call: 'book a 15-min call',
      beforeTwitter: ', find me on ',
      twitter: 'Twitter',
      and: ' and ',
      linkedin: 'LinkedIn',
      beforeEmail: ', or copy ',
      email: 'my email',
      beforeAbout: '. ',
      about: 'More about me',
      end: '.',
      copied: 'Email copied!',
      copyFailed: 'Could not copy \u2014 the address is selected.',
    },

    /*
     * The three handwritten notes.
     *
     * THE WORDS ARE NOT CONFIRMED. The supplied reference is 514px wide,
     * which leaves each note about twenty pixels across \u2014 far too small to
     * read. These are my best reading of the shapes, and the colours are
     * the strokes' measured values opened back up from their blend with
     * black. Send the words, or a 2000px export, and only this array
     * changes.
     *
     * x/y are CSS px at the 1512 frame, measured from the reference: the
     * notes sit outside the text column, so they are placed against the
     * section rather than against the copy.
     */
    annotations: [
      { id: 'me', text: 'that\u2019s me', tone: 'cyan', x: 176, y: 97, tilt: -20 },
      { id: 'work', text: 'what I do', tone: 'green', x: 1283, y: 292, tilt: -24 },
      { id: 'reach', text: 'reach me', tone: 'orange', x: 487, y: 733, tilt: -10 },
    ] satisfies Annotation[],
  },

  /*
   * Opening intro.
   *
   * The headline is supplied; the beats are its own words, which is how the
   * reference cuts them. The four photographs are the owner's own supplied
   * assets, already black and white, shown full-bleed between the words.
   */
  intro: {
    headline: 'Need money for my Porsche',
    beats: ['NEED', 'MONEY', 'FOR', 'MY', 'PORSCHE'],
    skip: 'Skip intro',
    shots: [
      { src: '/images/intro/porsche-garage.jpg', alt: '' },
      { src: '/images/intro/porsche-road.jpg', alt: '' },
      { src: '/images/intro/porsche-sea.jpg', alt: '' },
      { src: '/images/intro/porsche-passenger.jpg', alt: '' },
    ] satisfies IntroShot[],
  },

  /**
   * Skills. No longer rendered — the band under the hero is the company
   * carousel below — but still the honest answer to "what does she work
   * on", so it stays as metadata: search keywords and schema.org
   * `knowsAbout`.
   */
  skills: ['PRODUCT THINKING', 'BUILDING', 'MOBILE DESIGN', 'WEBSITE DESIGN'],

  /**
   * The company carousel under the hero.
   *
   * THIS IS THE LIST TO EDIT when another company is confirmed: add a
   * `{ id, name, logo }` here and the carousel picks it up — the track
   * duplicates itself and the loop re-times automatically, so nothing else
   * has to change.
   *
   * Every mark is a file the owner supplied. Do not add an entry without
   * one: an invented or downloaded mark would misrepresent a real company.
   */
  /*
   * NO LONGER RENDERED. The carousel is gone; "Teams I've built with…" and
   * the brand tile in the experience panel took its place.
   */
  companies: {
    label: 'Teams I’ve designed for',
    items: [
      { id: 'senta', name: 'Senta', logo: '/images/logos/senta.png' },
      { id: 'kariiya', name: 'Kariiya', logo: '/images/logos/kariiya.png' },
      { id: 'remotah', name: 'Remotah', logo: '/images/logos/remotah.png' },
      {
        id: 'jobtech',
        name: 'Jobtech Alliance',
        logo: '/images/logos/jobtech-alliance.png',
      },
    ] satisfies Company[],
  },

  work: {
    /* two-tone and centred, as the redesign reference sets it */
    heading: { lead: 'SELECTED ', strong: 'WORK' },
    /*
     * The introduction the first design carried. The redesign's reference
     * has no paragraph in this section — the heading sits alone between
     * the two rows — so it is kept but no longer rendered.
     */
    intro:
      'A few projects that show how I turn ideas and complex problems into clear, usable experiences.',
    /** Shown on the preview on touch and keyboard focus. */
    cta: 'View case study',
    /*
     * Matched one-to-one against the publicly listed projects at
     * behance.net/anwurii. Titles, URLs and tags are copied from there;
     * nothing is paraphrased or invented. The Behance projects carry no
     * written description — see ASSET-CHECKLIST.md.
     */
    projects: [
      {
        id: 'senta-web',
        slug: 'senta-website',
        title: 'Senta Web Design',
        behanceTitle: 'SENTA: FINTECH WEBSITE',
        behanceUrl: 'https://www.behance.net/gallery/235350297/SENTA-FINTECH-WEBSITE',
        tags: ['Figma', 'Photoshop', 'Product Design', 'UI/UX', 'Web Design', 'Fintech', 'Landing page'],
        image: '/images/work/senta-web-design.jpg',
        alt: 'Senta web design — a board of light website screens and components',
        caption: 'Fintech · Web design',
        /* keeps the title bar and the hero board; trims the part-cut cards along the bottom */
        objectPosition: '50% 42%',
      },
      {
        id: 'senta-app',
        slug: 'senta-app',
        title: 'Senta',
        behanceTitle: 'SENTA: FINTECH BANK MOBILE APP & BRANDING',
        behanceUrl:
          'https://www.behance.net/gallery/230178337/SENTA-FINTECH-BANK-MOBILE-APP-BRANDING',
        tags: ['Figma', 'Photoshop', 'Illustrator', 'Branding', 'Product Design', 'UI/UX', 'Fintech', 'Mobile app'],
        image: '/images/work/senta-app.jpg',
        alt: 'Senta mobile app — a hand holding a phone showing a balance screen on a purple backdrop',
        caption: 'Fintech · Mobile app and branding',
        /* the phone sits dead centre */
        objectPosition: '50% 50%',
      },
      {
        id: 'eventro',
        slug: 'eventro',
        title: 'Eventro',
        behanceTitle: 'EVENTRO: EVENT MOBILE APP DESIGN',
        behanceUrl: 'https://www.behance.net/gallery/231055455/EVENTRO-EVENT-MOBILE-APP-DESIGN',
        tags: ['Figma', 'Photoshop', 'Branding', 'Product Design', 'UI/UX', 'Mobile app', 'Booking'],
        image: '/images/work/eventro.jpg',
        alt: 'Eventro — a hand holding a phone showing an events app over the Eventro wordmark',
        caption: 'Booking · Mobile app and branding',
        /* centred so both ends of the Eventro wordmark survive the side crop */
        objectPosition: '50% 50%',
      },
      {
        id: 'kariiya',
        slug: 'kariiya',
        title: 'Kariiya',
        behanceTitle: 'KARIIYA: AI SAAS WEBSITE DESIGN',
        behanceUrl: 'https://www.behance.net/gallery/242830513/KARIIYA-AI-SAAS-WEBSITE-DESIGN',
        tags: ['Figma', 'Product Design', 'UI/UX', 'Web Design', 'SaaS', 'Landing page'],
        image: '/images/work/kariiya.webp',
        alt: 'Kariiya — the AI job-search landing page on a desktop and a phone, under a repeating orange KARIIYA ribbon',
        caption: 'AI SaaS · Web design',
        /*
         * 2000 × 1578 (1.267:1) in the shared 1.4:1 frame, so ~9.5% of the
         * height goes — split evenly, ~4.75% off each end. Nothing that
         * matters is near those edges: both headlines and the whole phone
         * screen sit mid-frame, the ribbon along the top already bleeds off
         * the corner and repeats, and the bottom is the shadow under the
         * mockups. Compared against 42% and 58% in the browser; centred is
         * the one that keeps the composition balanced.
         */
        objectPosition: '50% 50%',
      },
    ] satisfies Project[],
  },

  /*
   * Selected experience.
   *
   * Transcribed from the supplied experience reference (default + two hover
   * states). Dates are the ones given with that design and deliberately
   * override anything earlier. Only the two confirmed rows are listed.
   *
   * Each row previews an existing Selected Work case study; the slugs and
   * artwork below are the same ones `work.projects` uses, so no route or
   * image here is new.
   */
  /*
   * Selected experience.
   *
   * Every company, sentence and date comes from the supplied design
   * reference (design-reference/experience-section.png). Months are dropped
   * to years, as asked; nothing is paraphrased and nothing is added.
   *
   * The employment types were supplied separately by the owner — they are
   * in neither the reference nor any resume.
   */
  experience: {
    label: 'Selected experience',
    headline:
      '5+ years in product design, transitioned from marketing to product design.',
    cta: 'See more experience',

    /* The figure the panel counts up to, and the line beneath it. */
    countTo: 5,
    countSuffix: '+',
    teams: 'Teams I\u2019ve built with\u2026',
    resume: {
      title: 'Résumé',
      close: 'Close',
      download: 'Download résumé',
      open: 'Open PDF',
      /**
       * Only reachable if RESUME_URL is set back to null — kept so the
       * dialog degrades honestly rather than rendering an empty frame.
       */
      missing:
        'The résumé file has not been supplied yet. Drop a PDF into public/resume/ and set RESUME_URL in src/data/site.ts.',
    },
    entries: [
      {
        id: 'senta',
        logo: '/images/brands/senta.png',
        company: 'Senta Finance',
        employment: 'Full-time',
        years: '2025 – Present',
        summary:
          'Redesigned multi-market onboarding and KYC to improve clarity and trust.',
        caseStudySlug: 'senta-app',
      },
      {
        id: 'jobtech',
        logo: '/images/brands/jobtech-alliance.png',
        company: 'Jobtech Alliance',
        employment: 'Contract',
        years: '2025',
        summary:
          'Led the visual redesign of Jobtech Alliance’s public website, translating the organization’s mission.',
        caseStudySlug: null,
      },
      {
        id: 'kariiya',
        logo: '/images/brands/kariiya.png',
        company: 'Kariiya',
        employment: 'Contract',
        years: '2025',
        summary:
          'Designed the zero-to-one UX for an AI job-search agent, defining the core interaction model and prototypes.',
        caseStudySlug: 'kariiya',
      },
      {
        id: 'ask-gavyn',
        logo: '/images/brands/ask-gavyn.png',
        company: 'Ask Gavyn AI',
        employment: 'Part-time',
        years: '2025',
        summary:
          'Turned complex legal research into clear and conversational workflows.',
        caseStudySlug: null,
      },
      {
        /* Nexumi in the first design; the redesign's reference and brief
           both put My Thrift here, and the supplied mark is its own. */
        id: 'my-thrift',
        logo: '/images/brands/my-thrift.png',
        company: 'My Thrift',
        employment: 'Part-time',
        years: '2024',
        summary:
          'Redesigned vendor dashboards and multi-store workflows, cutting task completion time by 50% and improving merchant efficiency and satisfaction.',
        caseStudySlug: null,
      },
    ] satisfies ExperienceEntry[],
  },

  /*
   * The process grid. Copy supplied verbatim with the brief, twice over —
   * the four stages are word for word what the first version carried, so
   * only the headline changed when the section was rebuilt.
   */
  process: {
    /* two-tone, as the redesign reference sets it: the first half muted,
       the second half white and bold */
    heading: { lead: 'IDEAS IN, ', strong: 'RESULTS OUT' },
    stages: [
      {
        n: '01',
        title: 'Understand the idea',
        body: 'We talk about your goals, the problem you want to solve, and what a successful result would look like.',
      },
      {
        n: '02',
        title: 'Find the best approach',
        body: 'I explore different ways to solve the problem and map out the steps people will take to get things done.',
      },
      {
        n: '03',
        title: 'Design and try it out',
        body: 'I design the screens and create a working preview. People try it, and I use their feedback to make it clearer.',
      },
      {
        n: '04',
        title: 'Help bring it to life',
        body: 'I work with developers to build the designs and make sure everything works as planned.',
      },
    ] satisfies ProcessStage[],
  },

  /*
   * NO LONGER RENDERED. The redesign's reference has no statement section;
   * the hero's two paragraphs say this instead. Kept so the copy is not
   * lost — put <Statement /> back in page.tsx to restore it.
   *
   * The statement between Selected Work and Selected experience.
   *
   * Three centred lines; the last one cycles. `rotating[0]` is also the
   * word the sentence reads as for screen readers and under reduced
   * motion, so the headline is never announced as a moving target.
   *
   * Label positions are percentages of the HEADLINE box, not the section,
   * which is what keeps them tucked against the type at every width. They
   * are taken from the reference composition: x/y place the group, arrow
   * says which corner its pointer hangs off, and mx/my is how far it leans
   * toward the pointer.
   */
  statement: {
    lines: ['I DESIGN & BUILD', 'PRODUCTS THAT'],
    rotating: ['HELP', 'CONVERT', 'SIMPLIFY', 'SHIP'],
    labels: [
      { text: 'Senior Product Designer', tone: 'cyan',   corner: 'bl', arrow: 'bl', x: 29.6,  y: -19, mx: 10, my: 8 },
      { text: 'I ship designs',          tone: 'green',  corner: 'tl', arrow: 'bl', x: 80.7,  y: 31,  mx: -9, my: 11 },
      { text: 'built for people',        tone: 'purple', corner: 'tr', arrow: 'tr', x: -18.7, y: 52.6,  mx: 11, my: -8 },
      { text: 'ideas into action',       tone: 'orange', corner: 'tl', arrow: 'tl', x: 82.6,  y: 111, mx: -10, my: -9 },
    ],
  },

  /*
   * Before you ask.
   *
   * Five questions in the order the redesign brief sets, worded as it
   * words them — sentence case now, not the caps the first design used.
   * Every answer was already in the project; only the fifth question's
   * wording changed ("How soon are you ready to start?" became "How soon
   * can you start?"), so its answer carries over.
   *
   * An accordion, and the reference shows exactly one open at a time.
   */
  faq: {
    heading: { lead: 'BEFORE ', strong: 'YOU ASK\u2026' },
    cta: 'Book Anwurii',
    /** which question stands open when the page loads, by index */
    openByDefault: 1,
    items: [
      {
        n: '01',
        q: 'So, what do you actually do?',
        a: 'I turn \u201cwe have an idea\u201d into \u201cthis makes sense.\u201d That means figuring out the experience, designing the interface, and paying attention to all the little things people notice when they go wrong.',
      },
      {
        n: '02',
        q: 'How do we start?',
        a: 'Tell me what you have in mind and when you need it. We\u2019ll figure out the scope, timing, and whether we\u2019re a good fit.',
      },
      {
        n: '03',
        q: 'How do we get your best work?',
        a: 'Give me context, honest feedback, and a clear goal. Tell me what feels off and why, I enjoy working through the answer together.',
      },
      {
        n: '04',
        q: 'What if we disagree on a design?',
        a: 'Let\u2019s put both ideas on the table. I\u2019ll explain my reasoning, listen to yours, and help us find out what works.',
      },
      {
        n: '05',
        q: 'How soon can you start?',
        a: 'Yesterday',
      },
    ] satisfies FaqItem[],
  },

  closing: {
    heading: ['BETTER PRODUCTS BUILT', 'WITH ANWURII'],
    moreLabel: 'More of Anwurii here…',
    contactLabel: 'Write me here',
  },

  /** Supplied by the owner and confirmed reachable. */
  socials: [
    { id: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/anwurii-productdesigner/' },
    { id: 'twitter', label: 'X (Twitter)', href: 'https://x.com/Anwuriii' },
    { id: 'github', label: 'GitHub', href: 'https://github.com/Anwurii' },
    { id: 'behance', label: 'Behance', href: 'https://www.behance.net/anwurii' },
  ] satisfies SocialLink[],

  footer: {
    /** Supplied wording, kept verbatim for this draft. */
    credit: 'Built with brain 🧠, heart 🫀 and claude 🤖',
    copyright: '© 2026 Anwurii, all rights reserved.',
  },

  images: {
    portrait: '/images/portrait.jpg',
    /*
     * Supplied with the hero brief and used only by the hero and the nav
     * avatar, which are the two places the new design shows it. The studio
     * portrait above stays in the footer, the closing panel and the
     * schema.org Person.
     */
    portraitHero: '/images/portrait-hero.jpg',
    portraitIsPlaceholder: false,
  },
} as const
