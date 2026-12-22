# CLAUDE.md

## Scope

The homepage (`/`) and **`/about`**, plus the case-study routes under
`/work/[slug]`. The homepage redesign is complete and approved, and the
About page was commissioned with its own brief and reference. Do not add
further pages without being asked.

## Design reference

Two files, both authoritative:

- `design-reference/hero-reference-v2.webp` (2000 × 1240) — the current nav
  and hero. Use it for anything above the ticker.
  `design-reference/hero-reference.png` (2000 × 1250) is the superseded first
  hero; it is kept only as a record.
- `design-reference/homepage-reference.png` (727 × 2000) — the full page.
  Use it for section order and for everything below the hero.

**The design frame is 1512px CSS.** The hero export is 2000px wide, so the
image scale is 2000/1512 = 1.3228 — divide any pixel measured in that image by
1.3228 to get CSS px. Layout is written against that frame with

```css
--u: min(1px, 0.0661376vw);   /* 1px at 1512, proportional below */
```

so a measured value V becomes `calc(V * var(--u))`. The nav has its own unit
`--nu` with a floor, so it neither grows past its measured size nor squeezes.
See ASSET-CHECKLIST.md for the full measurement table.

This is an implementation task, not a redesign. Do not add cards, gradients,
shadows, sections or effects that are not in the reference.

## Stack

- **Next.js 16 (App Router) + React 19 + TypeScript**
- Plain CSS, one stylesheet per component, tokens in `src/app/tokens.css`
- No animation library. The hero entrance and the company carousel are pure
  CSS; the scroll reveals use `src/hooks/useInView.ts` (IntersectionObserver +
  a scroll backstop) with the transition in `src/components/Reveal/Reveal.css`.
  The footer headline's grey-to-white sweep is a native scroll-driven
  animation (`animation-timeline: view()`), and the navigation's
  hide-on-scroll uses `src/hooks/useScrollDirection.ts`
- `next/image` for every bitmap. The hero portrait carries `priority`.
- No audio library. The About page's player is two plain `HTMLAudioElement`s
  over one virtual timeline, built in `VoicePlayer.tsx`.
- `lucide-react` for UI icons; brand marks are inline SVG
- Helvetica Neue via the local system stack — so it is the real face on
  macOS/iOS only and falls back to Arial elsewhere. **One** web font file
  exists: Caveat, loaded through `next/font/google` in `layout.tsx` and
  used only by the hero's handwritten notes, which the redesign brief asks
  for by name. Nothing else may add one.

No backend, database, auth, CMS or paid service.

## Commands

```bash
npm run dev        # dev server, http://localhost:3000
npm run build      # production build (runs TypeScript)
npm start          # serve the production build
npm run lint
npm run typecheck
```

`npm run build` runs TypeScript, so it is the check to run before committing.

## Server and client components

The page is **statically prerendered** — the whole homepage is real HTML in
the response, which is the point of the Next.js move: most AI crawlers and
several search crawlers do not execute JavaScript.

Keep it that way. Only these are `'use client'`, and only because they hold
state or touch browser APIs: `Nav`, `Reveal`, `CopyEmail`, `CopyEmailLink`,
`BackToTop`, `Art`, `Faq`, `ResumeModal`, `VoicePlayer`. Everything else is a server component — the company
carousel included, which is why it has no controls. Before adding
`'use client'` to a section, check whether the interactive part can be split
into a small leaf component instead.

To verify after any change:

```bash
npm run build && npm start
curl -s http://localhost:3000/ | sed 's/<script[^>]*>.*<\/script>//g; s/<[^>]*>/ /g' | tr -s '[:space:]' ' '
```

The section copy must all be there.

## Hydration rules (learned the hard way)

The page is prerendered, so **the server cannot know anything browser-specific**
— window size, locale, time. Anything read during render that the server could
not produce causes a hydration mismatch, and React responds by throwing away
the server HTML and re-rendering the whole tree on the client. That costs the
SSR benefit the Next.js move was for.

