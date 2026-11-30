import type { Metadata } from 'next';
import { Archivo, Archivo_Black } from 'next/font/google';

const archivoBlack = Archivo_Black({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-run-display',
  fallback: ['Arial Black', 'Arial', 'sans-serif'],
  display: 'swap',
});

const archivo = Archivo({
  weight: '700',
  subsets: ['latin'],
  variable: '--font-run-label',
  fallback: ['Arial', 'sans-serif'],
  display: 'swap',
});

const TITLE = 'Run with SISE: next community run in Dallas';

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: TITLE,
  openGraph: {
    title: TITLE,
    description: TITLE,
    type: 'website',
    siteName: 'Si Se Puede',
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: TITLE,
  },
};

export default function RunLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={`${archivoBlack.variable} ${archivo.variable} flex min-h-screen flex-col`}
      style={{ background: 'var(--background)', color: 'var(--foreground)' }}
    >
      {children}
    </div>
  );
}
