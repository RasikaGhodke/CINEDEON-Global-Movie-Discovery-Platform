import { useState, type FormEvent } from 'react';
import { CheckCircle2, Mail, Send } from 'lucide-react';
import { api } from '../lib/api';
import { usePageMeta } from '../lib/usePageMeta';

export default function ContactPage() {
  usePageMeta('Contact', 'Get in touch with the Cinedeon team about film curation, data partnerships, or feedback.');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('General Inquiry');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await api.submitContact({ name, email, subject, message });
      setSubmitted(true);
      setName('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send your message right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
      <div className="max-w-xl mb-10">
        <p className="text-xs tracking-[0.22em] uppercase text-[#E8C77E] font-medium mb-3">
          Get in Touch
        </p>
        <h1 className="font-display text-4xl sm:text-5xl text-[#F5F3EC] tracking-tight">
          Contact Cinedeon
        </h1>
        <p className="mt-3 text-base text-[#A7B2AE] leading-relaxed">
          Have a country or language suggestion, metadata correction, or partnership inquiry? Send
          us a note and we will review it carefully.
        </p>
      </div>

      {submitted ? (
        <div className="p-8 rounded-sm bg-[#092A27] border border-[#D6AD55]/35 text-center space-y-4">
          <CheckCircle2 className="w-10 h-10 text-[#D6AD55] mx-auto" />
          <h2 className="font-display text-2xl text-[#F5F3EC]">Message Received</h2>
          <p className="text-sm text-[#A7B2AE] max-w-md mx-auto">
            Thank you for writing to Cinedeon. Your message has been recorded for review.
          </p>
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="mt-2 px-5 py-2.5 text-sm font-semibold rounded-sm bg-[#D6AD55] text-[#071A19] hover:bg-[#E8C77E]"
          >
            Send Another Message
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="p-6 sm:p-8 rounded-sm bg-[#092A27] border border-[#F5F3EC]/10 space-y-5"
        >
          {error && (
            <p className="p-3 rounded-sm bg-[#A83A36]/20 border border-[#A83A36]/50 text-sm text-[#F5F3EC]">
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <label className="flex flex-col gap-1.5 text-xs text-[#A7B2AE]">
              <span>Your Name</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Aarav Mehta"
                className="px-4 py-2.5 text-sm rounded-sm bg-[#071A19] border border-[#D6AD55]/25 text-[#F5F3EC] placeholder:text-[#A7B2AE]/55 focus:outline-none focus:border-[#D6AD55]"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-xs text-[#A7B2AE]">
              <span>Email Address</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="px-4 py-2.5 text-sm rounded-sm bg-[#071A19] border border-[#D6AD55]/25 text-[#F5F3EC] placeholder:text-[#A7B2AE]/55 focus:outline-none focus:border-[#D6AD55]"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1.5 text-xs text-[#A7B2AE]">
            <span>Topic</span>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="px-4 py-2.5 text-sm rounded-sm bg-[#071A19] border border-[#D6AD55]/25 text-[#F5F3EC] focus:outline-none focus:border-[#D6AD55]"
            >
              <option>General Inquiry</option>
              <option>Suggest a Country or Film</option>
              <option>Metadata Correction</option>
              <option>Data or Licensing Partnership</option>
              <option>Report an Issue</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-xs text-[#A7B2AE]">
            <span>Message</span>
            <textarea
              required
              minLength={10}
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us how we can help improve your global cinema discovery experience..."
              className="px-4 py-3 text-sm rounded-sm bg-[#071A19] border border-[#D6AD55]/25 text-[#F5F3EC] placeholder:text-[#A7B2AE]/55 focus:outline-none focus:border-[#D6AD55] resize-y"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <span className="inline-flex items-center gap-2 text-xs text-[#A7B2AE]">
              <Mail className="w-4 h-4 text-[#D6AD55]" />
              Public browsing never requires an account.
            </span>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-sm bg-[#D6AD55] text-[#071A19] text-sm font-semibold hover:bg-[#E8C77E] transition-colors disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
              {submitting ? 'Sending...' : 'Send Message'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
