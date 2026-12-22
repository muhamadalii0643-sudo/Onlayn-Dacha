'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mountain, UserPlus } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { useAuth } from '@/context/AuthContext';

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+998');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'USER' | 'OWNER'>('USER');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await register({ fullName, email, phone, password, role });
      router.push('/kabinet');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-14">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-lg">
        <div className="flex items-center gap-2.5 text-emerald-800">
          <Mountain className="h-6 w-6" />
          <span className="text-lg font-bold">OnlaynDacha</span>
        </div>
        <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
          Roʻyxatdan oʻtish
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Dacha bron qilish yoki oʻz dachangizni joylashtirish uchun hisob oching
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-slate-700">
              Ism-familiya
            </span>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Azizbek Normatov"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-slate-700">
              Email manzil
            </span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="azizbek@example.uz"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-slate-700">
              Telefon raqam
            </span>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+998901234567"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-slate-700">
              Parol (kamida 8 ta belgi)
            </span>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Kamida 8 ta belgi"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-slate-700">
              Hisob turi
            </span>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as 'USER' | 'OWNER')}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
            >
              <option value="USER">Mehmon (Dacha bron qilish)</option>
              <option value="OWNER">Dacha egasi (Dacha qoʻshish)</option>
            </select>
          </label>

          {error && (
            <div className="rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-50"
          >
            <UserPlus className="h-4 w-4" />
            {loading ? 'Yaratilmoqda...' : 'Hisob yaratish'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Allaqachon hisobingiz bormi?{' '}
          <Link href="/kirish" className="font-semibold text-emerald-700 hover:underline">
            Tizimga kirish
          </Link>
        </p>
      </div>
    </div>
  );
}
