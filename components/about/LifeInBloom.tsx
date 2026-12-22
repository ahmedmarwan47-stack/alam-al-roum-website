"use client";
import { useEffect, useRef } from "react";
import { gsap, reducedMotion } from "@/lib/gsap";
import { blurIn, BLOCK_FROM, whenSectionEnters } from "@/components/reveal/letters";
import { bloom as B } from "@/lib/about/a-content";
import { srcSet } from "@/lib/img";

/** The photo is the palm promenade (19 Nov, Figma 11705:10599). */
const TALL = B.tall;

/**
 * Who we are (19 Nov, Figma 11705:10599; was "A city, not a resort", UI / Section / Botanical Frame). 15 Nov: an editorial split after the client's
 * reference. 22 Dec review: the two small photos under the copy are gone, the copy sits in the middle of the photo's
 * height and the section is lower (the photo 560 at 1440 × 900, was 810). Phones stack the copy, then the photo.
 * Motion (15 Nov, "it doesn't have animation at all"):
 *  - a light parallax on the tall photo only (15 Nov, motion list): it drifts down inside its fixed frame as the
 *    section crosses the screen (drawn 116 % tall, ±6 % of that, so ±7 % of the frame against 8 %: no edge shows);
 *  - as the section arrives the heading and the quote blur in one after another, then the photo in the same way:
 *    the site's one entrance, no wipe.
 * The photo stays out of the site-wide photo sweep (data-no-blur); with reduced motion everything simply shows.
 */
export default function LifeInBloom() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current; if (!el || reducedMotion()) return;
    const st = { trigger: el, start: "top bottom", end: "bottom top", scrub: true };
    const ins = el.querySelectorAll("[data-in]"), phs = el.querySelectorAll("[data-ph]");
    gsap.set([...ins, ...phs], { ...BLOCK_FROM });
    const ctx = gsap.context(() => {
      gsap.fromTo("[data-tall]", { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { ...st } });
    }, el);
    const stop = whenSectionEnters(el, () => {
      blurIn(ins, { delay: 0.1, stagger: 0.14 });
      blurIn(phs, { delay: 0.35, stagger: 0.16, duration: 1.3 });
    });
    return () => { stop(); ctx.revert(); gsap.set([...ins, ...phs], { clearProps: "all" }); };
  }, []);
  return (
    <section ref={root} className="bg-limestone-50 py-12 text-deepsea-500 container-x lg:py-20">
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
        <div className="flex flex-col items-start justify-center gap-6">
          <h2 data-in data-reveal className="t-heading hd-56 max-w-[560px] text-balance">{B.title}</h2>
          <p data-in data-reveal className="t-body b-18 max-w-[520px] text-limestone-800">{B.body}</p>
        </div>
        <div data-ph className="relative aspect-square overflow-hidden md:aspect-[3/2] lg:aspect-auto lg:h-[560px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img data-tall data-no-blur src={TALL.src} srcSet={srcSet(TALL.src)} alt={TALL.alt}
            className="absolute inset-x-0 top-[-8%] h-[116%] w-full object-cover will-change-transform" />
        </div>
      </div>
    </section>
  );
}
