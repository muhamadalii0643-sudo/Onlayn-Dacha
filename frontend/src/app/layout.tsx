import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import {
  buildOrganizationJsonLd,
  buildWebsiteJsonLd,
  SITE_URL,
} from '@/lib/seo';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'OnlaynDacha — Chorvoq, Chimyon va Amirsoyda dacha arenda va onlayn bron',
    template: '%s | OnlaynDacha',
  },
  description:
    'OnlaynDacha — Oʻzbekistonda (Chorvoq, Chimyon, Amirsoy, Sijjak, Xumson, Zomin) tekshirilgan dacha va kottejlarni vositachilarsiz onlayn qidirish va bron qilish platformasi.',
  keywords: [
    'onlayndacha',
    'onlayn dacha',
    'dacha arenda',
    'chorvoq dacha',
    'chimyon dacha',
    'amirsoy kottej',
    'toshkent dacha bron',
    'basseynli dacha',
    'дача аренда чарвак',
  ],
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    type: 'website',
    locale: 'uz_UZ',
    url: SITE_URL,
    siteName: 'OnlaynDacha',
    title: 'OnlaynDacha — Oʻzbekistonda dacha arenda va onlayn bron qilish',
    description:
      'Chorvoq, Chimyon, Amirsoy va Zomindagi eng yaxshi dachalarni real vaqtda narx va band kunlar bilan bron qiling.',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80',
        width: 1200,
        height: 630,
        alt: 'OnlaynDacha — Premium togʻ va suv boʻyi dachalari',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'OnlaynDacha — Dachalarni onlayn bron qilish platformasi',
    description:
      'Chorvoq, Chimyon va Amirsoy dachalari bir joyda. Tez, shaffof va xavfsiz bron.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const websiteSchema = buildWebsiteJsonLd();
  const orgSchema = buildOrganizationJsonLd();

  return (
    <html lang="uz">
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
        />
        <AuthProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
