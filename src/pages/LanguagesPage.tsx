import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Shuffle } from 'lucide-react';
import { api } from '../lib/api';
import { usePageMeta } from '../lib/usePageMeta';
import type { LanguageSummary } from '../shared/types';
import { ErrorState, LoadingState } from '../components/States';

export default function LanguagesPage() {
  usePageMeta('Discover by Language', 'Explore world cinema organized by original spoken language.');

  const [languages, setLanguages] = useState<LanguageSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getLanguages();
      setLanguages(res.languages);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load languages.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
      <div className="max-w-2xl mb-12">
        <p className="text-xs tracking-[0.22em] uppercase text-[#E8C77E] font-medium mb-3">
          Voices of World Cinema
        </p>
        <h1 className="font-display text-4xl sm:text-5xl text-[#F5F3EC] tracking-tight">
          Discover by Language
        </h1>
        <p className="mt-3 text-base text-[#A7B2AE] leading-relaxed">
          Original language is handled independently from country of production so you can explore
          cinema in the exact voice you wish to hear tonight.
        </p>
      </div>

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {languages.map((lang) => (
            <article
              key={lang.name}
              className="p-6 rounded-sm bg-[#092A27] border border-[#F5F3EC]/10 hover:border-[#D6AD55]/55 transition-colors flex flex-col justify-between gap-6"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-display text-2xl text-[#F5F3EC]">{lang.name}</h2>
                  <span className="text-xs text-[#E8C77E] tabular-nums pt-1">
                    {lang.movieCount} {lang.movieCount === 1 ? 'film' : 'films'}
                  </span>
                </div>

                <p className="mt-2 text-xs text-[#A7B2AE]">
                  Produced in: {lang.countries.join(', ')}
                </p>

                <p className="mt-4 text-xs text-[#F5F3EC]/75 leading-relaxed">
                  Highlights: {lang.sampleTitles.join(' · ')}
                </p>
              </div>

              <div className="pt-4 border-t border-[#F5F3EC]/10 flex items-center justify-between gap-3">
                <Link
                  to={`/movies?language=${encodeURIComponent(lang.name)}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#E8C77E] hover:text-[#F5F3EC]"
                >
                  View Films
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to={`/quick-spin?language=${encodeURIComponent(lang.name)}`}
                  className="inline-flex items-center gap-1.5 text-xs text-[#A7B2AE] hover:text-[#E8C77E]"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  Spin
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
