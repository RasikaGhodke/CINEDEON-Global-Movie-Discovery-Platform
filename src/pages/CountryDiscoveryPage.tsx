import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, RotateCcw, Shuffle } from 'lucide-react';
import { api } from '../lib/api';
import { usePageMeta } from '../lib/usePageMeta';
import type { CountryDetailResponse } from '../shared/types';
import MovieCard from '../components/MovieCard';
import { EmptyState, ErrorState, MovieGridSkeleton } from '../components/States';

export default function CountryDiscoveryPage() {
  const { slug = '' } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const [language, setLanguage] = useState(searchParams.get('language') || 'all');
  const [genre, setGenre] = useState(searchParams.get('genre') || 'all');
  const [sort, setSort] = useState(searchParams.get('sort') || 'rating');
  const [minRating, setMinRating] = useState<number>(
    searchParams.get('minRating') ? Number(searchParams.get('minRating')) : 8.0,
  );
  const [data, setData] = useState<CountryDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  usePageMeta(
    data ? `${data.country.name} Cinema` : 'Country Discovery',
    data ? data.country.cinemaIntro : 'Explore highly rated cinema by country and language on Cinedeon.',
  );

  // Sync URL state when slug changes
  useEffect(() => {
    setLanguage(searchParams.get('language') || 'all');
    setGenre(searchParams.get('genre') || 'all');
    setSort(searchParams.get('sort') || 'rating');
  }, [slug, searchParams]);

  const fetchDetail = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.getCountryDetail(slug, {
        language,
        genre,
        sort,
        minRating,
      });
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load this country.');
    } finally {
      setLoading(false);
    }
  }, [slug, language, genre, sort, minRating]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const updateLanguage = (val: string) => {
    setLanguage(val);
    const next = new URLSearchParams(searchParams);
    if (val === 'all') next.delete('language');
    else next.set('language', val);
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    setLanguage('all');
    setGenre('all');
    setSort('rating');
    setMinRating(data?.config.minRating ?? 8.0);
    setSearchParams({}, { replace: true });
  };

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
        <ErrorState message={error} onRetry={fetchDetail} />
        <div className="mt-8 text-center">
          <Link to="/explore" className="text-sm text-[#E8C77E] hover:underline">
            &larr; Return to Explore Countries
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Country Cinema Banner */}
      <section className="relative overflow-hidden border-b border-[#D6AD55]/18 bg-[#092A27]">
        {data?.country.bannerImage && (
          <img
            src={data.country.bannerImage}
            alt={`${data.country.name} cinema banner`}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-40"
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(100deg, rgba(7,26,25,0.96) 0%, rgba(7,26,25,0.82) 55%, rgba(7,26,25,0.58) 100%)',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 py-14 sm:py-20">
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-xs tracking-wider uppercase text-[#E8C77E] hover:text-[#F5F3EC] mb-6"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Countries
          </Link>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-2xl">
              <div className="flex items-center gap-4">
                <span className="text-5xl leading-none" aria-hidden="true">
                  {data?.country.flag || '🌍'}
                </span>
                <div>
                  <p className="text-xs tracking-[0.2em] uppercase text-[#E8C77E]">
                    {data?.country.region || 'World Cinema'}
                  </p>
                  <h1 className="font-display text-4xl sm:text-5xl text-[#F5F3EC] tracking-tight">
                    {data?.country.name || 'Loading...'}
                  </h1>
                </div>
              </div>
              <p className="mt-5 text-sm sm:text-base text-[#F5F3EC]/82 leading-relaxed">
                {data?.country.cinemaIntro || 'Discovering extraordinary stories...'}
              </p>
              {data && (
                <p className="mt-4 text-xs text-[#A7B2AE] tabular-nums">
                  {data.movieCount} catalog {data.movieCount === 1 ? 'film' : 'films'}
                  <span aria-hidden="true"> &middot; </span>
                  {data.availableLanguages.length}{' '}
                  {data.availableLanguages.length === 1 ? 'language' : 'languages'}
                  <span aria-hidden="true"> &middot; </span>
                  {data.dataMode === 'live' ? 'TMDB Live Data' : 'Curated Demonstration Mode'}
                </p>
              )}
            </div>

            {data && (
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  to={`/quick-spin?country=${data.country.slug}${
                    language !== 'all' ? `&language=${encodeURIComponent(language)}` : ''
                  }`}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-[#D6AD55] text-[#071A19] text-sm font-semibold hover:bg-[#E8C77E] transition-colors whitespace-nowrap"
                >
                  <Shuffle className="w-4 h-4" />
                  Quick Spin {data.country.name}
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Filters derived from actual movie metadata */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-10">
        {data && data.availableLanguages.length > 0 && (
          <div className="mb-6">
            <p className="text-[11px] uppercase tracking-widest text-[#A7B2AE] mb-2.5">
              Filter by Language
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => updateLanguage('all')}
                className={`px-3.5 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap ${
                  language === 'all'
                    ? 'bg-[#D6AD55] text-[#071A19] font-semibold'
                    : 'bg-[#092A27] text-[#F5F3EC]/85 border border-[#F5F3EC]/12 hover:border-[#D6AD55]/50'
                }`}
              >
                All Languages
              </button>
              {data.availableLanguages.map((lang) => (
                <button
                  key={lang.name}
                  type="button"
                  onClick={() => updateLanguage(lang.name)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap ${
                    language === lang.name
                      ? 'bg-[#D6AD55] text-[#071A19] font-semibold'
                      : 'bg-[#092A27] text-[#F5F3EC]/85 border border-[#F5F3EC]/12 hover:border-[#D6AD55]/50'
                  }`}
                >
                  {lang.name}{' '}
                  <span className="opacity-70 tabular-nums">({lang.count})</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-[#F5F3EC]/10 mb-8">
          <div className="flex flex-wrap items-center gap-3">
            <label className="text-xs text-[#A7B2AE] flex items-center gap-2">
              <span>Genre</span>
              <select
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                className="px-3 py-2 text-xs rounded-sm bg-[#092A27] border border-[#D6AD55]/25 text-[#F5F3EC] focus:outline-none focus:border-[#D6AD55]"
              >
                <option value="all">All Genres</option>
                {(data?.topGenres || []).map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-xs text-[#A7B2AE] flex items-center gap-2">
              <span>Sort</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="px-3 py-2 text-xs rounded-sm bg-[#092A27] border border-[#D6AD55]/25 text-[#F5F3EC] focus:outline-none focus:border-[#D6AD55]"
              >
                <option value="rating">Highest Rated</option>
                <option value="year">Latest Releases</option>
                <option value="popularity">Popular Movies</option>
                <option value="title">Title (A–Z)</option>
              </select>
            </label>

            <label className="text-xs text-[#A7B2AE] flex items-center gap-2">
              <span>Min Rating</span>
              <select
                value={minRating}
                onChange={(e) => setMinRating(Number(e.target.value))}
                className="px-3 py-2 text-xs rounded-sm bg-[#092A27] border border-[#D6AD55]/25 text-[#F5F3EC] tabular-nums focus:outline-none focus:border-[#D6AD55]"
              >
                <option value={8.5}>8.5+</option>
                <option value={8.2}>8.2+</option>
                <option value={8.0}>8.0+ (Default)</option>
                <option value={7.5}>7.5+</option>
                <option value={0}>Any Rating</option>
              </select>
            </label>
          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E8C77E] hover:text-[#F5F3EC] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Filters
          </button>
        </div>

        {/* Results */}
        {loading ? (
          <MovieGridSkeleton count={10} />
        ) : !data || data.movies.length === 0 ? (
          <EmptyState
            message="No highly rated movies are currently available for this selection. Try another language or country."
            onReset={resetFilters}
            actionLabel="Try Quick Spin"
            actionTo="/quick-spin"
          />
        ) : (
          <>
            <p className="text-xs text-[#A7B2AE] mb-6 tabular-nums">
              Showing {data.totalMatching} eligible{' '}
              {data.totalMatching === 1 ? 'film' : 'films'}
              {language !== 'all' ? ` in ${language}` : ''}
              {genre !== 'all' ? ` · ${genre}` : ''}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-5">
              {data.movies.map((movie) => (
                <MovieCard key={movie.id} movie={movie} />
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
