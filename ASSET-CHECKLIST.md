# Asset and content checklist

Status after the navigation + hero correction pass.

## Resolved since the first pass

| | |
|---|---|
| **Portrait** | Supplied (1024 × 1536) and in use at `public/images/portrait.jpg`. The placeholder is gone. |
| **Email** | Confirmed: `alabiamazingrace3@gmail.com`. Defined once, in `src/data/site.ts`, and used by both contact controls. |
| **Nav icons** | Confirmed: left opens a new mail message, right toggles light/dark. Both built. |
| **Design frame** | Established as **1512px** — see below. |

## The rebuilt hero and navigation (second design)

Built from `design-reference/hero-reference-v2.webp` (2000 × 1240 for the same
1512px frame, so image px ÷ 1.32275 = CSS px) with the supplied screen
recording as the animation reference for the project highlight.

**Things you should look at and correct if I guessed wrong:**

| | What | Why it needs you |
|---|---|---|
| 1 | **Which mark belongs to which company** | Two of the four uploads were unlabelled. Green lightning → **Senta** (it is the one in the design itself) and blue "R" → **Remotah** are certain. The orange notched square I read as a **K** and assigned to **Kariiya**; the white asterisk went to **Jobtech Alliance**. If those two are swapped, swap the `logo` paths in `site.hero.highlights`. |
| 2 | **"Kariya" vs "Kariiya"** | The approved highlight copy says "At Kariya". The Behance project, Selected Work and Selected experience all say **Kariiya**, so the hero says Kariiya too rather than contradicting the rest of the page. Say the word and it changes. |
| 3 | **The headline is ~3% smaller than the export** | You specified 140px / 180px at −4px and I treated that as the source of truth. Measured, the artwork actually renders at about **144px / 184px**: "HEY, I’M" is 520.1px wide in the export and 506.1px here, "ANWURII" 778.7px against 760.8px. Positions and baselines match exactly; only the glyph widths differ. Bump `--fs-hero-1` / `--fs-hero-2` in `tokens.css` to 144 / 184 if you want the export's size instead. |
| 4 | ~~**The theme switch is not in your design**~~ | **Resolved.** The control is gone and so is the light theme: no `data-theme`, no stored preference, no inline theme script, and `color-scheme: dark` on `<html>`. A light system setting changes nothing, on first load or after a reload. The nav is now avatar · About · Projects · Resume · Write me, exactly as the design has it. |
| 5 | **A second portrait is now in the repo** | The photograph in the new design is the blue-wall one you uploaded with this brief, not the studio portrait already in the project. It is installed as `public/images/portrait-hero.jpg` and used **only** by the hero and the nav avatar; the footer, the closing panel and the schema.org `Person` still use `public/images/portrait.jpg`, because those sections were approved and are out of scope here. Two different photographs of you now appear on one page. |
| 6 | **Which words are white** | "Company names and key outcomes are white; connecting text is muted gray" needed a decision about where the outcome starts in each sentence. No wording was added or changed — only the span that carries the emphasis: *68% to 41%*, *clear user journeys and detailed designs*, *find work, manage contracts, and get paid*, *reusable components for future pages*. |

**Measured against the export** (CSS px at the 1512 frame; built value in brackets
where it differs):

| | Reference | Built |
|---|---|---|
| nav pill | 651.7 × 76.4 at y 62.7, 3.8px border, 20px radius | exact |
| nav avatar | 45 × 45, 10px radius, inset 15.9 | exact |
| "Write me" | 116.4 × 45, 12px radius, inset 15.9 | exact |
| "About" ink left | 600.3 | 599.0 |
| "HEY, I’M" ink left / baseline | 409.8 / 351.6 | 409.8 / 351.6 |
| portrait | 151.2 × 189.0 at (960.9, 201.9), 4px radius | exact |
| "ANWURII" ink left / baseline | 555.6 / 561.0 | 555.6 / 560.9 |
| highlight | centred, 30px, single-line baseline 653.2 | centred, **28px / 34** in a **900** column — three of four on one line (Senta 806, Kariiya 831, Remotah 855); Jobtech Alliance 1013 takes two |
| introduction | 30px on a 48 pitch, column from x 64.3 | 30px / 48, column widened 846 → 1000 so the longer approved copy still sets three lines |
| PUT ME TO WORK | 252.1 × 63.2 at (1196.7, 770.4), 4px radius | 252.1 × 63.2 at (1195.9, 769.6) |

