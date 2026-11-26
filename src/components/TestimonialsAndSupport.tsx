import { useState, FormEvent } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  MessageCircle,
  MessageSquare,
  Quote,
  Star,
} from 'lucide-react';
import { motion } from 'motion/react';
import { Reveal, SMART_EASE } from './MotionPrimitives';
import { EXTERNAL_LINKS, TESTIMONIALS } from '../data/glinkData';
import { INQUIRY_CONSTRAINTS } from '../lib/inquiries';

export default function TestimonialsAndSupport() {
  const [avatarErrors, setAvatarErrors] = useState<Record<string, boolean>>({});
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState('Hotspot Access');
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSupportSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedName = name.trim().slice(0, INQUIRY_CONSTRAINTS.NAME_MAX);
    const cleanedPhone = phone.replace(/[\s-]/g, '').slice(0, INQUIRY_CONSTRAINTS.PHONE_MAX);
    const trimmedMessage = message.trim().slice(0, INQUIRY_CONSTRAINTS.MESSAGE_MAX);

    if (trimmedName.length < INQUIRY_CONSTRAINTS.NAME_MIN) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (
      cleanedPhone.length < INQUIRY_CONSTRAINTS.PHONE_MIN ||
      !INQUIRY_CONSTRAINTS.PHONE_REGEX.test(cleanedPhone)
    ) {
      setErrorMsg('Please enter a valid phone number (e.g. 0712 345 678).');
      return;
    }
    if (trimmedMessage.length < INQUIRY_CONSTRAINTS.MESSAGE_MIN) {
      setErrorMsg('Please briefly describe how our team can help you.');
      return;
    }
    if (
      !INQUIRY_CONSTRAINTS.TOPICS.includes(
        topic as (typeof INQUIRY_CONSTRAINTS.TOPICS)[number],
      )
    ) {
      setErrorMsg('Please select a valid support topic.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          phone: cleanedPhone,
          topic,
          message: trimmedMessage,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setErrorMsg(data.error || 'Unable to send your inquiry. Please try again.');
        return;
      }
      setSubmitted(true);
    } catch {
      setErrorMsg('Network error while sending your inquiry. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* Customer Testimonials */}
      <section
        id="reviews"
        className="border-b border-white/10 bg-black/45 py-20 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#ffffff]">
              05. Customer Testimonials
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#368fe7] sm:text-4xl [text-wrap:balance]">
              What Our Customers Are Saying About Us
            </h2>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
            {TESTIMONIALS.map((review, index) => (
              <motion.blockquote
                key={review.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.5, ease: SMART_EASE, delay: index * 0.08 }}
                className="group flex flex-col justify-between rounded-2xl border border-white/15 bg-[#0B111C]/80 p-6 backdrop-blur-md transition-transform duration-200 hover:-translate-y-0.5 sm:p-8"
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    {/* Explicit rating with text label + stars for color-blind accessibility */}
                    <div
                      className="flex items-center gap-2"
                      aria-label={`${review.rating} out of 5 stars`}
                    >
                      <div className="flex items-center gap-0.5 text-[#F3CC00]">
                        {Array.from({ length: review.rating }).map((_, idx) => (
                          <Star
                            key={idx}
                            className="h-4 w-4 fill-current"
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                      <span className="font-mono text-xs font-semibold text-slate-300 tabular-nums">
                        {review.rating}.0 / 5
                      </span>
                    </div>

                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#368FE7]/15 text-[#368FE7]">
                      <Quote className="h-4 w-4" aria-hidden="true" />
                    </div>
                  </div>

                  <p className="mt-6 text-base italic leading-relaxed text-slate-200">
                    {review.quote}
                  </p>
                </div>

                <footer className="mt-8 flex items-center gap-4 border-t border-white/10 pt-5">
                  {!avatarErrors[review.id] ? (
                    <img
                      src={review.avatarSrc}
                      alt={review.avatarAlt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setAvatarErrors((prev) => ({ ...prev, [review.id]: true }))
                      }
                      className="h-14 w-14 shrink-0 rounded-full border border-white/15 object-cover transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#0D1422] font-display text-base font-bold text-[#368FE7]">
                      {review.name.charAt(0)}
                    </div>
                  )}
                  <div>
                    <cite className="block font-display text-base font-bold not-italic text-white">
                      {review.name}
                    </cite>
                    <span className="text-sm text-[#65B5FF]">{review.role}</span>
                  </div>
                </footer>
              </motion.blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* Support & Local Assistance */}
      <section
        id="support"
        className="border-b border-white/10 bg-black/35 py-20 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Assistance Copy & Direct Channels */}
            <Reveal delay={0} className="lg:col-span-5">
              <p className="text-xs font-semibold tracking-wider text-[#ffffff]">
                06. Local Maraba Support
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#368fe7] [text-wrap:balance]">
                Need Assistance? We&apos;re Here to Help.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-300">
                Your connection is our priority. If you have questions about your access,
                need technical support, or want to discuss coverage, our local team is
                ready to assist you.
              </p>

              <p className="mt-6 text-sm font-semibold text-[#65B5FF]">
                Use the links below to reach us:
              </p>

              <div className="mt-4 space-y-3">
                <a
                  href={EXTERNAL_LINKS.whatsappDirect}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-12 items-center justify-between rounded-xl border border-white/10 bg-[#0D1422] px-4 py-3 text-sm font-medium text-white transition-colors duration-150 hover:border-emerald-400/50 hover:bg-emerald-500/10"
                >
                  <span className="flex items-center gap-3">
                    <MessageSquare className="h-5 w-5 text-emerald-400" aria-hidden="true" />
                    Message Us Directly on WhatsApp
                  </span>
                  <ExternalLink className="h-4 w-4 text-slate-400" aria-hidden="true" />
                </a>

                <a
                  href={EXTERNAL_LINKS.whatsappChannel}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-12 items-center justify-between rounded-xl border border-white/10 bg-[#0D1422] px-4 py-3 text-sm font-medium text-white transition-colors duration-150 hover:border-emerald-400/50 hover:bg-emerald-500/10"
                >
                  <span className="flex items-center gap-3">
                    <MessageCircle className="h-5 w-5 text-emerald-400" aria-hidden="true" />
                    G-LINK WhatsApp Channel &amp; Updates
                  </span>
                  <ExternalLink className="h-4 w-4 text-slate-400" aria-hidden="true" />
                </a>
              </div>
            </Reveal>

            {/* Validated Local Support & Coverage Form */}
            <Reveal delay={0.08} className="lg:col-span-7">
              <div className="rounded-2xl border border-white/15 bg-[#0B111C]/80 p-6 backdrop-blur-md sm:p-8">
                {submitted ? (
                  <div className="py-8 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                      <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 font-display text-xl font-bold text-white">
                      Support Request Received
                    </h3>
                    <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-300">
                      Thank you, <span className="font-semibold text-white">{name}</span>.
                      Our Maraba support team will follow up at{' '}
                      <span className="font-mono text-white">{phone}</span> regarding{' '}
                      {topic}.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setName('');
                        setPhone('');
                        setMessage('');
                      }}
                      className="mt-6 inline-flex min-h-10 items-center justify-center rounded-lg border border-white/20 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-white/10 cursor-pointer"
                    >
                      Send Another Inquiry
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSupportSubmit} noValidate className="space-y-5">
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="support-name"
                          className="block text-sm font-medium text-slate-200"
                        >
                          Full Name
                        </label>
                        <input
                          id="support-name"
                          type="text"
                          value={name}
                          maxLength={INQUIRY_CONSTRAINTS.NAME_MAX}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="e.g. Patrick N."
                          required
                          className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#070B12] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#368FE7] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="support-phone"
                          className="block text-sm font-medium text-slate-200"
                        >
                          Phone Number
                        </label>
                        <input
                          id="support-phone"
                          type="tel"
                          value={phone}
                          maxLength={INQUIRY_CONSTRAINTS.PHONE_MAX}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="e.g. 0712 345 678"
                          required
                          className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#070B12] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#368FE7] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="support-topic"
                        className="block text-sm font-medium text-slate-200"
                      >
                        How can we help?
                      </label>
                      <select
                        id="support-topic"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#070B12] px-3.5 py-2.5 text-sm text-white focus:border-[#368FE7] focus:outline-none"
                      >
                        <option value="Hotspot Access">Hotspot Access &amp; Vouchers</option>
                        <option value="Home PPPoE Setup">Home PPPoE Installation</option>
                        <option value="Coverage Inquiry">Coverage Inquiry</option>
                        <option value="Technical Support">Technical Support</option>
                        <option value="Visit Shop">Visit Shop</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="support-message"
                        className="block text-sm font-medium text-slate-200"
                      >
                        Details
                      </label>
                      <textarea
                        id="support-message"
                        rows={3}
                        value={message}
                        maxLength={INQUIRY_CONSTRAINTS.MESSAGE_MAX}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Tell us your area in Maraba or the issue you're experiencing..."
                        required
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#070B12] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#368FE7] focus:outline-none"
                      />
                    </div>

                    {errorMsg && (
                      <p role="alert" className="text-sm font-medium text-rose-400">
                        {errorMsg}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex min-h-11 w-full items-center justify-center rounded-lg bg-[#368FE7] px-5 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#1BA7F3] disabled:opacity-60 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      {isSubmitting ? 'Sending Inquiry...' : 'Request Assistance'}
                    </button>
                  </form>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
