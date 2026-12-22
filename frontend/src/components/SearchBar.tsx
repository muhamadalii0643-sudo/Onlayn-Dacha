'use client';

import { useRouter } from 'next/navigation';
import { MapPin, Search, Users } from 'lucide-react';
import { FormEvent, useState } from 'react';

export function SearchBar({
  initialQuery = '',
  initialRegion = '',
  initialGuests = '',
}: {
  initialQuery?: string;
  initialRegion?: string;
  initialGuests?: string;
}) {
  const router = useRouter();
  const [q, setQ] = useState(initialQuery);
  const [region, setRegion] = useState(initialRegion);
  const [guests, setGuests] = useState(initialGuests);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (region) params.set('region', region);
    if (guests) params.set('guests', guests);
    const qs = params.toString();
    router.push(`/dachalar${qs ? `?${qs}` : ''}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-3 rounded-2xl border border-white/30 bg-white/95 p-3 shadow-2xl backdrop-blur md:grid-cols-[1.4fr_1fr_0.8fr_auto]"
    >
      <label className="flex items-center gap-2.5 rounded-xl bg-slate-50 px-3.5 py-2.5">
        <Search className="h-4 w-4 shrink-0 text-emerald-700" />
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Dacha nomi yoki qulaylik (masalan: basseyn, sauna)..."
          className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
        />
      </label>

      <label className="flex items-center gap-2.5 rounded-xl bg-slate-50 px-3.5 py-2.5">
        <MapPin className="h-4 w-4 shrink-0 text-emerald-700" />
        <select
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          className="w-full bg-transparent text-sm text-slate-900 focus:outline-none"
        >
          <option value="">Barcha hududlar</option>
          <option value="Chorvoq">Chorvoq</option>
          <option value="Chimyon">Chimyon</option>
          <option value="Amirsoy">Amirsoy</option>
          <option value="Sijjak">Sijjak</option>
          <option value="Xumson">Xumson</option>
          <option value="Zomin">Zomin</option>
        </select>
      </label>

      <label className="flex items-center gap-2.5 rounded-xl bg-slate-50 px-3.5 py-2.5">
        <Users className="h-4 w-4 shrink-0 text-emerald-700" />
        <input
          type="number"
          min={1}
          max={40}
          value={guests}
          onChange={(e) => setGuests(e.target.value)}
          placeholder="Mehmonlar"
          className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
        />
      </label>

      <button
        type="submit"
        className="rounded-xl bg-emerald-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800"
      >
        Qidirish
      </button>
    </form>
  );
}
