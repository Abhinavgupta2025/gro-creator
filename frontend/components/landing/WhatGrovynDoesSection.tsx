"use client";

import { motion } from 'motion/react';
import { THREE_JOBS } from '../data/grovynData';

export function WhatGrovynDoesSection() {
  return (
    <section id="what-grovyn-does" className="bg-[#F2ECE1] py-20 sm:py-28 scroll-mt-16">
      <div className="max-w-[1140px] mx-auto px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl"
        >
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4A4741] mb-3">
            What Grovyn Does
          </p>
          <h2 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-extrabold leading-[0.98] tracking-[-0.035em] text-[#141413]">
            One profile. Three jobs.
          </h2>
          <p className="mt-5 text-base sm:text-[17px] leading-[1.68] text-[#4A4741]">
            Your reels are on Instagram, your films are on YouTube, your photos are in a drive
            folder and brands are asking around for someone like you. Grovyn puts it all on one
            page and gives you a place to run the rest.
          </p>
        </motion.div>

        {/* Three Hairline Pillars */}
        <div className="mt-12 border-t-2 border-[#141413] grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#DED7C9]">
          {THREE_JOBS.map((job, idx) => (
            <motion.article
              key={job.number}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.4, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="py-8 md:py-10 md:px-7 first:md:pl-0 last:md:pr-0"
            >
              <span
                className={`block font-display text-5xl sm:text-[3.4rem] font-extrabold leading-none tracking-[-0.04em] ${job.strokeClass}`}
                aria-hidden="true"
              >
                {job.number}
              </span>
              <h3 className="mt-4 font-display text-xl sm:text-2xl font-extrabold tracking-[-0.02em] text-[#141413]">
                {job.title}
              </h3>
              <p className="mt-2.5 text-sm sm:text-[15px] leading-[1.68] text-[#4A4741]">
                {job.description}
              </p>
            </motion.article>
          ))}
        </div>

        {/* Straight Up Transparency Strip */}
        <div className="mt-8 pt-6 flex flex-col sm:flex-row sm:items-start gap-3.5 max-w-2xl">
          <span className="inline-block self-start shrink-0 bg-[#141413] text-[#FAF6EE] font-mono text-[10px] font-bold uppercase tracking-[0.14em] px-2.5 py-1 rounded">
            Straight Up
          </span>
          <p className="text-sm leading-[1.65] text-[#4A4741]">
            Profiles come first. Brand discovery opens with the founding cohort, and workspace
            tools roll out after that. We&apos;ll always say what&apos;s live and what&apos;s
            coming.
          </p>
        </div>
      </div>
    </section>
  );
}