1. **Never read browser state during render.** `useSyncExternalStore` with a
   server snapshot that matches what the server rendered is the pattern; see
   `src/hooks/useInView.ts` for the observer version.
2. **Never branch rendered output on that state.** Keep labels static and let
   `aria-pressed` carry the state.
3. **Constants shared between an inline script and a client hook must live in
   a module with no `'use client'`** — `src/lib/intro.ts`. Importing a value
   from a `'use client'` module into a server component gives you a client
   reference stub, not the value, and it serialises into the script as a
   function that throws. That bug is silent: the build passes and the script
   runs, it just reads the wrong key.

`<html>` carries `suppressHydrationWarning`. It covers that element's own
attributes only, and it is there because browser extensions inject attributes
there (`webcrx`, `cz-shortcut-listen`, `data-lt-installed`) and because the
intro script sets a class before hydration. It does **not** excuse a mismatch
anywhere else — fix those properly.

Inline scripts go through `src/components/InlineScript.tsx`, which renders
`type="text/javascript"` on the server and `text/plain` on the client so
React does not warn. `next/script` with `beforeInteractive` is **not** an
alternative for inline code: it is for fetching external files by `src`, it
emits nothing for inline content, and it does not block hydration.

## Dark only

There is no light theme and no theme control. `<html>` carries no
`data-theme`, nothing is stored, there is no inline theme script, and
`color-scheme: dark` is set on `<html>` and in the viewport metadata — so a
light system setting changes nothing, on first load or after a reload.

Still use the colour tokens in `src/app/tokens.css` rather than hard-coded
`#000` / `#fff`: they are what keeps the palette in one place. Do not
reintroduce a `:root[data-theme='light']` block.

## SEO

- One value drives everything: `NEXT_PUBLIC_SITE_URL`. Unset ⇒ `noindex` plus
  a blanket robots.txt disallow, so previews cannot be indexed.
- `src/lib/seo.ts` builds the schema.org graph (Person, WebSite, ProfilePage,
  FAQPage, ItemList) from `src/data/site.ts`. Add copy there, not in the graph.
- `sameAs` is deliberately empty until verified profile URLs exist.
- Route handlers: `robots.ts`, `sitemap.ts`, `manifest.ts`,
  `opengraph-image.tsx`. `public/llms.txt` is a plain-text summary for AI
  crawlers (a convention, not a standard).

## Conventions

- All copy and destinations live in `src/data/site.ts`. Never hard-code copy in
  a component, and never invent an email address, URL, resume link or personal
  claim — leave it `null` and render the control non-interactive.
- Every section is its own component under `src/components/<Name>/`.
- Support `prefers-reduced-motion` in anything that moves. The hero's entrance
  lives entirely inside `@media (prefers-reduced-motion: no-preference)` in
  Hero.css, so reduced motion renders the final state with nothing clipped and
  the project highlight stands still on its first entry.
- The two headline lines sit in `.hero__line` (clip box) > `.hero__ink` (the
  thing that moves). The box is padded generously at the top and sides, so the
  halo on ANWURII and the settled letters are never shaved, and just enough at
  the bottom to clear the comma in "HEY,"; the padding is cancelled by equal
  negative margins, so none of it moves the layout.
- Every hero animation fills `backwards`, never `both`: if animations never
  run, the hero is simply there. `.intro-active` on `<html>` holds them at
  their first frame so the opening intro and the hero entrance never overlap,
  and `ProjectHighlight` waits for that class to clear (with a timed backstop)
  before it starts rotating.
- The four project highlights all occupy one CSS grid cell, which is what
  reserves the height of the longest at every breakpoint. The visible stack is
  `aria-hidden`; the same four sentences are rendered once as a plain list for
  assistive technology, so the rotation never announces itself.
- Below 760px the hero drops its absolute canvas for a stacked flow layout,
  portrait first.
