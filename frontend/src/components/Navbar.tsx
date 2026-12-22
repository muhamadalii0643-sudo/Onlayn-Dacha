'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Activity, Home, LogOut, Menu, Mountain, User, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';

export function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: '/', label: 'Bosh sahifa', icon: Home },
    { href: '/dachalar', label: 'Dachalar', icon: Mountain },
    { href: '/monitoring', label: 'Monitoring', icon: Activity },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-emerald-950/10 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-xl font-bold tracking-tight text-emerald-950"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-sm">
            <Mountain className="h-5 w-5" />
          </span>
          <span>
            Onlayn<span className="text-emerald-700">Dacha</span>
          </span>
        </Link>

        <nav
          aria-label="Asosiy navigatsiya"
          className="hidden items-center gap-1 md:flex"
        >
          {navItems.map((item) => {
            const active =
              item.href === '/'
                ? pathname === '/'
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                  active
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <Link
                href="/kabinet"
                className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2 text-sm font-semibold text-emerald-900 transition hover:bg-emerald-100"
              >
                <User className="h-4 w-4 text-emerald-700" />
                <span>{user.fullName.split(' ')[0]}</span>
              </Link>
              <button
                type="button"
                onClick={() => void logout()}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-rose-50 hover:text-rose-700"
              >
                <LogOut className="h-4 w-4" />
                Chiqish
              </button>
            </>
          ) : (
            <>
              <Link
                href="/kirish"
                className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Kirish
              </Link>
              <Link
                href="/royxatdan-otish"
                className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800"
              >
                Roʻyxatdan oʻtish
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          aria-label="Menyuni ochish"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 md:hidden"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-800"
              >
                {item.label}
              </Link>
            ))}
            <hr className="my-1 border-slate-200" />
            {user ? (
              <>
                <Link
                  href="/kabinet"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-900"
                >
                  Kabinet ({user.fullName})
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    void logout();
                    setMobileOpen(false);
                  }}
                  className="rounded-lg px-3 py-2 text-left text-sm font-medium text-rose-700 hover:bg-rose-50"
                >
                  Chiqish
                </button>
              </>
            ) : (
              <div className="flex gap-2 pt-1">
                <Link
                  href="/kirish"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-xl border border-slate-300 py-2 text-center text-sm font-semibold text-slate-700"
                >
                  Kirish
                </Link>
                <Link
                  href="/royxatdan-otish"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-xl bg-emerald-700 py-2 text-center text-sm font-semibold text-white"
                >
                  Roʻyxatdan oʻtish
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
