import type { Metadata } from 'next';
import { DM_Sans, JetBrains_Mono, Outfit } from 'next/font/google';
import type { ReactNode } from 'react';
import { Providers } from '../components/Providers';
import { API_BASE_URL } from '../lib/config';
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

const FALLBACK_TITLE = 'Ownora — Personal Purchase, Receipt & Warranty Platform';
const FALLBACK_DESCRIPTION =
  'Track personal purchases, store invoice PDFs and receipt photos, monitor asset resale value, and catch warranty and return deadlines early.';

/** Title, description & favicon come from Admin → General Settings. */
export async function generateMetadata(): Promise<Metadata> {
  let site: Record<string, string> | null = null;
  try {
    const res = await fetch(`${API_BASE_URL}/api/public/site-settings`, {
      next: { revalidate: 60 },
    });
    if (res.ok) {
      const json = (await res.json()) as { data?: Record<string, string> };
      site = json.data ?? null;
    }
  } catch {
    site = null;
  }

  const title = site?.metaTitle || FALLBACK_TITLE;
  const description = site?.metaDescription || FALLBACK_DESCRIPTION;
  const favicon = site?.siteFavicon || site?.siteLogo || '/ownora-logo.png';

  return {
    title,
    description,
    icons: { icon: favicon },
    openGraph: { title, description, siteName: site?.siteName || 'Ownora' },
  };
}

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
