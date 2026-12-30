import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Compass, Globe2, Search, Shuffle } from 'lucide-react';
import { motion } from 'framer-motion';
import { api } from '../lib/api';
import { CINEDEON_ASSETS } from '../lib/assets';
import { usePageMeta } from '../lib/usePageMeta';
import type { CountryRecord, DataMode, LanguageSummary, MovieRecord } from '../shared/types';
import WorldMap from '../components/WorldMap';
import MovieCard from '../components/MovieCard';
import { ErrorState, MovieGridSkeleton } from '../components/States';

const STEPS = [
  {
    num: '01',
    title: 'Explore',
    body: 'Glide across our interactive world map or search by country to uncover vibrant cinema traditions.',
  },
  {
    num: '02',
    title: 'Select',
    body: 'Refine by original language, genre, or configurable rating threshold tailored to your evening.',
  },
  {
    num: '03',
    title: 'Discover',
    body: 'Browse curated, highly rated films or let Quick Spin choose one unforgettable title fairly.',
  },
  {
    num: '04',
    title: 'Watch',
    body: 'Inspect cast, trailer, and honest legal viewing pointers so you go straight from curiosity to cinema.',
  },
];

export default function HomePage() {
  usePageMeta(
    "Cinedeon — Discover the World's Greatest Stories",
    'Travel across borders through the magic of cinema. Explore movies on our interactive world map and spin Quick Spin roulette.',
  );

  const navigate = useNavigate();
  const [countries, setCountries] = useState<CountryRecord[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<CountryRecord | null>(null);
  const [highlights, setHighlights] = useState<MovieRecord[]>([]);
  const [languages, setLanguages] = useState<LanguageSummary[]>([]);
  const [dataMode, setDataMode] = useState<DataMode>('curated');
  const [countryQuery, setCountryQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [cRes, mRes, lRes] = await Promise.all([
        api.getCountries(),
        api.getMovies({ limit: 6, sort: 'rating' }),
        api.getLanguages(),
      ]);
      setCountries(cRes.countries);
      setDataMode(cRes.dataMode);
      const india = cRes.countries.find((c) => c.slug === 'india') || cRes.countries[0] || null;
      setSelectedCountry(india);
      setHighlights(mRes.movies);
      setLanguages(lRes.languages.slice(0, 8));
    } catch (err) {
      setError(err instanceof Error ? err.message : "We're having trouble connecting to our movie database.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredCountries = useMemo(() => {
    const q = countryQuery.trim().toLowerCase();
    if (!q) return countries;
    return countries.filter(
      (c) => c.name.toLowerCase().includes(q) || c.region.toLowerCase().includes(q),
    );
  }, [countries, countryQuery]);

  const featuredDestinations = useMemo(
    () => countries.filter((c) => c.featured).slice(0, 6),
    [countries],
  );

  const handleSelectCountryFromSearch = (country: CountryRecord) => {
    setSelectedCountry(country);
    setCountryQuery(country.name);
    setShowDropdown(false);
  };

  const scrollToMap = () => {
    const el = document.getElementById('world-map');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="w-full">
      {/* 1. Full-Width Cinematic Hero */}
      <section className="relative w-full min-h-[76vh] lg:min-h-[82vh] flex items-center overflow-hidden border-b border-[#D6AD55]/14">
        <img
          src={CINEDEON_ASSETS.heroBackdrop}
          alt="Cinedeon international cinema auditorium bathed in golden projector light"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(96deg, rgba(7,26,25,0.95) 0%, rgba(7,26,25,0.78) 46%, rgba(7,26,25,0.42) 100%)',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#071A19] via-transparent to-[#071A19]/40" />

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-28 w-full flex flex-col lg:flex-row lg:items-center justify-between gap-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-2xl"
          >
            <p className="text-xs sm:text-sm tracking-[0.22em] uppercase text-[#E8C77E] font-medium mb-5">
              Come. Discover. Live.
            </p>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-medium text-[#F5F3EC] leading-[1.08] tracking-tight text-balance">
              One World. Thousands of Stories. One Great Movie.
            </h1>

            <p className="mt-6 text-base sm:text-lg text-[#F5F3EC]/80 leading-relaxed max-w-xl">
              Travel across borders through the magic of cinema. Discover extraordinary movies,
              explore different cultures, and find your next unforgettable story in under a minute.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={scrollToMap}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 text-sm font-semibold rounded-sm bg-[#D6AD55] text-[#071A19] hover:bg-[#E8C77E] transition-colors whitespace-nowrap"
              >
                <Globe2 className="w-4 h-4" />
                Explore the World
              </button>

              <Link
                to="/quick-spin"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 text-sm font-semibold rounded-sm border border-[#D6AD55]/60 text-[#F5F3EC] hover:bg-[#D6AD55]/12 hover:border-[#E8C77E] transition-colors whitespace-nowrap"
              >
                <Shuffle className="w-4 h-4 text-[#E8C77E]" />
                Try Quick Spin
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="hidden lg:block shrink-0"
          >
            <img
              src={CINEDEON_ASSETS.logo}
              alt="Cinedeon — Discover the World's Greatest Stories"
              className="w-72 xl:w-80 h-auto rounded-sm ring-1 ring-[#D6AD55]/40 shadow-[0_28px_70px_rgba(0,0,0,0.68)]"
            />
          </motion.div>
        </div>
      </section>

      {/* 2. Interactive World Map — Signature Experience */}
      <section id="world-map" className="max-w-7xl mx-auto px-5 sm:px-8 pt-16 sm:pt-20 pb-14 scroll-mt-20">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-xl">
            <h2 className="font-display text-3xl sm:text-4xl text-[#F5F3EC] tracking-tight">
              Interactive World Cinema Atlas
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#A7B2AE] leading-relaxed">
              Select any highlighted country on the map or search below to explore its highest-rated
              films and languages.
            </p>
          </div>

          {/* Country Search Field */}
          <div className="relative w-full lg:w-80">
            <label htmlFor="country-search-input" className="sr-only">
              Search your favourite country
            </label>
            <Search className="w-4 h-4 text-[#D6AD55] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="country-search-input"
              type="text"
              value={countryQuery}
              onFocus={() => setShowDropdown(true)}
              onBlur={() => setTimeout(() => setShowDropdown(false), 180)}
              onChange={(e) => {
                setCountryQuery(e.target.value);
                setShowDropdown(true);
              }}
              placeholder="Search your favourite country..."
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-sm bg-[#092A27] border border-[#D6AD55]/25 text-[#F5F3EC] placeholder:text-[#A7B2AE]/70 focus:outline-none focus:border-[#D6AD55]"
            />
            {showDropdown && (
              <div className="absolute left-0 right-0 top-full mt-1.5 z-40 max-h-64 overflow-y-auto rounded-sm bg-[#092A27] border border-[#D6AD55]/35 shadow-2xl">
                {filteredCountries.length === 0 ? (
                  <p className="px-4 py-3 text-xs text-[#A7B2AE]">No matching country found in our atlas.</p>
                ) : (
                  filteredCountries.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onMouseDown={() => handleSelectCountryFromSearch(c)}
                      className="w-full px-4 py-2.5 flex items-center justify-between text-left text-sm hover:bg-[#063B35] transition-colors border-b border-[#F5F3EC]/5 last:border-b-0"
                    >
                      <span className="flex items-center gap-2 text-[#F5F3EC]">
                        <span aria-hidden="true">{c.flag}</span>
                        <span>{c.name}</span>
                      </span>
                      <span className="text-xs text-[#A7B2AE] tabular-nums">
                        {c.movieCount ?? 0} films
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        {error ? (
          <ErrorState message={error} onRetry={loadData} />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Map Canvas */}
            <div className="lg:col-span-8 flex flex-col">
              <WorldMap
                countries={countries}
                selectedCountry={selectedCountry}
                onSelectCountry={(country) => {
                  setSelectedCountry(country);
                  setCountryQuery('');
                }}
              />
            </div>

            {/* Selected Country Inspector Panel */}
            <aside className="lg:col-span-4 rounded-sm bg-[#092A27] border border-[#D6AD55]/20 p-6 sm:p-7 flex flex-col justify-between">
              {selectedCountry ? (
                <>
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#E8C77E] tracking-widest uppercase mb-4">
                      <span>{selectedCountry.region}</span>
                      <span className="tabular-nums">
                        {selectedCountry.movieCount ?? 0} Eligible Films
                      </span>
                    </div>

                    <div className="flex items-center gap-3.5">
                      <span className="text-4xl leading-none" aria-hidden="true">
                        {selectedCountry.flag}
                      </span>
                      <div>
                        <h3 className="font-display text-3xl text-[#F5F3EC] leading-tight">
                          {selectedCountry.name}
                        </h3>
                        <p className="text-xs text-[#A7B2AE] mt-0.5">{selectedCountry.tagline}</p>
                      </div>
                    </div>

                    <p className="mt-5 text-sm text-[#F5F3EC]/80 leading-relaxed">
                      {selectedCountry.cinemaIntro}
                    </p>

                    <div className="mt-6 pt-5 border-t border-[#F5F3EC]/10 space-y-3 text-sm">
                      <div>
                        <p className="text-[11px] uppercase tracking-widest text-[#A7B2AE] mb-1.5">
                          Available Languages
                        </p>
                        <p className="text-[#F5F3EC] leading-relaxed">
                          {(selectedCountry.availableLanguages || []).join(' · ') || 'Loading metadata'}
                        </p>
                      </div>

                      {selectedCountry.topGenres && selectedCountry.topGenres.length > 0 && (
                        <div>
                          <p className="text-[11px] uppercase tracking-widest text-[#A7B2AE] mb-1">
                            Signature Genres
                          </p>
                          <p className="text-[#A7B2AE]">
                            {selectedCountry.topGenres.join(' / ')}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-7 pt-5 border-t border-[#F5F3EC]/10 flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={() => navigate(`/country/${selectedCountry.slug}`)}
                      className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-sm bg-[#D6AD55] text-[#071A19] text-sm font-semibold hover:bg-[#E8C77E] transition-colors"
                    >
                      Explore Movies
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <Link
                      to={`/quick-spin?country=${selectedCountry.slug}`}
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-sm border border-[#D6AD55]/45 text-[#E8C77E] text-sm font-medium hover:bg-[#D6AD55]/10 transition-colors"
                    >
                      <Shuffle className="w-4 h-4" />
                      Quick Spin {selectedCountry.name}
                    </Link>
                  </div>
                </>
              ) : (
                <div className="py-12 text-center text-sm text-[#A7B2AE]">
                  Discovering extraordinary stories...
                </div>
              )}
            </aside>
          </div>
        )}

        {/* Concise country quick-selector rail for effortless touch switching */}
        {countries.length > 0 && (
          <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-2">
            {countries.map((c) => {
              const active = selectedCountry?.id === c.id;
              return (
                <button
                  key={`chip-${c.id}`}
                  type="button"
                  onClick={() => setSelectedCountry(c)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-sm border transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                    active
                      ? 'bg-[#D6AD55] text-[#071A19] border-[#D6AD55] font-semibold'
                      : 'bg-[#092A27]/70 text-[#F5F3EC]/85 border-[#F5F3EC]/12 hover:border-[#D6AD55]/50'
                  }`}
                >
                  <span aria-hidden="true">{c.flag}</span>
                  <span>{c.name}</span>
                </button>
              );
            })}
          </div>
        )}

        {dataMode === 'curated' && (
          <p className="mt-4 text-xs text-[#A7B2AE]/80">
            Demonstration mode: displaying our curated reference catalog while live TMDB API credentials are not configured on the server.
          </p>
        )}
      </section>

      {/* 3. Popular Cinema Destinations */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-14 border-t border-[#F5F3EC]/8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
          <div>
            <h2 className="font-display text-3xl text-[#F5F3EC] tracking-tight">
              Popular Cinema Destinations
            </h2>
            <p className="mt-2 text-sm text-[#A7B2AE]">
              Start with iconic national film traditions rich in acclaimed storytelling.
            </p>
          </div>
          <Link
            to="/explore"
            className="text-sm font-medium text-[#E8C77E] hover:text-[#F5F3EC] inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            View all countries
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {featuredDestinations.map((country) => (
            <Link
              key={country.id}
              to={`/country/${country.slug}`}
              className="group relative overflow-hidden rounded-sm border border-[#F5F3EC]/12 hover:border-[#D6AD55]/60 transition-all duration-300 aspect-[16/10] flex flex-col justify-end p-6"
            >
              <img
                src={country.bannerImage}
                alt={`${country.name} cinema atmosphere`}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#051211]/95 via-[#071A19]/65 to-[#071A19]/25" />

              <div className="relative z-10">
                <p className="text-xs text-[#E8C77E] tabular-nums mb-1">
                  {country.movieCount ?? 0} curated films &middot; {country.region}
                </p>
                <h3 className="font-display text-2xl text-[#F5F3EC] flex items-center gap-2.5">
                  <span aria-hidden="true">{country.flag}</span>
                  <span>{country.name}</span>
                </h3>
                <p className="mt-1.5 text-xs text-[#F5F3EC]/78 line-clamp-2">
                  {country.tagline}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Global Cinema Highlights */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-14 border-t border-[#F5F3EC]/8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
          <div>
            <h2 className="font-display text-3xl text-[#F5F3EC] tracking-tight">
              Global Cinema Highlights
            </h2>
            <p className="mt-2 text-sm text-[#A7B2AE]">
              Highest-rated international masterpieces meeting our 8.0+ discovery threshold.
            </p>
          </div>
          <Link
            to="/movies"
            className="text-sm font-medium text-[#E8C77E] hover:text-[#F5F3EC] inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            Browse all movies
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <MovieGridSkeleton count={6} />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
            {highlights.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        )}
      </section>

      {/* 5. Discover by Language */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-14 border-t border-[#F5F3EC]/8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
          <div>
            <h2 className="font-display text-3xl text-[#F5F3EC] tracking-tight">
              Discover by Language
            </h2>
            <p className="mt-2 text-sm text-[#A7B2AE]">
              Step beyond subtitles you know into original voices around the globe.
            </p>
          </div>
          <Link
            to="/languages"
            className="text-sm font-medium text-[#E8C77E] hover:text-[#F5F3EC] inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            All languages
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {languages.map((lang) => (
            <Link
              key={lang.name}
              to={`/movies?language=${encodeURIComponent(lang.name)}`}
              className="p-5 rounded-sm bg-[#092A27]/65 border border-[#F5F3EC]/10 hover:border-[#D6AD55]/55 transition-colors group"
            >
              <p className="font-display text-xl text-[#F5F3EC] group-hover:text-[#E8C77E] transition-colors">
                {lang.name}
              </p>
              <p className="mt-1 text-xs text-[#A7B2AE] tabular-nums">
                {lang.movieCount} {lang.movieCount === 1 ? 'film' : 'films'}
                {lang.topRating ? ` · Top ${lang.topRating.toFixed(1)}` : ''}
              </p>
              <p className="mt-2.5 text-[11px] text-[#A7B2AE]/75 line-clamp-1">
                {lang.countries.join(', ')}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* 6. How Cinedeon Works */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-14 border-t border-[#F5F3EC]/8">
        <div className="max-w-xl mb-10">
          <h2 className="font-display text-3xl text-[#F5F3EC] tracking-tight">
            How Cinedeon Works
          </h2>
          <p className="mt-2 text-sm text-[#A7B2AE]">
            From global curiosity to a confident movie choice in less than a minute.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {STEPS.map((step) => (
            <div key={step.num} className="pt-5 border-t border-[#D6AD55]/35 flex flex-col gap-2">
              <span className="text-xs tracking-[0.2em] text-[#D6AD55] font-semibold tabular-nums">
                {step.num}
              </span>
              <h3 className="font-display text-2xl text-[#F5F3EC]">{step.title}</h3>
              <p className="text-sm text-[#A7B2AE] leading-relaxed">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Quick Spin Promotional Section */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-6 pb-8">
        <div className="relative overflow-hidden rounded-sm border border-[#D6AD55]/30 bg-gradient-to-br from-[#063B35] via-[#092A27] to-[#071A19] px-6 sm:px-12 py-14 sm:py-16 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-xl relative z-10">
            <p className="text-xs tracking-[0.22em] uppercase text-[#E8C77E] font-medium mb-3">
              Cinedeon Movie Roulette
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-[#F5F3EC] leading-tight text-balance">
              Too Many Movies? Let Fate Decide.
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#F5F3EC]/80 leading-relaxed">
              Pick a country, choose an optional language, and spin our fair roulette wheel to
              uncover one acclaimed film without endless scrolling.
            </p>
          </div>

          <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center gap-4 shrink-0">
            <Link
              to="/quick-spin"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 text-sm font-semibold rounded-sm bg-[#D6AD55] text-[#071A19] hover:bg-[#E8C77E] transition-colors whitespace-nowrap"
            >
              <Shuffle className="w-4 h-4" />
              Spin Your Next Movie
            </Link>
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-medium text-[#E8C77E] hover:text-[#F5F3EC] transition-colors whitespace-nowrap"
            >
              <Compass className="w-4 h-4" />
              Browse Atlas
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
