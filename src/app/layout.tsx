import type { Metadata } from 'next';
import { DM_Sans, JetBrains_Mono, Outfit } from 'next/font/google';
import type { ReactNode } from 'react';
import { Providers } from '../components/Providers';
import './globals.css';

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dm-sans',
});

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-outfit',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-jetbrains-mono',
});

export const metadata: Metadata = {
  title: 'Ownora — Personal Purchase, Receipt & Warranty Platform',
  description:
    'Track personal purchases, store invoice PDFs and receipt photos, monitor asset resale value, and catch warranty and return deadlines early.',
  icons: {
    icon: '/ownora-logo.png',
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${outfit.variable} ${jetbrainsMono.variable}`}
    >
      <body className="bg-white text-[#0A0F1C] antialiased selection:bg-[#0057FF] selection:text-white">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
