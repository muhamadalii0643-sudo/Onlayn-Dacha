'use client';

import Link from 'next/link';
import { CalendarCheck, PlusCircle, Shield, XCircle } from 'lucide-react';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import {
  apiFetch,
  fetchIncomingBookings,
  fetchMyBookings,
} from '@/lib/api';
import { formatUzs } from '@/lib/seo';
import { BookingRecord } from '@/lib/types';

export default function KabinetPage() {
  const { user, loading: authLoading } = useAuth();
  const [myBookings, setMyBookings] = useState<BookingRecord[]>([]);
  const [incomingBookings, setIncomingBookings] = useState<BookingRecord[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // New dacha form for OWNER / ADMIN
  const [title, setTitle] = useState('');
  const [district, setDistrict] = useState('Chorvoq');
  const [address, setAddress] = useState('');
  const [description, setDescription] = useState('');
  const [pricePerNight, setPricePerNight] = useState(2000000);
  const [maxGuests, setMaxGuests] = useState(10);

  const loadBookings = useCallback(async () => {
    if (!user) return;
    setLoadingData(true);
    try {
      const mine = await fetchMyBookings();
      setMyBookings(mine);
      if (user.role === 'OWNER' || user.role === 'ADMIN') {
        const inc = await fetchIncomingBookings();
        setIncomingBookings(inc);
      }
    } catch {
      // ignore if backend not running
    } finally {
      setLoadingData(false);
    }
  }, [user]);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  const handleStatusChange = async (
    bookingId: string,
    status: 'CONFIRMED' | 'CANCELED' | 'COMPLETED',
  ) => {
    try {
      await apiFetch(`/bookings/${bookingId}/status`, {
        method: 'PATCH',
        auth: true,
        body: JSON.stringify({ status }),
      });
      setFeedback(`Bron holati ${status} ga oʻzgartirildi.`);
      await loadBookings();
    } catch (err) {
      setFeedback((err as Error).message);
    }
  };

  const handleCreateDacha = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/dachas', {
        method: 'POST',
        auth: true,
        body: JSON.stringify({
          title,
          region: 'Toshkent viloyati',
          district,
          address,
          description,
          pricePerNight,
          maxGuests,
          bedrooms: 4,
          bathrooms: 3,
          areaSqm: 240,
          amenities: ['Isitiladigan basseyn', 'Wi-Fi', 'Sauna', 'Mangal / Barbekyu'],
          images: [
            'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80',
          ],
        }),
      });
      setTitle('');
      setAddress('');
      setDescription('');
      setFeedback('Yangi dacha katalogga muvaffaqiyatli qoʻshildi!');
    } catch (err) {
      setFeedback((err as Error).message);
    }
  };

  if (authLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-slate-600">
        Yuklanmoqda...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
          <Shield className="mx-auto h-10 w-10 text-emerald-700" />
          <h1 className="mt-4 text-2xl font-bold text-slate-900">
            Shaxsiy kabinet
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Bronlaringizni koʻrish uchun avval tizimga kiring.
          </p>
          <Link
            href="/kirish"
            className="mt-6 inline-block rounded-xl bg-emerald-700 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Kirish sahifasiga oʻtish
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-emerald-950 p-6 text-white sm:p-8">
        <div>
          <span className="rounded-full bg-emerald-800 px-3 py-1 text-xs font-semibold uppercase text-emerald-200">
            {user.role}
          </span>
          <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
            Salom, {user.fullName}
          </h1>
          <p className="mt-1 text-sm text-emerald-200">
            {user.email} · {user.phone}
          </p>
        </div>
        <Link
          href="/dachalar"
          className="rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-emerald-950 hover:bg-emerald-50"
        >
          Yangi dacha bron qilish
        </Link>
      </div>

      {feedback && (
        <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-900">
          {feedback}
        </div>
      )}

      {/* My Bookings */}
      <section className="mt-10">
        <h2 className="text-xl font-bold text-slate-900">Mening bronlarim</h2>
        {loadingData ? (
          <p className="mt-4 text-sm text-slate-500">Yuklanmoqda...</p>
        ) : myBookings.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            Sizda hozircha bronlar yoʻq.
          </div>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {myBookings.map((b) => (
              <div
                key={b.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-slate-900">
                      {b.dacha?.title || b.dachaId}
                    </h3>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                      {b.status}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">
                    Sanalar: <strong>{b.checkIn}</strong> —{' '}
                    <strong>{b.checkOut}</strong> ({b.nights} kecha)
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    Mehmonlar: {b.guests} kishi · Jami:{' '}
                    <strong className="text-emerald-800">
                      {formatUzs(b.totalPrice)}
                    </strong>
                  </p>
                </div>
                {(b.status === 'PENDING' || b.status === 'CONFIRMED') && (
                  <button
                    type="button"
                    onClick={() => void handleStatusChange(b.id, 'CANCELED')}
                    className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <XCircle className="h-4 w-4" />
                    Bronni bekor qilish
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Owner Section */}
      {(user.role === 'OWNER' || user.role === 'ADMIN') && (
        <div className="mt-12 grid gap-10 lg:grid-cols-2">
          <section>
            <h2 className="text-xl font-bold text-slate-900">
              Kiruvchi bron soʻrovlari
            </h2>
            {incomingBookings.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">
                Hozircha kiruvchi bronlar yoʻq.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {incomingBookings.map((b) => (
                  <div
                    key={b.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex justify-between">
                      <h3 className="font-bold text-slate-900">
                        {b.dacha?.title}
                      </h3>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                        {b.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Mehmon: {b.guest?.fullName} ({b.guest?.phone})
                    </p>
                    <p className="mt-2 text-sm text-slate-700">
                      {b.checkIn} → {b.checkOut} · {formatUzs(b.totalPrice)}
                    </p>
                    {b.status === 'PENDING' && (
                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            void handleStatusChange(b.id, 'CONFIRMED')
                          }
                          className="inline-flex items-center gap-1 rounded-xl bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                        >
                          <CalendarCheck className="h-4 w-4" /> Tasdiqlash
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void handleStatusChange(b.id, 'CANCELED')
                          }
                          className="inline-flex items-center gap-1 rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          Rad etish
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
              <PlusCircle className="h-5 w-5 text-emerald-700" />
              Yangi dacha qoʻshish
            </h2>
            <form onSubmit={handleCreateDacha} className="mt-4 space-y-3">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Dacha nomi (masalan: Chorvoq Sky Villa)"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="Hudud (Chorvoq)"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
                <input
                  type="number"
                  required
                  min={1}
                  value={maxGuests}
                  onChange={(e) => setMaxGuests(Number(e.target.value))}
                  placeholder="Sigʻim"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Toʻliq manzil"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
              <input
                type="number"
                required
                min={100000}
                step={50000}
                value={pricePerNight}
                onChange={(e) => setPricePerNight(Number(e.target.value))}
                placeholder="Kunlik narx (soʻm)"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Dacha tavsifi va qulayliklari..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-emerald-700 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
              >
                Katalogga qoʻshish
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
