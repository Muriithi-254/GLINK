import { useState } from 'react';
import { Check } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Reveal, SMART_EASE } from './MotionPrimitives';
import { PLANS } from '../data/glinkData';

type PlanFilter = 'all' | 'hotspot' | 'home';

export default function PricingSection() {
  const [filter, setFilter] = useState<PlanFilter>('all');

  const visiblePlans =
    filter === 'all' ? PLANS : PLANS.filter((plan) => plan.category === filter);

  return (
    <section
      id="plans"
      className="border-b border-white/10 bg-black/45 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading + Filter Controls */}
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#ffffff]">
              03. Transparent Pricing
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#368fe7] sm:text-4xl [text-wrap:balance]">
              Simple Packages for Every Connection
            </h2>
            <p className="mt-3 max-w-xl text-base text-[#FFFFFF]">
              Pick a quick hotspot pass for the market or dedicated monthly PPPoE
              internet for your home and business.
            </p>
          </div>

          {/* Interactive Filter Tabs (Segmented Control) */}
          <div
            role="tablist"
            aria-label="Filter internet plans"
            className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-[#070B12] p-1"
          >
            {(
              [
                { id: 'all', label: 'Popular Plans' },
                { id: 'hotspot', label: 'Hotspot' },
                { id: 'home', label: 'Home PPPoE' },
              ] as const
            ).map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={`min-h-10 rounded-lg px-4 py-2 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#368FE7] ${
                    active
                      ? 'bg-[#368FE7] text-white'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
        </Reveal>

        {/* Plan Comparison Cards */}
        <div
          className={`mt-12 grid grid-cols-1 gap-6 ${
            visiblePlans.length === 1
              ? 'max-w-md'
              : visiblePlans.length === 2
                ? 'md:grid-cols-2'
                : 'lg:grid-cols-3'
          }`}
        >
          <AnimatePresence mode="popLayout">
            {visiblePlans.map((plan, index) => (
              <motion.article
                key={plan.id}
                layout
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.45, ease: SMART_EASE, delay: index * 0.08 }}
                className={`flex flex-col justify-between rounded-2xl border p-6 backdrop-blur-md transition-transform duration-200 hover:-translate-y-0.5 sm:p-8 ${
                  plan.highlighted
                    ? 'border-[#368FE7] bg-[#0F182A]/85'
                    : 'border-white/15 bg-[#0B111C]/80'
                }`}
              >
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#368fe7]">
                  {plan.tierLabel}
                </p>
                <h3 className="mt-2 font-display text-2xl font-bold text-white">
                  {plan.name}
                </h3>

                <div
                  className={`mt-4 flex items-baseline gap-2 border-b border-white/10 pb-5 ${
                    index === 0 ? 'text-[#368fe7]' : ''
                  }`}
                >
                  <span className="font-mono text-3xl font-bold text-[#368fe7] tabular-nums sm:text-4xl">
                    {plan.price}
                  </span>
                  <span className="font-mono text-sm text-slate-400 tabular-nums">
                    / {plan.duration}
                  </span>
                </div>

                <p className="mt-5 text-sm leading-relaxed text-slate-300">
                  {plan.summary}
                </p>

                <ul className="mt-6 space-y-3">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-3 text-sm text-slate-200"
                    >
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                        aria-hidden="true"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 border-t border-white/10 pt-5">
                <p className="text-center text-xs font-semibold tracking-wide text-[#368fe7]">
                  CONNECT SMART, PAY LESS!
                </p>
              </div>
            </motion.article>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
