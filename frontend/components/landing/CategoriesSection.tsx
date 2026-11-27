"use client";

import { motion } from 'motion/react';
import { Check } from 'lucide-react';
import { CREATOR_CATEGORY_CHIPS } from '../data/grovynData';

interface CategoriesSectionProps {
  selectedCategory: string | null;
  onSelectCategory: (category: string) => void;
  onApplyWithCategory: (category?: string) => void;
}

export function CategoriesSection({
  selectedCategory,
  onSelectCategory,
  onApplyWithCategory,
}: CategoriesSectionProps) {
  return (
    <section
      id="explore"
      className="bg-[#F2ECE1] border-t-2 border-[#141413] py-20 sm:py-28 scroll-mt-16"
    >
      <div className="max-w-[1140px] mx-auto px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl"
        >
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4A4741] mb-3">
            Creator Categories
          </p>
          <h2 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-extrabold leading-[0.98] tracking-[-0.035em] text-[#141413]">
            If you make things, you belong here.
          </h2>
          <p className="mt-4 text-base sm:text-[17px] leading-[1.65] text-[#4A4741]">
            No follower minimum. A photographer with 1,000 followers and sharp work belongs here as
            much as anyone. Pick what you make.
          </p>
        </motion.div>

        {/* Interactive Tilted Editorial Category Chips */}
        <div
          role="group"
          aria-label="Select your primary creator category"
          className="mt-10 flex flex-wrap items-center gap-3 sm:gap-3.5"
        >
          {CREATOR_CATEGORY_CHIPS.map((chip) => {
            const isSelected = selectedCategory === chip.name;
            return (
              <button
                key={chip.name}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectCategory(chip.name)}
                className={`group inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 text-sm sm:text-[15px] font-bold border-2 border-[#141413] rounded-xl transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'bg-[#141413] text-[#D6F836] rotate-0 -translate-y-1 shadow-orange ring-2 ring-[#FF4B1F]/40'
                    : `${chip.tintClass} ${chip.tiltClass} text-[#141413] shadow-ink-sm hover:rotate-0 hover:-translate-y-1 hover:bg-[#FF4B1F] hover:text-white`
                }`}
              >
                {isSelected && (
                  <Check className="w-4 h-4 text-[#D6F836] stroke-[3] shrink-0" aria-hidden="true" />
                )}
                <span>{chip.name}</span>
              </button>
            );
          })}
        </div>

        {/* Selection Carry-Through CTA Bar */}
        <div className="mt-10 flex flex-wrap items-center gap-4 sm:gap-5">
          <p className="text-sm sm:text-[15px] font-medium text-[#141413]" aria-live="polite">
            {selectedCategory ? (
              <>
                Selected:{' '}
                <strong className="font-bold underline decoration-[#FF4B1F] decoration-2 underline-offset-4">
                  {selectedCategory}
                </strong>{' '}
                will be pre-filled in your application.
              </>
            ) : (
              'Tap a category to start your application with it.'
            )}
          </p>

          <button
            type="button"
            onClick={() => onApplyWithCategory(selectedCategory ?? undefined)}
            className="inline-flex items-center justify-center px-6 py-3.5 text-sm font-semibold text-[#FAF6EE] bg-[#141413] rounded-full shadow-orange hover:-translate-y-0.5 hover:bg-[#2538F5] active:translate-y-0 transition-all cursor-pointer whitespace-nowrap"
          >
            {selectedCategory
              ? `Apply as ${selectedCategory}`
              : 'Apply for Founding Creator Access'}
          </button>
        </div>
      </div>
    </section>
  );
}
