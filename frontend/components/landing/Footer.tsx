"use client";

import type { ModalKind } from '../data/grovynData';
import { GrovynStarburst } from './Navbar';

interface FooterProps {
  onOpenModal: (kind: ModalKind) => void;
}

export function Footer({ onOpenModal }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#FAF6EE] border-t-2 border-[#141413] pt-14 pb-10">
      <div className="max-w-[1140px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#DED7C9]">
          <div className="md:col-span-5">
            <a href="#top" className="inline-flex items-center gap-2 text-[#141413]">
              <span className="font-display text-2xl font-extrabold tracking-[-0.03em]">
                GROVYN
              </span>
              <GrovynStarburst className="w-3.5 h-3.5 text-[#FF4B1F]" />
              <span className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-[#4A4741]">
                Creator Network
              </span>
            </a>
            <p className="mt-3 text-sm leading-[1.65] text-[#4A4741] max-w-[40ch]">
              CG ke creators. Ab sab ek jagah. Showcase your work, get discovered by brands and
              manage your creator journey.
            </p>
            <p className="mt-3.5 font-devanagari text-xs font-semibold text-[#141413]">
              जय छत्तीसगढ़ महतारी। · Jai Mahatari.
            </p>
          </div>

          <div className="md:col-span-4">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#767167] mb-4">
              Network
            </h2>
            <ul className="space-y-2.5 text-sm font-medium text-[#141413]">
              <li>
                <a href="#explore" className="hover:text-[#2538F5] transition-colors">
                  Explore Creators
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenModal('creator-apply')}
                  className="hover:text-[#2538F5] transition-colors cursor-pointer"
                >
                  Apply for Founding Access
                </button>
              </li>
              <li>
                <a href="#for-brands" className="hover:text-[#2538F5] transition-colors">
                  For Brands &amp; Agencies
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-[#2538F5] transition-colors">
                  About Grovyn
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-[#2538F5] transition-colors">
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#767167] mb-4">
              Information
            </h2>
            <ul className="space-y-2.5 text-sm font-medium text-[#141413]">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenModal('contact')}
                  className="hover:text-[#2538F5] transition-colors cursor-pointer"
                >
                  Contact
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenModal('privacy')}
                  className="hover:text-[#2538F5] transition-colors cursor-pointer"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenModal('terms')}
                  className="hover:text-[#2538F5] transition-colors cursor-pointer"
                >
                  Terms of Use
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-7 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#767167]">
          <p>© {currentYear} Grovyn Creator Network. All rights reserved.</p>
          <p>creator.grovyn.in · Made in Chhattisgarh, India.</p>
        </div>
      </div>
    </footer>
  );
}