- Never fix overflow with a global `overflow: hidden`.
- The site is dark-first with a working light theme (`data-theme` on `<html>`,
  see `src/hooks/useTheme.ts`). Every new section must use the colour tokens,
  never a hard-coded `#000` or `#fff`, so both themes keep working.
- Sections in order: Nav · Hero · A display of my art · Ideas In, Results
  Out · Selected Work · Selected experience · Before You Ask · Footer.
  The company carousel and the statement are gone: the redesign's
  reference has neither, "Teams I've built with…" and the brand tile in
  the experience panel replaced the first, and the hero's two paragraphs
  the second. Their copy is still in `site.ts`, marked as no longer
  rendered. The closing headline and the sticker collage are part of the
  footer panel, not a section of their own.
- Both headline lines are flat, solid `--c-fg`. No text-shadow, no filter, no
  duplicated glow layer — the design has no halo behind ANWURII.
- Before You Ask IS an accordion now, one open at a time, which is what
  the redesign's reference shows — it replaced the four static cards of
  the design before it. The panel opens on a `grid-template-rows` 0fr →
  1fr transition: no measuring, no pixel height, and as smooth closing as
  opening. Every answer is in the server's HTML whether open or not, so
  the page still reads whole without scripts.
- The redesign's reference and its brief agree on type SIZES and disagree
  on TRACKING, three sections running. The reference is near zero
  everywhere; the brief asks for -2px and -4px, which run 15–20% narrow
  and change where the copy breaks. Solve tracking from measured widths
  and say so in the stylesheet, as Process.css does — the switch back is
  always a couple of tokens.
- The experience panel's brand tile follows the pointer with `:has()`,
  not with state — which is why that section is still a server component.
  It needs a pointer, so under `(hover: none)` each row carries its own
  mark instead and the tile keeps its default.
- The years figure counts up through a registered `@property --n` read
  back out by a CSS counter. Its `initial-value` is the end of the count,
  so a browser that cannot animate it simply shows 5. Reset the counter
  on the paragraph, never on the same pseudo-element that reads it —
  that renders nothing at all.
- Selected work's heading sits BETWEEN the two rows while still coming
  first in the document, where it belongs as the section's label. The
  section is the grid, the `<ol>` is `display: contents`, and its items
  are placed in rows 1 and 3 with the heading in row 2. `role="list"` on
  the `<ol>` is deliberate: `display: contents` drops list semantics in
  several browsers and the role puts them back.
- `seo.ts` reads `work.heading`. It is an object now, so the schema.org
  ItemList name joins its two halves — an object there would have
  serialised as "[object Object]".
- The process cards animate whole. The brief asks for the number and the
  text to feel part of the card rather than to arrive separately, so
  nothing inside a card has its own transition.
- The footer collage is NOT a symmetric fan. Its rotations are -11, 6, 0,
  -7, 17 in CSS. The redesign brief gives 11, -6, 0, 7, -17, which are
  Figma's: a positive angle turns anticlockwise there and clockwise in
  CSS, so each is negated. Tracing the cards' top edges in the reference
  measured -13.2, +4.3, 0, -8.5, +20.1, which settles it.
- The footer is one `Reveal` with `effect="none"`; every part of the panel
  staggers off `.is-in` beneath it, so the entrance is one sequence rather
  than six components each watching the viewport. The collage deals itself
  out left to right (`--step`), and its stacking (`--depth`) rises towards
  the portrait, which is a separate thing — the card that arrives first is
  not the card that sits furthest back. Cards animate `translate` only and
  never `rotate`, so each keeps its angle the whole way and settles on the
  same `translate: 0 var(--drop)` the static layout uses.
- `.footer__panel` and `.footer__collage` use `overflow: clip`, not `hidden`.
  `hidden` makes an element a scroll container, and a scroll-driven
  animation inside it would measure itself against that box instead of the
  window — the headline's colour sweep would never progress.
- An element that animates on entrance gets exactly ONE `transition`
  shorthand covering its hover properties too. A second shorthand on the
  same selector replaces the first outright and the entrance silently loses
  its delay.
