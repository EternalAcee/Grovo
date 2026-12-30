import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/manrope';
import { MotionProvider } from '@/components/motion';
import { brand } from '@/lib/brand';
import './globals.css';

export const metadata: Metadata = {
  title: { default: brand.name, template: `%s | ${brand.name}` },
  description: brand.description,
  icons: { icon: brand.logo },
  openGraph: { title: brand.name, description: brand.description, type: 'website' },
  other: { 'page-type': 'software', 'site-kind': 'software' },
};

export const viewport: Viewport = { themeColor: '#F8F6F2' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-type="software">
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
