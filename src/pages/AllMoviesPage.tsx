import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import { api } from '../lib/api';
import { usePageMeta } from '../lib/usePageMeta';
import type { CountryRecord, MovieRecord } from '../shared/types';
import MovieCard from '../components/MovieCard';
import { EmptyState, ErrorState, MovieGridSkeleton } from '../components/States';

const PAGE_SIZE = 18;

export default function AllMoviesPage() {
  usePageMeta('All Movies', 'Browse and filter highly rated international cinema by country, language, genre, and rating.');

  const [searchParams, setSearchParams] = useSearchParams();
  const [countries, setCountries] = useState<CountryRecord[]>([]);
  const [movies, setMovies] = useState<MovieRecord[]>([]);
  const [availableLanguages, setAvailableLanguages] = useState<string[]>([]);
  const [availableGenres, setAvailableGenres] = useState<string[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dataMode, setDataMode] = useState<'live' | 'curated'>('curated');

  const country = searchParams.get('country') || 'all';
  const language = searchParams.get('language') || 'all';
  const genre = searchParams.get('genre') || 'all';
  const sort = searchParams.get('sort') || 'rating';
  const minRating = searchParams.get('minRating') ? Number(searchParams.get('minRating')) : 8.0;

  useEffect(() => {
    api.getCountries().then((r) => setCountries(r.countries)).catch(() => {});
  }, []);

  const fetchPage = useCallback(
    async (pageNum: number, append: boolean) => {
      if (append) setLoadingMore(true);
      else setLoading(true);
      setError(null);

      try {
        const res = await api.getMovies({
          country,
          language,
          genre,
          sort,
          minRating,
          page: pageNum,
          limit: PAGE_SIZE,
        });
        setAvailableLanguages(res.availableLanguages);
        setAvailableGenres(res.availableGenres);
        setTotal(res.total);
        setPage(res.page);
        setTotalPages(res.totalPages);
        setDataMode(res.dataMode);
        setMovies((prev) => (append ? [...prev, ...res.movies] : res.movies));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load movies.');
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [country, language, genre, sort, minRating],
  );

  useEffect(() => {
    fetchPage(1, false);
  }, [fetchPage]);

  const setFilter = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all') next.delete(key);
    else next.set(key, value);
    setSearchParams(next, { replace: true });
  };

  const resetAll = () => setSearchParams({}, { replace: true });

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
      <div className="max-w-2xl mb-10">
        <p className="text-xs tracking-[0.22em] uppercase text-[#E8C77E] font-medium mb-3">
          Curated Collection
        </p>
        <h1 className="font-display text-4xl sm:text-5xl text-[#F5F3EC] tracking-tight">
          Highly Rated World Cinema
        </h1>
        <p className="mt-3 text-base text-[#A7B2AE] leading-relaxed">
          Filter acclaimed films across borders, native languages, and genres. Default threshold is
          8.0/10 and above.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="p-4 sm:p-5 rounded-sm bg-[#092A27] border border-[#F5F3EC]/10 mb-8 flex flex-wrap items-end gap-4">
        <label className="flex flex-col gap-1.5 text-xs text-[#A7B2AE] min-w-[150px] flex-1">
          <span>Country</span>
          <select
            value={country}
            onChange={(e) => setFilter('country', e.target.value)}
            className="px-3 py-2 text-sm rounded-sm bg-[#071A19] border border-[#D6AD55]/25 text-[#F5F3EC] focus:outline-none focus:border-[#D6AD55]"
          >
            <option value="all">All Countries</option>
            {countries.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-xs text-[#A7B2AE] min-w-[150px] flex-1">
          <span>Language</span>
          <select
            value={language}
            onChange={(e) => setFilter('language', e.target.value)}
            className="px-3 py-2 text-sm rounded-sm bg-[#071A19] border border-[#D6AD55]/25 text-[#F5F3EC] focus:outline-none focus:border-[#D6AD55]"
          >
            <option value="all">All Languages</option>
            {availableLanguages.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-xs text-[#A7B2AE] min-w-[140px] flex-1">
          <span>Genre</span>
          <select
            value={genre}
            onChange={(e) => setFilter('genre', e.target.value)}
            className="px-3 py-2 text-sm rounded-sm bg-[#071A19] border border-[#D6AD55]/25 text-[#F5F3EC] focus:outline-none focus:border-[#D6AD55]"
          >
            <option value="all">All Genres</option>
            {availableGenres.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-xs text-[#A7B2AE] min-w-[120px]">
          <span>Min Rating</span>
          <select
            value={minRating}
            onChange={(e) => setFilter('minRating', e.target.value)}
            className="px-3 py-2 text-sm rounded-sm bg-[#071A19] border border-[#D6AD55]/25 text-[#F5F3EC] tabular-nums focus:outline-none focus:border-[#D6AD55]"
          >
            <option value="8.5">8.5+</option>
            <option value="8.2">8.2+</option>
            <option value="8">8.0+</option>
            <option value="7.5">7.5+</option>
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-xs text-[#A7B2AE] min-w-[140px]">
          <span>Sort By</span>
          <select
            value={sort}
            onChange={(e) => setFilter('sort', e.target.value)}
            className="px-3 py-2 text-sm rounded-sm bg-[#071A19] border border-[#D6AD55]/25 text-[#F5F3EC] focus:outline-none focus:border-[#D6AD55]"
          >
            <option value="rating">Highest Rated</option>
            <option value="year">Release Year</option>
            <option value="popularity">Popularity</option>
            <option value="title">Title (A–Z)</option>
          </select>
        </label>

        <button
          type="button"
          onClick={resetAll}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-sm border border-[#D6AD55]/35 text-[#E8C77E] hover:bg-[#D6AD55]/10 transition-colors h-[38px]"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>

      {loading ? (
        <MovieGridSkeleton count={12} />
      ) : error ? (
        <ErrorState message={error} onRetry={() => fetchPage(1, false)} />
      ) : movies.length === 0 ? (
        <EmptyState
          message="No highly rated movies are currently available for this selection. Try another language or country."
          onReset={resetAll}
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-6 text-xs text-[#A7B2AE]">
            <span className="tabular-nums">
              Showing {movies.length} of {total} eligible {total === 1 ? 'film' : 'films'}
            </span>
            <span>
              {dataMode === 'live'
                ? 'Source: Live TMDB Rating'
                : 'Source: Curated Reference (TMDB-scale)'}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-5">
            {movies.map((m) => (
              <MovieCard key={m.id} movie={m} />
            ))}
          </div>

          {page < totalPages && (
            <div className="mt-12 text-center">
              <button
                type="button"
                disabled={loadingMore}
                onClick={() => fetchPage(page + 1, true)}
                className="px-8 py-3 text-sm font-semibold rounded-sm border border-[#D6AD55]/55 text-[#E8C77E] hover:bg-[#D6AD55] hover:text-[#071A19] transition-colors disabled:opacity-60"
              >
                {loadingMore ? 'Loading more films...' : 'Load More Movies'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