- The navigation hides on scroll down and returns on scroll up. Only
  `--nav-y` changes, so each breakpoint keeps its own centring (`-50%` on
  desktop, none on the phone). `.nav:focus-within` pins it open, so a
  keyboard visitor never lands on something off-screen.
- The art carousel runs on the viewport's own `scrollLeft`, not on a
  transform. That is what makes a swipe, a trackpad flick, the keyboard
  and the arrows all drive the same thing, and the infinite wrap is then
  one subtraction — invisible because the sequence either side of it is
  identical. One rAF loop owns the position: it advances it, interpolates
  it while an arrow press is in flight, and otherwise leaves whatever the
  visitor's own scrolling left behind. Reading `reduced.matches` inside
  the loop rather than once means the OS setting takes effect without a
  reload, and the arrows keep working under it.
- The company carousel's 80px spacing is a trailing margin on the item, never
  a flex `gap` on the row. That is what makes the six copies abut, the track
  a whole number of rows wide, and `translateX(-16.6667%)` exactly one row.
  Its logos need a fixed box: with `width: auto` an unloaded `next/image`
  reports its `width`/`height` ratio instead of the file's, the rows stop
  being identical, and the loop jumps.

## The About page

- Measured from a 928 x 2000 reference, so **CSS = image px x 1.6293**. The
  column is 920 centred (296 -> 1216); the player row is 766 of it, stopping
  at the speed pill, not the column edge.
- Type is solved from measured widths as everywhere else: the title is 31px
  and the story 24/44, both at zero tracking.
- `site.about.audio` is the only place the recordings are named. All four
  are null until supplied, and the player then renders disabled with a line
  saying so rather than pretending to have something to play.
- **Two audio elements, one virtual timeline.** `greeting` then `main`, with
  the cursor being `t` in the first leg and `greetingLength + t` in the
  second. Play, pause, seek, speed and volume all act on that cursor, never
  on one file. The greeting's `ended` hands over to the introduction.
- **Cue times are seconds into the MAIN recording**, never the combined
  timeline. Re-record a greeting at a different length and no cue moves.
  With `cues` null nothing is highlighted — the timings are never estimated
  from word counts, because a guess drifts and reads worse than nothing.
- The story is a **server component**. The player marks the spoken sentence
  by putting a class on it, so eleven paragraphs of copy stay in the
  prerendered HTML instead of being owned by a client component.
- The spoken sentence goes white and only *its own paragraph's* other
  sentences dim. Neighbouring paragraphs are untouched, which is what the
  reference recording shows and what stops the page looking like it flashes.
- Scroll-follow listens for `wheel`, `touchmove` and the navigation keys —
  **never the `scroll` event**. Its own smooth scrolling fires that, so
  following would switch itself off the instant it switched on.
- The waveform's fallback bar heights are rounded to three decimals. `Math.sin`
  is not required to be correctly-rounded, so Node and the browser disagree
  in the last bits and React throws the prerendered page away.
- Each bar is `flex: 1 1 0` with a 1px floor, so 96 of them have a minimum
  width of their own. Below 760px every other bar is dropped, and below
  400px three in four, or the waveform spills out of the dock's rounded ends.
- The dock's settings panel lives **inside** `.vp__menu-wrap`. Both players
  render the same panel, so the outside-click test is `closest('.vp__menu-wrap')`,
  not a ref to one of them.
- There is no `--c-muted` token. The dim one is `--c-fg-dim`.

## Milestones

1. ✅ Setup, navigation, hero — measured against the 1512px frame, real
   portrait in place, mail + theme controls working
2. ✅ Skills ticker, Selected Work
3. ✅ Quote, FAQ, closing section, footer
4. ✅ Refinement pass: endless ticker, project links + case studies, FAQ
   hover, custom cursor, footer headline reveal, footer cards, real social
   links, perspective grid
5g. ✅ Redesign, section 7 — the footer keeps its composition and takes
    the brief's rotations and 36px corners. That completes all seven
    sections of the redesign.
