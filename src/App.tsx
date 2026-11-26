/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { ArrowUpRight, MessageCircle } from 'lucide-react';
import { MotionConfig, motion } from 'motion/react';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import SecurityAndStorySection from './components/SecurityAndStorySection';
import PricingSection from './components/PricingSection';
import GalleryCarousel from './components/GalleryCarousel';
import TestimonialsAndSupport from './components/TestimonialsAndSupport';
import Footer from './components/Footer';
import ConnectModal from './components/ConnectModal';
import AdminPortal from './components/AdminPortal';
import ErrorBoundary from './components/ErrorBoundary';
import { Reveal, SMART_EASE } from './components/MotionPrimitives';
import { EXTERNAL_LINKS, IMAGES, PLANS, PlanItem } from './data/glinkData';

function isAdminUrl(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.location.hash === '#admin' ||
    window.location.pathname === '/admin' ||
    window.location.pathname === '/admin/'
  );
}

export default function App() {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PlanItem | null>(PLANS[0]);
  const [bgError, setBgError] = useState(false);
  const [isAdminRoute, setIsAdminRoute] = useState(isAdminUrl);

  useEffect(() => {
    const syncRoute = () => {
      setIsAdminRoute(isAdminUrl());
    };
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  const handleBackToSite = () => {
    if (window.location.pathname.startsWith('/admin')) {
      window.history.pushState({}, '', '/');
    } else {
      window.location.hash = '';
    }
    setIsAdminRoute(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenConnect = (plan?: PlanItem) => {
    setSelectedPlan(plan ?? PLANS[0]);
    setModalOpen(true);
  };

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        {isAdminRoute ? (
          <AdminPortal onBackToSite={handleBackToSite} />
        ) : (
          <div className="relative min-h-screen bg-[#070B12] text-slate-100">
            {/* Fixed High-Quality Website Background */}
            <div
              aria-hidden="true"
              className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
            >
              {!bgError ? (
                <motion.img
                  initial={{ opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.75, ease: SMART_EASE }}
                  src={IMAGES.siteBackground}
                  alt=""
                  referrerPolicy="no-referrer"
                  loading="eager"
                  decoding="sync"
                  onError={() => setBgError(true)}
                  className="h-full w-full object-cover object-[center_20%]"
                />
              ) : (
                <div className="h-full w-full bg-gradient-to-br from-[#0F172A] via-[#0B1324] to-[#070B12]" />
              )}
              <div className="absolute inset-0 bg-[#070B12]/45" />
            </div>

            <div className="relative z-10">
              <Navbar onConnectClick={() => handleOpenConnect(PLANS[0])} />

              <main>
                <HeroSection />
                <SecurityAndStorySection />

                {/* WhatsApp Channel Card placed between Security (2) and Plans (3) */}
                <div className="border-b border-white/10 bg-black/35 py-8">
                  <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                    <Reveal>
                      <a
                        href={EXTERNAL_LINKS.whatsappChannel}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center justify-between gap-4 rounded-2xl border border-emerald-500/35 bg-[#0C1917]/85 p-6 backdrop-blur-md transition-colors duration-150 hover:border-emerald-400/60 hover:bg-[#0E201D]/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
                      >
                        <div className="flex items-center gap-4">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                            <MessageCircle className="h-6 w-6" aria-hidden="true" />
                          </div>
                          <div>
                            <h3 className="font-display text-base font-bold text-[#368fe7] sm:text-lg">
                              Join Our WhatsApp Channel
                            </h3>
                            <p className="mt-1 text-sm text-slate-300">
                              Get coverage alerts, hotspot offers, and live network updates.
                            </p>
                          </div>
                        </div>
                        <ArrowUpRight
                          className="h-5 w-5 shrink-0 text-emerald-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </a>
                    </Reveal>
                  </div>
                </div>

                <PricingSection />
                <GalleryCarousel />
                <TestimonialsAndSupport />
              </main>

              <Footer />
            </div>

            <ConnectModal
              isOpen={modalOpen}
              selectedPlan={selectedPlan}
              onClose={() => setModalOpen(false)}
            />
          </div>
        )}
      </MotionConfig>
    </ErrorBoundary>
  );
}
