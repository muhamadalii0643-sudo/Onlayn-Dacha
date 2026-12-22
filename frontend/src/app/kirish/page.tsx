'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { KeyRound, Mountain } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { useAuth } from '@/context/AuthContext';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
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
          Tizimga kirish
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Bronlaringizni boshqarish uchun hisobingizga kiring
        </p>

        <div className="mt-4 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-900">
          <p className="font-semibold">Sinov hisoblari (1-bosish bilan toʻldirish):</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setEmail('user@onlayndacha.uz');
                setPassword('User1234!');
              }}
              className="rounded-lg bg-white px-2.5 py-1 font-medium text-emerald-800 shadow-sm hover:bg-emerald-100"
            >
              Mehmon (USER)
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail('owner@onlayndacha.uz');
                setPassword('Owner1234!');
              }}
              className="rounded-lg bg-white px-2.5 py-1 font-medium text-emerald-800 shadow-sm hover:bg-emerald-100"
            >
              Dacha egasi (OWNER)
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-slate-700">
              Email manzil
            </span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@onlayndacha.uz"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-slate-700">
              Parol
            </span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
            />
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
            <KeyRound className="h-4 w-4" />
            {loading ? 'Kirilmoqda...' : 'Kirish'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Hisobingiz yoʻqmi?{' '}
          <Link
            href="/royxatdan-otish"
            className="font-semibold text-emerald-700 hover:underline"
          >
            Roʻyxatdan oʻtish
          </Link>
        </p>
      </div>
    </div>
  );
}
