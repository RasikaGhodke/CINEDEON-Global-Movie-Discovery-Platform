import { AlertCircle, Compass, Film } from 'lucide-react';
import { Link } from 'react-router-dom';

export function LoadingState({ message = 'Discovering extraordinary stories...' }: { message?: string }) {
  return (
    <div className="py-20 flex flex-col items-center justify-center text-center gap-4">
      <div className="w-10 h-10 rounded-full border-2 border-[#D6AD55]/25 border-t-[#D6AD55] animate-spin" />
      <p className="font-display text-lg text-[#E8C77E]">{message}</p>
    </div>
  );
}

export function MovieGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-5">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex flex-col gap-2.5 animate-pulse">
          <div className="aspect-[2/3] w-full rounded-sm bg-[#092A27] border border-[#F5F3EC]/5" />
          <div className="h-4 w-3/4 bg-[#092A27] rounded-sm" />
          <div className="h-3 w-1/2 bg-[#092A27]/80 rounded-sm" />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({
  title = 'No eligible movies found',
  message = 'No highly rated movies are currently available for this selection. Try another language or country.',
  actionLabel,
  actionTo,
  onReset,
}: {
  title?: string;
  message?: string;
  actionLabel?: string;
  actionTo?: string;
  onReset?: () => void;
}) {
  return (
    <div className="py-16 px-6 max-w-xl mx-auto text-center border border-[#F5F3EC]/10 rounded-sm bg-[#092A27]/50">
      <Film className="w-8 h-8 text-[#D6AD55] mx-auto mb-4" strokeWidth={1.5} />
      <h3 className="font-display text-2xl text-[#F5F3EC]">{title}</h3>
      <p className="mt-2.5 text-sm text-[#A7B2AE] leading-relaxed">{message}</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className="px-5 py-2.5 text-sm font-semibold rounded-sm bg-[#D6AD55] text-[#071A19] hover:bg-[#E8C77E] transition-colors"
          >
            Reset Filters
          </button>
        )}
        {actionTo && actionLabel && (
          <Link
            to={actionTo}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-sm border border-[#D6AD55]/45 text-[#E8C77E] hover:bg-[#D6AD55]/10 transition-colors"
          >
            <Compass className="w-4 h-4" />
            {actionLabel}
          </Link>
        )}
      </div>
    </div>
  );
}

export function ErrorState({
  message = "We're having trouble connecting to our movie database. Please try again shortly.",
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="py-16 px-6 max-w-xl mx-auto text-center border border-[#A83A36]/40 rounded-sm bg-[#092A27]/70">
      <AlertCircle className="w-8 h-8 text-[#A83A36] mx-auto mb-4" strokeWidth={1.6} />
      <h3 className="font-display text-2xl text-[#F5F3EC]">Unable to load collection</h3>
      <p className="mt-2.5 text-sm text-[#A7B2AE] leading-relaxed">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 px-5 py-2.5 text-sm font-semibold rounded-sm bg-[#D6AD55] text-[#071A19] hover:bg-[#E8C77E] transition-colors"
        >
          Try Again
        </button>
      )}
    </div>
  );
}
