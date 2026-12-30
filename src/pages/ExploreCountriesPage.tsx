import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search, Shuffle } from 'lucide-react';
import { api } from '../lib/api';
import { usePageMeta } from '../lib/usePageMeta';
import type { CountryRecord } from '../shared/types';
import { ErrorState, LoadingState } from '../components/States';

const REGIONS = ['All Regions', 'Asia', 'Europe', 'Americas', 'Middle East'] as const;

export default function ExploreCountriesPage() {
  usePageMeta('Explore Countries', 'Browse every cinema nation featured in the Cinedeon global movie atlas.');

  const [countries, setCountries] = useState<CountryRecord[]>([]);
  const [region, setRegion] = useState<string>('All Regions');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getCountries();
      setCountries(res.countries);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load countries.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return countries.filter((c) => {
      if (region !== 'All Regions' && c.region !== region) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        (c.availableLanguages || []).some((l) => l.toLowerCase().includes(q)) ||
        c.tagline.toLowerCase().includes(q)
      );
    });
  }, [countries, region, query]);

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
      <div className="max-w-2xl mb-10">
        <p className="text-xs tracking-[0.22em] uppercase text-[#E8C77E] font-medium mb-3">
          Global Atlas
        </p>
        <h1 className="font-display text-4xl sm:text-5xl text-[#F5F3EC] tracking-tight">
          Explore Cinema by Country
        </h1>
        <p className="mt-3 text-base text-[#A7B2AE] leading-relaxed">
          Select any film-making nation to uncover its signature voices, native languages, and
          highest-rated stories.
        </p>
      </div>

      {/* Filters toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-8 border-b border-[#F5F3EC]/10 mb-10">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {REGIONS.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRegion(r)}
              className={`px-4 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
                region === r
                  ? 'bg-[#D6AD55] text-[#071A19] font-semibold'
                  : 'bg-[#092A27] text-[#A7B2AE] hover:text-[#F5F3EC] border border-[#F5F3EC]/8'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#D6AD55] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter countries or languages..."
            aria-label="Filter countries or languages"
            className="w-full pl-9 pr-4 py-2 text-sm rounded-sm bg-[#092A27] border border-[#D6AD55]/25 text-[#F5F3EC] placeholder:text-[#A7B2AE]/70 focus:outline-none focus:border-[#D6AD55]"
          />
        </div>
      </div>

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : filtered.length === 0 ? (
        <p className="py-12 text-center text-sm text-[#A7B2AE]">
          No countries matched &ldquo;{query}&rdquo;. Try clearing your search.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((country) => (
            <article
              key={country.id}
              className="group rounded-sm overflow-hidden bg-[#092A27] border border-[#F5F3EC]/10 hover:border-[#D6AD55]/55 transition-all flex flex-col justify-between"
            >
              <div className="relative h-36 overflow-hidden">
                <img
                  src={country.bannerImage}
                  alt={`${country.name} cinema banner`}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#092A27] via-[#092A27]/45 to-transparent" />
                <div className="absolute bottom-3 left-5 right-5 flex items-end justify-between">
                  <h2 className="font-display text-2xl text-[#F5F3EC] flex items-center gap-2">
                    <span aria-hidden="true">{country.flag}</span>
                    <span>{country.name}</span>
                  </h2>
                  <span className="text-xs text-[#E8C77E] tabular-nums">
                    {country.movieCount ?? 0} films
                  </span>
                </div>
              </div>

              <div className="p-5 flex flex-col flex-1 justify-between gap-5">
                <div>
                  <p className="text-xs text-[#A7B2AE] leading-relaxed">{country.tagline}</p>
                  {country.availableLanguages && country.availableLanguages.length > 0 && (
                    <p className="mt-3 text-xs text-[#F5F3EC]/80">
                      <span className="text-[#A7B2AE]">Languages: </span>
                      {country.availableLanguages.join(' · ')}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#F5F3EC]/8">
                  <Link
                    to={`/country/${country.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#E8C77E] hover:text-[#F5F3EC] transition-colors"
                  >
                    Explore Movies
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to={`/quick-spin?country=${country.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A7B2AE] hover:text-[#E8C77E] transition-colors"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    Spin
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