**From the recording** (1192 × 116, 29.7s — a crop of the highlight line only):
the line changes every **4.0s** and the swap runs about **0.30s**, the outgoing
sentence leaving upward under a blur while the incoming one arrives from below a
beat later. Built as 4000ms / 300ms with a 90ms delay on the arriving line. The
whole sentence changes as one group. All four entries occupy the same CSS grid
cell, so the block is already as tall as the longest at every width — measured
constant at 69px (1512 — the two-line reserve the Jobtech entry needs) and
47px (375/390, two lines at 16/23) right through a full cycle. The
introduction below it does not move: its top measured 729 unchanged across
every entry.

The sentences were shortened on 2026-11-28 to the owner's second set, taken
verbatim, and the column was capped at 900 to stop the line stretching across
the viewport. Only "At Jobtech Alliance, I redesigned the website and its
reusable components." exceeds it — 1013 at 28px. Raising `--hl-w` in
`tokens.css` from 900 to about 1020 would put all four on one line, at the
cost of the measured column width.

**The halo behind ANWURII is gone.** An earlier pass read a soft glow behind
the second headline line in the export and reproduced it as a `text-shadow`.
It was not in the design. Both lines are now flat, solid `--c-fg` — no
shadow, no filter, no duplicated layer, and nothing is left blurred after any
reveal. The clip boxes keep their padding, which only ever protected settled
capitals from being shaved.

## The company carousel

`src/components/Companies/` replaces the old skills ticker in the same slot,
between the hero and Selected Work. The skills themselves are not lost —
`site.skills` still feeds the search keywords and schema.org `knowsAbout`;
they are simply no longer the thing in that band.

Measured from the supplied recording (`Screen Recording 2026-11-27 at
14.01.28.mov`, 2746 × 178 at 2× — so halve every number) and confirmed
against the live reference section at mideajibade.com:

| | Reference | Built |
|---|---|---|
| ink height | 22 (logos normalised to it) | 22, a fixed box with `object-fit: contain` |
| spacing | 80 between items, and between repeats | 80 |
| speed | 32.0 px/s, linear, leftward, never pausing | measured 32.00 px/s desktop, 32.1 px/s phone |
| band | 100 tall, ink centred | 100 |
| edge fade | mask, transparent → solid at 8% and back from 92% | same |
| name colour | #d1d1d6 | `--c-logo-ink: #d1d1d6` |
| loop | translate one row, repeat | one row to within **0.002px** — measured, see below |

Two differences from the recording, both deliberate:

- **The marks keep their own colours.** The reference bakes every logo into
  one grey SVG mask, which would mean recolouring Senta's green, Kariiya's
  orange, Remotah's blue and the Jobtech asterisk to a single grey. These are
  real companies' marks and they are used in their own colours elsewhere on
  the page, so they are left alone. The *names* take the reference's grey.
- **Name, not wordmark.** The reference's items are each company's own
  logotype. Only the marks were supplied here, so the name is set in the
  site's own face (22px / 500, −0.02em) beside it.

**Why the loop is exactly seamless.** The 80px spacing is a trailing margin
on the item rather than a flex `gap` on the row, so the six copies abut and
the track is a whole number of rows wide; `translateX(-16.6667%)` is then
exactly one row. Measured: the track travels 837.420 against a row width of
837.422, and at the end of the cycle copy 2 sits at x = 0.000, pixel for
pixel where copy 1 started.

