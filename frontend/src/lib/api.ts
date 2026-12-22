import { FALLBACK_DACHAS } from './fallback-data';
import { API_BASE_URL } from './seo';
import {
  BookingRecord,
  DachaDetail,
  DachaSummary,
  MonitoringSummary,
  UserProfile,
} from './types';

export interface AuthTokensResponse {
  user: UserProfile;
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: string;
}

const ACCESS_KEY = 'onlayndacha_access_token';
const REFRESH_KEY = 'onlayndacha_refresh_token';

export function getStoredTokens() {
  if (typeof window === 'undefined') {
    return { accessToken: null, refreshToken: null };
  }
  return {
    accessToken: window.localStorage.getItem(ACCESS_KEY),
    refreshToken: window.localStorage.getItem(REFRESH_KEY),
  };
}

export function setStoredTokens(accessToken: string, refreshToken: string) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(ACCESS_KEY, accessToken);
  window.localStorage.setItem(REFRESH_KEY, refreshToken);
}

export function clearStoredTokens() {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(ACCESS_KEY);
  window.localStorage.removeItem(REFRESH_KEY);
}

async function refreshAccessToken(): Promise<string | null> {
  const { refreshToken } = getStoredTokens();
  if (!refreshToken) return null;

  try {
    const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) {
      clearStoredTokens();
      return null;
    }
    const data = (await res.json()) as AuthTokensResponse;
    setStoredTokens(data.accessToken, data.refreshToken);
    return data.accessToken;
  } catch {
    return null;
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { auth?: boolean } = {},
): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }

  if (options.auth) {
    const { accessToken } = getStoredTokens();
    if (accessToken) {
      headers.set('Authorization', `Bearer ${accessToken}`);
    }
  }

  let res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 401 && options.auth) {
    const newAccessToken = await refreshAccessToken();
    if (newAccessToken) {
      headers.set('Authorization', `Bearer ${newAccessToken}`);
      res = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers,
      });
    }
  }

  if (!res.ok) {
    let message = 'Kutilmagan xatolik yuz berdi';
    try {
      const errBody = await res.json();
      message = Array.isArray(errBody.message)
        ? errBody.message.join(', ')
        : errBody.message || message;
    } catch {
      // ignore json parse error
    }
    throw new Error(message);
  }

  return res.json() as Promise<T>;
}

export async function fetchDachas(params?: {
  q?: string;
  region?: string;
  guests?: number;
  maxPrice?: number;
  featured?: boolean;
  sortBy?: string;
  limit?: number;
}): Promise<{ items: DachaSummary[]; meta: { total: number; page: number; limit: number; totalPages: number } }> {
  const qs = new URLSearchParams();
  if (params?.q) qs.set('q', params.q);
  if (params?.region) qs.set('region', params.region);
  if (params?.guests) qs.set('guests', String(params.guests));
  if (params?.maxPrice) qs.set('maxPrice', String(params.maxPrice));
  if (params?.featured) qs.set('featured', 'true');
  if (params?.sortBy) qs.set('sortBy', params.sortBy);
  if (params?.limit) qs.set('limit', String(params.limit));

  const query = qs.toString();
  try {
    const res = await fetch(`${API_BASE_URL}/dachas${query ? `?${query}` : ''}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) throw new Error('Backend unavailable');
    return await res.json();
  } catch {
    let filtered = [...FALLBACK_DACHAS];
    if (params?.q) {
      const needle = params.q.toLowerCase();
      filtered = filtered.filter(
        (d) =>
          d.title.toLowerCase().includes(needle) ||
          d.district.toLowerCase().includes(needle) ||
          d.region.toLowerCase().includes(needle),
      );
    }
    if (params?.region) {
      const reg = params.region.toLowerCase();
      filtered = filtered.filter(
        (d) =>
          d.district.toLowerCase().includes(reg) ||
          d.region.toLowerCase().includes(reg),
      );
    }
    if (params?.guests) {
      filtered = filtered.filter((d) => d.maxGuests >= params.guests!);
    }
    if (params?.maxPrice) {
      filtered = filtered.filter((d) => d.pricePerNight <= params.maxPrice!);
    }
    if (params?.featured) {
      filtered = filtered.filter((d) => d.isFeatured);
    }
    return {
      items: filtered,
      meta: { total: filtered.length, page: 1, limit: 12, totalPages: 1 },
    };
  }
}

export async function fetchDachaBySlug(slug: string): Promise<DachaDetail | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/dachas/${slug}`, {
      cache: 'no-store',
    });
    if (!res.ok) throw new Error('Not found');
    return await res.json();
  } catch {
    const fallback = FALLBACK_DACHAS.find((d) => d.slug === slug);
    if (!fallback) return null;
    return {
      ...fallback,
      owner: {
        id: 'usr-owner-001',
        fullName: 'Sardorbek Tursunov',
        phone: '+998909876543',
      },
      reviews: [],
      bookedRanges: [],
    };
  }
}

export async function fetchMonitoringSummary(): Promise<MonitoringSummary> {
  return apiFetch<MonitoringSummary>('/monitoring/summary', {
    cache: 'no-store',
  });
}

export async function fetchMyBookings(): Promise<BookingRecord[]> {
  return apiFetch<BookingRecord[]>('/bookings/my', {
    auth: true,
    cache: 'no-store',
  });
}

export async function fetchIncomingBookings(): Promise<BookingRecord[]> {
  return apiFetch<BookingRecord[]>('/bookings/incoming', {
    auth: true,
    cache: 'no-store',
  });
}
