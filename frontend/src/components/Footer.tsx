import Link from 'next/link';
import { Mountain } from 'lucide-react';

export function Footer() {
  const regions = ['Chorvoq', 'Chimyon', 'Amirsoy', 'Sijjak', 'Xumson', 'Zomin'];
  const apiDocsUrl = (
    process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'
  ).replace('/api/v1', '/api/docs');

  return (
    <footer className="border-t border-emerald-950/10 bg-emerald-950 text-emerald-100">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="space-y-4">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold text-white">
            <Mountain className="h-6 w-6 text-emerald-400" />
            <span>OnlaynDacha</span>
          </Link>
          <p className="text-sm leading-relaxed text-emerald-200/80">
            Oʻzbekistonning eng goʻzal togʻ va suv boʻyi maskanlaridagi tekshirilgan
            dachalarni vositachilarsiz, onlayn bron qilish platformasi.
          </p>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-emerald-400">
            Mashhur hududlar
          </h3>
          <ul className="space-y-2.5 text-sm">
            {regions.map((region) => (
              <li key={region}>
                <Link
                  href={`/dachalar?region=${encodeURIComponent(region)}`}
                  className="text-emerald-100/80 transition hover:text-white"
                >
                  {region} dachalari
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-emerald-400">
            Platforma
          </h3>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link href="/dachalar" className="text-emerald-100/80 hover:text-white">
                Barcha dachalar
              </Link>
            </li>
            <li>
              <Link href="/kabinet" className="text-emerald-100/80 hover:text-white">
                Shaxsiy kabinet
              </Link>
            </li>
            <li>
              <Link href="/monitoring" className="text-emerald-100/80 hover:text-white">
                Tizim monitoringi
              </Link>
            </li>
            <li>
              <a
                href={apiDocsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-100/80 hover:text-white"
              >
                Swagger API Docs
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-emerald-400">
            Aloqa va SEO
          </h3>
          <ul className="space-y-2.5 text-sm text-emerald-100/80">
            <li>Toshkent sh., Amir Temur shoh koʻchasi</li>
            <li>Email: info@onlayndacha.uz</li>
            <li>Tel: +998 71 200 44 55</li>
            <li>
              <Link href="/sitemap.xml" className="underline hover:text-white">
                Sitemap.xml
              </Link>{' '}
              ·{' '}
              <Link href="/robots.txt" className="underline hover:text-white">
                Robots.txt
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-emerald-900 py-5 text-center text-xs text-emerald-300/70">
        © {new Date().getFullYear()} OnlaynDacha. Barcha huquqlar himoyalangan.
      </div>
    </footer>
  );
}