One trap worth recording: with `width: auto` the logos measured ~2px narrower
once loaded than while still lazy-loading (an unloaded `next/image` uses the
1:1 ratio from its `width`/`height` props), so the rows were *not* identical
and the restart jumped. The fixed box is what fixes that.

**To add a company:** add `{ id, name, logo }` to `site.companies.items` and
raise `--dur` in `Companies.css` by `(that item's width + 80) / 32` seconds,
or the band simply runs faster than 32px/s. Do not add an entry without the
company's own supplied mark.

## Still missing

| # | What | Needed for | Current state |
|---|------|-----------|---------------|
| 1 | ~~**Resume PDF**~~ | Nav → Resume, and the résumé dialog in Selected experience | **Supplied.** Your "Anwuriii Resume.pdf" (5 pages, 101,182 bytes) is in the repo byte for byte as `public/resume/anwuri-alabi-resume.pdf` — renamed only so the URL has no spaces or capitals; the SHA-256 matches the original. `RESUME_URL` at the top of `src/data/site.ts` points at it, and the nav entry and the dialog both read that one constant. Served as `application/pdf`, 200. |
| 2 | **Helvetica Neue web fonts** | Everything | None supplied — see "Typeface" below. |
| 3 | **Icon exports** | The nav compose icon | None supplied. It is a hand-drawn SVG traced from the reference (`src/components/Nav/NavIcons.tsx`). Close, but not your original. (The sun and moon went with the theme control.) |
| 4 | ~~**Kariiya project cover**~~ | Selected Work tile and the `/work/kariiya` case study | **Supplied 2026-11-30.** `public/images/work/kariiya.webp`, 2000 × 1578, copied byte for byte (SHA-256 matches). The placeholder SVG, its dashed outline and the "artwork not supplied" note are gone, and with them the whole `placeholder` mechanism — no project is a stand-in any more, so the flag, the `.is-placeholder` rules and the branches in the case study page and `seo.ts` were removed. The cover now appears in the OpenGraph card and the schema.org `CreativeWork` as well. |
| 5 | **Project destinations** | Selected Work | None. All four tiles render as non-interactive `<figure>`s rather than links that go nowhere. The hover and focus styles are already written against `a.work__link`, so they start working the moment `href` values land in `src/data/site.ts`. |
| 6 | **Social destinations** | Footer | None. LinkedIn, Twitter, GitHub and Behance render as dimmed, non-interactive marks, each with a screen-reader note that the link is not supplied. |

### A note on the résumé dialog

"See more experience" opens a dialog that embeds the PDF in an `<object>`,
which renders the browser's own viewer. Confirmed here: the dialog opens,
locks the page, points `<object data>` and "Download résumé" at the right
file, and the browser fetches it (200, `application/pdf`). The embedded
viewer itself could not be seen in the preview browser used for these checks
— it has no PDF renderer at all and offers to download a PDF rather than
display one, so the frame paints empty there. **The owner confirmed on
2026-11-27 that it renders correctly in a real browser.**

Nothing is lost if a visitor's browser cannot embed it either: the `<object>`
carries an "Open PDF" link as its fallback, and the dialog's bar always has
"Download résumé". The nav's own "Resume" is a plain link that opens the file
in a new tab and does not depend on embedding at all.

## Typeface — please read

**Helvetica Neue is a system font, not a web font.** No font files were
supplied, so the stack is:

```css
"Helvetica Neue", Helvetica, Arial, sans-serif
```

This renders in real Helvetica Neue on **macOS and iOS only**. On Windows,
Android and most Linux it falls back to Arial or Helvetica — metrically close
but not identical, so the pixel measurements below will drift a few percent
for those visitors. It has been verified in the browser that Helvetica Neue
*is* resolving on this machine.

If you have a licensed web-font kit (`.woff2`), put it in `public/fonts/`,
add the `@font-face` rules, and change `--font-sans` in `tokens.css`. That is
the only change needed.

## The design frame

