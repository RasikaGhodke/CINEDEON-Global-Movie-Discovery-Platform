import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Clock,
  ExternalLink,
  Play,
  Share2,
  Shuffle,
  Star,
  Tv,
} from 'lucide-react';
import { api } from '../lib/api';
import { CINEDEON_ASSETS } from '../lib/assets';
import { usePageMeta } from '../lib/usePageMeta';
import type { CountryRecord, MovieRecord } from '../shared/types';
import MoviePoster from '../components/MoviePoster';
import MovieCard from '../components/MovieCard';
import { ErrorState, LoadingState } from '../components/States';

export default function MovieDetailsPage() {
  const { slugAndId = '' } = useParams();
  const [movie, setMovie] = useState<MovieRecord | null>(null);
  const [similar, setSimilar] = useState<MovieRecord[]>([]);
  const [countries, setCountries] = useState<CountryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  usePageMeta(
    movie ? `${movie.title} (${movie.releaseYear})` : 'Movie Details',
    movie?.synopsis || 'Discover acclaimed international cinema on Cinedeon.',
  );

  const loadMovie = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getMovieDetail(slugAndId);
      setMovie(res.movie);
      setSimilar(res.similar);
      setCountries(res.countries);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load this film.');
    } finally {
      setLoading(false);
    }
  }, [slugAndId]);

  useEffect(() => {
    loadMovie();
  }, [loadMovie]);

  const handleShare = async () => {
    if (!movie) return;
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${movie.title} (${movie.releaseYear}) — Cinedeon`,
          text: movie.synopsis,
          url: shareUrl,
        });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      // silent fallback
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-24">
        <LoadingState message="Discovering extraordinary stories..." />
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20">
        <ErrorState message={error || 'Movie not found.'} onRetry={loadMovie} />
        <div className="mt-8 text-center">
          <Link to="/movies" className="text-sm text-[#E8C77E] hover:underline">
            &larr; Browse All Movies
          </Link>
        </div>
      </div>
    );
  }

  const primaryCountry = countries[0];
  const backdropSrc = movie.backdropUrl || primaryCountry?.bannerImage || CINEDEON_ASSETS.heroBackdrop;

  return (
    <div className="w-full">
      {/* Cinematic Backdrop Header */}
      <section className="relative overflow-hidden border-b border-[#D6AD55]/16">
        <img
          src={backdropSrc}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(7,26,25,0.72) 0%, rgba(7,26,25,0.92) 72%, rgba(7,26,25,1) 100%)',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 pt-10 pb-14 sm:pb-16">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            {primaryCountry ? (
              <Link
                to={`/country/${primaryCountry.slug}`}
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#E8C77E] hover:text-[#F5F3EC]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to {primaryCountry.name}
              </Link>
            ) : (
              <Link
                to="/movies"
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#E8C77E] hover:text-[#F5F3EC]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Movies
              </Link>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Large Portrait Poster */}
            <div className="md:col-span-4 lg:col-span-3 max-w-[280px] w-full mx-auto md:mx-0">
              <div className="rounded-sm overflow-hidden border border-[#D6AD55]/30 shadow-2xl">
                <MoviePoster movie={movie} size="detail" />
              </div>
            </div>

            {/* Primary Info */}
            <div className="md:col-span-8 lg:col-span-9 flex flex-col">
              <p className="text-xs tracking-[0.18em] uppercase text-[#E8C77E]">
                {countries.map((c) => c.name).join(' · ') || movie.productionCountries.join(' · ')}
                <span aria-hidden="true"> &middot; </span>
                <span className="tabular-nums">{movie.releaseYear}</span>
              </p>

              <h1 className="mt-2 font-display text-4xl sm:text-5xl text-[#F5F3EC] leading-[1.1] tracking-tight text-balance">
                {movie.title}
              </h1>

              {movie.originalTitle && movie.originalTitle !== movie.title && (
                <p className="mt-2 text-base text-[#A7B2AE] italic">{movie.originalTitle}</p>
              )}

              {/* Unboxed Rating + Metadata Row */}
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#F5F3EC]/90">
                {movie.rating !== null ? (
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#E8C77E] tabular-nums">
                    <Star className="w-4 h-4 fill-[#D6AD55] text-[#D6AD55]" />
                    <span>{movie.rating.toFixed(1)}/10</span>
                    <span className="text-xs font-normal text-[#A7B2AE]">
                      ({movie.ratingSource})
                    </span>
                  </span>
                ) : (
                  <span className="text-[#A7B2AE]">Rating unavailable</span>
                )}

                {movie.runtimeMinutes && (
                  <span className="inline-flex items-center gap-1.5 text-[#A7B2AE] tabular-nums">
                    <Clock className="w-3.5 h-3.5" />
                    {movie.runtimeMinutes} min
                  </span>
                )}

                <span className="text-[#A7B2AE]">{movie.originalLanguage}</span>
                <span className="text-[#A7B2AE]">{movie.genres.join(' / ')}</span>
              </div>

              <p className="mt-6 text-base text-[#F5F3EC]/85 leading-relaxed max-w-2xl">
                {movie.extendedSynopsis || movie.synopsis}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                {movie.trailerUrl && (
                  <a
                    href={movie.trailerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-[#D6AD55] text-[#071A19] text-sm font-semibold hover:bg-[#E8C77E] transition-colors"
                  >
                    <Play className="w-4 h-4 fill-[#071A19]" />
                    Official Trailer
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}

                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-sm border border-[#D6AD55]/45 text-[#E8C77E] text-sm font-medium hover:bg-[#D6AD55]/10 transition-colors"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                  {copied ? 'Link Copied' : 'Share Movie'}
                </button>

                <Link
                  to={`/quick-spin${primaryCountry ? `?country=${primaryCountry.slug}` : ''}`}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-sm border border-[#F5F3EC]/15 text-[#F5F3EC]/90 text-sm font-medium hover:border-[#D6AD55]/45 hover:text-[#E8C77E] transition-colors"
                >
                  <Shuffle className="w-4 h-4" />
                  Discover Another
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Details Columns */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* About & Cast */}
        <div className="lg:col-span-7 space-y-12">
          <div>
            <h2 className="font-display text-2xl text-[#F5F3EC] pb-3 border-b border-[#F5F3EC]/10 mb-5">
              About the Film
            </h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-sm">
              <div className="py-2 border-b border-[#F5F3EC]/6">
                <dt className="text-[11px] uppercase tracking-widest text-[#A7B2AE]">Director</dt>
                <dd className="mt-1 text-[#F5F3EC]">{movie.director}</dd>
              </div>
              <div className="py-2 border-b border-[#F5F3EC]/6">
                <dt className="text-[11px] uppercase tracking-widest text-[#A7B2AE]">Original Language</dt>
                <dd className="mt-1 text-[#F5F3EC]">{movie.originalLanguage}</dd>
              </div>
              <div className="py-2 border-b border-[#F5F3EC]/6">
                <dt className="text-[11px] uppercase tracking-widest text-[#A7B2AE]">Spoken Languages</dt>
                <dd className="mt-1 text-[#F5F3EC]">{movie.spokenLanguages.join(', ')}</dd>
              </div>
              <div className="py-2 border-b border-[#F5F3EC]/6">
                <dt className="text-[11px] uppercase tracking-widest text-[#A7B2AE]">Production Countries</dt>
                <dd className="mt-1 text-[#F5F3EC]">
                  {countries.length > 0
                    ? countries.map((c) => `${c.flag} ${c.name}`).join(' · ')
                    : movie.productionCountries.join(', ')}
                </dd>
              </div>
              <div className="py-2 border-b border-[#F5F3EC]/6">
                <dt className="text-[11px] uppercase tracking-widest text-[#A7B2AE]">Reference Vote Count</dt>
                <dd className="mt-1 text-[#F5F3EC] tabular-nums">
                  {movie.voteCount.toLocaleString()} votes
                </dd>
              </div>
              <div className="py-2 border-b border-[#F5F3EC]/6">
                <dt className="text-[11px] uppercase tracking-widest text-[#A7B2AE]">Data Provenance</dt>
                <dd className="mt-1 text-[#F5F3EC]">
                  {movie.dataSource === 'live' ? 'Live TMDB API' : 'Curated Demonstration Record'}
                </dd>
              </div>
            </dl>
          </div>

          {movie.cast.length > 0 && (
            <div>
              <h2 className="font-display text-2xl text-[#F5F3EC] pb-3 border-b border-[#F5F3EC]/10 mb-5">
                Cast and Crew
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-sm bg-[#092A27]/70 border border-[#F5F3EC]/8">
                  <p className="text-[11px] uppercase tracking-widest text-[#E8C77E]">Director</p>
                  <p className="mt-1 text-sm font-medium text-[#F5F3EC]">{movie.director}</p>
                </div>
                {movie.cast.map((member) => (
                  <div
                    key={`${member.name}-${member.role}`}
                    className="p-4 rounded-sm bg-[#092A27]/50 border border-[#F5F3EC]/8"
                  >
                    <p className="text-sm font-medium text-[#F5F3EC]">{member.name}</p>
                    <p className="mt-0.5 text-xs text-[#A7B2AE]">{member.role}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Legal Where to Watch Panel */}
        <aside className="lg:col-span-5">
          <div className="rounded-sm bg-[#092A27] border border-[#D6AD55]/25 p-6 sm:p-7">
            <div className="flex items-center gap-2.5 text-[#E8C77E] mb-3">
              <Tv className="w-5 h-5" strokeWidth={1.6} />
              <h2 className="font-display text-2xl text-[#F5F3EC]">Where to Watch</h2>
            </div>

            {movie.availability.length > 0 ? (
              <div className="space-y-4">
                <p className="text-xs text-[#A7B2AE]">
                  Verified legal viewing options in your region
                  {movie.availabilityCheckedAt ? ` (checked ${movie.availabilityCheckedAt})` : ''}:
                </p>
                <div className="divide-y divide-[#F5F3EC]/10">
                  {movie.availability.map((opt) => (
                    <a
                      key={`${opt.providerId}-${opt.accessType}`}
                      href={opt.viewingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-3 flex items-center justify-between gap-3 group"
                    >
                      <div>
                        <p className="text-sm font-medium text-[#F5F3EC] group-hover:text-[#E8C77E] transition-colors">
                          {opt.providerName}
                        </p>
                        <p className="text-xs text-[#A7B2AE] capitalize">{opt.accessType}</p>
                      </div>
                      <ExternalLink className="w-4 h-4 text-[#A7B2AE] group-hover:text-[#E8C77E]" />
                    </a>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-[#F5F3EC]/85 leading-relaxed">
                  Viewing information is currently unavailable. Please check your preferred
                  streaming platform.
                </p>
                <p className="text-xs text-[#A7B2AE] leading-relaxed">
                  Cinedeon never fabricates streaming availability or hosts unauthorized films.
                  Connect an authorized availability provider key on the server to display live
                  regional subscription, rental, and purchase links.
                </p>
                <Link
                  to="/where-to-watch"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E8C77E] hover:underline"
                >
                  Learn about legal streaming discovery &rarr;
                </Link>
              </div>
            )}
          </div>
        </aside>
      </section>

      {/* Similar Movies */}
      {similar.length > 0 && (
        <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-8 pb-12 border-t border-[#F5F3EC]/8">
          <h2 className="font-display text-3xl text-[#F5F3EC] mb-8">Similar Movies</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
            {similar.map((item) => (
              <MovieCard key={item.id} movie={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
