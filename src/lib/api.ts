import type {
  AdminStats,
  AppConfig,
  CountryDetailResponse,
  CountryRecord,
  DataMode,
  LanguageSummary,
  MovieListResponse,
  MovieRecord,
  SearchResponse,
  SpinRequest,
  SpinResponse,
} from '../shared/types';

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  });
  if (!res.ok) {
    let errMsg = `Request failed (${res.status})`;
    try {
      const payload = await res.json();
      if (payload?.error) errMsg = payload.error;
    } catch {
      // ignore non-json error body
    }
    throw new Error(errMsg);
  }
  return res.json() as Promise<T>;
}

export const api = {
  getConfig: () => requestJson<AppConfig>('/api/config'),

  getCountries: () =>
    requestJson<{ countries: CountryRecord[]; dataMode: DataMode; config: AppConfig }>('/api/countries'),

  getCountryDetail: (
    slug: string,
    params: { language?: string; genre?: string; sort?: string; minRating?: number; minVotes?: number } = {},
  ) => {
    const qs = new URLSearchParams();
    if (params.language && params.language !== 'all') qs.set('language', params.language);
    if (params.genre && params.genre !== 'all') qs.set('genre', params.genre);
    if (params.sort) qs.set('sort', params.sort);
    if (params.minRating !== undefined) qs.set('minRating', String(params.minRating));
    if (params.minVotes !== undefined) qs.set('minVotes', String(params.minVotes));
    const qStr = qs.toString();
    return requestJson<CountryDetailResponse>(`/api/countries/${encodeURIComponent(slug)}${qStr ? `?${qStr}` : ''}`);
  },

  getLanguages: () =>
    requestJson<{ languages: LanguageSummary[]; dataMode: DataMode; config: AppConfig }>('/api/languages'),

  getMovies: (params: {
    country?: string;
    language?: string;
    genre?: string;
    sort?: string;
    q?: string;
    minRating?: number;
    minVotes?: number;
    page?: number;
    limit?: number;
  } = {}) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== '' && v !== 'all') {
        qs.set(k, String(v));
      }
    }
    const qStr = qs.toString();
    return requestJson<MovieListResponse>(`/api/movies${qStr ? `?${qStr}` : ''}`);
  },

  getMovieDetail: (idOrSlug: string, region = 'US') =>
    requestJson<{
      movie: MovieRecord;
      similar: MovieRecord[];
      countries: CountryRecord[];
      config: AppConfig;
    }>(`/api/movies/${encodeURIComponent(idOrSlug)}?region=${encodeURIComponent(region)}`),

  spin: (body: SpinRequest) =>
    requestJson<SpinResponse>('/api/spin', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  search: (q: string) => requestJson<SearchResponse>(`/api/search?q=${encodeURIComponent(q)}`),

  submitContact: (data: { name: string; email: string; subject: string; message: string }) =>
    requestJson<{ success: boolean; id: string }>('/api/contact', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  adminLogin: (passcode: string) =>
    requestJson<{ token: string; expiresInSeconds: number }>('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ passcode }),
    }),

  getAdminStats: (token: string) =>
    requestJson<AdminStats>('/api/admin/stats', {
      headers: { Authorization: `Bearer ${token}` },
    }),

  updateAdminConfig: (token: string, payload: { minRating?: number; minVoteCount?: number }) =>
    requestJson<{ config: AppConfig }>('/api/admin/config', {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }),
};
