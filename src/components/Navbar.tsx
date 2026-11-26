import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { IMAGES } from '../data/glinkData';

interface NavbarProps {
  onConnectClick: () => void;
}

const NAV_LINKS = [
  { label: 'Plans', href: '#plans' },
  { label: 'Security', href: '#security' },
  { label: 'Services', href: '#gallery' },
  { label: 'Reviews', href: '#reviews' },
  { label: 'Support', href: '#support' },
];

export default function Navbar({ onConnectClick }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#070B12]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-element Brand Logo */}
        <a
          href="#top"
          aria-label="G-LINK Home"
          className="flex items-center whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#368FE7]"
        >
          {!logoError ? (
            <img
              src={IMAGES.logo}
              alt="G-LINK Unlimited Connectivity"
              referrerPolicy="no-referrer"
              onError={() => setLogoError(true)}
              className="h-14 w-auto object-contain"
            />
          ) : (
            <span className="font-display text-xl font-extrabold tracking-tight text-white">
              G-LINK
            </span>
          )}
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-slate-300 transition-colors duration-150 hover:text-white hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#368FE7]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary CTA + Mobile Drawer Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onConnectClick}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#368FE7] px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#1BA7F3] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Get Connected
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 text-slate-200 transition-colors hover:bg-white/10 md:hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#368FE7]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#0B111C] px-4 py-4 md:hidden">
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 items-center rounded-lg px-3 text-base font-medium text-slate-200 transition-colors hover:bg-white/5 hover:text-white"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onConnectClick();
              }}
              className="mt-2 flex min-h-11 w-full items-center justify-center rounded-lg bg-[#368FE7] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1BA7F3] cursor-pointer"
            >
              Get Connected
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
