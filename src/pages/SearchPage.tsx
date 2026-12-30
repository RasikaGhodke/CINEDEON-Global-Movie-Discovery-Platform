import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Search as SearchIcon, X } from 'lucide-react';
import { api } from '../lib/api';
import { usePageMeta } from '../lib/usePageMeta';
import type { SearchResponse } from '../shared/types';
import MovieCard from '../components/MovieCard';
import { EmptyState, ErrorState, MovieGridSkeleton } from '../components/States';

const SUGGESTIONS = ['Japan', 'Tamil', 'Kurosawa', 'Parasite', 'Italian', 'Thriller', 'Malayalam', 'French'];

export default function SearchPage() {
  usePageMeta('Search Cinema', 'Search Cinedeon by movie title, original title, country, language, genre, or director.');

  const [searchParams, setSearchParams] = useSearchParams();
  const initialQ = searchParams.get('q') || '';
  const [input, setInput] = useState(initialQ);
  const [results, setResults] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const trimmed = input.trim();
    if (!trimmed) {
      setResults(null);
      setLoading(false);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      const next = new URLSearchParams(searchParams);
      next.set('q', trimmed);
      setSearchParams(next, { replace: true });
      try {
        const res = await api.search(trimmed);
        setResults(res);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to search right now.');
      } finally {
        setLoading(false);
      }
    }, 240);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input]);

  const hasResults = Boolean(
    results && (results.movies.length > 0 || results.countries.length > 0 || results.languages.length > 0),
  );

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
      <div className="max-w-2xl mb-10">
        <p className="text-xs tracking-[0.22em] uppercase text-[#E8C77E] font-medium mb-3">
          Global Discovery Search
        </p>
        <h1 className="font-display text-4xl sm:text-5xl text-[#F5F3EC] tracking-tight">
          Search Cinema
        </h1>
        <p className="mt-3 text-base text-[#A7B2AE]">
          Find films by English or original title, director, country, language, or genre.
        </p>
      </div>

      {/* Search Input */}
      <div className="relative max-w-2xl mb-6">
        <SearchIcon className="w-5 h-5 text-[#D6AD55] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={input}
          autoFocus
          onChange={(e) => setInput(e.target.value)}
          placeholder="Search movies, countries, languages..."
          aria-label="Search movies, countries, languages"
          className="w-full pl-12 pr-11 py-4 text-base rounded-sm bg-[#092A27] border border-[#D6AD55]/35 text-[#F5F3EC] placeholder:text-[#A7B2AE]/70 focus:outline-none focus:border-[#D6AD55]"
        />
        {input && (
          <button
            type="button"
            onClick={() => {
              setInput('');
              setSearchParams({}, { replace: true });
            }}
            aria-label="Clear search"
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#A7B2AE] hover:text-[#F5F3EC]"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Suggestions */}
      <div className="flex flex-wrap items-center gap-2 mb-12">
        <span className="text-xs text-[#A7B2AE] mr-1">Try:</span>
        {SUGGESTIONS.map((term) => (
          <button
            key={term}
            type="button"
            onClick={() => setInput(term)}
            className="px-3 py-1.5 text-xs rounded-sm bg-[#092A27] border border-[#F5F3EC]/10 text-[#F5F3EC]/85 hover:border-[#D6AD55]/55 hover:text-[#E8C77E] transition-colors"
          >
            {term}
          </button>
        ))}
      </div>

      {loading ? (
        <MovieGridSkeleton count={6} />
      ) : error ? (
        <ErrorState message={error} />
      ) : !input.trim() ? (
        <div className="py-12 border-t border-[#F5F3EC]/10 text-sm text-[#A7B2AE]">
          Start typing above to explore countries, languages, directors, and acclaimed films across
          our global atlas.
        </div>
      ) : !hasResults ? (
        <EmptyState
          title="No movies found"
          message="No movies found. Try another title or country."
          onReset={() => setInput('')}
          actionLabel="Explore World Map"
          actionTo="/"
        />
      ) : (
        <div className="space-y-12">
          {results && results.countries.length > 0 && (
            <section>
              <h2 className="font-display text-2xl text-[#F5F3EC] mb-4">Matching Countries</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {results.countries.map((c) => (
                  <Link
                    key={c.id}
                    to={`/country/${c.slug}`}
                    className="p-4 rounded-sm bg-[#092A27] border border-[#F5F3EC]/10 hover:border-[#D6AD55]/55 flex items-center justify-between gap-3 transition-colors"
                  >
                    <span className="flex items-center gap-3">
                      <span className="text-2xl" aria-hidden="true">{c.flag}</span>
                      <span>
                        <span className="block font-display text-lg text-[#F5F3EC]">{c.name}</span>
                        <span className="block text-xs text-[#A7B2AE] tabular-nums">
                          {c.movieCount ?? 0} films · {c.region}
                        </span>
                      </span>
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#E8C77E]" />
                  </Link>
                ))}
              </div>
            </section>
          )}

          {results && results.languages.length > 0 && (
            <section>
              <h2 className="font-display text-2xl text-[#F5F3EC] mb-4">Matching Languages</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {results.languages.map((lang) => (
                  <Link
                    key={lang.name}
                    to={`/movies?language=${encodeURIComponent(lang.name)}`}
                    className="p-4 rounded-sm bg-[#092A27] border border-[#F5F3EC]/10 hover:border-[#D6AD55]/55 transition-colors flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-display text-lg text-[#F5F3EC]">{lang.name}</p>
                      <p className="text-xs text-[#A7B2AE] tabular-nums">
                        {lang.count} {lang.count === 1 ? 'film' : 'films'}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#E8C77E]" />
                  </Link>
                ))}
              </div>
            </section>
          )}

          {results && results.movies.length > 0 && (
            <section>
              <h2 className="font-display text-2xl text-[#F5F3EC] mb-6 tabular-nums">
                Movies ({results.movies.length})
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-5">
                {results.movies.map((m) => (
                  <MovieCard key={m.id} movie={m} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