5f. ✅ Redesign, section 6 — Before You Ask rebuilt as the heading and
    the booking pill on the left with a five-question accordion on the
    right, one open at a time.
5e. ✅ Redesign, section 5 — the white experience panel: the counting
    figure, the brand tile that follows the pointer, the five-row history
    and the pill. The company carousel and the statement came out here,
    and the page is now in the reference's order.
5d. ✅ Redesign, section 4 — Selected work rebuilt as two columns of 533
    with the heading between the rows, and the caption rising into the
    card from below its own edge while the picture holds still.
5c. ✅ Redesign, section 3 — "Ideas in, results out" rebuilt from the
    lattice into four #070707 cards on a 1382.6 grid, each with its
    numeral faint in the top corner and its text at the foot, and a
    two-tone centred heading.
5b. ✅ Redesign, section 2 — "A display of my art": the white 20px panel,
    the heading with its bold second half, two round controls, and an
    endless row of 605 × 549 framed cards that runs out of both panel
    edges. The eighteen supplied pictures are in `public/images/art`.
5a. ✅ Redesign, section 1 — the new navigation (content-sized 100px pill,
    1px white border, one 40 of spacing throughout) and the new hero
    (avatar, name, "Open to work", two paragraphs, one sentence whose five
    phrases are each their own control, three handwritten Caveat notes).
    The old display headline and the rotating project highlight are gone;
    `hero.headline` stays in the data because the open-graph card still
    uses it. Measured from a 514 x 2000 reference, so composition came
    from it and every type value from the brief's own spec.
5. ✅ Second hero design: new nav (portrait avatar + "Write me"), two-line
   headline, rotating project highlight — measured against
   `design-reference/hero-reference-v2.webp`
6. ✅ Dark only (theme control and light theme removed), glow removed from
   ANWURII, highlight set to 28 / 34 on one line, skills ticker replaced by
   the company carousel
7. ✅ Footer rebuilt as one rounded panel from its own reference: the
   closing headline and collage folded in, measured to ±1px
8. ✅ Footer refinement: 30px card corners, the collage dealt left to right
   from below, dividers wiping open, a staggered content row, the reference's
   broken-ring back-to-top mark, a scroll-driven headline sweep and a
   direction-aware navigation bar
9. ✅ "How I Work" replaced by the "IDEAS IN, RESULTS OUT." process grid,
   measured from its own reference, and moved to sit directly after the
   statement
10. ✅ Before You Ask rebuilt from its own reference: centred heading, a
    4px-radius CTA, and four #070707 cards with a 16px radius, each rising
    from 56 below as the section arrives
11. ✅ The About page (`/about`): the design's header, handwritten note,
    voice player and eleven-paragraph story, with time-of-day greetings,
    one continuous timeline across greeting and introduction, a dock that
    follows the reader, and sentence-level read-along. The four recordings
    and the cue timings are not supplied — see ASSET-CHECKLIST.md.
12. ⬜ Remaining: the About page's recordings and cues, case study
    narrative content (blocked — see ASSET-CHECKLIST.md), deeper a11y
    audit

Migrated from Vite to Next.js after milestone 3. The hero was rebuilt at
milestone 5 against a second design; the first one (six interleaved words on a
1512 × 960 canvas) is gone, and `design-reference/hero-reference.png` now only
documents it.

## Measuring against the full-page reference

`homepage-reference.png` is 727px wide for the same 1512px frame, so
**CSS = image px × 2.0798**. Beware: at that resolution antialiasing inflates
measured ink heights by 20–30%, which makes cap-height a bad way to derive
font sizes. Derive sizes from measured *widths* instead — render the string in
the browser and solve for the size that reproduces the reference width. Doing
that gave a consistent 30.6px across all five FAQ questions, where cap height
had suggested 35px.

Body copy across the site is tracked at **-0.05em** (the hero's -1.4px at 28px
is the same thing).
