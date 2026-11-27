"use client";

import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { ModalKind } from '../data/grovynData';

interface NavbarProps {
  onOpenModal: (kind: ModalKind) => void;
}

const NAV_LINKS = [
  { label: 'Explore Creators', href: '#explore' },
  { label: 'For Creators', href: '#for-creators' },
  { label: 'For Brands', href: '#for-brands' },
  { label: 'About', href: '#about' },
];

export function GrovynStarburst({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 1.5l1.9 6.6 6.2-3.1-3.1 6.2 6.6 1.9-6.6 1.9 3.1 6.2-6.2-3.1L12 22.5l-1.9-6.6-6.2 3.1 3.1-6.2L.4 12l6.6-1.9-3.1-6.2 6.2 3.1L12 1.5z" />
    </svg>
  );
}

export function Navbar({ onOpenModal }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#F2ECE1]/95 backdrop-blur-sm border-b-2 border-[#141413]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-16 sm:h-[70px] flex items-center justify-between gap-4">
        {/* Brand Wordmark */}
        <a
          href="#top"
          className="inline-flex items-center gap-2 text-[#141413] group shrink-0"
          aria-label="Grovyn Creator Network Home"
        >
          <span className="font-display text-2xl font-extrabold tracking-[-0.03em] leading-none">
            GROVYN
          </span>
          <GrovynStarburst className="w-3.5 h-3.5 text-[#FF4B1F] group-hover:rotate-45 transition-transform duration-300" />
          <span className="hidden sm:inline font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-[#4A4741]">
            Creator Network
          </span>
        </a>

        {/* Center Navigation */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 lg:gap-8">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[#141413] hover:text-[#2538F5] transition-colors whitespace-nowrap"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-4 sm:gap-5">
          <button
            type="button"
            onClick={() => onOpenModal('sign-in')}
            className="hidden sm:inline-block text-sm font-semibold text-[#141413] underline underline-offset-4 decoration-[#141413]/50 hover:decoration-[#FF4B1F] hover:text-[#FF4B1F] transition-colors whitespace-nowrap"
          >
            Sign In
          </button>

          <button
            type="button"
            onClick={() => onOpenModal('creator-apply')}
            className="inline-flex items-center justify-center px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#FAF6EE] bg-[#141413] rounded-full shadow-orange hover:-translate-y-0.5 hover:bg-[#2538F5] active:translate-y-0 transition-all whitespace-nowrap"
          >
            Join the Network
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 text-[#141413] border-2 border-[#141413] bg-[#FAF6EE] rounded-lg"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Menu className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#FAF6EE] border-t-2 border-[#141413] px-5 py-5 space-y-4">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="text-base font-semibold text-[#141413] hover:text-[#FF4B1F] py-1"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="pt-3 border-t border-[#DED7C9] flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenModal('sign-in');
              }}
              className="flex-1 py-2.5 text-sm font-semibold text-[#141413] border-2 border-[#141413] bg-[#F2ECE1] rounded-full"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenModal('creator-apply');
              }}
              className="flex-1 py-2.5 text-sm font-semibold text-white bg-[#141413] rounded-full shadow-orange"
            >
              Join Free
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
