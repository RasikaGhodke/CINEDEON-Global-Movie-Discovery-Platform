import { useState, useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

const NAV_LINKS = [
  { to: '/explore', label: 'Countries' },
  { to: '/movies', label: 'Movies' },
  { to: '/languages', label: 'Languages' },
  { to: '/search', label: 'Search' },
  { to: '/about', label: 'About' },
];

export function BrandMark({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="14" cy="14" r="11.5" stroke="#D6AD55" strokeWidth="1.5" />
      <ellipse cx="14" cy="14" rx="5.2" ry="11.5" stroke="#D6AD55" strokeWidth="1.2" strokeOpacity="0.8" />
      <path d="M3.5 14h21" stroke="#D6AD55" strokeWidth="1.1" strokeOpacity="0.6" />
      <path d="M12.2 10.6L17.8 14L12.2 17.4V10.6Z" fill="#D6AD55" />
    </svg>
  );
}

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#071A19] text-[#F5F3EC]">
      {/* Strict 3-zone Top Bar Contract */}
      <header
        className={`sticky top-0 z-50 w-full transition-colors duration-200 ${
          scrolled
            ? 'bg-[#071A19]/95 backdrop-blur-md border-b border-[#D6AD55]/18'
            : 'bg-[#071A19]/80 backdrop-blur-sm border-b border-[#F5F3EC]/8'
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            to="/"
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#D6AD55]"
            aria-label="Cinedeon Home"
          >
            <BrandMark className="w-6 h-6 shrink-0" />
            <span className="font-display text-xl tracking-[0.14em] font-semibold text-[#F5F3EC] whitespace-nowrap">
              CINEDEON
            </span>
          </Link>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            className="hidden md:flex items-center gap-7"
            aria-label="Primary navigation"
          >
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `relative py-1 text-sm font-medium tracking-wide transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'text-[#E8C77E] after:content-[""] after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-px after:bg-[#D6AD55]'
                      : 'text-[#A7B2AE] hover:text-[#F5F3EC]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: 1 primary action (+ mobile menu trigger) */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/quick-spin"
              className="hidden sm:inline-flex items-center justify-center px-5 py-2 text-sm font-semibold rounded-sm bg-[#D6AD55] text-[#071A19] hover:bg-[#E8C77E] transition-colors whitespace-nowrap shrink-0"
            >
              Quick Spin
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-sm border border-[#F5F3EC]/15 text-[#F5F3EC] hover:border-[#D6AD55]/60 transition-colors"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.nav
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="md:hidden border-t border-[#D6AD55]/18 bg-[#092A27] px-5 py-5 flex flex-col gap-1"
              aria-label="Mobile navigation"
            >
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `py-3 px-2 text-base font-medium border-b border-[#F5F3EC]/8 transition-colors ${
                      isActive ? 'text-[#E8C77E]' : 'text-[#F5F3EC]/85 hover:text-[#E8C77E]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to="/where-to-watch"
                className="py-3 px-2 text-base font-medium border-b border-[#F5F3EC]/8 text-[#A7B2AE] hover:text-[#F5F3EC]"
              >
                Where to Watch
              </Link>
              <Link
                to="/quick-spin"
                className="mt-4 w-full inline-flex items-center justify-center py-3 px-4 rounded-sm bg-[#D6AD55] text-[#071A19] font-semibold hover:bg-[#E8C77E] transition-colors"
              >
                Try Quick Spin
              </Link>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-1 w-full">
        <Outlet />
      </main>

      {/* Editorial Footer */}
      <footer className="bg-[#051211] border-t border-[#D6AD55]/15 mt-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 sm:py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#F5F3EC]/10">
            <div className="md:col-span-4 space-y-4">
              <Link to="/" className="inline-flex items-center gap-2.5">
                <BrandMark className="w-6 h-6" />
                <span className="font-display text-xl tracking-[0.14em] font-semibold text-[#F5F3EC]">
                  CINEDEON
                </span>
              </Link>
              <p className="text-sm text-[#D6AD55] tracking-wide font-medium">
                Discover the World&apos;s Greatest Stories.
              </p>
              <p className="text-sm text-[#A7B2AE] leading-relaxed max-w-sm">
                Come. Discover. Live. A global movie discovery companion designed to help you find
                extraordinary cinema across borders in under a minute.
              </p>
            </div>

            <div className="md:col-span-2 space-y-3">
              <h3 className="text-xs font-semibold tracking-widest uppercase text-[#E8C77E]">
                Discover
              </h3>
              <ul className="space-y-2.5 text-sm text-[#A7B2AE]">
                <li><Link to="/" className="hover:text-[#F5F3EC] transition-colors">World Map</Link></li>
                <li><Link to="/explore" className="hover:text-[#F5F3EC] transition-colors">Explore Countries</Link></li>
                <li><Link to="/movies" className="hover:text-[#F5F3EC] transition-colors">All Movies</Link></li>
                <li><Link to="/languages" className="hover:text-[#F5F3EC] transition-colors">By Language</Link></li>
                <li><Link to="/quick-spin" className="hover:text-[#F5F3EC] transition-colors">Quick Spin</Link></li>
              </ul>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h3 className="text-xs font-semibold tracking-widest uppercase text-[#E8C77E]">
                Platform
              </h3>
              <ul className="space-y-2.5 text-sm text-[#A7B2AE]">
                <li><Link to="/where-to-watch" className="hover:text-[#F5F3EC] transition-colors">Where to Watch</Link></li>
                <li><Link to="/search" className="hover:text-[#F5F3EC] transition-colors">Global Search</Link></li>
                <li><Link to="/about" className="hover:text-[#F5F3EC] transition-colors">About Cinedeon</Link></li>
                <li><Link to="/contact" className="hover:text-[#F5F3EC] transition-colors">Contact</Link></li>
                <li><Link to="/admin" className="hover:text-[#F5F3EC] transition-colors">Admin Console</Link></li>
              </ul>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h3 className="text-xs font-semibold tracking-widest uppercase text-[#E8C77E]">
                Legal &amp; Trust
              </h3>
              <ul className="space-y-2.5 text-sm text-[#A7B2AE]">
                <li><Link to="/privacy" className="hover:text-[#F5F3EC] transition-colors">Privacy Policy</Link></li>
                <li><Link to="/terms" className="hover:text-[#F5F3EC] transition-colors">Terms and Conditions</Link></li>
              </ul>
              <p className="pt-2 text-xs text-[#A7B2AE]/80 leading-relaxed">
                Cinedeon does not host or stream copyrighted films. Viewing options always direct
                to legitimate third-party services when verified provider data is available.
              </p>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#A7B2AE]">
            <p>&copy; {new Date().getFullYear()} Cinedeon. All rights reserved.</p>
            <p className="text-[#A7B2AE]/80">
              Movie metadata supports live TMDB integration with clearly labelled curated demonstration mode.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
