'use client';

import { Activity, Cpu, Database, RefreshCw, Server } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { fetchMonitoringSummary } from '@/lib/api';
import { API_BASE_URL } from '@/lib/seo';
import { MonitoringSummary } from '@/lib/types';

export default function MonitoringPage() {
  const [data, setData] = useState<MonitoringSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const summary = await fetchMonitoringSummary();
      setData(summary);
    } catch (err) {
      setError(
        `Backend API bilan aloqa oʻrnatilmadi (${(err as Error).message}). NestJS server ishlayotganini tekshiring.`,
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    const timer = setInterval(() => {
      void load();
    }, 10000);
    return () => clearInterval(timer);
  }, [load]);

  const metricsUrl = `${API_BASE_URL}/metrics`;
  const swaggerUrl = API_BASE_URL.replace('/api/v1', '/api/docs');

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Tizim Monitoring & Observability
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Real vaqtdagi NestJS API sogʻligi, xotira, kechikish va Prometheus
            metrikalari
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={metricsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Prometheus /metrics
          </a>
          <a
            href={swaggerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
          >
            Swagger /api/docs
          </a>
          <button
            type="button"
            onClick={() => void load()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Yangilash
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
          {error}
        </div>
      )}

      {data && (
        <div className="mt-8 space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-semibold uppercase">API Holati</span>
                <Server className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold uppercase text-emerald-700">
                {data.status}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Uptime: {data.uptimeSeconds} soniya · {data.environment}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-semibold uppercase">Soʻrovlar</span>
                <Activity className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900">
                {data.requests.total}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Oʻrtacha javob: {data.requests.avgLatencyMs} ms · Xatolar:{' '}
                {data.requests.errorRatePercent}%
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-semibold uppercase">Maʼlumotlar bazasi</span>
                <Database className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold uppercase text-slate-900">
                {data.database.mode}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {data.database.dachasCount} dacha · {data.database.bookingsCount}{' '}
                bron
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-semibold uppercase">Xotira (RAM)</span>
                <Cpu className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900">
                {data.memory.rssMb} MB
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Heap: {data.memory.heapUsedMb} / {data.memory.heapTotalMb} MB
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Eng faol API yoʻnalishlari
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                    <th className="py-2.5">Route</th>
                    <th className="py-2.5">Soʻrovlar</th>
                    <th className="py-2.5">Xatolar</th>
                    <th className="py-2.5">Oʻrtacha kechikish</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.topRoutes.map((r) => (
                    <tr key={r.route}>
                      <td className="py-2.5 font-mono text-xs text-slate-800">
                        {r.route}
                      </td>
                      <td className="py-2.5">{r.count}</td>
                      <td className="py-2.5 text-rose-600">{r.errors}</td>
                      <td className="py-2.5">{r.avgDurationMs} ms</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
