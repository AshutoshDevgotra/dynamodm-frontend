import type { Metadata, Viewport } from 'next';
import { Caveat, Playfair_Display, Plus_Jakarta_Sans, Syne } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';
import MetaPixel from '../components/MetaPixel';
import WhatsAppButton from './components/WhatsAppButton';

/* ── Primary Sans — Plus Jakarta Sans ── */
const jakartaFont = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans',
  display: 'swap',
});

/* ── Display / heading font — Plus Jakarta Sans ── */
const displayFont = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
});

/* ── Brand / wordmark font — Syne ── */
const syneFont = Syne({
  subsets: ['latin'],
  weight: ['700', '800'],
  variable: '--font-syne',
  display: 'swap',
});

/* ── Handwritten annotations — Caveat ── */
const caveatFont = Caveat({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-handwriting',
  display: 'swap',
});

/* ── Serif italic accent — Playfair Display ── */
const playfairFont = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '700'],
  style: ['italic'],
  variable: '--font-serif',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#FAF8F5',
};

export const metadata: Metadata = {
  metadataBase: new URL('https://orangeflow.in'),
  title: {
    default: 'OrangeFlow.in — AI conversations for creators and businesses',
    template: '%s | OrangeFlow.in',
  },
  description:
    'Orange Flow helps creators automate Instagram conversations and helps businesses turn comments and DMs into helpful, context-aware customer journeys.',
  keywords: ['instagram automation', 'instagram dm', 'creator tools', 'lead capture', 'instagram marketing'],
  authors: [{ name: 'OrangeFlow.in' }],
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: 'https://orangeflow.in',
    siteName: 'OrangeFlow.in',
    images: [{ url: '/og-default.png', width: 1200, height: 630, alt: 'OrangeFlow.in social preview' }],
    title: 'OrangeFlow.in — AI conversations for creators and businesses',
    description: 'Automate Instagram conversations, answer customers with brand context, and capture more leads.',
  },
  twitter: { card: 'summary_large_image', title: 'OrangeFlow.in', description: 'AI-powered Instagram conversations for creators and businesses', images: ['/og-default.png'] },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`overflow-x-hidden ${displayFont.variable} ${jakartaFont.variable} ${playfairFont.variable} ${syneFont.variable} ${caveatFont.variable}`}
    >
      <body
        suppressHydrationWarning
        className="font-sans antialiased bg-[#FAF8F5] text-[#141210] min-h-screen w-full overflow-x-hidden relative"
      >
        {/* Fixed House of Orange ambient backdrop */}
        <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden bg-[#FAF8F5]" aria-hidden="true">
          <div className="absolute -top-32 -left-32 h-[520px] w-[520px] rounded-full bg-[#FF5A1F]/10 blur-3xl" />
          <div className="absolute top-1/3 -right-32 h-[480px] w-[480px] rounded-full bg-[#A855F7]/8 blur-3xl" />
          <div className="absolute -bottom-32 -left-24 h-[460px] w-[460px] rounded-full bg-[#FF5A1F]/8 blur-3xl" />
        </div>

        <Providers>
          {children}
          <MetaPixel />
          <WhatsAppButton />
        </Providers>
      </body>
    </html>
  );
}
