"use client";

import { useEffect, useRef, useState } from 'react';
import { CHHATTISGARH_DISTRICTS } from '../data/grovynData';
import { GrovynStarburst } from './Navbar';

interface DistrictTickerProps {
  onSelectDistrict: (district: string) => void;
}

export function DistrictTicker({ onSelectDistrict }: DistrictTickerProps) {
  const [activeEggKey, setActiveEggKey] = useState<string | null>(null);
  const tickerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!activeEggKey) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveEggKey(null);
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (tickerRef.current && !tickerRef.current.contains(e.target as Node)) {
        setActiveEggKey(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('pointerdown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [activeEggKey]);

  const renderTrack = (trackIndex: number) => (
    <div
      key={trackIndex}
      className="flex items-center shrink-0"
      aria-hidden={trackIndex === 1 ? true : undefined}
    >
      {CHHATTISGARH_DISTRICTS.map((district) => {
        const eggKey = `${trackIndex}-${district}`;
        const isEggVisible = activeEggKey === eggKey;

        return (
          <div key={eggKey} className="inline-flex items-center">
            <button
              type="button"
              tabIndex={trackIndex === 1 ? -1 : 0}
              onClick={() => onSelectDistrict(district)}
              className="px-4 sm:px-6 py-3.5 font-display text-lg sm:text-[1.4rem] font-extrabold tracking-[-0.02em] text-[#FAF6EE] hover:text-[#D6F836] transition-colors whitespace-nowrap"
              title={`Filter creators in ${district}`}
            >
              {district}
            </button>

            {/* Interactive Orange Grovyn Starburst -> Reveals 'छत्तीसगढ़िया सबले बढ़िया!' Easter Egg */}
            <div
              className="relative inline-flex items-center justify-center"
              onMouseEnter={() => setActiveEggKey(eggKey)}
              onMouseLeave={() => setActiveEggKey((curr) => (curr === eggKey ? null : curr))}
            >
              <button
                type="button"
                tabIndex={trackIndex === 1 ? -1 : 0}
                onClick={() =>
                  setActiveEggKey((curr) => (curr === eggKey ? null : eggKey))
                }
                aria-label={`Reveal Grovyn Chhattisgarh greeting next to ${district}`}
                aria-expanded={isEggVisible}
                className="p-1.5 text-[#FF4B1F] hover:text-[#D6F836] hover:scale-125 focus-visible:text-[#D6F836] transition-all duration-200 cursor-pointer"
              >
                <GrovynStarburst className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
              </button>

              {isEggVisible && (
                <div
                  role="status"
                  className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2.5 z-50 whitespace-nowrap -rotate-2 bg-[#D6F836] text-[#141413] border-2 border-[#141413] shadow-ink-sm px-3 py-1 rounded-md font-devanagari text-xs sm:text-sm font-bold"
                >
                  छत्तीसगढ़िया सबले बढ़िया!
                  <span
                    className="absolute top-full left-1/2 -translate-x-1/2 -mt-[2px] w-2.5 h-2.5 bg-[#D6F836] border-r-2 border-b-2 border-[#141413] rotate-45"
                    aria-hidden="true"
                  />
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div
      ref={tickerRef}
      data-paused={activeEggKey ? 'true' : 'false'}
      aria-label="Chhattisgarh districts served by Grovyn Creator Network"
      className="ticker-container relative z-20 bg-[#141413] border-y-2 border-[#141413] overflow-x-clip overflow-y-visible"
    >
      {/* Overflow wrapper clips horizontally while allowing the easter egg badge to pop above */}
      <div className="relative w-full">
        <div className="animate-grovyn-marquee">
          {renderTrack(0)}
          {renderTrack(1)}
        </div>
      </div>
    </div>
  );
}