`design-reference/hero-reference.png` is **2000 × 1250**, which is *not* the
frame size. Working back from your stated 130px headings:

- measured headline ink: 172px per em in the image
- 172 / 130 = **1.3228** → frame width = 2000 / 1.3228 = **1512px**

1512 is a standard Figma frame, and every other measurement is consistent with
it, so the hero is built on a 1512 × 960 canvas. The scale is expressed as a
single custom property:

```css
--u: min(1px, 0.0661376vw);   /* 1px at 1512, proportional below */
```

Every measured number in the CSS is written `calc(<number> * var(--u))`, so
the composition is pixel-exact at 1512 and scales cleanly below it. Above
1512 it stays at 1512, centred — the hairlines still run the full width.

## Where the specified type matches the reference, and where it doesn't

| Element | You specified | The reference measures | Built as |
|---|---|---|---|
| Headings | 130px, −4px | **130px, −4px** — all six words within 1px | as specified ✅ |
| Supporting text | 28px, −2px | 28px, **−1.4px** | 28px, −1.4px ⚠️ |
| PUT ME TO WORK | 16px, −2px | 16px, **+0.35px** | 16px, +0.35px ⚠️ |

The heading spec is exactly right — at 130px/−4px Helvetica Neue, every one of
the six words reproduces the reference's ink width to within 1px. That also
confirms the reference really is set in Helvetica Neue.

The other two are the reason for the ⚠️. At −2px the body copy comes out
**23px narrower per line**, which changes where the lines break and no longer
matches your reference; −1.4px reproduces all four measured paragraph line
widths to within 1px. At −2px the button text would be 111px wide against a
measured 141.5px.

A plausible reading is that "−2" meant −2% (−0.02em), which is much closer to
what the reference actually shows. **I used the reference-accurate values and
left your sizes untouched.** To switch to a literal −2px, change two lines in
`src/styles/tokens.css`:

```css
--ls-support: -1.4;   /* → -2 */
--ls-btn:      0.35;  /* → -2 */
```

Tell me which you want and I'll set it.

## Other measurements taken from the reference

Nav — 683.4 × 76.4 at 31 from the top, 3px border, 20px radius, 45px monogram
tile, 80.1 × 39.3 icon group, both inset 15.9 from the pill's outer edge,
18px links. It keeps these pixel sizes above 1512 instead of growing, and has
its own scale floor (`--nu`) so the links never shrink below ~15.5px.

Hairlines — 1px at `rgba(255,255,255,0.55)`, full viewport width, behind the
portrait. They sit on the **x-height and the baseline** of each headline line:
y = 167.1 / 230.6, 374.2 / 438.5, 579.1 / 647.1. Baseline pitch 208px.

Portrait — frame 546 × 713 at (471, 224.5), 18px radius. The reference does
**not** use a plain `cover` crop: the photo is drawn at 597.6 × 896.5 (about
9% past cover) and pulled 24.7px left, anchored at the frame top. That was
fitted by correlating your photo against the reference across scale and
offset, so the face lands where yours does.

Button — 194.3 × 52.9 at (1049.3, 845.2), 16px radius.

## Blocked: case study content

Behance **is** reachable and all four homepage projects were matched to real,
published projects:

| Homepage artwork | Behance project |
|---|---|
| Senta web design | SENTA: FINTECH WEBSITE |
| Senta app | SENTA: FINTECH BANK MOBILE APP & BRANDING |
| Eventro | EVENTRO: EVENT MOBILE APP DESIGN |
| Kariya → **Kariiya** | KARIIYA: AI SAAS WEBSITE DESIGN |

**But those projects contain no written case-study content.** Every one of
them is an image gallery with tags and the line "No use is allowed without
explicit permission from owner" — there is no problem statement, process,
research or outcome text anywhere to draw on.

So `/work/<slug>` exists for all four and contains only what could be
verified: the published title, the project's own tags, the cover artwork you
already supplied, and a link to the full project on Behance. There is
deliberately no narrative — writing one would mean inventing it.

