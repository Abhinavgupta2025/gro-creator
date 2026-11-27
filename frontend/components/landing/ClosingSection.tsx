"use client";

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Minus, Plus } from 'lucide-react';
import { FAQ_ITEMS, type ModalKind } from '../data/grovynData';

interface ClosingSectionProps {
  onOpenModal: (kind: ModalKind) => void;
}

export function ClosingSection({ onOpenModal }: ClosingSectionProps) {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <>
      {/* VIBRANT ORANGE CONVERSION BAND */}
      <section className="bg-[#FF4B1F] text-[#141413] border-y-2 border-[#141413] py-16 sm:py-24">
        <div className="max-w-[1140px] mx-auto px-5 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col lg:flex-row lg:items-end justify-between gap-8"
          >
            <div className="max-w-2xl">
              <span className="inline-block -rotate-1 bg-[#D6F836] text-[#141413] border-2 border-[#141413] shadow-ink-sm px-3 py-1 rounded font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] mb-5">
                Founding Creator Cohort
              </span>
              <h2 className="font-display text-4xl sm:text-5xl lg:text-[4rem] font-extrabold leading-[0.94] tracking-[-0.035em] text-[#141413]">
                Ready to put your work in one place?
              </h2>
              <p className="mt-4 text-base sm:text-lg font-medium leading-[1.6] text-[#141413]/85 max-w-[46ch]">
                Apply in under two minutes. Free to join at launch, reviewed before profiles go
                public.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3.5 shrink-0">
              <button
                type="button"
                onClick={() => onOpenModal('creator-apply')}
                className="group inline-flex items-center justify-center gap-2.5 px-7 py-4 text-sm sm:text-[15px] font-semibold text-[#FAF6EE] bg-[#141413] rounded-full shadow-ink hover:-translate-y-0.5 hover:bg-[#2538F5] active:translate-y-0 transition-all cursor-pointer whitespace-nowrap"
              >
                <span>Apply for Founding Creator Access</span>
                <ArrowRight
                  className="w-4 h-4 group-hover:translate-x-1 transition-transform"
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={() => onOpenModal('brand-enquiry')}
                className="inline-flex items-center justify-center px-6 py-4 text-sm sm:text-[15px] font-semibold text-[#141413] bg-[#FAF6EE] border-2 border-[#141413] rounded-full shadow-ink-sm hover:-translate-y-0.5 hover:bg-[#D6F836] active:translate-y-0 transition-all cursor-pointer whitespace-nowrap"
              >
                I&apos;m a Brand / Agency
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* STRAIGHT ANSWERS FAQ */}
      <section id="faq" className="bg-[#F2ECE1] py-20 sm:py-28 scroll-mt-16">
        <div className="max-w-[1140px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-4">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4A4741] mb-3">
                FAQ
              </p>
              <h2 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold leading-[0.95] tracking-[-0.035em] text-[#141413]">
                Straight answers.
              </h2>
            </div>

            <div className="lg:col-span-8 border-t-2 border-[#141413] divide-y-2 divide-[#141413]">
              {FAQ_ITEMS.map((item) => {
                const isOpen = openId === item.id;
                const panelId = `faq-panel-${item.id}`;
                const btnId = `faq-btn-${item.id}`;

                return (
                  <div key={item.id}>
                    <h3 className="m-0">
                      <button
                        id={btnId}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => setOpenId(isOpen ? null : item.id)}
                        className="w-full py-5 flex items-center justify-between gap-6 text-left group cursor-pointer"
                      >
                        <span className="text-base sm:text-[17px] font-bold text-[#141413] group-hover:text-[#2538F5] transition-colors">
                          {item.question}
                        </span>
                        <span
                          className={`w-7 h-7 rounded-full border-[1.5px] border-[#141413] flex items-center justify-center shrink-0 transition-colors ${
                            isOpen
                              ? 'bg-[#141413] text-[#D6F836]'
                              : 'bg-transparent text-[#141413] group-hover:bg-[#D6F836]'
                          }`}
                          aria-hidden="true"
                        >
                          {isOpen ? (
                            <Minus className="w-3.5 h-3.5" />
                          ) : (
                            <Plus className="w-3.5 h-3.5" />
                          )}
                        </span>
                      </button>
                    </h3>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={panelId}
                          role="region"
                          aria-labelledby={btnId}
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <p className="pb-5 pr-8 text-sm sm:text-[15px] leading-[1.68] text-[#4A4741]">
                            {item.answer}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
