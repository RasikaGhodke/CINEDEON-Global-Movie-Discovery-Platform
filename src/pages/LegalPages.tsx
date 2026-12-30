import { usePageMeta } from '../lib/usePageMeta';

export function PrivacyPolicyPage() {
  usePageMeta('Privacy Policy', 'How Cinedeon handles visitor privacy with account-free public movie discovery.');

  return (
    <article className="max-w-3xl mx-auto px-5 sm:px-8 py-14 sm:py-20 space-y-8">
      <header className="pb-6 border-b border-[#F5F3EC]/10">
        <p className="text-xs tracking-[0.22em] uppercase text-[#E8C77E] font-medium mb-3">
          Legal &amp; Trust
        </p>
        <h1 className="font-display text-4xl text-[#F5F3EC]">Privacy Policy</h1>
        <p className="mt-2 text-xs text-[#A7B2AE]">Last updated: December 2026</p>
      </header>

      <section className="space-y-3 text-sm text-[#F5F3EC]/82 leading-relaxed">
        <h2 className="font-display text-2xl text-[#F5F3EC]">1. Account-Free Browsing</h2>
        <p>
          Cinedeon allows public movie discovery without requiring account registration or personal
          profile creation. You can explore countries, filter languages, and spin Quick Spin without
          submitting personal information.
        </p>
      </section>

      <section className="space-y-3 text-sm text-[#F5F3EC]/82 leading-relaxed">
        <h2 className="font-display text-2xl text-[#F5F3EC]">2. Session Spin History</h2>
        <p>
          To prevent Quick Spin from repeating the same movie immediately, Cinedeon stores a
          temporary list of recently drawn film IDs strictly inside your browser&apos;s{' '}
          <code className="text-[#E8C77E]">sessionStorage</code>. This list never identifies you
          personally and can be cleared at any time using the Reset Seen control.
        </p>
      </section>

      <section className="space-y-3 text-sm text-[#F5F3EC]/82 leading-relaxed">
        <h2 className="font-display text-2xl text-[#F5F3EC]">3. Contact Inquiries</h2>
        <p>
          Information submitted through the Contact form (name, email, topic, and message) is used
          solely to respond to your inquiry or review your catalog feedback. We do not sell or
          broker personal information to third parties.
        </p>
      </section>

      <section className="space-y-3 text-sm text-[#F5F3EC]/82 leading-relaxed">
        <h2 className="font-display text-2xl text-[#F5F3EC]">4. Third-Party Links</h2>
        <p>
          Movie details may link to external trailer search results or authorized streaming
          providers. Visiting those third-party websites is governed by their respective privacy
          policies.
        </p>
      </section>
    </article>
  );
}

export function TermsPage() {
  usePageMeta('Terms and Conditions', 'Terms of use, third-party metadata notices, and anti-piracy commitment for Cinedeon.');

  return (
    <article className="max-w-3xl mx-auto px-5 sm:px-8 py-14 sm:py-20 space-y-8">
      <header className="pb-6 border-b border-[#F5F3EC]/10">
        <p className="text-xs tracking-[0.22em] uppercase text-[#E8C77E] font-medium mb-3">
          Legal &amp; Trust
        </p>
        <h1 className="font-display text-4xl text-[#F5F3EC]">Terms and Conditions</h1>
        <p className="mt-2 text-xs text-[#A7B2AE]">Last updated: December 2026</p>
      </header>

      <section className="space-y-3 text-sm text-[#F5F3EC]/82 leading-relaxed">
        <h2 className="font-display text-2xl text-[#F5F3EC]">1. Discovery Platform Only</h2>
        <p>
          Cinedeon is an editorial movie discovery and decision platform. Cinedeon does not host,
          stream, distribute, or link to pirated or unauthorized film copies.
        </p>
      </section>

      <section className="space-y-3 text-sm text-[#F5F3EC]/82 leading-relaxed">
        <h2 className="font-display text-2xl text-[#F5F3EC]">2. Metadata &amp; Ratings Attribution</h2>
        <p>
          Ratings displayed across Cinedeon identify their source explicitly. Ratings from different
          providers are never blended together. When operating without live TMDB API credentials,
          Cinedeon clearly labels records as curated demonstration references. Commercial launches
          must verify third-party API licensing, attribution, and image rights directly with the
          respective providers.
        </p>
      </section>

      <section className="space-y-3 text-sm text-[#F5F3EC]/82 leading-relaxed">
        <h2 className="font-display text-2xl text-[#F5F3EC]">3. Streaming Availability</h2>
        <p>
          Streaming, rental, and purchase availability varies by region and changes over time.
          Cinedeon never guarantees availability and displays &ldquo;Viewing information is
          currently unavailable&rdquo; when verified provider data is absent.
        </p>
      </section>

      <section className="space-y-3 text-sm text-[#F5F3EC]/82 leading-relaxed">
        <h2 className="font-display text-2xl text-[#F5F3EC]">4. Acceptable Use</h2>
        <p>
          You agree not to misuse API endpoints, scrape content unlawfully, or attempt unauthorized
          access to administrative routes.
        </p>
      </section>
    </article>
  );
}
