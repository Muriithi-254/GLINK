import {
  ArrowUpRight,
  Lock,
  ShieldCheck,
  Activity,
} from 'lucide-react';
import { motion } from 'motion/react';
import { Reveal, SMART_EASE } from './MotionPrimitives';
import { EXTERNAL_LINKS, SECURITY_PILLARS } from '../data/glinkData';

const PILLAR_ICONS = {
  encrypted: Lock,
  privacy: ShieldCheck,
  monitored: Activity,
} as const;

export default function SecurityAndStorySection() {

  return (
    <section
      id="security"
      className="border-b border-white/10 bg-black/35 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left Column: Connect Smart, Pay Less */}
          <Reveal delay={0} className="flex flex-col lg:col-span-5">
            <article className="flex flex-1 flex-col justify-between rounded-2xl border border-white/15 bg-[#0B111C]/80 p-6 backdrop-blur-md sm:p-8">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#ffffff]">
                  01. Instant Hotspot Access
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#368fe7] sm:text-3xl [text-wrap:balance]">
                  Connect Smart, Pay Less
                </h2>
                <p className="mt-4 text-base leading-relaxed text-slate-300">
                  G-LINK gives you instant, highly affordable hotspot access the moment
                  you plug in. Fast, simple, and safe. Your connection is always
                  protected.
                </p>
                <p className="mt-4 text-base leading-relaxed text-slate-300">
                  Starting at just{' '}
                  <strong className="font-mono font-semibold text-[#368fe7] tabular-nums">
                    10/-
                  </strong>
                  , we deliver the fastest, easiest path to reliable Wi-Fi. Plus, our
                  dedicated local support team is always on standby to ensure you stay
                  seamlessly connected.
                </p>
              </div>

              <div className="mt-8">
                <a
                  href={EXTERNAL_LINKS.portal}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#368FE7] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#1BA7F3] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  Learn More
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </article>
          </Reveal>

          {/* Right Column: Your Security and Trust */}
          <Reveal delay={0.08} className="flex flex-col lg:col-span-7">
            <article className="flex flex-1 flex-col justify-between rounded-2xl border border-white/15 bg-[#0B111C]/80 p-6 backdrop-blur-md sm:p-8">
              <p className="text-xs font-semibold tracking-wider text-[#ffffff]">
                02. Network Protection
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#368fe7] sm:text-3xl [text-wrap:balance]">
                Your Security and Trust
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-300">
                Public Wi-Fi shouldn&apos;t mean compromised safety. At G-LINK, we protect
                your connection with professional-grade protocols so you can browse with
                complete peace of mind.
              </p>

              <ul className="mt-6 space-y-4">
                {SECURITY_PILLARS.map((pillar, index) => {
                  const Icon =
                    PILLAR_ICONS[pillar.id as keyof typeof PILLAR_ICONS] ?? ShieldCheck;
                  return (
                    <motion.li
                      key={pillar.id}
                      initial={{ opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.4, ease: SMART_EASE, delay: 0.08 + index * 0.06 }}
                      className="flex items-start gap-4 rounded-xl border border-white/10 bg-[#080D16] p-4"
                    >
                      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#368FE7]/15 text-[#368FE7]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="font-display text-sm font-semibold text-[#368fe7]">
                          {pillar.title}
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed text-slate-300">
                          {pillar.description}
                        </p>
                      </div>
                    </motion.li>
                  );
                })}
              </ul>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                <p className="text-sm font-medium text-slate-200">
                  Browse, stream, and shop freely, G-LINK has got you covered.
                </p>
                <a
                  href={EXTERNAL_LINKS.portal}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-[#368FE7] transition-colors hover:text-[#65B5FF] whitespace-nowrap shrink-0"
                >
                  Learn more
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </article>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