To fill them in, send me either of:

- the written content per project (problem, role, process, outcome), or
- permission to pull the images down from your Behance galleries, which I
  did not do on my own since they carry your all-rights-reserved notice.

## ~~The email address~~ — resolved

`alabiamazingrace3@gmail.com` (**one** g) is confirmed by the owner, and
matches both the Behance profile and the design reference footer. The
double-g spelling in an earlier request was a typo and is not used anywhere.

It is defined once, in `src/data/site.ts`, and everything else reads from
there: the nav compose icon, the hero and FAQ "PUT ME TO WORK" buttons,
"Write me here", the footer chip and its copy button, `public/llms.txt`, and
the `email` field in the schema.org Person.

## The footer image

**No image was attached to that request.** The only images in this
conversation are the portrait and the hero reference from earlier. The footer
work was therefore matched against `design-reference/homepage-reference.png`,
which contains the footer at 727px wide. If you have a higher-resolution
footer export, send it and I will tighten the match.

## Before launch — required for SEO

| | What | Why it matters |
|---|------|----------------|
| **A** | **A production domain** | Set `NEXT_PUBLIC_SITE_URL` in `.env.local` and in Vercel. Until then the site serves `noindex` and robots.txt disallows everything, so it will not be indexed at all. That is deliberate — it stops a preview URL being indexed instead of your real one — but it does mean **nothing is discoverable until you set it**. |
| **B** | **Verified profile URLs** | `sameAs` in the schema.org graph is empty. It is the strongest signal tying this page to your LinkedIn, Behance and GitHub identities, and search engines and AI assistants use it to connect them. Give me the URLs and they go in `src/data/site.ts`, which feeds both the footer links and the structured data. |
| **C** | **Project destinations** | Each project currently serializes as a `CreativeWork` with no `url`. Real links make them separately discoverable. |
| **D** | **Resume PDF** | A linked, crawlable resume adds another indexable surface. |

## Honest limits on "best SEO"

What has been built is the technical foundation, and it is thorough: static
prerendering, canonical URLs, a full schema.org graph, sitemap, robots with
AI crawlers named explicitly, a generated social card, and `llms.txt`.

What that does **not** do is make you rank or get cited. Ranking and AI
citation depend mostly on things outside the code: a real domain with some
history, other sites linking to yours, your name appearing in places that are
already crawled, and the work itself being referenced. The code removes every
technical reason a crawler would skip or misunderstand the page. It cannot
manufacture the external signals.

One concrete thing worth knowing: `llms.txt` is an emerging convention, not a
standard. Some tools read it, many ignore it. It costs nothing to serve, but
do not count on it.

## Open design question

**The light theme has no reference.** The toggle works, persists, and defaults
to dark. But the reference only shows the dark design, so the light palette
(`:root[data-theme='light']` in `tokens.css`) is my derivation. Two things to
look at: the tool cards keep a white border, which reads as a gap rather than
a card edge on a white page; and the hairlines invert to 50% black.

## Verified behaviour in the new sections

- **Ticker** — the moving strip is `aria-hidden`; the four skills are exposed
  once as a plain list, so a screen reader hears them a single time rather
  than once per repeat. Pauses on hover, on focus, and via a toggle that
  appears on hover/focus; under reduced motion it never starts and the toggle
  is not rendered.
- **Copy email** — the failure path is verified: the clipboard write is
  rejected, the address is selected instead, and a polite live region says so.
  **The success path could not be exercised** — this browser reports
  `clipboard-write` permission as *denied*, so I have not seen the "Copied"
  state in a real browser. Worth a click on your machine.
- **Scroll reveals** — an observer only reports threshold crossings, so a page
  that jumps (an anchor link, back-to-top) could carry a section from below
  the viewport to above it with no callback, leaving it invisible for the rest
  of the visit. Reproduced, then fixed with a scroll backstop; re-tested by
  jumping straight to the bottom, and all 13 reveals fire.

