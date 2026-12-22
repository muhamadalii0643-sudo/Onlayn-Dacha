'use client';

import Link from 'next/link';
import { CalendarDays, CheckCircle2, AlertTriangle, Users } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';
import { calculateStayEstimate, formatUzs } from '@/lib/seo';
import { DachaDetail } from '@/lib/types';

function addDays(days: number): string {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
}

export function BookingWidget({ dacha }: { dacha: DachaDetail }) {
  const { user } = useAuth();
  const [checkIn, setCheckIn] = useState(addDays(3));
  const [checkOut, setCheckOut] = useState(addDays(5));
  const [guests, setGuests] = useState(Math.min(4, dacha.maxGuests));
  const [specialRequests, setSpecialRequests] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const estimate = useMemo(
    () =>
      calculateStayEstimate(
        dacha.pricePerNight,
        dacha.weekendPricePerNight,
        checkIn,
        checkOut,
      ),
    [dacha.pricePerNight, dacha.weekendPricePerNight, checkIn, checkOut],
  );

  const hasOverlap = useMemo(() => {
    if (!checkIn || !checkOut) return false;
    return dacha.bookedRanges.some(
      (b) => checkIn < b.checkOut && checkOut > b.checkIn,
    );
  }, [dacha.bookedRanges, checkIn, checkOut]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!user) {
      setErrorMsg('Bron qilish uchun avval tizimga kiring.');
      return;
    }

    if (!estimate.valid) {
      setErrorMsg(estimate.error || 'Sanalarni toʻgʻri kiriting.');
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch('/bookings', {
        method: 'POST',
        auth: true,
        body: JSON.stringify({
          dachaId: dacha.id,
          checkIn,
          checkOut,
          guests,
          specialRequests: specialRequests || undefined,
        }),
      });
      setSuccessMsg(
        'Broningiz muvaffaqiyatli yuborildi! Kabinet sahifasida holatini kuzatishingiz mumkin.',
      );
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-lg">
      <div className="flex items-baseline justify-between border-b border-slate-100 pb-4">
        <div>
          <p className="text-2xl font-bold text-emerald-900">
            {formatUzs(dacha.pricePerNight)}
          </p>
          <p className="text-xs text-slate-500">
            Ish kunlari / Dam olish kunlari: {formatUzs(dacha.weekendPricePerNight)}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-700">
              <CalendarDays className="h-3.5 w-3.5 text-emerald-700" />
              Kirish
            </span>
            <input
              type="date"
              required
              min={addDays(0)}
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-700">
              <CalendarDays className="h-3.5 w-3.5 text-emerald-700" />
              Chiqish
            </span>
            <input
              type="date"
              required
              min={checkIn}
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </label>
        </div>

        <label className="block">
          <span className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-700">
            <Users className="h-3.5 w-3.5 text-emerald-700" />
            Mehmonlar soni (maksimal {dacha.maxGuests})
          </span>
          <input
            type="number"
            min={1}
            max={dacha.maxGuests}
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-slate-700">
            Qoʻshimcha istaklar (ixtiyoriy)
          </span>
          <textarea
            rows={2}
            value={specialRequests}
            onChange={(e) => setSpecialRequests(e.target.value)}
            placeholder="Masalan: basseynga iliq suv, ertaroq kirish..."
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </label>

        {hasOverlap && (
          <div className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>
              Diqqat: tanlangan sanalar boshqa faol bron bilan toʻqnashmoqda. Boshqa
              kunlarni tanlang.
            </span>
          </div>
        )}

        {estimate.valid && (
          <div className="rounded-xl bg-emerald-50/80 p-4 text-sm">
            <div className="flex justify-between text-slate-700">
              <span>Muddat:</span>
              <span className="font-semibold">{estimate.nights} kecha</span>
            </div>
            <div className="mt-2 flex justify-between border-t border-emerald-200 pt-2 text-base font-bold text-emerald-950">
              <span>Jami hisob:</span>
              <span>{formatUzs(estimate.totalPrice)}</span>
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-700">
            {errorMsg}{' '}
            {!user && (
              <Link href="/kirish" className="underline font-bold">
                Kirish sahifasiga oʻtish
              </Link>
            )}
          </div>
        )}

        {successMsg && (
          <div className="flex items-start gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-medium text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p>{successMsg}</p>
              <Link href="/kabinet" className="mt-1 inline-block font-bold underline">
                Kabinetga oʻtish →
              </Link>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || hasOverlap}
          className="w-full rounded-xl bg-emerald-700 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? 'Yuborilmoqda...' : 'Onlayn bron qilish'}
        </button>
      </form>
    </div>
  );
}
