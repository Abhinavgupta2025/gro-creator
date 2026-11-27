"use client";

import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { FIVE_ROUTE_STAGES } from '../data/grovynData';

export function CreatorJourneySection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [activeStage, setActiveStage] = useState<number>(1);
  const [userSelectedStage, setUserSelectedStage] = useState<number | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 78%', 'end 55%'],
  });

  const lineProgress = useTransform(scrollYProgress, [0, 1], [0.08, 1]);

  useEffect(() => {
    if (prefersReducedMotion) return;
    return scrollYProgress.on('change', (latest) => {
      if (userSelectedStage !== null) return;
      const computed = Math.min(5, Math.max(1, Math.floor(latest * 5) + 1));
      setActiveStage(computed);
    });
  }, [scrollYProgress, prefersReducedMotion, userSelectedStage]);

  const displayedActive = userSelectedStage ?? activeStage;

  return (
    <section
      ref={sectionRef}
      id="for-creators"
      className="bg-[#F2ECE1] border-t-2 border-[#141413] py-20 sm:py-28 scroll-mt-16"
    >
      <div className="max-w-[1140px] mx-auto px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-xl"
        >
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4A4741] mb-3">
            For Creators
          </p>
          <h2 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-extrabold leading-[0.98] tracking-[-0.035em] text-[#141413]">
            Your route on Grovyn.
          </h2>
          <p className="mt-4 text-base sm:text-[17px] leading-[1.65] text-[#4A4741]">
            Five stops from &ldquo;nobody outside my followers knows my work&rdquo; to &ldquo;brands
            know where to find me&rdquo;.
          </p>
        </motion.div>

        {/* Desktop Horizontal 5-Stage Journey + Mobile Clean Vertical Timeline */}
        <div
          className="relative mt-14 sm:mt-16"
          onMouseLeave={() => setUserSelectedStage(null)}
        >
          {/* Desktop Dashed Track + Progressive Scroll Fill */}
          <div
            className="hidden lg:block absolute top-[21px] left-[22px] right-[22px] h-[3px] pointer-events-none"
            aria-hidden="true"
          >
            <div className="w-full h-full border-t-[3px] border-dashed border-[#141413]/30" />
            <motion.div
              style={{
                scaleX: prefersReducedMotion ? 1 : lineProgress,
                transformOrigin: 'left center',
              }}
              className="absolute inset-0 border-t-[3px] border-dashed border-[#141413]"
            />
          </div>

          {/* Mobile Vertical Dashed Track + Progressive Scroll Fill */}
          <div
            className="lg:hidden absolute top-[22px] bottom-[22px] left-[20px] w-[3px] pointer-events-none"
            aria-hidden="true"
          >
            <div className="w-full h-full border-l-[3px] border-dashed border-[#141413]/30" />
            <motion.div
              style={{
                scaleY: prefersReducedMotion ? 1 : lineProgress,
                transformOrigin: 'top center',
              }}
              className="absolute inset-0 border-l-[3px] border-dashed border-[#141413]"
            />
          </div>

          <ol className="relative grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-5">
            {FIVE_ROUTE_STAGES.map((stage, idx) => {
              const isActive = displayedActive === stage.step;
              const isReached = displayedActive >= stage.step;

              return (
                <motion.li
                  key={stage.step}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{
                    duration: 0.4,
                    delay: prefersReducedMotion ? 0 : idx * 0.07,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  onMouseEnter={() => setUserSelectedStage(stage.step)}
                  className="relative pl-14 lg:pl-0"
                >
                  <button
                    type="button"
                    onClick={() => setUserSelectedStage(stage.step)}
                    onFocus={() => setUserSelectedStage(stage.step)}
                    aria-current={isActive ? 'step' : undefined}
                    className="group w-full text-left focus-visible:rounded-lg"
                  >
                    {/* Number Node */}
                    <div className="absolute left-0 top-0 lg:relative lg:mb-5 inline-flex items-center">
                      <span
                        className={`w-11 h-11 rounded-full border-2 border-[#141413] flex items-center justify-center font-display text-base font-extrabold transition-all duration-250 ${
                          stage.nodeBg
                        } ${stage.nodeText} ${
                          isActive
                            ? 'scale-110 shadow-ink-sm ring-4 ring-[#D6F836]/55'
                            : isReached
                            ? 'shadow-ink-sm'
                            : 'opacity-85 group-hover:scale-105'
                        }`}
                      >
                        {stage.step}
                      </span>
                    </div>

                    {/* Stage Copy (Always Readable) */}
                    <div
                      className={`transition-opacity duration-200 ${
                        isActive ? 'opacity-100' : 'opacity-90 group-hover:opacity-100'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-lg sm:text-[1.15rem] font-extrabold tracking-[-0.02em] text-[#141413] group-hover:text-[#2538F5] transition-colors">
                          {stage.title}
                        </h3>
                        {stage.badge && (
                          <span className="inline-block -rotate-2 bg-[#D6F836] border-2 border-[#141413] px-2 py-0.5 rounded font-mono text-[9.5px] font-bold uppercase tracking-[0.06em] text-[#141413]">
                            {stage.badge}
                          </span>
                        )}
                      </div>

                      <p className="mt-2 text-sm leading-[1.6] text-[#4A4741]">
                        {stage.description}
                      </p>
                    </div>
                  </button>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
