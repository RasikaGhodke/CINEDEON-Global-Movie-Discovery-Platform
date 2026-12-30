import { useState } from 'react';
import type { MovieRecord } from '../shared/types';
import { getCountryBySlugOrIso } from '../data/catalog';

const TONE_GRADIENTS: Record<MovieRecord['posterTone'], { bg: string; accent: string; soft: string }> = {
  emerald: {
    bg: 'from-[#0B3B35] via-[#072420] to-[#041312]',
    accent: '#D6AD55',
    soft: 'rgba(214, 173, 85, 0.16)',
  },
  amber: {
    bg: 'from-[#2A2616] via-[#122623] to-[#061514]',
    accent: '#E8C77E',
    soft: 'rgba(232, 199, 126, 0.18)',
  },
  crimson: {
    bg: 'from-[#3B1818] via-[#172120] to-[#061413]',
    accent: '#D6AD55',
    soft: 'rgba(168, 58, 54, 0.28)',
  },
  slate: {
    bg: 'from-[#162C2B] via-[#0C201F] to-[#051211]',
    accent: '#E8C77E',
    soft: 'rgba(167, 178, 174, 0.15)',
  },
  teal: {
    bg: 'from-[#08463F] via-[#092B28] to-[#051615]',
    accent: '#D6AD55',
    soft: 'rgba(214, 173, 85, 0.14)',
  },
  bronze: {
    bg: 'from-[#312415] via-[#0F2623] to-[#061514]',
    accent: '#E8C77E',
    soft: 'rgba(214, 173, 85, 0.2)',
  },
};

function MotifArtwork({ motif, accent, soft }: { motif: MovieRecord['posterMotif']; accent: string; soft: string }) {
  switch (motif) {
    case 'lantern':
      return (
        <svg viewBox="0 0 240 240" className="w-full h-full opacity-90" aria-hidden="true">
          <defs>
            <radialGradient id="gl-lantern" cx="50%" cy="46%" r="48%">
              <stop offset="0%" stopColor={accent} stopOpacity="0.45" />
              <stop offset="100%" stopColor={accent} stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="120" cy="110" r="95" fill="url(#gl-lantern)" />
          <line x1="120" y1="0" x2="120" y2="62" stroke={accent} strokeWidth="0.9" strokeOpacity="0.5" />
          <ellipse cx="120" cy="110" rx="44" ry="48" fill={soft} stroke={accent} strokeWidth="1" strokeOpacity="0.65" />
          <ellipse cx="120" cy="110" rx="22" ry="48" fill="none" stroke={accent} strokeWidth="0.7" strokeOpacity="0.4" />
          <rect x="98" y="58" width="44" height="5" fill={accent} fillOpacity="0.6" />
          <rect x="102" y="158" width="36" height="4" fill={accent} fillOpacity="0.6" />
          <line x1="30" y1="195" x2="210" y2="195" stroke={accent} strokeWidth="0.6" strokeOpacity="0.28" />
        </svg>
      );
    case 'coastal':
      return (
        <svg viewBox="0 0 240 240" className="w-full h-full opacity-90" aria-hidden="true">
          <circle cx="120" cy="96" r="46" fill={soft} stroke={accent} strokeWidth="0.9" strokeOpacity="0.55" />
          <path d="M0 132 Q60 120 120 132 T240 132" fill="none" stroke={accent} strokeWidth="1" strokeOpacity="0.55" />
          <path d="M0 152 Q60 142 120 152 T240 152" fill="none" stroke={accent} strokeWidth="0.8" strokeOpacity="0.35" />
          <path d="M0 172 Q60 164 120 172 T240 172" fill="none" stroke={accent} strokeWidth="0.7" strokeOpacity="0.22" />
          <line x1="20" y1="132" x2="220" y2="132" stroke={accent} strokeWidth="0.5" strokeOpacity="0.3" />
        </svg>
      );
    case 'arch':
      return (
        <svg viewBox="0 0 240 240" className="w-full h-full opacity-90" aria-hidden="true">
          <path d="M52 220 V110 A68 68 0 0 1 188 110 V220" fill={soft} stroke={accent} strokeWidth="1" strokeOpacity="0.6" />
          <path d="M74 220 V114 A46 46 0 0 1 166 114 V220" fill="none" stroke={accent} strokeWidth="0.75" strokeOpacity="0.4" />
          <circle cx="120" cy="108" r="16" fill="none" stroke={accent} strokeWidth="0.9" strokeOpacity="0.55" />
        </svg>
      );
    case 'noir':
      return (
        <svg viewBox="0 0 240 240" className="w-full h-full opacity-90" aria-hidden="true">
          <polygon points="120,20 220,210 20,210" fill={soft} />
          <line x1="40" y1="20" x2="200" y2="220" stroke={accent} strokeWidth="0.9" strokeOpacity="0.45" />
          <line x1="200" y1="20" x2="40" y2="220" stroke={accent} strokeWidth="0.6" strokeOpacity="0.25" />
          <circle cx="120" cy="90" r="32" fill="none" stroke={accent} strokeWidth="1" strokeOpacity="0.6" />
        </svg>
      );
    case 'prism':
      return (
        <svg viewBox="0 0 240 240" className="w-full h-full opacity-90" aria-hidden="true">
          <polygon points="120,38 198,176 42,176" fill={soft} stroke={accent} strokeWidth="1" strokeOpacity="0.55" />
          <polygon points="120,70 172,162 68,162" fill="none" stroke={accent} strokeWidth="0.75" strokeOpacity="0.45" />
          <line x1="120" y1="38" x2="120" y2="195" stroke={accent} strokeWidth="0.6" strokeOpacity="0.3" />
        </svg>
      );
    case 'reel':
      return (
        <svg viewBox="0 0 240 240" className="w-full h-full opacity-90" aria-hidden="true">
          <circle cx="120" cy="118" r="76" fill={soft} stroke={accent} strokeWidth="1" strokeOpacity="0.55" />
          <circle cx="120" cy="118" r="14" fill="none" stroke={accent} strokeWidth="1" strokeOpacity="0.75" />
          {[0, 60, 120, 180, 240, 300].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const cx = 120 + Math.cos(rad) * 44;
            const cy = 118 + Math.sin(rad) * 44;
            return <circle key={deg} cx={cx} cy={cy} r="13" fill="none" stroke={accent} strokeWidth="0.85" strokeOpacity="0.5" />;
          })}
        </svg>
      );
    case 'summit':
      return (
        <svg viewBox="0 0 240 240" className="w-full h-full opacity-90" aria-hidden="true">
          <circle cx="164" cy="78" r="24" fill={soft} stroke={accent} strokeWidth="0.9" strokeOpacity="0.55" />
          <polygon points="10,200 88,92 156,200" fill={soft} stroke={accent} strokeWidth="0.9" strokeOpacity="0.5" />
          <polygon points="94,200 156,118 232,200" fill="none" stroke={accent} strokeWidth="0.9" strokeOpacity="0.38" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 240 240" className="w-full h-full opacity-90" aria-hidden="true">
          <circle cx="120" cy="118" r="56" fill={soft} stroke={accent} strokeWidth="1" strokeOpacity="0.55" />
          <line x1="18" y1="118" x2="222" y2="118" stroke={accent} strokeWidth="1" strokeOpacity="0.55" />
          <line x1="48" y1="142" x2="192" y2="142" stroke={accent} strokeWidth="0.65" strokeOpacity="0.32" />
          <line x1="72" y1="164" x2="168" y2="164" stroke={accent} strokeWidth="0.5" strokeOpacity="0.22" />
        </svg>
      );
  }
}

