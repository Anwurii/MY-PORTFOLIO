import type { Metadata, Viewport } from 'next'
import { Caveat } from 'next/font/google'
import { site } from '../data/site'
import { SITE_URL, buildJsonLd, hasRealDomain } from '../lib/seo'
import { introScript } from '../lib/intro'
import { InlineScript } from '../components/InlineScript'
import { Cursor } from '../components/Cursor/Cursor'
import './globals.css'

/*
 * The one web font on the site, and only for the hero's handwritten notes —
 * everything else is still the local Helvetica Neue stack. next/font puts
 * the file on our own origin and reserves its metrics, so it costs no extra
 * connection and shifts no layout.
 */
const caveat = Caveat({
  subsets: ['latin'],
  weight: ['500', '700'],
  display: 'swap',
  variable: '--font-hand',
  fallback: ['Bradley Hand', 'Segoe Script', 'cursive'],
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: site.meta.title,
    template: `%s — ${site.name}`,
  },
  description: site.meta.description,
  applicationName: site.name,
  authors: [{ name: site.name }],
  creator: site.name,
  publisher: site.name,
  keywords: [
    site.name,
    'product designer',
    'portfolio',
    'UI design',
    'UX design',
    ...site.skills.map((t) => t.toLowerCase()),
  ],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'profile',
    url: '/',
    siteName: `${site.name} — ${site.role}`,
    title: site.meta.title,
    description: site.meta.description,
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: site.meta.title,
    description: site.meta.description,
  },
  // Until a real domain is configured, keep the site out of the index rather
  // than let a preview URL get crawled and compete with the real one.
  robots: hasRealDomain
    ? {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          'max-image-preview': 'large',
          'max-snippet': -1,
          'max-video-preview': -1,
        },
      }
    : { index: false, follow: false },
  category: 'design',
}

export const viewport: Viewport = {
  themeColor: '#000000',
  /* The site is dark only. Telling the UA so keeps form controls,
     scrollbars and the address bar dark even under a light system. */
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
}


export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    /*
     * The site is dark only: there is no theme attribute, no stored
     * preference and no inline theme script, so a light system setting
     * changes nothing and a reload cannot bring a light theme back.
     *
     * suppressHydrationWarning stays, and it only covers this element's own
     * attributes — not its descendants. Browser extensions commonly inject
     * attributes here (webcrx, data-lt-installed, cz-shortcut-listen …)
     * before React loads, and the intro script sets a class on <html>.
     */
    <html lang="en" dir="ltr" className={caveat.variable} suppressHydrationWarning>
      <head>
        {/* Decides the intro before the hero has painted a frame. The
            replay flag is development-only. */}
        <InlineScript html={introScript(process.env.NODE_ENV !== 'production')} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(buildJsonLd()) }}
        />
      </head>
      <body id="top">
        <Cursor />
        {children}
      </body>
    </html>
  )
}
