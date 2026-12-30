import { Link } from 'react-router-dom';
import { Globe2, Shuffle } from 'lucide-react';
import { usePageMeta } from '../lib/usePageMeta';

export default function NotFoundPage() {
  usePageMeta('Page Not Found', 'The requested page could not be found on Cinedeon.');

  return (
    <div className="max-w-2xl mx-auto px-5 sm:px-8 py-24 sm:py-32 text-center">
      <p className="text-xs tracking-[0.26em] uppercase text-[#D6AD55] font-medium mb-4 tabular-nums">
        404
      </p>
      <h1 className="font-display text-4xl sm:text-5xl text-[#F5F3EC] tracking-tight">
        This Reel Was Missing
      </h1>
      <p className="mt-4 text-base text-[#A7B2AE] leading-relaxed">
        The story or destination you were looking for could not be found. Return to our interactive
        world map or spin Quick Spin for a fresh recommendation.
      </p>
      <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-[#D6AD55] text-[#071A19] text-sm font-semibold hover:bg-[#E8C77E] transition-colors"
        >
          <Globe2 className="w-4 h-4" />
          Back to World Map
        </Link>
        <Link
          to="/quick-spin"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-sm border border-[#D6AD55]/45 text-[#E8C77E] text-sm font-medium hover:bg-[#D6AD55]/10 transition-colors"
        >
          <Shuffle className="w-4 h-4" />
          Try Quick Spin
        </Link>
      </div>
    </div>
  );
}
