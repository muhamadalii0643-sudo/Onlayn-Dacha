import Link from 'next/link';
import { BedDouble, MapPin, Star, Users } from 'lucide-react';
import { formatUzs } from '@/lib/seo';
import { DachaSummary } from '@/lib/types';

export function DachaCard({ dacha }: { dacha: DachaSummary }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <Link
        href={`/dachalar/${dacha.slug}`}
        className="relative block aspect-[16/10] overflow-hidden bg-slate-100"
      >
        <img
          src={dacha.images[0]}
          alt={`${dacha.title} — ${dacha.district}`}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-emerald-900 shadow-sm backdrop-blur">
          <MapPin className="h-3.5 w-3.5 text-emerald-600" />
          {dacha.district}
        </div>
        <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-slate-900/80 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          {dacha.rating.toFixed(1)}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <Link href={`/dachalar/${dacha.slug}`}>
          <h3 className="line-clamp-1 text-lg font-bold text-slate-900 transition group-hover:text-emerald-700">
            {dacha.title}
          </h3>
        </Link>
        <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">
          {dacha.description}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1">
            <Users className="h-3.5 w-3.5 text-emerald-700" />
            {dacha.maxGuests} kishigacha
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1">
            <BedDouble className="h-3.5 w-3.5 text-emerald-700" />
            {dacha.bedrooms} xona
          </span>
          <span className="rounded-lg bg-slate-100 px-2.5 py-1">
            {dacha.areaSqm} m²
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {dacha.amenities.slice(0, 3).map((item) => (
            <span
              key={item}
              className="rounded-md border border-emerald-200/70 bg-emerald-50/70 px-2 py-0.5 text-[11px] font-medium text-emerald-800"
            >
              {item}
            </span>
          ))}
        </div>

        <div className="mt-auto flex items-end justify-between border-t border-slate-100 pt-4 mt-5">
          <div>
            <p className="text-xs text-slate-500">1 kecha narxi</p>
            <p className="text-lg font-bold text-emerald-900">
              {formatUzs(dacha.pricePerNight)}
            </p>
          </div>
          <Link
            href={`/dachalar/${dacha.slug}`}
            className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
          >
            Batafsil
          </Link>
        </div>
      </div>
    </article>
  );
}