## Fixed: hydration mismatch

Reported as two stray `webcrx` attributes from a browser extension. The
extension part was real and is handled with `suppressHydrationWarning` on
`<html>`, but it was masking three bugs of mine:

1. **The theme script was reading the wrong storage key.** `THEME_KEY` was
   exported from a `'use client'` module and imported into the server layout,
   so it serialised into the inline script as a stub function that throws —
   `localStorage.getItem('function(){throw Error("Attempted to call
   THEME_KEY() from the server…')`. Anyone who had chosen light mode got dark
   anyway. Now in `src/lib/theme.ts`, which has no `'use client'`.
2. **The theme was read during render**, so a light-mode visitor's first
   client render disagreed with the server's HTML on four things: the
   `data-theme` attribute, `aria-pressed`, `aria-label` and the whole icon
   subtree. React discarded the server HTML and re-rendered the entire tree.
   Now `useSyncExternalStore` with a server snapshot.
3. **The icon was chosen by React state.** Both marks are now rendered and
   CSS picks one off `<html data-theme>`, so the correct icon paints
   immediately and no icon state can disagree with the server.

Verified in a clean browser profile: both themes load with an empty console,
and the toggle still persists.

## Flagged for your review

- **The four tool cards** in "I currently work more with" — Figma and Claude
  are identifiable in the reference; the middle two are not. Currently Figma,
  ChatGPT, GitHub, Claude.
- **The five footer stickers** — same question. Currently Figma, GitHub, your
  portrait, ChatGPT, Claude.
- **The footer credit line** reads "Built with brain 🧠, heart 🫀 and claude 🤖".
  The second and third emoji are not resolvable at the reference's resolution,
  so please confirm the exact characters.
- **Colour below the hero** is less certain than the hero's. The full-page
  export is 727px wide, so thin text samples darker than it really is. Section
  headings sample a confident `#999999`; the FAQ red samples `#97181f`, which
  is desaturated by the export — `--c-accent` is set to `#e6221f`.
- `MY PORTFOLIO` — a stray empty 0-byte file at the project root. Left alone,
  almost certainly safe to delete.

## The About page's voice recordings — NOT SUPPLIED

The page, the player and the read-along are built and working. Four audio
files and one set of timings are missing, and until they arrive the player
renders as a disabled control saying so. Nothing else on the page depends
on them.

Drop the files anywhere under `public/` and name them in
`site.about.audio`, which is the only place they are referenced:

| Slot | Plays when | Config key |
|---|---|---|
| Morning greeting | 05:00 – 11:59, the visitor's own clock | `audio.greetings.morning` |
| Afternoon greeting | 12:00 – 16:59 | `audio.greetings.afternoon` |
| Evening greeting | 17:00 – 04:59 | `audio.greetings.evening` |
| Main introduction | always, straight after the greeting | `audio.main` |

The greeting slots are independent. One alone works — the other two stay
null and those visitors simply start at the introduction. The introduction
alone works too.

Use `.m4a` (AAC) or `.mp3`: both play everywhere, and a spoken-word mono
file at 64–96 kbps is a few hundred KB a minute. Nothing is fetched until
the visitor presses play.

### The read-along timings

`site.about.cues` is a list of `{ id, t }`. `id` is the sentence's own
handle — `p1s1` is the first sentence of the first paragraph, `p2s3` the
third of the second — and `t` is **seconds into the main recording**, not
into the combined timeline. That is deliberate: re-record a greeting at a
different length and not one cue needs changing.

There are 26 sentences, ids `p1s1` … `p11s1`. With `cues` null nothing is
highlighted and everything else still works; the timings are not guessed
from word counts, because a guess drifts and reads worse than no
highlighting at all.

### Also outstanding

- **No video arrived** with the About brief. The interaction was built from
  the supplied screen recording of adenekan.me/about — the inline player,
  the dock that follows you down the page, the sentence highlight and the
  "Now" control that reappears when you scroll away from the narration.
