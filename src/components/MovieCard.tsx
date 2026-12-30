import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import type { MovieRecord } from '../shared/types';
import { getCountryBySlugOrIso } from '../data/catalog';
import MoviePoster from './MoviePoster';

interface MovieCardProps {
  movie: MovieRecord;
}

export default function MovieCard({ movie }: MovieCardProps) {
  const primaryCountry = getCountryBySlugOrIso(movie.productionCountries[0] || '');

  return (
    <Link
      to={`/movie/${movie.slug}`}
      className="group flex flex-col focus-visible:outline-2 focus-visible:outline-[#D6AD55]"
    >
      <div className="relative overflow-hidden rounded-sm border border-[#F5F3EC]/10 group-hover:border-[#D6AD55]/70 transition-all duration-300 group-hover:shadow-[0_12px_36px_rgba(0,0,0,0.55)]">
        <div className="transition-transform duration-500 ease-out group-hover:scale-[1.04]">
          <MoviePoster movie={movie} />
        </div>

        {/* Hover synopsis reveal with measured contrast scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#051211]/95 via-[#071A19]/82 to-transparent opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 flex flex-col justify-end p-4">
          <p className="text-xs text-[#F5F3EC]/92 leading-relaxed line-clamp-4">
            {movie.synopsis}
          </p>
          <span className="mt-3 text-xs font-semibold tracking-wider uppercase text-[#E8C77E]">
            View Details &rarr;
          </span>
        </div>
      </div>

      {/* Clean unboxed metadata below poster */}
      <div className="pt-3 flex flex-col gap-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-base leading-snug text-[#F5F3EC] group-hover:text-[#E8C77E] transition-colors line-clamp-1">
            {movie.title}
          </h3>
          {movie.rating !== null ? (
            <span
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#E8C77E] tabular-nums shrink-0 pt-0.5"
              title={`${movie.ratingSource}: ${movie.rating.toFixed(1)}/10`}
            >
              <Star className="w-3 h-3 fill-[#D6AD55] text-[#D6AD55]" />
              {movie.rating.toFixed(1)}
            </span>
          ) : (
            <span className="text-[11px] text-[#A7B2AE] shrink-0 pt-0.5">Unrated</span>
          )}
        </div>

        <p className="text-xs text-[#A7B2AE] line-clamp-1">
          <span className="tabular-nums">{movie.releaseYear}</span>
          <span aria-hidden="true"> &middot; </span>
          <span>{primaryCountry?.name || movie.productionCountries[0]}</span>
          <span aria-hidden="true"> &middot; </span>
          <span>{movie.originalLanguage}</span>
        </p>

        <p className="text-[11px] text-[#A7B2AE]/75 line-clamp-1">
          {movie.genres.slice(0, 2).join(' / ')}
          {movie.rating !== null && (
            <>
              <span aria-hidden="true"> &middot; </span>
              <span>{movie.dataSource === 'live' ? 'TMDB' : 'Ref.'}</span>
            </>
          )}
        </p>
      </div>
    </Link>
  );
}
