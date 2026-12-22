import type { Metadata } from 'next';
import { DachaCard } from '@/components/DachaCard';
import { SearchBar } from '@/components/SearchBar';
import { fetchDachas } from '@/lib/api';

export const metadata: Metadata = {
  title: 'Dachalar katalogi — Chorvoq, Chimyon, Amirsoy va Zomin',
  description:
    'Narxi, mehmonlar sigʻimi, basseyn va sauna qulayliklari boʻyicha dachalar katalogi. Hoziroq onlayn bron qiling.',
};

export default async function DachalarPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    region?: string;
    guests?: string;
    sortBy?: string;
  }>;
}) {
  const sp = await searchParams;
  const guestsNum = sp.guests ? Number(sp.guests) : undefined;

  const { items, meta } = await fetchDachas({
    q: sp.q,
    region: sp.region,
    guests: guestsNum && !Number.isNaN(guestsNum) ? guestsNum : undefined,
    sortBy: sp.sortBy || 'rating',
    limit: 24,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-3xl bg-emerald-950 p-6 text-white sm:p-8">
        <h1 className="text-2xl font-bold sm:text-3xl">
          {sp.region
            ? `${sp.region} hududidagi dachalar`
            : 'Barcha dacha va kottejlar'}
        </h1>
        <p className="mt-1.5 text-sm text-emerald-200">
          Jami {meta.total} ta tekshirilgan taklif topildi
        </p>
        <div className="mt-6">
          <SearchBar
            initialQuery={sp.q || ''}
            initialRegion={sp.region || ''}
            initialGuests={sp.guests || ''}
          />
        </div>
      </div>

      {items.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <h2 className="text-lg font-semibold text-slate-900">
            Soʻrovingiz boʻyicha dacha topilmadi
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Hudud yoki mehmonlar sonini oʻzgartirib qayta qidirib koʻring.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((dacha) => (
            <DachaCard key={dacha.id} dacha={dacha} />
          ))}
        </div>
      )}
    </div>
  );
}
