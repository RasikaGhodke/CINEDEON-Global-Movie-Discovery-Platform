import { Link } from 'react-router-dom';
import { ArrowRight, Shuffle } from 'lucide-react';
import { CINEDEON_ASSETS } from '../lib/assets';
import { usePageMeta } from '../lib/usePageMeta';

const PRINCIPLES = [
  {
    title: 'Quality over quantity',
    body: 'We prioritize acclaimed, high-signal cinema using configurable rating and minimum vote-count thresholds rather than overwhelming catalogs.',
  },
  {
    title: 'Global perspective',
    body: 'Countries, languages, and film traditions are represented fairly — treating country of production and original language as distinct attributes.',
  },
  {
    title: 'Decision before overload',
    body: 'Essential context comes first, deeper film details come on demand, and Quick Spin turns hesitation into excitement.',
  },
  {
    title: 'Trust and transparency',
    body: 'Ratings clearly name their provider, demo data is labelled honestly, and viewing links only direct to legal destinations.',
  },
];

export default function AboutPage() {
  usePageMeta(
    'About Cinedeon',
    'The vision, mission, and guiding principles behind Cinedeon — a global movie discovery and decision platform.',
  );

  return (
    <div className="w-full">
      <section className="relative overflow-hidden border-b border-[#D6AD55]/16">
        <img
          src={CINEDEON_ASSETS.aboutCinema}
          alt="Intimate art-house cinema auditorium"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(100deg, rgba(7,26,25,0.96) 0%, rgba(7,26,25,0.82) 55%, rgba(7,26,25,0.52) 100%)',
          }}
        />
        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 py-20 sm:py-24 flex flex-col lg:flex-row lg:items-center justify-between gap-10">
          <div className="max-w-2xl">
            <p className="text-xs tracking-[0.22em] uppercase text-[#E8C77E] font-medium mb-4">
              About Cinedeon
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl text-[#F5F3EC] leading-[1.1] text-balance">
              The World Is Full of Stories. Let&apos;s Discover Them.
            </h1>
            <p className="mt-6 text-base sm:text-lg text-[#F5F3EC]/82 leading-relaxed max-w-2xl">
              Cinedeon is a global movie discovery and decision platform designed to make outstanding
              cinema from every corner of the world easier to discover.
            </p>
          </div>
          <div className="shrink-0">
            <img
              src={CINEDEON_ASSETS.logo}
              alt="Cinedeon official emblem"
              className="w-48 sm:w-60 h-auto rounded-sm ring-1 ring-[#D6AD55]/40 shadow-[0_20px_50px_rgba(0,0,0,0.6)]"
            />
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-20 space-y-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16">
          <div>
            <h2 className="text-xs tracking-[0.22em] uppercase text-[#E8C77E] mb-3">Our Mission</h2>
            <p className="font-display text-2xl sm:text-3xl text-[#F5F3EC] leading-snug">
              Reduce the time people spend deciding what to watch while encouraging them to explore
              films, languages, and cultures beyond familiar industries.
            </p>
          </div>
          <div>
            <h2 className="text-xs tracking-[0.22em] uppercase text-[#E8C77E] mb-3">Our Vision</h2>
            <p className="text-base text-[#A7B2AE] leading-relaxed">
              Connect audiences everywhere with extraordinary stories through a simple, enjoyable,
              and trusted country-first discovery experience. Public browsing always works without
              requiring account creation.
            </p>
            <p className="mt-6 font-display text-xl italic text-[#E8C77E]">
              &ldquo;Discover a film you would never have found — and find it in less than a minute.&rdquo;
            </p>
          </div>
        </div>

        <div className="pt-12 border-t border-[#F5F3EC]/10">
          <h2 className="font-display text-3xl text-[#F5F3EC] mb-8">Product Principles</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            {PRINCIPLES.map((item, idx) => (
              <div key={item.title} className="pt-5 border-t border-[#D6AD55]/30">
                <span className="text-xs tracking-[0.2em] text-[#D6AD55] font-semibold tabular-nums">
                  0{idx + 1}
                </span>
                <h3 className="mt-2 font-display text-2xl text-[#F5F3EC]">{item.title}</h3>
                <p className="mt-2 text-sm text-[#A7B2AE] leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="p-8 rounded-sm bg-[#092A27] border border-[#D6AD55]/25 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl text-[#F5F3EC]">
              Ready to travel through cinema?
            </h2>
            <p className="mt-1.5 text-sm text-[#A7B2AE]">
              Start with the interactive world map or let fate select your next film.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/quick-spin"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-[#D6AD55] text-[#071A19] text-sm font-semibold hover:bg-[#E8C77E] transition-colors"
            >
              <Shuffle className="w-4 h-4" />
              Quick Spin
            </Link>
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-sm border border-[#D6AD55]/45 text-[#E8C77E] text-sm font-medium hover:bg-[#D6AD55]/10 transition-colors"
            >
              Explore Countries
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
