"use client";

import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { CHHATTISGARH_DISTRICTS } from '../data/grovynData';
import { GrovynStarburst } from './Navbar';

interface CommunitySectionProps {
  onSelectDistrict: (district: string) => void;
}

export function CommunitySection({ onSelectDistrict }: CommunitySectionProps) {
  const [activeStarIdx, setActiveStarIdx] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (activeStarIdx === null) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setActiveStarIdx(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveStarIdx(null);
    };
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeStarIdx]);

  return (
    <section
      id="about"
      className="bg-[#F2ECE1] border-t-2 border-[#141413] py-20 sm:py-28 scroll-mt-16"
    >
      <div className="max-w-[1140px] mx-auto px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl"
        >
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4A4741] mb-3">
            Made in Chhattisgarh. Open to the World.
          </p>
          <h2 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-extrabold leading-[0.98] tracking-[-0.035em] text-[#141413]">
            Chhattisgarh has the talent. Let&apos;s bring it together.
          </h2>
          <p className="mt-5 text-base sm:text-[17px] leading-[1.68] text-[#4A4741] max-w-[54ch]">
            From Raipur to Bastar, creative talent deserves a common place to be discovered.
            We&apos;re starting here because it&apos;s home, and because the gap between local
            creators and local brands is real.
          </p>
        </motion.div>

        {/* Oversized Editorial District Roster with Interactive Orange Starbursts */}
        <div
          ref={containerRef}
          className="mt-10 sm:mt-12 flex flex-wrap items-center gap-x-3 sm:gap-x-4 gap-y-2 leading-[1.04]"
        >
          {CHHATTISGARH_DISTRICTS.map((district, idx) => {
            const isLast = idx === CHHATTISGARH_DISTRICTS.length - 1;
            const showEgg = activeStarIdx === idx;

            return (
              <span key={district} className="inline-flex items-center gap-x-3 sm:gap-x-4">
                <button
                  type="button"
                  onClick={() => onSelectDistrict(district)}
                  className="font-display text-3xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-[-0.035em] text-[#141413] hover:text-[#2538F5] transition-colors cursor-pointer"
                  title={`Explore ${district} in Brand Filters`}
                >
                  {district}
                </button>

                {!isLast && (
                  <span
                    className="relative inline-flex items-center justify-center"
                    onMouseEnter={() => setActiveStarIdx(idx)}
                    onMouseLeave={() => setActiveStarIdx((curr) => (curr === idx ? null : curr))}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveStarIdx((curr) => (curr === idx ? null : idx))}
                      aria-label="Reveal Chhattisgarh greeting"
                      aria-expanded={showEgg}
                      className="p-1 text-[#FF4B1F] hover:scale-125 transition-transform cursor-pointer"
                    >
                      <GrovynStarburst className="w-5 h-5 sm:w-6 sm:h-6" />
                    </button>

                    {showEgg && (
                      <span
                        role="status"
                        className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-30 whitespace-nowrap -rotate-2 bg-[#D6F836] text-[#141413] border-2 border-[#141413] shadow-ink-sm px-2.5 py-1 rounded-md font-devanagari text-xs font-bold"
                      >
                        छत्तीसगढ़िया सबले बढ़िया!
                      </span>
                    )}
                  </span>
                )}
              </span>
            );
          })}
        </div>

        <p className="mt-6 text-sm sm:text-[15px] font-medium text-[#141413]">
          And every district in between. You don&apos;t need to be in Raipur to join, and Grovyn is
          built to grow across India.
        </p>

        {/* Bottom Cultural Sign-off + Independence Note */}
        <div className="mt-10 pt-8 border-t border-[#DED7C9] grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
          <div className="md:col-span-6">
            <p className="font-display text-2xl sm:text-[1.75rem] font-extrabold leading-[1.15] tracking-[-0.025em] text-[#141413]">
              <span className="text-[#FF4B1F]">Jai Mahatari.</span> Let&apos;s put our creators on
              the map.
            </p>
          </div>

          <div className="md:col-span-6">
            <p className="text-xs sm:text-[13px] leading-[1.6] text-[#767167]">
              Grovyn is an independent product. It is not affiliated with, endorsed by or operated
              by any government body, awards organisation or other creator platform.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
