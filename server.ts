import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response, type NextFunction } from 'express';
import { COUNTRIES, CURATED_MOVIES, getCountryBySlugOrIso } from './src/data/catalog.ts';
import type {
  AccessType,
  AdminStats,
  AppConfig,
  CountryRecord,
  DataMode,
  LanguageSummary,
  MovieRecord,
  PosterMotif,
  StreamingOption,
} from './src/shared/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const TMDB_API_KEY = process.env.TMDB_API_KEY?.trim() || '';
const TMDB_READ_TOKEN = process.env.TMDB_READ_TOKEN?.trim() || '';
const HAS_TMDB = Boolean(TMDB_API_KEY || TMDB_READ_TOKEN);
const ADMIN_PASSCODE = process.env.ADMIN_PASSCODE?.trim() || 'cinedeon2026';

// Simple server-side configurable discovery settings
const appSettings = {
  minRating: 8.0,
  minVoteCount: 5000,
  defaultLanguage: 'all',
};

// In-memory TTL cache to reduce external API calls
interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}
const apiCache = new Map<string, CacheEntry<unknown>>();
const CACHE_TTL_MS = 15 * 60 * 1000;

function getCached<T>(key: string): T | null {
  const entry = apiCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    apiCache.delete(key);
    return null;
  }
  return entry.value as T;
}

function setCached<T>(key: string, value: T, ttlMs = CACHE_TTL_MS): void {
  apiCache.set(key, { value, expiresAt: Date.now() + ttlMs });
}

// Active admin tokens (simple HMAC/random session tokens stored in memory)
const adminSessions = new Map<string, number>();

// Stored contact messages in memory (MVP demo store)
const contactMessages: { id: string; name: string; email: string; subject: string; message: string; createdAt: string }[] = [];

function getDataMode(): DataMode {
  return HAS_TMDB ? 'live' : 'curated';
}

function getPublicConfig(): AppConfig {
  const mode = getDataMode();
  return {
    minRating: appSettings.minRating,
    minVoteCount: appSettings.minVoteCount,
    defaultLanguage: appSettings.defaultLanguage,
    dataMode: mode,
    hasTmdbKey: HAS_TMDB,
    ratingProviderLabel: mode === 'live' ? 'TMDB Rating' : 'Curated Reference (TMDB-scale)',
    streamingNotice:
      mode === 'live'
        ? 'Regional streaming links are supplied via TMDB Watch Providers (powered by JustWatch). Always confirm availability on the platform.'
        : 'Viewing information is currently unavailable. Please check your preferred streaming platform.',
  };
}

