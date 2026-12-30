import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, RotateCcw, Share2, Shuffle, Star } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from '../lib/api';
import { usePageMeta } from '../lib/usePageMeta';
import { getCountryBySlugOrIso } from '../data/catalog';
import type { CountryRecord, MovieRecord } from '../shared/types';
import MoviePoster from '../components/MoviePoster';

const SESSION_HISTORY_KEY = 'cinedeon_spin_history_v1';

interface SegmentItem {
  id: string;
  title: string;
}

const DEFAULT_SEGMENTS: SegmentItem[] = [
  { id: 's1', title: 'World Classic' },
  { id: 's2', title: 'Hidden Gem' },
  { id: 's3', title: 'Festival Winner' },
  { id: 's4', title: 'Auteur Vision' },
  { id: 's5', title: 'Acclaimed Drama' },
  { id: 's6', title: 'Noir Mystery' },
  { id: 's7', title: 'Poetic Romance' },
  { id: 's8', title: 'Timeless Story' },
];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function wedgePath(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

function truncateLabel(text: string, max = 16): string {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

export default function QuickSpinPage() {
  usePageMeta(
    'Quick Spin — Movie Roulette',
    'Spin the Cinedeon roulette wheel to fairly discover one highly rated film tailored to your country and language choice.',
  );

  const [searchParams] = useSearchParams();
  const [countries, setCountries] = useState<CountryRecord[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<string>(searchParams.get('country') || 'all');
  const [selectedLanguage, setSelectedLanguage] = useState<string>(searchParams.get('language') || 'all');
  const [minRating, setMinRating] = useState<number>(8.0);
  const [availableLanguages, setAvailableLanguages] = useState<string[]>([]);
  const [poolSize, setPoolSize] = useState<number | null>(null);

  const [segments, setSegments] = useState<SegmentItem[]>(DEFAULT_SEGMENTS);
  const [rotation, setRotation] = useState<number>(0);
  const [spinning, setSpinning] = useState<boolean>(false);
  const [result, setResult] = useState<MovieRecord | null>(null);
  const [emptyMessage, setEmptyMessage] = useState<string | null>(null);
  const [resetNotice, setResetNotice] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [historyIds, setHistoryIds] = useState<string[]>(() => {
    try {
      const saved = sessionStorage.getItem(SESSION_HISTORY_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const spinTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    api.getCountries().then((r) => setCountries(r.countries)).catch(() => {});
    return () => {
      if (spinTimeoutRef.current) window.clearTimeout(spinTimeoutRef.current);
    };
  }, []);

  // Load real eligible pool & language options whenever country / rating changes
  useEffect(() => {
    let active = true;
    const syncPool = async () => {
      setEmptyMessage(null);
      try {
        if (selectedCountry === 'all') {
          const res = await api.getMovies({ minRating, limit: 12 });
          if (!active) return;
          setAvailableLanguages(res.availableLanguages);
          setPoolSize(res.total);
          if (res.movies.length > 0) {
            const labels = res.movies.slice(0, 8).map((m) => ({ id: m.id, title: m.title }));
            setSegments(padSegments(labels));
          }
        } else {
          const res = await api.getCountryDetail(selectedCountry, {
            minRating,
            language: selectedLanguage,
          });
          if (!active) return;
          setAvailableLanguages(res.availableLanguages.map((l) => l.name));
          setPoolSize(res.totalMatching);
          if (res.movies.length > 0) {
            setSegments(padSegments(res.movies.slice(0, 8).map((m) => ({ id: m.id, title: m.title }))));
          }
        }
      } catch {
        // leave current state gracefully
      }
    };
    syncPool();
    return () => {
      active = false;
    };
  }, [selectedCountry, selectedLanguage, minRating]);

  // Reset language if not present in the newly selected country's actual languages
  const handleCountryChange = (nextCountry: string) => {
    setSelectedCountry(nextCountry);
    setSelectedLanguage('all');
    setResult(null);
    setEmptyMessage(null);
  };

  const padSegments = (items: SegmentItem[]): SegmentItem[] => {
    if (items.length === 0) return DEFAULT_SEGMENTS;
    const out: SegmentItem[] = [];
    for (let i = 0; i < 8; i++) {
      out.push(items[i % items.length]);
    }
    return out;
  };

  const saveHistory = (ids: string[]) => {
    setHistoryIds(ids);
    try {
      sessionStorage.setItem(SESSION_HISTORY_KEY, JSON.stringify(ids.slice(-50)));
    } catch {
      // ignore storage errors
    }
  };

  const handleSpin = async () => {
    if (spinning) return;
    setError(null);
    setEmptyMessage(null);
    setResetNotice(false);
    setCopied(false);

    try {
      const response = await api.spin({
        country: selectedCountry,
        language: selectedLanguage,
        minRating,
        excludeIds: historyIds,
      });

      setPoolSize(response.poolSize);

      if (!response.movie) {
        setResult(null);
        setEmptyMessage(
          response.message ||
            'No highly rated movies are currently available for this selection. Try another language or country.',
        );
        return;
      }

      const nextSegments = padSegments(
        response.wheelCandidates.map((c) => ({ id: c.id, title: c.title })),
      );
      setSegments(nextSegments);
      setResult(null);
      setSpinning(true);

      // Segment 0 holds response.movie; wedge 0 spans 0deg..45deg centered at 22.5deg.
      // Rotating wheel so 22.5deg aligns beneath the top pointer (0deg):
      const wedgeAngle = 360 / nextSegments.length;
      const targetCenter = wedgeAngle / 2;
      const normalizedCurrent = ((rotation % 360) + 360) % 360;
      const desiredMod = (360 - targetCenter) % 360;
      const deltaToTarget = (desiredMod - normalizedCurrent + 360) % 360;
      const nextRotation = rotation + 360 * 5 + deltaToTarget;
      setRotation(nextRotation);

      const nextHistory = response.resetOccurred
        ? [response.movie.id]
        : [...historyIds, response.movie.id];

      spinTimeoutRef.current = window.setTimeout(() => {
        setSpinning(false);
        setResult(response.movie);
        setResetNotice(response.resetOccurred);
        saveHistory(nextHistory);
      }, 3600);
    } catch (err) {
      setSpinning(false);
      setError(err instanceof Error ? err.message : 'Unable to spin the wheel right now.');
    }
  };

  const handleClearHistory = () => {
    saveHistory([]);
    setResetNotice(false);
  };

  const handleShareResult = async () => {
    if (!result) return;
    const url = `${window.location.origin}/movie/${result.slug}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Cinedeon Quick Spin Pick: ${result.title} (${result.releaseYear})`,
          text: result.synopsis,
          url,
        });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      // silent
    }
  };

  const activeCountryName = useMemo(() => {
    if (selectedCountry === 'all') return 'All Countries';
    return countries.find((c) => c.slug === selectedCountry)?.name || selectedCountry;
  }, [countries, selectedCountry]);

  const resultCountry = result ? getCountryBySlugOrIso(result.productionCountries[0] || '') : undefined;
  const wedgeAngle = 360 / segments.length;

  return (
    <div className="relative overflow-hidden">
      {/* Subtle radial glow behind wheel */}
      <div
        className="pointer-events-none absolute top-24 left-1/2 -translate-x-1/2 w-[900px] h-[560px] rounded-full opacity-45"
        style={{
          background:
            'radial-gradient(circle, rgba(214,173,85,0.16) 0%, rgba(6,59,53,0.3) 45%, rgba(7,26,25,0) 75%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
        <div className="max-w-2xl mb-10">
          <p className="text-xs tracking-[0.22em] uppercase text-[#E8C77E] font-medium mb-3">
            Cinedeon Movie Roulette
          </p>
          <h1 className="font-display text-4xl sm:text-5xl text-[#F5F3EC] tracking-tight text-balance">
            Quick Spin
          </h1>
          <p className="mt-3 text-base text-[#A7B2AE] leading-relaxed">
            Set your destination, optional language, and rating floor. Our server picks fairly from
            only eligible films and remembers your session to avoid repeats.
          </p>
        </div>

        {/* Step Controls Row */}
        <div className="p-5 sm:p-6 rounded-sm bg-[#092A27]/90 border border-[#D6AD55]/22 mb-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <label className="flex flex-col gap-1.5 text-xs text-[#A7B2AE]">
            <span className="uppercase tracking-widest text-[#E8C77E]">1. Country</span>
            <select
              value={selectedCountry}
              disabled={spinning}
              onChange={(e) => handleCountryChange(e.target.value)}
              className="px-3 py-2.5 text-sm rounded-sm bg-[#071A19] border border-[#D6AD55]/30 text-[#F5F3EC] focus:outline-none focus:border-[#D6AD55] disabled:opacity-60"
            >
              <option value="all">All Countries</option>
              {countries.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.flag} {c.name} ({c.movieCount ?? 0})
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-xs text-[#A7B2AE]">
            <span className="uppercase tracking-widest text-[#E8C77E]">2. Language</span>
            <select
              value={selectedLanguage}
              disabled={spinning}
              onChange={(e) => {
                setSelectedLanguage(e.target.value);
                setResult(null);
              }}
              className="px-3 py-2.5 text-sm rounded-sm bg-[#071A19] border border-[#D6AD55]/30 text-[#F5F3EC] focus:outline-none focus:border-[#D6AD55] disabled:opacity-60"
            >
              <option value="all">All Available Languages</option>
              {availableLanguages.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-xs text-[#A7B2AE]">
            <span className="uppercase tracking-widest text-[#E8C77E]">3. Min Rating</span>
            <select
              value={minRating}
              disabled={spinning}
              onChange={(e) => {
                setMinRating(Number(e.target.value));
                setResult(null);
              }}
              className="px-3 py-2.5 text-sm rounded-sm bg-[#071A19] border border-[#D6AD55]/30 text-[#F5F3EC] tabular-nums focus:outline-none focus:border-[#D6AD55] disabled:opacity-60"
            >
              <option value={8.5}>8.5+ Masterpieces</option>
              <option value={8.2}>8.2+ Acclaimed</option>
              <option value={8.0}>8.0+ (Default)</option>
              <option value={7.5}>7.5+ Expanded</option>
            </select>
          </label>

          <button
            type="button"
            disabled={spinning}
            onClick={handleSpin}
            className="w-full py-2.5 px-5 rounded-sm bg-[#D6AD55] text-[#071A19] text-sm font-semibold hover:bg-[#E8C77E] transition-colors inline-flex items-center justify-center gap-2 h-[42px] disabled:opacity-60"
          >
            <Shuffle className="w-4 h-4" />
            {spinning ? 'Spinning...' : 'Spin the Wheel'}
          </button>
        </div>

        {/* Wheel + Result Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Circular Emerald & Gold Roulette Wheel */}
          <div className="lg:col-span-6 flex flex-col items-center">
            <div className="relative w-full max-w-[440px] aspect-square flex items-center justify-center">
              {/* Top Antique Gold Pointer */}
              <div
                className="absolute -top-2 left-1/2 -translate-x-1/2 z-30 drop-shadow-[0_6px_12px_rgba(0,0,0,0.75)]"
                aria-hidden="true"
              >
                <svg width="34" height="40" viewBox="0 0 34 40" fill="none">
                  <path
                    d="M17 38L3 8C1.8 5.4 3.7 2.5 6.5 2.5H27.5C30.3 2.5 32.2 5.4 31 8L17 38Z"
                    fill="#D6AD55"
                    stroke="#F5F3EC"
                    strokeWidth="1.5"
                  />
                  <circle cx="17" cy="11" r="3" fill="#071A19" />
                </svg>
              </div>

              {/* Rotating SVG Wheel */}
              <svg
                viewBox="0 0 420 420"
                className="w-full h-full drop-shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
                style={{
                  transform: `rotate(${rotation}deg)`,
                  transition: spinning ? 'transform 3.5s cubic-bezier(0.14, 0.86, 0.22, 1)' : 'none',
                }}
                role="img"
                aria-label="Quick Spin movie roulette wheel"
              >
                {/* Outer brass bezel */}
                <circle cx="210" cy="210" r="204" fill="#051312" stroke="#D6AD55" strokeWidth="3.5" />
                <circle cx="210" cy="210" r="196" fill="none" stroke="#E8C77E" strokeOpacity="0.35" strokeWidth="1" />

                {segments.map((seg, i) => {
                  const start = i * wedgeAngle;
                  const end = start + wedgeAngle;
                  const mid = start + wedgeAngle / 2;
                  const isGold = i % 2 === 0;
                  const labelPos = polarToCartesian(210, 210, 126, mid);

                  return (
                    <g key={`${seg.id}-${i}`}>
                      <path
                        d={wedgePath(210, 210, 192, start, end)}
                        fill={isGold ? '#0B463F' : '#082724'}
                        stroke="#D6AD55"
                        strokeOpacity="0.55"
                        strokeWidth="1.2"
                      />
                      {/* Rim tick */}
                      {(() => {
                        const tickOuter = polarToCartesian(210, 210, 192, start);
                        return <circle cx={tickOuter.x} cy={tickOuter.y} r="3" fill="#E8C77E" />;
                      })()}
                      <text
                        x={labelPos.x}
                        y={labelPos.y}
                        fill={isGold ? '#F5F3EC' : '#E8C77E'}
                        fontSize="12"
                        fontWeight="600"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        transform={`rotate(${mid - 90}, ${labelPos.x}, ${labelPos.y})`}
                        style={{ fontFamily: 'DM Sans, system-ui, sans-serif' }}
                      >
                        {truncateLabel(seg.title, 15)}
                      </text>
                    </g>
                  );
                })}

                <circle cx="210" cy="210" r="52" fill="#071A19" stroke="#D6AD55" strokeWidth="2.5" />
              </svg>

              {/* Central Interactive Spin Trigger */}
              <button
                type="button"
                disabled={spinning}
                onClick={handleSpin}
                aria-label="Spin the wheel to pick a random eligible movie"
                className="absolute z-20 w-24 h-24 rounded-full bg-gradient-to-b from-[#E8C77E] to-[#B88F3E] text-[#071A19] font-display text-lg font-bold tracking-wide shadow-[0_8px_30px_rgba(0,0,0,0.65)] hover:scale-105 active:scale-95 transition-transform disabled:opacity-80 disabled:cursor-wait flex flex-col items-center justify-center"
              >
                <span>{spinning ? '...' : 'SPIN'}</span>
              </button>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-[#A7B2AE]">
              <span className="tabular-nums">
                Eligible pool: <strong className="text-[#E8C77E]">{poolSize ?? '—'}</strong> films
              </span>
              <span aria-hidden="true">&middot;</span>
              <span>{activeCountryName}</span>
              {historyIds.length > 0 && (
                <>
                  <span aria-hidden="true">&middot;</span>
                  <button
                    type="button"
                    onClick={handleClearHistory}
                    className="inline-flex items-center gap-1 text-[#E8C77E] hover:underline"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Reset seen ({historyIds.length})
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Reveal Stage */}
          <div className="lg:col-span-6">
            <AnimatePresence mode="wait">
              {error ? (
                <motion.div
                  key="error"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="p-8 rounded-sm border border-[#A83A36]/50 bg-[#092A27]/80 text-center"
                >
                  <p className="font-display text-2xl text-[#F5F3EC]">Spin Interrupted</p>
                  <p className="mt-2 text-sm text-[#A7B2AE]">{error}</p>
                  <button
                    type="button"
                    onClick={handleSpin}
                    className="mt-5 px-6 py-2.5 rounded-sm bg-[#D6AD55] text-[#071A19] text-sm font-semibold"
                  >
                    Try Again
                  </button>
                </motion.div>
              ) : emptyMessage ? (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="p-8 rounded-sm border border-[#D6AD55]/25 bg-[#092A27]/80 text-center"
                >
                  <p className="font-display text-2xl text-[#F5F3EC]">No Eligible Films</p>
                  <p className="mt-2.5 text-sm text-[#A7B2AE] leading-relaxed">{emptyMessage}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedLanguage('all');
                      setMinRating(8.0);
                      setEmptyMessage(null);
                    }}
                    className="mt-6 px-6 py-2.5 rounded-sm bg-[#D6AD55] text-[#071A19] text-sm font-semibold hover:bg-[#E8C77E] transition-colors"
                  >
                    Reset Filters
                  </button>
                </motion.div>
              ) : spinning ? (
                <motion.div
                  key="spinning"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="p-10 rounded-sm border border-[#D6AD55]/20 bg-[#092A27]/60 text-center"
                >
                  <p className="text-xs tracking-[0.2em] uppercase text-[#E8C77E] mb-3">
                    Selecting from {poolSize ?? 0} eligible films
                  </p>
                  <h2 className="font-display text-3xl text-[#F5F3EC]">
                    Letting fate choose your story...
                  </h2>
                </motion.div>
              ) : result ? (
                <motion.div
                  key={result.id}
                  initial={{ opacity: 0, y: 18, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  className="rounded-sm bg-[#092A27] border border-[#D6AD55]/40 p-6 sm:p-8 shadow-2xl"
                >
                  <div className="flex flex-col sm:flex-row gap-6">
                    <div className="w-40 sm:w-44 shrink-0 mx-auto sm:mx-0 rounded-sm overflow-hidden border border-[#D6AD55]/30">
                      <MoviePoster movie={result} size="card" />
                    </div>

                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-xs tracking-[0.2em] uppercase text-[#E8C77E]">
                          Your Selection
                        </p>
                        <h2 className="mt-1.5 font-display text-3xl text-[#F5F3EC] leading-tight">
                          {result.title}
                        </h2>
                        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#A7B2AE]">
                          <span className="tabular-nums">{result.releaseYear}</span>
                          <span aria-hidden="true">&middot;</span>
                          <span>{resultCountry?.name || result.productionCountries[0]}</span>
                          <span aria-hidden="true">&middot;</span>
                          <span>{result.originalLanguage}</span>
                          <span aria-hidden="true">&middot;</span>
                          <span>{result.genres.slice(0, 2).join(' / ')}</span>
                        </div>

                        {result.rating !== null && (
                          <p className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#E8C77E] tabular-nums">
                            <Star className="w-4 h-4 fill-[#D6AD55] text-[#D6AD55]" />
                            {result.rating.toFixed(1)}/10
                            <span className="text-xs font-normal text-[#A7B2AE]">
                              ({result.ratingSource})
                            </span>
                          </p>
                        )}

                        <p className="mt-4 text-sm text-[#F5F3EC]/85 leading-relaxed">
                          {result.synopsis}
                        </p>

                        {resetNotice && (
                          <p className="mt-3 text-xs text-[#E8C77E]/90">
                            You explored every eligible film in this filter — your spin history was reset.
                          </p>
                        )}
                      </div>

                      <div className="mt-6 flex flex-wrap items-center gap-3">
                        <Link
                          to={`/movie/${result.slug}`}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#D6AD55] text-[#071A19] text-sm font-semibold hover:bg-[#E8C77E] transition-colors"
                        >
                          View Movie Details
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={handleSpin}
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm border border-[#D6AD55]/45 text-[#E8C77E] text-sm font-medium hover:bg-[#D6AD55]/10 transition-colors"
                        >
                          <Shuffle className="w-4 h-4" />
                          Spin Again
                        </button>
                        <button
                          type="button"
                          onClick={handleShareResult}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm border border-[#F5F3EC]/15 text-[#F5F3EC]/85 text-sm hover:border-[#D6AD55]/45 transition-colors"
                        >
                          {copied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                          {copied ? 'Copied' : 'Share'}
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="idle"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="p-8 sm:p-10 rounded-sm border border-[#F5F3EC]/10 bg-[#092A27]/45"
                >
                  <p className="text-xs tracking-[0.2em] uppercase text-[#E8C77E] mb-3">
                    Ready to Spin
                  </p>
                  <h2 className="font-display text-3xl text-[#F5F3EC] leading-tight">
                    One fair spin. One remarkable film.
                  </h2>
                  <p className="mt-3 text-sm text-[#A7B2AE] leading-relaxed">
                    Every spin queries the eligible filtered catalog on our server using
                    cryptographically fair randomness. Recent picks are excluded during your session
                    so each turn brings something genuinely fresh.
                  </p>
                  <button
                    type="button"
                    onClick={handleSpin}
                    className="mt-7 inline-flex items-center gap-2 px-7 py-3.5 rounded-sm bg-[#D6AD55] text-[#071A19] text-sm font-semibold hover:bg-[#E8C77E] transition-colors"
                  >
                    <Shuffle className="w-4 h-4" />
                    Spin the Wheel
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
