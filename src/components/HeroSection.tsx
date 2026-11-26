import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { Reveal, SMART_EASE } from './MotionPrimitives';
import { IMAGES } from '../data/glinkData';

export default function HeroSection() {
  const [logoError, setLogoError] = useState(false);
  const [promoError, setPromoError] = useState(false);

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-white/10"
    >
      {/* Balanced scrim for text readability while preserving background clarity */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-b from-[#070B12]/65 via-[#070B12]/40 to-[#070B12]/70"
      />

      {/* Hero Foreground Content */}
      <div className="relative z-10 mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-3xl text-center">
          {/* Primary Value Proposition */}
          <div>
            {/* Centered G-LINK Brand Logo */}
            <Reveal immediate delay={0} className="flex justify-center">
              {!logoError ? (
                <motion.img
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, ease: SMART_EASE }}
                  src={IMAGES.logo}
                  alt="G-LINK Unlimited Connectivity"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoError(true)}
                  className="-my-3 mx-auto h-28 w-auto object-contain sm:h-36"
                />
              ) : (
                <span className="font-display text-2xl font-extrabold tracking-tight text-[#368FE7]">
                  G-LINK
                </span>
              )}
            </Reveal>

            {/* Advertisement Space After Logo */}
            <Reveal immediate delay={0.08} className="mt-8 mb-10">
              <figure className="group mx-auto max-w-2xl overflow-hidden rounded-2xl border border-white/15 bg-[#0B111C]/75 shadow-xl backdrop-blur-md">
                <div className="border-b border-white/10 bg-[#0B111C]/90 px-4 py-2.5 text-center font-display text-xs font-bold uppercase tracking-widest text-[#368fe7] sm:text-sm">
                  Special Weekend Offer
                </div>
                {!promoError ? (
                  <div className="overflow-hidden">
                    <motion.img
                      initial={{ opacity: 0, scale: 1.03 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.6, ease: SMART_EASE, delay: 0.1 }}
                      src={IMAGES.weekendPromo}
                      alt="G-LINK Anguka na 4hrs @ 11/- Saturday's & Sunday offer"
                      referrerPolicy="no-referrer"
                      onError={() => setPromoError(true)}
                      className="h-auto w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02]"
                    />
                  </div>
                ) : (
                  <div className="flex aspect-video w-full items-center justify-center bg-gradient-to-br from-[#0F172A] to-[#070B12] p-6">
                    <span className="font-display text-lg font-bold text-white">
                      Saturday&apos;s &amp; Sunday
                    </span>
                  </div>
                )}
                <figcaption className="border-t border-white/10 px-4 py-3 font-display text-sm font-semibold tracking-wide text-white sm:text-base">
                  Saturday&apos;s &amp; Sunday
                </figcaption>
              </figure>
            </Reveal>

            <Reveal immediate delay={0.14}>
              <h1
                className="mx-auto font-display font-extrabold tracking-tight text-[#368fe7] [text-wrap:balance]"
                style={{ fontSize: 'clamp(2.25rem, 4.5vw, 3.75rem)', lineHeight: 1.08 }}
              >
                Connect Smart, Pay Less.
              </h1>

              <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
                Instant, highly affordable hotspot access in Maraba starting at{' '}
                <span className="font-mono font-semibold text-[#368fe7] tabular-nums">
                  Ks 10/-
                </span>
                , plus dedicated monthly Home PPPoE internet for streaming, business, and
                creators.
              </p>

              {/* Primary Action */}
              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <a
                  href="#plans"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#368FE7] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#1BA7F3] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  Explore Plans
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
