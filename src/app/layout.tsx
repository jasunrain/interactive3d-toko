import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/bodoni-moda/opsz.css';
import '@fontsource-variable/instrument-sans/index.css';
import './globals.css';
import { site } from '@/config/site';

export const metadata: Metadata = {
  title: `${site.brand}: ${site.tagline}`,
  description: site.hero.subheadline,
};

export const viewport: Viewport = {
  themeColor: '#0f0d0c',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
