"use client";

import { useState, type MouseEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import type { ModalKind } from '../data/grovynData';
import { GrovynStarburst } from './Navbar';

interface HeroSectionProps {
  onOpenModal: (kind: ModalKind, initialCategory?: string) => void;
}

export function HeroSection({ onOpenModal }: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [hoveredCard, setHoveredCard] = useState<'food' | 'photo' | 'film' | null>(null);

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const normX = (e.clientX - rect.left) / rect.width - 0.5;
    const normY = (e.clientY - rect.top) / rect.height - 0.5;
    setParallax({ x: normX, y: normY });
  };

  const handleMouseLeave = () => {
    setParallax({ x: 0, y: 0 });
  };

  return (
    <section
      id="top"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative bg-[#F2ECE1] overflow-x-clip pt-10 pb-14 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Copy Column */}
          <div className="lg:col-span-6 xl:col-span-6 relative z-10">
            {/* Understated Regional Greeting + Founding Sticker */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-3 mb-6"
            >
              <p className="inline-flex items-center gap-2 font-devanagari text-sm sm:text-[15px] font-semibold text-[#4A4741]">
                <GrovynStarburst className="w-3 h-3 text-[#FF4B1F] shrink-0" />
                <span>जय छत्तीसगढ़ महतारी।</span>
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-block -rotate-[1.5deg] bg-[#D6F836] border-2 border-[#141413] shadow-ink-sm px-3 py-1 rounded-md font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#141413]">
                  Founding Creator Access
                </span>
                <span className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#4A4741]">
                  A Creator Network Starting in Chhattisgarh
                </span>
              </div>
            </motion.div>

            {/* Stacked Editorial Display Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-[3.25rem] sm:text-[4.6rem] lg:text-[4.9rem] xl:text-[5.45rem] font-extrabold leading-[0.94] tracking-[-0.04em] text-[#141413]"
            >
              <span className="block">CG ke creators.</span>
              <span className="block text-[#2538F5] mt-1">Ab sab</span>
              <span className="inline-block -rotate-[1.6deg] mt-2 bg-[#FF4B1F] text-[#141413] border-2 border-[#141413] shadow-ink px-4 pt-1 pb-2 rounded-xl">
                ek jagah.
              </span>
            </motion.h1>

            {/* Supporting Headline */}
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="mt-7 text-lg sm:text-xl font-bold tracking-[-0.015em] text-[#141413]"
            >
              Your work. Your people. Your next opportunity.
            </motion.p>

            {/* Description */}
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="mt-3 text-base sm:text-[17px] leading-[1.65] text-[#4A4741] max-w-[48ch]"
            >
              Grovyn is where Chhattisgarh&apos;s creators come to showcase their work, get
              discovered by brands, find opportunities and manage their creator journey.
            </motion.p>

            {/* Primary & Secondary CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="mt-7 flex flex-wrap items-center gap-3.5"
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenModal('creator-apply');
                }}
                className="group inline-flex items-center justify-center gap-2.5 px-7 py-4 text-sm sm:text-[15px] font-semibold text-[#FAF6EE] bg-[#141413] rounded-full shadow-orange hover:-translate-y-0.5 hover:bg-[#2538F5] active:translate-y-0 transition-all whitespace-nowrap cursor-pointer"
              >
                <span>Apply for Founding Creator Access</span>
                <ArrowRight
                  className="w-4 h-4 group-hover:translate-x-1 transition-transform"
                  aria-hidden="true"
                />
              </button>

              <a
                href="#brands"
                onClick={(e) => {
                  e.stopPropagation();
                  const el = document.getElementById('brands');
                  if (el) {
                    e.preventDefault();
                    el.scrollIntoView({ behavior: 'smooth' });
                  } else {
                    onOpenModal('brand-enquiry');
                  }
                }}
                className="inline-flex items-center justify-center px-6 py-4 text-sm sm:text-[15px] font-semibold text-[#141413] bg-[#FAF6EE] border-2 border-[#141413] rounded-full shadow-ink-sm hover:-translate-y-0.5 hover:bg-[#D6F836] active:translate-y-0 transition-all whitespace-nowrap cursor-pointer"
              >
                I&apos;m a Brand / Agency
              </a>
            </motion.div>

            {/* Supporting Microcopy */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.45, delay: 0.26 }}
              className="mt-6 flex items-start gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#4A4741] leading-relaxed"
            >
              <span className="text-[#FF4B1F] font-bold" aria-hidden="true">
                *
              </span>
              <span>
                Free to apply. Free to join at launch. Applications reviewed before profiles go
                public.
              </span>
            </motion.p>
          </div>

          {/* Right Interactive Taped Creator Collage */}
          <div className="lg:col-span-6 xl:col-span-6 flex items-center justify-center">
            <div className="relative w-full max-w-[490px] h-[420px] sm:h-[490px] select-none">
              {/* Card 1: FOOD (Orange Halftone, left) */}
              <div
                style={{
                  transform: prefersReducedMotion
                    ? undefined
                    : `translate3d(${parallax.x * -16}px, ${parallax.y * -12}px, 0)`,
                  transition: 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
                className="absolute left-[2%] sm:left-[4%] top-[8%] w-[56%] sm:w-[54%] z-10"
              >
                <div
                  onMouseEnter={() => setHoveredCard('food')}
                  onMouseLeave={() => setHoveredCard(null)}
                  className="animate-float-a group relative w-full aspect-[4/5] bg-[#FF4B1F] bg-halftone border-2 border-[#141413] rounded-2xl shadow-ink-lg flex flex-col items-center justify-center p-5 text-left transition-transform duration-300 hover:scale-[1.04] hover:z-30 select-none pointer-events-auto"
                  aria-label="Food and Culinary creators"
                >
                  {/* Translucent lime tape */}
                  <span
                    className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-6 bg-[#D6F836]/80 border border-[#141413]/20 -rotate-2"
                    aria-hidden="true"
                  />

                  {/* Steaming Pan Vector Illustration */}
                  <svg
                    viewBox="0 0 110 100"
                    className="w-24 h-24 sm:w-28 sm:h-28 text-[#141413] group-hover:scale-110 group-hover:-rotate-6 transition-transform duration-300"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M36 30c-3-6 3-10 0-16" />
                    <path d="M48 28c-3-6 3-10 0-16" />
                    <path d="M60 30c-3-6 3-10 0-16" />
                    <path d="M22 54h52c0 16-11 26-26 26S22 70 22 54z" />
                    <path d="M74 54l22-8" />
                    <ellipse cx="48" cy="54" rx="26" ry="5.5" fill="#FF4B1F" />
                  </svg>

                  <span className="absolute bottom-3.5 left-3.5 bg-[#FAF6EE] border-2 border-[#141413] rounded px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#141413]">
                    Food
                  </span>

                  <span
                    className={`absolute top-3.5 right-3.5 bg-[#141413] text-[#D6F836] font-mono text-[10px] font-semibold px-2 py-0.5 rounded transition-all duration-200 ${
                      hoveredCard === 'food'
                        ? 'opacity-100 translate-y-0'
                        : 'opacity-0 -translate-y-1 pointer-events-none'
                    }`}
                  >
                    Reels &amp; Cafés →
                  </span>
                </div>
              </div>

              {/* Card 2: PHOTOGRAPHY (Acid Lime Halftone, top-right) */}
              <div
                style={{
                  transform: prefersReducedMotion
                    ? undefined
                    : `translate3d(${parallax.x * 20}px, ${parallax.y * -16}px, 0)`,
                  transition: 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
                className="absolute right-[1%] sm:right-[2%] top-[2%] w-[48%] sm:w-[46%] z-20"
              >
                <div
                  onMouseEnter={() => setHoveredCard('photo')}
                  onMouseLeave={() => setHoveredCard(null)}
                  className="animate-float-b group relative w-full aspect-[1/1.05] bg-[#D6F836] bg-halftone border-2 border-[#141413] rounded-2xl shadow-ink-lg flex flex-col items-center justify-center p-5 text-left transition-transform duration-300 hover:scale-[1.05] hover:z-30 select-none pointer-events-auto"
                  aria-label="Photography creators"
                >
                  {/* Translucent cream tape */}
                  <span
                    className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 w-14 h-5 bg-[#FAF6EE]/85 border border-[#141413]/20 rotate-3"
                    aria-hidden="true"
                  />

                  {/* Camera Vector Illustration */}
                  <svg
                    viewBox="0 0 110 90"
                    className="w-20 h-20 sm:w-24 sm:h-24 text-[#141413] group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M18 30h16l7-11h28l7 11h16a6 6 0 0 1 6 6v36a6 6 0 0 1-6 6H18a6 6 0 0 1-6-6V36a6 6 0 0 1 6-6z" />
                    <circle cx="55" cy="53" r="15" />
                    <circle cx="55" cy="53" r="6" />
                    <circle cx="84" cy="40" r="2.2" fill="currentColor" />
                  </svg>

                  <span className="absolute bottom-3.5 left-3.5 bg-[#FAF6EE] border-2 border-[#141413] rounded px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#141413]">
                    Photography
                  </span>

                  <span
                    className={`absolute top-3.5 right-3.5 bg-[#141413] text-[#FAF6EE] font-mono text-[10px] font-semibold px-2 py-0.5 rounded transition-all duration-200 ${
                      hoveredCard === 'photo'
                        ? 'opacity-100 translate-y-0'
                        : 'opacity-0 -translate-y-1 pointer-events-none'
                    }`}
                  >
                    Stills &amp; Shoots →
                  </span>
                </div>
              </div>

              {/* Card 3: FILM (Electric Blue Halftone, bottom-center) */}
              <div
                style={{
                  transform: prefersReducedMotion
                    ? undefined
                    : `translate3d(${parallax.x * 12}px, ${parallax.y * 16}px, 0)`,
                  transition: 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
                className="absolute left-[22%] sm:left-[24%] bottom-[2%] w-[52%] sm:w-[50%] z-20"
              >
                <div
                  onMouseEnter={() => setHoveredCard('film')}
                  onMouseLeave={() => setHoveredCard(null)}
                  className="animate-float-c group relative w-full aspect-[1.15/1] bg-[#2538F5] bg-halftone-light border-2 border-[#141413] rounded-2xl shadow-ink-lg flex flex-col items-center justify-center p-5 text-left transition-transform duration-300 hover:scale-[1.05] hover:z-30 select-none pointer-events-auto"
                  aria-label="Film and Production creators"
                >
                  {/* Translucent lime tape */}
                  <span
                    className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 w-14 h-5 bg-[#D6F836]/85 border border-[#141413]/20 -rotate-3"
                    aria-hidden="true"
                  />

                  {/* Clapperboard Vector Illustration */}
                  <svg
                    viewBox="0 0 110 95"
                    className="w-20 h-20 sm:w-24 sm:h-24 text-white group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M18 38h74v40a5 5 0 0 1-5 5H23a5 5 0 0 1-5-5V38z" />
                    <path d="M16 32l72-14 4 14-72 14-4-14z" />
                    <path d="M32 29l7 13M52 25l7 13M72 21l7 13" />
                    <polygon points="48,50 68,61 48,72" fill="none" />
                  </svg>

                  <span className="absolute bottom-3.5 left-3.5 bg-[#FAF6EE] border-2 border-[#141413] rounded px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#141413]">
                    Film
                  </span>

                  <span
                    className={`absolute top-3.5 right-3.5 bg-[#D6F836] text-[#141413] font-mono text-[10px] font-semibold px-2 py-0.5 rounded transition-all duration-200 ${
                      hoveredCard === 'film'
                        ? 'opacity-100 translate-y-0'
                        : 'opacity-0 -translate-y-1 pointer-events-none'
                    }`}
                  >
                    Shorts &amp; Docs →
                  </span>
                </div>
              </div>

              {/* Circular Stamp Badge: MADE IN CHHATTISGARH * OPEN TO THE WORLD * CG */}
              <div
                style={{
                  transform: prefersReducedMotion
                    ? undefined
                    : `translate3d(${parallax.x * -10}px, ${parallax.y * 12}px, 0)`,
                  transition: 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
                className="absolute right-[2%] sm:right-[1%] bottom-[16%] sm:bottom-[18%] z-30"
              >
                <div className="relative w-[108px] h-[108px] sm:w-[122px] sm:h-[122px] rounded-full bg-[#FAF6EE] border-2 border-[#141413] shadow-ink-sm flex items-center justify-center group hover:scale-105 transition-transform">
                  <svg
                    viewBox="0 0 120 120"
                    className="w-full h-full animate-spin-slow"
                    aria-hidden="true"
                  >
                    <defs>
                      <path
                        id="cg-stamp-circle"
                        d="M 60, 60 m -42, 0 a 42,42 0 1,1 84,0 a 42,42 0 1,1 -84,0"
                      />
                    </defs>
                    <text
                      fill="#141413"
                      fontSize="9.2"
                      fontWeight="700"
                      fontFamily="JetBrains Mono, monospace"
                      letterSpacing="2.1"
                    >
                      <textPath href="#cg-stamp-circle" startOffset="0%">
                        MADE IN CHHATTISGARH * OPEN TO THE WORLD *
                      </textPath>
                    </text>
                  </svg>

                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#FF4B1F] border-2 border-[#141413] flex items-center justify-center font-display text-lg sm:text-xl font-extrabold text-[#141413]">
                      CG
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
