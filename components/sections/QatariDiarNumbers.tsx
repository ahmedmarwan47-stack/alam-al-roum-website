"use client";
import { useEffect, useRef } from "react";
import RevealText from "@/components/reveal/RevealText";
import { onceInView } from "@/components/reveal/letters";
import { gsap, reducedMotion } from "@/lib/gsap";

// Qatari Diar's own figures, as of 2025 (qataridiar.com/about-us and /egypt; updated 18 Nov from 42 projects and $35Bn)
// 23 Dec: the figure is said once, by the big number, so the titles are words only; each must read on from its number
// (the third names the unit: 39 / Billion USD portfolio)
const STATS = [
  { n: "20", title: "Years of building", body: "Established in 2005 by the Qatar Investment Authority, with landmark destinations in 15 countries.", cta: "About Qatari Diar" },
  { n: "41", title: "Investment projects", body: "Cities, districts and resorts delivered or underway, from Lusail to the Mediterranean shore of Alam Al Roum.", cta: "Our projects" },
  { n: "39", title: "Billion USD portfolio", body: "Around USD 39 billion of investment and assets under management, with USD 3.1 billion invested in Egypt since 2006.", cta: "Investment in Egypt" },
];
const INTRO = {
  title: "Built by Qatari Diar",
  body: "The real estate company of the Qatar Investment Authority, building cities, districts and resorts around the world, and the developer of Alam Al Roum.",
};

/**
 * Qatari Diar in numbers. Since the 18 Nov review (Omnia #80: the scroll-driven version was hard to read) a still
 * section: the Qatari Diar logo and an intro, then the three numbers side by side, each stat readable at once. 22 Dec
 * review: no photos inside the digits, the numbers in plain Deep Sea and about half their old size. They play once as they come into view
 * (18 Nov): every digit rolls slowly up the last few places and settles on its figure, the three numbers a beat apart;
 * nothing is tied to the scroll. The text blurs in as everywhere. Phones: the stats one under another, numbers smaller.
 */
export default function QatariDiarNumbers() {
  return (
    // a screen of its own (18 Nov review), its content centred in it, so it reads apart from the FAQs below (same Limestone)
    <section className="flex min-h-svh flex-col justify-center bg-limestone-50 py-12 lg:py-20">
      <div className="flex flex-col gap-10 container-x lg:gap-16">
        <header className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-14">
          <div className="flex items-center gap-5 lg:gap-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/qatari-diar.png" alt="Qatari Diar" width={80} height={80} className="h-14 w-14 flex-none lg:h-20 lg:w-20" />
            <RevealText as="h2" text={INTRO.title} className="t-heading hd-48 text-deepsea-500" />
          </div>
          <RevealText text={INTRO.body} className="t-body b-18 text-limestone-800 md:max-w-[440px]" delay={0.1} />
        </header>
        {/* phones: the stats one under another on hairlines, each number over its words; from md three columns */}
        <div className="grid divide-y divide-deepsea-500/15 md:grid-cols-3 md:gap-6 md:divide-y-0 lg:gap-10">
          {STATS.map((x, k) => (
            <article key={x.n} className="flex flex-col gap-4 py-8 first:pt-0 last:pb-0 md:gap-5 md:py-0 lg:gap-6">
              <Numeral n={x.n} delay={k * 0.1} />
              <div className="flex flex-col gap-1 md:gap-2 lg:gap-3">
                <RevealText as="h3" text={x.title} className="t-heading hd-32 text-deepsea-500" delay={k * 0.08} />
                <RevealText text={x.body} className="t-body b-16 text-limestone-800 max-md:text-[14px] max-md:leading-5" delay={0.1 + k * 0.08} />
              </div>
            </article>))}
        </div>
      </div>
    </section>
  );
}

const REPS = 3;   // each digit column holds 0–9 three times, so every digit has room to roll into place
const ROLL = 4;   // how many places each digit rolls before it settles (18 Nov: a short, slow roll, not a spin)
const at = (i: number) => ({ yPercent: (-i * 100) / (10 * REPS) });

/**
 * A two-digit numeral, plain Deep Sea digits in regular weight: 104 / 84 on phones, 120 / 96 from 768, 128 / 104 from
 * 1280 and 136 / 108 from 1440 (23 Dec: was bold, 120 / 136 / 144 / 160). The last step is in rem: a px
 * breakpoint is sorted before Tailwind's own rem ones, so xl would win over it.
 * Each digit is a column of 0–9 three times over; it rests on the middle turn (the figure, also the server render).
 * As soon as the numeral comes into view each digit rolls up the last four places to its figure (1.8 s, power2.out:
 * moving at once, slowing softly into place; 18 Nov, between the first fast spin and a too-slow 3 s version), the right
 * digit a beat after the left and each number a beat after the one before; with reduced motion they show the figure.
 */
function Numeral({ n, delay = 0 }: { n: string; delay?: number }) {
  const box = useRef<HTMLDivElement>(null), cols = useRef<(HTMLSpanElement | null)[]>([]);
  const digits = n.split("").map(Number);
  useEffect(() => {
    if (reducedMotion()) return;
    const els = cols.current, ds = n.split("").map(Number);
    // each digit waits ROLL places short of its figure until the numeral is seen
    ds.forEach((d, k) => els[k] && gsap.set(els[k], { ...at(10 + d - ROLL), y: 0 }));
    // starts the moment the numbers come into view (no ease-in, no wait), then slows into place
    const off = onceInView(box.current!, "top 95%", () => ds.forEach((d, k) =>
      gsap.to(els[k], { ...at(10 + d), duration: 1.8, ease: "power2.out", delay: delay + k * 0.08 })));
    return () => { off(); els.forEach((c) => c && gsap.killTweensOf(c)); };
  }, [n, delay]);
  return (
    // the small negative margin takes up the first digit's own side bearing, so the number starts on the words' edge
    <div ref={box} data-no-blur className="-ml-[0.03em] font-normal tabular-nums tracking-[-0.03em] text-deepsea-500 text-[104px] leading-[84px] md:text-[120px] md:leading-[96px] xl:text-[128px] xl:leading-[104px] min-[90rem]:text-[136px] min-[90rem]:leading-[108px]">
      <span aria-hidden className="flex h-[1lh]">
        {digits.map((d, k) => (
          // a window one line tall; clipped top and bottom only, so a wide digit may run into its neighbour's column
          <span key={k} className="block h-full overflow-y-clip">
            <span ref={(el) => { cols.current[k] = el; }} className="block" style={{ transform: `translateY(${(-(10 + d) * 100) / (10 * REPS)}%)` }}>
              {Array.from({ length: 10 * REPS }, (_, i) => <span key={i} className="block">{i % 10}</span>)}
            </span>
          </span>))}
      </span>
      <span className="sr-only">{n}</span>
    </div>
  );
}
