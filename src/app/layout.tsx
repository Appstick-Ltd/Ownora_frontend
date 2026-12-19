import http from 'node:http';
import https from 'node:https';
import type { Metadata } from 'next';
import { DM_Sans, Inter_Tight, JetBrains_Mono, Outfit, Plus_Jakarta_Sans } from 'next/font/google';
import type { ReactNode } from 'react';
import { Providers } from '../components/Providers';
import { API_BASE_URL } from '../lib/config';
import './globals.css';

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dm-sans',
});

const interTight = Inter_Tight({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-inter-tight',
});

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-outfit',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-jetbrains-mono',
});

const FALLBACK_TITLE = 'Ownora — Personal Purchase, Receipt & Warranty Platform';
const FALLBACK_DESCRIPTION =
  'Track personal purchases, store invoice PDFs and receipt photos, monitor asset resale value, and catch warranty and return deadlines early.';

/**
 * Reads the public site settings with Node's http client instead of the
 * patched global fetch: Next logs every failed cached fetch (noisy whenever the
 * API is down during dev or build). Failures just fall back to defaults.
 */
function fetchSiteSettings(): Promise<Record<string, string> | null> {
  return new Promise((resolve) => {
    try {
      const url = new URL(`${API_BASE_URL}/api/public/site-settings`);
      const lib = url.protocol === 'https:' ? https : http;
      const req = lib.get(
        url,
        { timeout: 3000, headers: { accept: 'application/json' } },
        (res) => {
          if (!res.statusCode || res.statusCode >= 400) {
            res.resume();
            resolve(null);
            return;
          }
          let body = '';
          res.setEncoding('utf8');
          res.on('data', (chunk) => (body += chunk));
          res.on('end', () => {
            try {
              const json = JSON.parse(body) as { data?: Record<string, string> };
              resolve(json.data ?? null);
            } catch {
              resolve(null);
            }
          });
        },
      );
      req.on('timeout', () => req.destroy());
      req.on('error', () => resolve(null));
    } catch {
      resolve(null);
    }
  });
}

// Static pages re-generate at most once a minute so admin changes show up.
export const revalidate = 60;

/** Title, description & favicon come from Admin → General Settings. */
export async function generateMetadata(): Promise<Metadata> {
  const site = await fetchSiteSettings();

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
      className={`${dmSans.variable} ${interTight.variable} ${outfit.variable} ${jakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="bg-white text-[#0A0F1C] antialiased selection:bg-[#0057FF] selection:text-white">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
