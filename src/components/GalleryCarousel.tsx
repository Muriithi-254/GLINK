import { useState } from 'react';
import { ChevronLeft, ChevronRight, Globe, Monitor, Wrench } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Reveal, SMART_EASE } from './MotionPrimitives';
import { GALLERY_SLIDES } from '../data/glinkData';

function ServiceIcon({ id }: { id: string }) {
  if (id === 'web-design') return <Globe className="h-3.5 w-3.5" aria-hidden="true" />;
  if (id === 'computer-sales') return <Monitor className="h-3.5 w-3.5" aria-hidden="true" />;
  return <Wrench className="h-3.5 w-3.5" aria-hidden="true" />;
}

export default function GalleryCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const total = GALLERY_SLIDES.length;
  const activeSlide = GALLERY_SLIDES[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % total);
  };

  return (
    <section
      id="gallery"
      className="border-b border-white/10 bg-black/35 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#ffffff]">
              04. Other Services
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#368fe7] sm:text-4xl [text-wrap:balance]">
              More Than Just an ISP
            </h2>
          </div>

          {/* Carousel Arrow Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous service"
              className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-[#0D1422] text-white transition-colors duration-150 hover:border-[#368FE7] hover:bg-[#368FE7]/20 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#368FE7]"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <span className="min-w-12 text-center font-mono text-xs text-slate-300 tabular-nums">
              {activeIndex + 1} / {total}
            </span>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next service"
              className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-[#0D1422] text-white transition-colors duration-150 hover:border-[#368FE7] hover:bg-[#368FE7]/20 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#368FE7]"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
        </Reveal>

        {/* Main Slideshow Viewport */}
        <Reveal delay={0.08} className="mt-8 overflow-hidden rounded-2xl border border-white/10 bg-[#0D1422]">
          <div className="group relative aspect-[16/9] w-full overflow-hidden bg-[#0A0F1A] sm:aspect-[21/10]">
            <AnimatePresence mode="wait">
              {!failedImages[activeSlide.id] ? (
                <motion.img
                  key={activeSlide.id}
                  src={activeSlide.imageSrc}
                  alt={activeSlide.imageAlt}
                  referrerPolicy="no-referrer"
                  initial={{ opacity: 0, scale: 1.035 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45, ease: SMART_EASE }}
                  onError={() =>
                    setFailedImages((prev) => ({ ...prev, [activeSlide.id]: true }))
                  }
                  className="h-full w-full object-cover brightness-[0.55] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02]"
                />
              ) : (
                <motion.div
                  key={`fallback-${activeSlide.id}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3, ease: SMART_EASE }}
                  className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#111A2E] to-[#070B12] p-6 text-center"
                >
                  <p className="font-display text-lg font-semibold text-slate-300">
                    {activeSlide.title}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070B12]/95 via-[#070B12]/60 to-[#070B12]/25"
            />

            {/* Slide Caption Overlay */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`caption-${activeSlide.id}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.35, ease: SMART_EASE }}
                className="absolute inset-x-0 bottom-0 p-6 sm:p-8"
              >
                <div className="flex items-center gap-2 text-xs font-medium text-[#f6f7f8]">
                  <ServiceIcon id={activeSlide.id} />
                  <span>{activeSlide.location}</span>
                </div>
                <h3 className="mt-1 font-display text-xl font-bold text-[#368fe7] sm:text-2xl">
                  {activeSlide.title}
                </h3>
                <p className="mt-1.5 max-w-2xl text-sm text-slate-200 sm:text-base">
                  {activeSlide.description}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Thumbnail Indicator Strip */}
          <div className="grid grid-cols-3 gap-2 border-t border-white/10 bg-[#070B12] p-2 sm:p-3">
            {GALLERY_SLIDES.map((slide, index) => {
              const isSelected = index === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`View ${slide.title}`}
                  aria-current={isSelected ? 'true' : undefined}
                  className={`flex items-center gap-3 rounded-xl border p-2 text-left transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#368FE7] ${
                    isSelected
                      ? 'border-[#368FE7] bg-[#0D1422]'
                      : 'border-transparent bg-transparent hover:border-white/10 hover:bg-white/5'
                  }`}
                >
                  <div className="hidden h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-[#0D1422] sm:block">
                    {!failedImages[slide.id] && (
                      <img
                        src={slide.imageSrc}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-105"
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-display text-xs font-semibold text-white sm:text-sm">
                      {slide.title}
                    </p>
                    <p className="hidden truncate text-xs text-slate-400 md:block">
                      {slide.location}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