// Optional TMDB API helper (runs only if TMDB_API_KEY or TMDB_READ_TOKEN is configured server-side)
async function tmdbFetch<T>(endpoint: string, params: Record<string, string> = {}): Promise<T | null> {
  if (!HAS_TMDB) return null;
  const url = new URL(`https://api.themoviedb.org/3${endpoint}`);
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, v);
  }
  if (!TMDB_READ_TOKEN && TMDB_API_KEY) {
    url.searchParams.set('api_key', TMDB_API_KEY);
  }
  const cacheKey = `tmdb:${url.toString()}`;
  const cached = getCached<T>(cacheKey);
  if (cached) return cached;

  try {
    const res = await fetch(url.toString(), {
      headers: TMDB_READ_TOKEN
        ? { Authorization: `Bearer ${TMDB_READ_TOKEN}`, Accept: 'application/json' }
        : { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as T;
    setCached(cacheKey, data);
    return data;
  } catch {
    return null;
  }
}

const MOTIFS: PosterMotif[] = ['horizon', 'lantern', 'coastal', 'arch', 'noir', 'prism', 'reel', 'summit'];
const TONES: MovieRecord['posterTone'][] = ['emerald', 'amber', 'crimson', 'slate', 'teal', 'bronze'];

interface TmdbMovieSummary {
  id: number;
  title: string;
  original_title: string;
  release_date?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  vote_average?: number;
  vote_count?: number;
  popularity?: number;
  original_language?: string;
  genre_ids?: number[];
}

const TMDB_GENRES: Record<number, string> = {
  28: 'Action',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Crime',
  99: 'Documentary',
  18: 'Drama',
  10751: 'Family',
  14: 'Fantasy',
  36: 'History',
  27: 'Horror',
  10402: 'Music',
  9648: 'Mystery',
  10749: 'Romance',
  878: 'Science Fiction',
  53: 'Thriller',
  10752: 'War',
  37: 'Western',
};

const LANG_NAME_MAP: Record<string, string> = {
  en: 'English',
  hi: 'Hindi',
  ta: 'Tamil',
  te: 'Telugu',
  ml: 'Malayalam',
  kn: 'Kannada',
  mr: 'Marathi',
  bn: 'Bengali',
  ja: 'Japanese',
  ko: 'Korean',
  fr: 'French',
  it: 'Italian',
  es: 'Spanish',
  de: 'German',
  fa: 'Persian',
  pt: 'Portuguese',
  sv: 'Swedish',
  zh: 'Mandarin',
  cn: 'Cantonese',
  da: 'Danish',
  pl: 'Polish',
};

function mapTmdbSummary(item: TmdbMovieSummary, countryIso: string): MovieRecord {
  const year = item.release_date ? Number(item.release_date.slice(0, 4)) : 0;
  const cleanSlug = item.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const code = item.original_language || 'en';
  return {
    id: `tmdb-${item.id}`,
    externalId: String(item.id),
    slug: `${cleanSlug}-tmdb-${item.id}`,
    title: item.title,
    originalTitle: item.original_title || item.title,
    releaseYear: year,
    synopsis: item.overview || 'Synopsis unavailable for this title.',
    posterUrl: item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : null,
    backdropUrl: item.backdrop_path ? `https://image.tmdb.org/t/p/w1280${item.backdrop_path}` : null,
    posterMotif: MOTIFS[item.id % MOTIFS.length],
    posterTone: TONES[item.id % TONES.length],
    rating: typeof item.vote_average === 'number' && item.vote_average > 0 ? Number(item.vote_average.toFixed(1)) : null,
    ratingSource: 'TMDB Rating',
    voteCount: item.vote_count ?? 0,
    popularity: item.popularity ?? 0,
    runtimeMinutes: null,
    productionCountries: [countryIso],
    originalLanguage: LANG_NAME_MAP[code] || code.toUpperCase(),
    originalLanguageCode: code,
    spokenLanguages: [LANG_NAME_MAP[code] || code.toUpperCase()],
    genres: (item.genre_ids || []).map((g) => TMDB_GENRES[g]).filter(Boolean),
    director: 'Credits on details page',
    cast: [],
    trailerUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent(`${item.title} ${year || ''} official trailer`)}`,
    availability: [],
    availabilityCheckedAt: null,
    dataSource: 'live',
  };
}

async function getMoviesPool(countryIso?: string): Promise<MovieRecord[]> {
  if (HAS_TMDB && countryIso) {
    const data = await tmdbFetch<{ results: TmdbMovieSummary[] }>('/discover/movie', {
      with_origin_country: countryIso.toUpperCase(),
      'vote_average.gte': String(Math.max(5.0, appSettings.minRating - 1.5)),
      'vote_count.gte': String(Math.min(appSettings.minVoteCount, 300)),
      sort_by: 'vote_average.desc',
      page: '1',
    });
    if (data?.results?.length) {
      return data.results.map((r) => mapTmdbSummary(r, countryIso.toUpperCase()));
    }
  }
  return CURATED_MOVIES;
}

function filterMovies(
  source: MovieRecord[],
  opts: {
    country?: string;
    language?: string;
    genre?: string;
    minRating?: number;
    minVotes?: number;
    q?: string;
    sort?: string;
  },
): MovieRecord[] {
  const countryObj = opts.country && opts.country !== 'all' ? getCountryBySlugOrIso(opts.country) : undefined;
  const minRating = typeof opts.minRating === 'number' && !Number.isNaN(opts.minRating) ? opts.minRating : appSettings.minRating;
  const minVotes = typeof opts.minVotes === 'number' && !Number.isNaN(opts.minVotes) ? opts.minVotes : appSettings.minVoteCount;
  const langNorm = opts.language && opts.language !== 'all' ? opts.language.toLowerCase() : '';
  const genreNorm = opts.genre && opts.genre !== 'all' ? opts.genre.toLowerCase() : '';
  const qNorm = opts.q?.trim().toLowerCase() || '';

  const filtered = source.filter((m) => {
    if (countryObj && !m.productionCountries.includes(countryObj.isoCode)) return false;
    if (langNorm && m.originalLanguage.toLowerCase() !== langNorm && m.originalLanguageCode.toLowerCase() !== langNorm) {
      return false;
    }
    if (genreNorm && !m.genres.some((g) => g.toLowerCase() === genreNorm)) return false;
    if (minRating > 0 && (m.rating === null || m.rating < minRating)) return false;
    if (minVotes > 0 && m.voteCount < minVotes) return false;
    if (qNorm) {
      const countryNames = m.productionCountries
        .map((iso) => getCountryBySlugOrIso(iso)?.name.toLowerCase() || '')
        .join(' ');
      const haystack = [
        m.title,
        m.originalTitle,
        m.director,
        m.originalLanguage,
        m.genres.join(' '),
        countryNames,
        String(m.releaseYear),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(qNorm)) return false;
    }
    return true;
  });

  const sort = opts.sort || 'rating';
  return [...filtered].sort((a, b) => {
    if (sort === 'year') return b.releaseYear - a.releaseYear || (b.rating ?? 0) - (a.rating ?? 0);
    if (sort === 'popularity') return b.popularity - a.popularity || (b.rating ?? 0) - (a.rating ?? 0);
    if (sort === 'title') return a.title.localeCompare(b.title);
    // default highest rated
    return (b.rating ?? 0) - (a.rating ?? 0) || b.voteCount - a.voteCount;
  });
}

function buildEnrichedCountries(movies: MovieRecord[]): CountryRecord[] {
  return COUNTRIES.map((c) => {
    const matching = movies.filter(
      (m) =>
        m.productionCountries.includes(c.isoCode) &&
        (m.rating ?? 0) >= appSettings.minRating &&
        m.voteCount >= appSettings.minVoteCount,
    );
    const langs = Array.from(new Set(matching.map((m) => m.originalLanguage))).sort();
    const genreCounts = new Map<string, number>();
    for (const m of matching) {
      for (const g of m.genres) {
        genreCounts.set(g, (genreCounts.get(g) ?? 0) + 1);
      }
    }
    const topGenres = Array.from(genreCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([g]) => g);

    return {
      ...c,
      movieCount: matching.length,
      availableLanguages: langs,
      topGenres,
    };
  });
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  const expiry = token ? adminSessions.get(token) : undefined;
  if (!expiry || Date.now() > expiry) {
    if (token) adminSessions.delete(token);
    res.status(401).json({ error: 'Authentication required to access admin controls.' });
    return;
  }
  next();
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', dataMode: getDataMode() });
  });

  app.get('/api/config', (_req: Request, res: Response) => {
    res.json(getPublicConfig());
  });

  app.get('/api/countries', (_req: Request, res: Response) => {
    const enriched = buildEnrichedCountries(CURATED_MOVIES);
    res.json({
      countries: enriched,
      dataMode: getDataMode(),
      config: getPublicConfig(),
    });
  });

  app.get('/api/countries/:slug', async (req: Request, res: Response) => {
    const country = getCountryBySlugOrIso(String(req.params.slug || ''));
    if (!country) {
      res.status(404).json({ error: 'Country not found in our atlas.' });
      return;
    }

    const pool = await getMoviesPool(country.isoCode);
    const countryAllMovies = pool.filter((m) => m.productionCountries.includes(country.isoCode));

    const langMap = new Map<string, { name: string; code: string; count: number }>();
    const genreCounts = new Map<string, number>();

    for (const m of countryAllMovies) {
      const existing = langMap.get(m.originalLanguage);
      if (existing) {
        existing.count += 1;
      } else {
        langMap.set(m.originalLanguage, { name: m.originalLanguage, code: m.originalLanguageCode, count: 1 });
      }
      for (const g of m.genres) {
        genreCounts.set(g, (genreCounts.get(g) ?? 0) + 1);
      }
    }

    const minRating = req.query.minRating !== undefined ? Number(req.query.minRating) : appSettings.minRating;
    const minVotes = req.query.minVotes !== undefined ? Number(req.query.minVotes) : appSettings.minVoteCount;
    const language = typeof req.query.language === 'string' ? req.query.language : 'all';
    const genre = typeof req.query.genre === 'string' ? req.query.genre : 'all';
    const sort = typeof req.query.sort === 'string' ? req.query.sort : 'rating';

    const matched = filterMovies(countryAllMovies, {
      country: country.isoCode,
      language,
      genre,
      minRating,
      minVotes,
      sort,
    });

    const availableLanguages = Array.from(langMap.values()).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
    const topGenres = Array.from(genreCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([g]) => g);

    res.json({
      country: {
        ...country,
        movieCount: countryAllMovies.filter((m) => (m.rating ?? 0) >= appSettings.minRating && m.voteCount >= appSettings.minVoteCount).length,
        availableLanguages: availableLanguages.map((l) => l.name),
        topGenres: topGenres.slice(0, 4),
      },
      movieCount: countryAllMovies.length,
      availableLanguages,
      topGenres,
      movies: matched,
      totalMatching: matched.length,
      dataMode: HAS_TMDB && pool !== CURATED_MOVIES ? 'live' : 'curated',
      config: getPublicConfig(),
    });
  });

  app.get('/api/languages', (_req: Request, res: Response) => {
    const langBuckets = new Map<string, LanguageSummary>();
    for (const m of CURATED_MOVIES) {
      if ((m.rating ?? 0) < appSettings.minRating || m.voteCount < appSettings.minVoteCount) continue;
      const existing = langBuckets.get(m.originalLanguage);
      const cNames = m.productionCountries
        .map((iso) => getCountryBySlugOrIso(iso)?.name)
        .filter((x): x is string => Boolean(x));

      if (!existing) {
        langBuckets.set(m.originalLanguage, {
          name: m.originalLanguage,
          code: m.originalLanguageCode,
          movieCount: 1,
          countries: Array.from(new Set(cNames)),
          topRating: m.rating,
          sampleTitles: [m.title],
        });
      } else {
        existing.movieCount += 1;
        existing.countries = Array.from(new Set([...existing.countries, ...cNames]));
        if (m.rating !== null && (existing.topRating === null || m.rating > existing.topRating)) {
          existing.topRating = m.rating;
        }
        if (existing.sampleTitles.length < 3) {
          existing.sampleTitles.push(m.title);
        }
      }
    }

    const languages = Array.from(langBuckets.values()).sort(
      (a, b) => b.movieCount - a.movieCount || a.name.localeCompare(b.name),
    );
    res.json({ languages, dataMode: getDataMode(), config: getPublicConfig() });
  });

  app.get('/api/movies', async (req: Request, res: Response) => {
    const country = typeof req.query.country === 'string' ? req.query.country : 'all';
    const language = typeof req.query.language === 'string' ? req.query.language : 'all';
    const genre = typeof req.query.genre === 'string' ? req.query.genre : 'all';
    const sort = typeof req.query.sort === 'string' ? req.query.sort : 'rating';
    const q = typeof req.query.q === 'string' ? req.query.q : '';
    const minRating = req.query.minRating !== undefined ? Number(req.query.minRating) : appSettings.minRating;
    const minVotes = req.query.minVotes !== undefined ? Number(req.query.minVotes) : appSettings.minVoteCount;
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(48, Math.max(1, Number(req.query.limit) || 18));

    const countryObj = country !== 'all' ? getCountryBySlugOrIso(country) : undefined;
    const pool = await getMoviesPool(countryObj?.isoCode);

    const availableLanguages = Array.from(new Set(pool.map((m) => m.originalLanguage))).sort();
    const availableGenres = Array.from(new Set(pool.flatMap((m) => m.genres))).sort();

    const matched = filterMovies(pool, {
      country,
      language,
      genre,
      minRating,
      minVotes,
      sort,
      q,
    });

    const total = matched.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * limit;
    const paginated = matched.slice(start, start + limit);

    res.json({
      movies: paginated,
      total,
      page: safePage,
      limit,
      totalPages,
      availableLanguages,
      availableGenres,
      dataMode: HAS_TMDB && pool !== CURATED_MOVIES ? 'live' : 'curated',
      config: getPublicConfig(),
    });
  });

  app.get('/api/movies/:idOrSlug', async (req: Request, res: Response) => {
    const raw = String(req.params.idOrSlug || '').trim();
    const region = typeof req.query.region === 'string' ? req.query.region.toUpperCase() : 'US';

    // Handle live TMDB movie detail if prefixed with tmdb-
    const tmdbMatch = raw.match(/tmdb-(\d+)$/);
    if (HAS_TMDB && tmdbMatch) {
      const tmdbId = tmdbMatch[1];
      interface TmdbDetail extends TmdbMovieSummary {
        runtime?: number | null;
        genres?: { id: number; name: string }[];
        production_countries?: { iso_3166_1: string; name: string }[];
        spoken_languages?: { english_name: string; iso_639_1: string }[];
        credits?: {
          cast?: { name: string; character: string }[];
          crew?: { name: string; job: string }[];
        };
        videos?: {
          results?: { site: string; type: string; key: string; official?: boolean }[];
        };
        'watch/providers'?: {
          results?: Record<
            string,
            {
              link?: string;
              flatrate?: { provider_id: number; provider_name: string; logo_path?: string }[];
              rent?: { provider_id: number; provider_name: string; logo_path?: string }[];
              buy?: { provider_id: number; provider_name: string; logo_path?: string }[];
            }
          >;
        };
      }
      const detail = await tmdbFetch<TmdbDetail>(`/movie/${tmdbId}`, {
        append_to_response: 'credits,videos,watch/providers',
      });
      if (detail) {
        const directors = (detail.credits?.crew || [])
          .filter((c) => c.job === 'Director')
          .map((c) => c.name);
        const trailer = (detail.videos?.results || []).find(
          (v) => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser'),
        );
        const regionalProviders = detail['watch/providers']?.results?.[region];
        const availability: StreamingOption[] = [];
        const checkedAt = new Date().toISOString().slice(0, 10);
        const pushList = (
          items: { provider_id: number; provider_name: string; logo_path?: string }[] | undefined,
          accessType: AccessType,
        ) => {
          if (!items || !regionalProviders?.link) return;
          for (const p of items.slice(0, 6)) {
            availability.push({
              providerId: String(p.provider_id),
              providerName: p.provider_name,
              region,
              accessType,
              viewingUrl: regionalProviders.link,
              lastChecked: checkedAt,
              logoPath: p.logo_path ? `https://image.tmdb.org/t/p/w92${p.logo_path}` : undefined,
            });
          }
        };
        pushList(regionalProviders?.flatrate, 'subscription');
        pushList(regionalProviders?.rent, 'rent');
        pushList(regionalProviders?.buy, 'buy');

        const base = mapTmdbSummary(detail, detail.production_countries?.[0]?.iso_3166_1 || 'US');
        const movie: MovieRecord = {
          ...base,
          runtimeMinutes: detail.runtime ?? null,
          genres: (detail.genres || []).map((g) => g.name),
          productionCountries: (detail.production_countries || []).map((c) => c.iso_3166_1),
          spokenLanguages: (detail.spoken_languages || []).map((l) => l.english_name),
          director: directors.length ? directors.join(', ') : 'Unknown',
          cast: (detail.credits?.cast || []).slice(0, 8).map((c) => ({ name: c.name, role: c.character })),
          trailerUrl: trailer ? `https://www.youtube.com/watch?v=${trailer.key}` : base.trailerUrl,
          availability,
          availabilityCheckedAt: availability.length > 0 ? checkedAt : null,
        };
        res.json({
          movie,
          similar: [],
          countries: movie.productionCountries
            .map((iso) => getCountryBySlugOrIso(iso))
            .filter((x): x is CountryRecord => Boolean(x)),
          config: getPublicConfig(),
        });
        return;
      }
    }

    // Lookup in curated catalog by exact slug, id, or trailing numeric id
    const trailingId = raw.split('-').pop() || raw;
    const found = CURATED_MOVIES.find(
      (m) => m.slug === raw || m.id === raw || m.id === trailingId,
    );
    if (!found) {
      res.status(404).json({ error: 'Movie not found in the Cinedeon catalog.' });
      return;
    }

    const similar = CURATED_MOVIES.filter((candidate) => {
      if (candidate.id === found.id) return false;
      const sharedGenre = candidate.genres.some((g) => found.genres.includes(g));
      const sameLang = candidate.originalLanguage === found.originalLanguage;
      const sameCountry = candidate.productionCountries.some((c) => found.productionCountries.includes(c));
      return sharedGenre || sameLang || sameCountry;
    })
      .sort((a, b) => {
        const score = (m: MovieRecord) =>
          (m.originalLanguage === found.originalLanguage ? 3 : 0) +
          (m.productionCountries.some((c) => found.productionCountries.includes(c)) ? 2 : 0) +
          m.genres.filter((g) => found.genres.includes(g)).length;
        return score(b) - score(a) || (b.rating ?? 0) - (a.rating ?? 0);
      })
      .slice(0, 6);

    res.json({
      movie: found,
      similar,
      countries: found.productionCountries
        .map((iso) => getCountryBySlugOrIso(iso))
        .filter((x): x is CountryRecord => Boolean(x)),
      config: getPublicConfig(),
    });
  });

  // Server-side fair random selection for Quick Spin (crypto.randomInt + exclusion memory)
  app.post('/api/spin', async (req: Request, res: Response) => {
    const body = req.body || {};
    const country = typeof body.country === 'string' ? body.country : 'all';
    const language = typeof body.language === 'string' ? body.language : 'all';
    const genre = typeof body.genre === 'string' ? body.genre : 'all';
    const minRating =
      typeof body.minRating === 'number' && !Number.isNaN(body.minRating)
        ? Math.min(9.5, Math.max(5.0, body.minRating))
        : appSettings.minRating;
    const minVotes =
      typeof body.minVotes === 'number' && !Number.isNaN(body.minVotes)
        ? Math.max(0, body.minVotes)
        : appSettings.minVoteCount;
    const excludeIds: string[] = Array.isArray(body.excludeIds)
      ? body.excludeIds.filter((x: unknown): x is string => typeof x === 'string')
      : [];

    const countryObj = country !== 'all' ? getCountryBySlugOrIso(country) : undefined;
    const pool = await getMoviesPool(countryObj?.isoCode);

    const eligible = filterMovies(pool, {
      country,
      language,
      genre,
      minRating,
      minVotes,
      sort: 'rating',
    });

    if (eligible.length === 0) {
      res.json({
        movie: null,
        poolSize: 0,
        resetOccurred: false,
        wheelCandidates: [],
        message: 'No highly rated movies are currently available for this selection. Try another language or country.',
        dataMode: HAS_TMDB && pool !== CURATED_MOVIES ? 'live' : 'curated',
      });
      return;
    }

    let candidates = eligible.filter((m) => !excludeIds.includes(m.id));
    let resetOccurred = false;
    if (candidates.length === 0) {
      candidates = eligible;
      resetOccurred = true;
    }

    const pickedIndex = crypto.randomInt(0, candidates.length);
    const chosen = candidates[pickedIndex];

    // Build wheel segment labels strictly from the actual eligible movie pool
    const shuffled = [...eligible].sort((a, b) => a.title.localeCompare(b.title));
    const wheelCandidates = [
      { id: chosen.id, title: chosen.title, releaseYear: chosen.releaseYear, rating: chosen.rating },
      ...shuffled
        .filter((m) => m.id !== chosen.id)
        .slice(0, 7)
        .map((m) => ({ id: m.id, title: m.title, releaseYear: m.releaseYear, rating: m.rating })),
    ];

    res.json({
      movie: chosen,
      poolSize: eligible.length,
      resetOccurred,
      wheelCandidates,
      dataMode: HAS_TMDB && pool !== CURATED_MOVIES ? 'live' : 'curated',
    });
  });

  app.get('/api/search', (req: Request, res: Response) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (!q) {
      res.json({ query: '', movies: [], countries: [], languages: [], dataMode: getDataMode() });
      return;
    }
    const qLow = q.toLowerCase();

    const matchedCountries = buildEnrichedCountries(CURATED_MOVIES).filter(
      (c) => c.name.toLowerCase().includes(qLow) || c.region.toLowerCase().includes(qLow) || c.isoCode.toLowerCase() === qLow,
    );

    const matchedMovies = filterMovies(CURATED_MOVIES, {
      q,
      minRating: 0,
      minVotes: 0,
      sort: 'rating',
    }).slice(0, 24);

    const langBuckets = new Map<string, { name: string; count: number; sampleCountries: Set<string> }>();
    for (const m of CURATED_MOVIES) {
      if (m.originalLanguage.toLowerCase().includes(qLow)) {
        const entry = langBuckets.get(m.originalLanguage) || {
          name: m.originalLanguage,
          count: 0,
          sampleCountries: new Set<string>(),
        };
        entry.count += 1;
        for (const iso of m.productionCountries) {
          const c = getCountryBySlugOrIso(iso);
          if (c) entry.sampleCountries.add(c.name);
        }
        langBuckets.set(m.originalLanguage, entry);
      }
    }

    res.json({
      query: q,
      movies: matchedMovies,
      countries: matchedCountries,
      languages: Array.from(langBuckets.values()).map((l) => ({
        name: l.name,
        count: l.count,
        sampleCountries: Array.from(l.sampleCountries),
      })),
      dataMode: getDataMode(),
    });
  });

  app.post('/api/contact', (req: Request, res: Response) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
    const subject = typeof req.body?.subject === 'string' ? req.body.subject.trim() : 'General Inquiry';
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

    if (!name || !email || !email.includes('@') || message.length < 10) {
      res.status(400).json({ error: 'Please provide your name, a valid email address, and a message of at least 10 characters.' });
      return;
    }

    const record = {
      id: crypto.randomUUID(),
      name: name.slice(0, 120),
      email: email.slice(0, 160),
      subject: subject.slice(0, 120),
      message: message.slice(0, 2000),
      createdAt: new Date().toISOString(),
    };
    contactMessages.push(record);
    res.status(201).json({ success: true, id: record.id });
  });

  // Protected Admin MVP extension routes
  app.post('/api/admin/login', (req: Request, res: Response) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode || passcode !== ADMIN_PASSCODE) {
      res.status(401).json({ error: 'Invalid administrator passcode.' });
      return;
    }
    const token = crypto.randomBytes(24).toString('hex');
    adminSessions.set(token, Date.now() + 2 * 60 * 60 * 1000);
    res.json({ token, expiresInSeconds: 7200 });
  });

  app.get('/api/admin/stats', requireAdmin, (_req: Request, res: Response) => {
    const ratings = CURATED_MOVIES.map((m) => m.rating).filter((r): r is number => r !== null);
    const avg = ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;
    const languages = new Set(CURATED_MOVIES.map((m) => m.originalLanguage));
    const stats: AdminStats = {
      totalCountries: COUNTRIES.length,
      totalMovies: CURATED_MOVIES.length,
      totalLanguages: languages.size,
      averageRating: Number(avg.toFixed(2)),
      dataMode: getDataMode(),
      hasTmdbKey: HAS_TMDB,
      cacheEntries: apiCache.size,
      contactSubmissions: contactMessages.length,
      config: getPublicConfig(),
    };
    res.json(stats);
  });

  app.patch('/api/admin/config', requireAdmin, (req: Request, res: Response) => {
    const minRating = Number(req.body?.minRating);
    const minVoteCount = Number(req.body?.minVoteCount);
    if (!Number.isNaN(minRating) && minRating >= 5.0 && minRating <= 9.5) {
      appSettings.minRating = Number(minRating.toFixed(1));
    }
    if (!Number.isNaN(minVoteCount) && minVoteCount >= 0 && minVoteCount <= 5000000) {
      appSettings.minVoteCount = Math.round(minVoteCount);
    }
    apiCache.clear();
    res.json({ config: getPublicConfig() });
  });

  // Robots.txt & simple sitemap
  app.get('/robots.txt', (_req: Request, res: Response) => {
    res.type('text/plain').send('User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: /sitemap.xml\n');
  });

  app.get('/sitemap.xml', (req: Request, res: Response) => {
    const origin = `${req.protocol}://${req.get('host')}`;
    const staticPaths = ['/', '/explore', '/movies', '/languages', '/quick-spin', '/where-to-watch', '/about', '/contact', '/privacy', '/terms'];
    const urls = [
      ...staticPaths.map((p) => `${origin}${p}`),
      ...COUNTRIES.map((c) => `${origin}/country/${c.slug}`),
      ...CURATED_MOVIES.slice(0, 60).map((m) => `${origin}/movie/${m.slug}`),
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map((u) => `  <url><loc>${u}</loc></url>`)
      .join('\n')}\n</urlset>`;
    res.type('application/xml').send(xml);
  });

  // Serve Vite in dev or built dist in production
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Cinedeon server running on http://0.0.0.0:${PORT} (${getDataMode()} mode)`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Cinedeon server:', err);
  process.exit(1);
});