interface MoviePosterProps {
  movie: MovieRecord;
  className?: string;
  size?: 'card' | 'detail' | 'compact';
}

export default function MoviePoster({ movie, className = '', size = 'card' }: MoviePosterProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const tone = TONE_GRADIENTS[movie.posterTone] || TONE_GRADIENTS.emerald;
  const primaryCountry = getCountryBySlugOrIso(movie.productionCountries[0] || '');

  if (movie.posterUrl && !imgFailed) {
    return (
      <div className={`relative aspect-[2/3] w-full overflow-hidden bg-[#092A27] ${className}`}>
        <img
          src={movie.posterUrl}
          alt={`${movie.title} (${movie.releaseYear}) poster`}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative aspect-[2/3] w-full overflow-hidden bg-gradient-to-b ${tone.bg} flex flex-col justify-between p-4 sm:p-5 select-none film-grain ${className}`}
      role="img"
      aria-label={`${movie.title} (${movie.releaseYear}) poster plate`}
    >
      {/* Subtle geometric frame */}
      <div className="absolute inset-2.5 border border-[#D6AD55]/20 pointer-events-none" />

      {/* Center atmospheric motif */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none px-3">
        <MotifArtwork motif={movie.posterMotif} accent={tone.accent} soft={tone.soft} />
      </div>

      {/* Top quiet header */}
      <div className="relative z-10 flex items-start justify-between gap-2 text-[10px] tracking-[0.18em] uppercase text-[#E8C77E]/85">
        <span className="truncate">{primaryCountry ? primaryCountry.name : movie.productionCountries[0]}</span>
        <span className="tabular-nums shrink-0">{movie.releaseYear}</span>
      </div>

      {/* Bottom typographic lockup */}
      <div className="relative z-10 mt-auto pt-8">
        <div className="h-px w-8 bg-[#D6AD55]/60 mb-2.5" />
        <p
          className={`font-display text-[#F5F3EC] leading-[1.12] tracking-tight text-balance ${
            size === 'detail'
              ? 'text-2xl sm:text-3xl'
              : size === 'compact'
                ? 'text-sm'
                : 'text-base sm:text-lg'
          }`}
        >
          {movie.title}
        </p>
        {size !== 'compact' && (
          <p className="mt-1.5 text-[11px] text-[#A7B2AE] truncate">
            Dir. {movie.director}
          </p>
        )}
      </div>
    </div>
  );
}
