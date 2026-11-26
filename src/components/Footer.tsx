import { useState } from 'react';
import { EXTERNAL_LINKS, IMAGES } from '../data/glinkData';

export default function Footer() {
  const [logoError, setLogoError] = useState(false);
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#05080E]/85 py-12 text-slate-400 backdrop-blur-md">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-4 sm:px-6 md:grid-cols-3 lg:px-8">
        <nav
          aria-label="Footer"
          className="order-2 flex flex-wrap items-center justify-center gap-6 text-sm text-[#368fe7] md:order-1 md:justify-start"
        >
          <a href="#plans" className="transition-colors hover:text-white">
            Plans
          </a>
          <a href="#security" className="transition-colors hover:text-white">
            Security
          </a>
          <a href="#gallery" className="transition-colors hover:text-white">
            Services
          </a>
          <a href="#reviews" className="transition-colors hover:text-white">
            Reviews
          </a>
          <a
            href={EXTERNAL_LINKS.whatsappChannel}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-white"
          >
            WhatsApp Channel
          </a>
        </nav>

        <div className="order-1 flex justify-center md:order-2">
          <a
            href="#top"
            aria-label="G-LINK Home"
            className="inline-flex items-center"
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
              <span className="font-display text-lg font-extrabold tracking-tight text-white">
                G-LINK
              </span>
            )}
          </a>
        </div>

        <p className="order-3 text-center text-xs text-slate-500 md:text-right">
          &copy; {year} G-LINK. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
