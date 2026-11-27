import { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Reveal, SMART_EASE } from './MotionPrimitives';
import { IMAGES } from '../data/glinkData';

const IT_HUB_SLIDES = [
  {
    id: 'web-graphics',
    src: IMAGES.promoWebDesign,
    alt: 'Elevate Your Brand with us — G-LINK Web & Graphics Design',
    title: 'Web & Graphics Design',
    description:
      'Elevate your brand with custom websites and creative visual design.',
  },
  {
    id: 'repair-accessories',
    src: IMAGES.promoRepair,
    alt: 'Computer Repair Services & Accessories — Expert Repairs, Quality Accessories, Reliable Support',
    title: 'Computer Repair & Accessories',
    description:
      'Expert hardware repairs, quality accessories, and reliable support.',
  },
] as const;

export default function HeroSection() {
  const [logoError, setLogoError] = useState(false);
  const [failedSlides, setFailedSlides] = useState<Record<string, boolean>>({});
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const totalSlides = IT_HUB_SLIDES.length;
  const activeSlide = IT_HUB_SLIDES[activeIndex];

  useEffect(() => {
    if (isPaused || shouldReduceMotion) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % totalSlides);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [activeIndex, isPaused, shouldReduceMotion, totalSlides]);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % totalSlides);
  };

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

            {/* IT Solutions Carousel After Logo */}
            <Reveal immediate delay={0.08} className="mt-8 mb-10">
              <figure
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
                onFocus={() => setIsPaused(true)}
                onBlur={() => setIsPaused(false)}
                aria-roledescription="carousel"
                aria-label="Your IT Solutions Hub"
                className="group mx-auto max-w-2xl overflow-hidden rounded-2xl border border-white/15 bg-[#0B111C]/75 shadow-xl backdrop-blur-md"
              >
                <div className="flex items-center justify-between border-b border-white/10 bg-[#0B111C]/90 px-4 py-2.5">
                  <span className="font-mono text-[11px] font-medium text-slate-400 tabular-nums">
                    {activeIndex + 1} / {totalSlides}
                  </span>
                  <span className="font-display text-xs font-bold uppercase tracking-widest text-[#368fe7] sm:text-sm">
                    Your IT Solutions Hub
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label="Previous solution slide"
                      className="flex h-8 w-8 items-center justify-center rounded-md border border-white/15 bg-[#070B12] text-white transition-colors hover:border-[#368FE7] hover:bg-[#368FE7]/20 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#368FE7]"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="Next solution slide"
                      className="flex h-8 w-8 items-center justify-center rounded-md border border-white/15 bg-[#070B12] text-white transition-colors hover:border-[#368FE7] hover:bg-[#368FE7]/20 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#368FE7]"
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <a
                  href="#gallery"
                  aria-label={`Explore ${activeSlide.title} in section 4`}
                  className="relative block aspect-video w-full overflow-hidden bg-[#070B12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#368FE7]"
                >
                  <AnimatePresence mode="wait">
                    {!failedSlides[activeSlide.id] ? (
                      <motion.img
                        key={activeSlide.id}
                        initial={{ opacity: 0, scale: 1.03 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.45, ease: SMART_EASE }}
                        src={activeSlide.src}
                        alt={activeSlide.alt}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedSlides((prev) => ({
                            ...prev,
                            [activeSlide.id]: true,
                          }))
                        }
                        className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02]"
                      />
                    ) : (
                      <motion.div
                        key={`fallback-${activeSlide.id}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3, ease: SMART_EASE }}
                        className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0F172A] to-[#070B12] p-6"
                      >
                        <span className="font-display text-lg font-bold text-white">
                          {activeSlide.title}
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </a>

                <figcaption className="border-t border-white/10 px-4 py-3 text-center">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`caption-${activeSlide.id}`}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.3, ease: SMART_EASE }}
                    >
                      <p className="font-display text-sm font-semibold tracking-wide text-white sm:text-base">
                        {activeSlide.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-300 sm:text-sm">
                        {activeSlide.description}
                      </p>
                    </motion.div>
                  </AnimatePresence>

                  {/* Manual Slide Selector Strip */}
                  <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/10 pt-3">
                    {IT_HUB_SLIDES.map((slide, index) => {
                      const isSelected = index === activeIndex;
                      return (
                        <button
                          key={slide.id}
                          type="button"
                          onClick={() => setActiveIndex(index)}
                          aria-current={isSelected ? 'true' : undefined}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#368FE7] ${
                            isSelected
                              ? 'border-[#368FE7] bg-[#368FE7]/15 text-[#65B5FF]'
                              : 'border-white/10 bg-[#070B12]/70 text-slate-400 hover:border-white/25 hover:text-white'
                          }`}
                        >
                          {slide.title}
                        </button>
                      );
                    })}
                  </div>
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
                Instant, highly affordable hotspot access starting at{' '}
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
