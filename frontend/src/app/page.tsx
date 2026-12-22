import Link from 'next/link';
import {
  ArrowRight,
  CalendarCheck2,
  MapPinned,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { DachaCard } from '@/components/DachaCard';
import { SearchBar } from '@/components/SearchBar';
import { fetchDachas } from '@/lib/api';

export const dynamic = 'force-dynamic';

const REGIONS = [
  {
    name: 'Chorvoq',
    subtitle: 'Suv ombori va Burchmulla',
    image:
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Chimyon',
    subtitle: 'Archazor togʻlar va toza havo',
    image:
      'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Amirsoy',
    subtitle: 'Lyuks shaletlar va kurort',
    image:
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Zomin',
    subtitle: 'Milliy bogʻ va shifobaxsh maskan',
    image:
      'https://images.unsplash.com/photo-1505843513577-22bb7d21e455?auto=format&fit=crop&w=800&q=80',
  },
];

export default async function HomePage() {
  const { items: featuredDachas } = await fetchDachas({
    featured: true,
    limit: 6,
  });

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-emerald-950 text-white">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-35"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1800&q=80')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-950/75 via-emerald-950/65 to-emerald-950" />

        <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 md:pb-28 md:pt-24 lg:px-8">
          <div className="max-w-3xl space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-900/60 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-200 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              Oʻzbekistonning #1 dacha bronlash platformasi
            </span>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Togʻ va suv boʻyidagi{' '}
              <span className="text-emerald-400">orzungizdagi dachani</span>{' '}
              onlayn bron qiling
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-emerald-100/90 sm:text-lg">
              Chorvoq, Chimyon, Amirsoy, Sijjak va Zomindagi tekshirilgan
              kottejlar. Haqiqiy narxlar, band sanalar nazorati va tezkor
              tasdiqlash.
            </p>
          </div>

          <div className="mt-10">
            <SearchBar />
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-6 text-sm text-emerald-200/90">
            <span className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              Vositachilarsiz narxlar
            </span>
            <span className="flex items-center gap-2">
              <CalendarCheck2 className="h-4 w-4 text-emerald-400" />
              Ikki karra bronlanishdan himoya
            </span>
            <span className="flex items-center gap-2">
              <MapPinned className="h-4 w-4 text-emerald-400" />
              Aniq lokatsiya va suratlar
            </span>
          </div>
        </div>
      </section>

      {/* Regions Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Ommabop dam olish hududlari
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Yoʻnalishni tanlang va mos dachalarni darhol koʻring
            </p>
          </div>
          <Link
            href="/dachalar"
            className="hidden items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800 sm:inline-flex"
          >
            Barchasini koʻrish <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {REGIONS.map((reg) => (
            <Link
              key={reg.name}
              href={`/dachalar?region=${encodeURIComponent(reg.name)}`}
              className="group relative aspect-[4/3] overflow-hidden rounded-2xl shadow-sm"
            >
              <img
                src={reg.image}
                alt={`${reg.name} dachalari`}
                loading="lazy"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <h3 className="text-lg font-bold">{reg.name}</h3>
                <p className="text-xs text-slate-200">{reg.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Dachas */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Eng sara va mashhur dachalar
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Mehmonlar tomonidan eng yuqori baholangan maskanlar
              </p>
            </div>
            <Link
              href="/dachalar"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100"
            >
              Katalogga oʻtish <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredDachas.map((dacha) => (
              <DachaCard key={dacha.id} dacha={dacha} />
            ))}
          </div>
        </div>
      </section>

      {/* SEO & Trust FAQ Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-emerald-900/10 bg-emerald-50/70 p-8 sm:p-12">
          <div className="max-w-3xl">
            <h2 className="text-2xl font-bold text-emerald-950 sm:text-3xl">
              Nima uchun OnlaynDacha orqali bron qilish qulay?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base">
              <strong>OnlaynDacha</strong> — Toshkent viloyati (Chorvoq,
              Burchmulla, Chimyon, Amirsoy, Beldersoy, Xumson, Sijjak) hamda
              Zomin hududlaridagi dacha va villalarni toʻgʻridan-toʻgʻri
              egalari bilan bogʻlab beruvchi zamonaviy ekotizim.
            </p>
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <h3 className="font-bold text-slate-900">1. Aniq sanalar va narx</h3>
              <p className="mt-2 text-sm text-slate-600">
                Ish kunlari va dam olish kunlari narxlari avtomatik hisoblanadi,
                band sanalar esa real vaqtda koʻrsatiladi.
              </p>
            </div>
            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <h3 className="font-bold text-slate-900">2. JWT xavfsiz tizim</h3>
              <p className="mt-2 text-sm text-slate-600">
                Har bir foydalanuvchi va dacha egasi shaxsiy kabinet orqali
                bronlarni xavfsiz boshqaradi.
              </p>
            </div>
            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <h3 className="font-bold text-slate-900">3. 24/7 Monitoring</h3>
              <p className="mt-2 text-sm text-slate-600">
                Platforma API ishonchliligi doimiy monitoring ostida — tezkor
                va uzluksiz bron xizmati kafolatlanadi.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
