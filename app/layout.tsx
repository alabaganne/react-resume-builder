import './studio.css';
import type { Metadata, Viewport } from 'next';
import { Hanken_Grotesk, Newsreader, JetBrains_Mono } from 'next/font/google';

const sans = Hanken_Grotesk({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const serif = Newsreader({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

const description =
  'Build a résumé in your browser with six templates, a live preview, and PDF and Word export. No account needed.';

export const metadata: Metadata = {
  title: 'Resume Studio',
  description,
  applicationName: 'Resume Studio',
  openGraph: { title: 'Resume Studio', description, type: 'website' },
  twitter: { card: 'summary', title: 'Resume Studio', description },
};

export const viewport: Viewport = {
  themeColor: '#3f7a5f',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
