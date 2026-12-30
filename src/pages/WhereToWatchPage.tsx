import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, ShieldCheck, Shuffle, Tv } from 'lucide-react';
import { usePageMeta } from '../lib/usePageMeta';

const PROVIDERS = [
  { name: 'Netflix', note: 'Subscription streaming across international regions.' },
  { name: 'Amazon Prime Video', note: 'Subscription, rental, and digital purchase catalogs.' },
  { name: 'Disney+', note: 'Regional studio and curated cinema libraries.' },
  { name: 'Apple TV', note: 'High-definition digital rental and purchase storefront.' },
  { name: 'YouTube Movies', note: 'Legal rental and purchase options worldwide.' },
  { name: 'Regional Platforms', note: 'Authorized national and art-house streaming services.' },
];

export default function WhereToWatchPage() {
  usePageMeta(
    'Where to Watch',
    'How Cinedeon guides viewers to verified legal streaming, rental, and purchase options without hosting unauthorized content.',
  );

  const [region, setRegion] = useState('US');

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
      <div className="max-w-3xl mb-12">
        <p className="text-xs tracking-[0.22em] uppercase text-[#E8C77E] font-medium mb-3">
          Legal Streaming Discovery
        </p>
        <h1 className="font-display text-4xl sm:text-5xl text-[#F5F3EC] tracking-tight">
          Where to Watch
        </h1>
        <p className="mt-4 text-base text-[#A7B2AE] leading-relaxed">
          Cinedeon is a movie discovery platform — not a streaming service. We never host,
          distribute, or embed unauthorized films. When verified regional data is connected, we
          direct you solely to legitimate OTT, rental, and purchase providers.
        </p>
      </div>

      {/* Regional availability honesty notice */}
      <div className="p-6 sm:p-8 rounded-sm bg-[#092A27] border border-[#D6AD55]/25 mb-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-xl">
          <div className="flex items-center gap-2 text-[#E8C77E] mb-2">
            <ShieldCheck className="w-5 h-5" />
            <h2 className="font-display text-xl text-[#F5F3EC]">Verified Availability Policy</h2>
          </div>
          <p className="text-sm text-[#F5F3EC]/80 leading-relaxed">
            Viewing information is currently unavailable. Please check your preferred streaming
            platform. Cinedeon separates movie metadata from streaming rights and only displays
            live provider badges when backed by an authorized availability API.
          </p>
        </div>

        <label className="flex flex-col gap-1.5 text-xs text-[#A7B2AE] shrink-0">
          <span>Preferred Region</span>
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="px-4 py-2.5 text-sm rounded-sm bg-[#071A19] border border-[#D6AD55]/30 text-[#F5F3EC] focus:outline-none focus:border-[#D6AD55]"
          >
            <option value="US">United States</option>
            <option value="IN">India</option>
            <option value="GB">United Kingdom</option>
            <option value="CA">Canada</option>
            <option value="AU">Australia</option>
            <option value="FR">France</option>
            <option value="JP">Japan</option>
          </select>
        </label>
      </div>

      {/* Supported Legal Provider Categories */}
      <h2 className="font-display text-2xl sm:text-3xl text-[#F5F3EC] mb-6">
        Supported Legal Destinations
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-14">
        {PROVIDERS.map((p) => (
          <div
            key={p.name}
            className="p-6 rounded-sm bg-[#092A27]/65 border border-[#F5F3EC]/10"
          >
            <Tv className="w-5 h-5 text-[#D6AD55] mb-3" strokeWidth={1.6} />
            <h3 className="font-display text-xl text-[#F5F3EC]">{p.name}</h3>
            <p className="mt-2 text-sm text-[#A7B2AE] leading-relaxed">{p.note}</p>
            <p className="mt-3 text-[11px] uppercase tracking-wider text-[#E8C77E]/80">
              Region: {region} &middot; Awaiting live provider feed
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-4 pt-8 border-t border-[#F5F3EC]/10">
        <Link
          to="/movies"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-[#D6AD55] text-[#071A19] text-sm font-semibold hover:bg-[#E8C77E] transition-colors"
        >
          <Compass className="w-4 h-4" />
          Browse Movies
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
