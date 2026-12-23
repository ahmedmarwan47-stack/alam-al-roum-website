"use client";
import { useEffect, useRef } from "react";
import { gsap, reducedMotion } from "@/lib/gsap";
import { countUp } from "@/components/reveal/count-up";
import { blurIn, BLOCK_FROM, photoIn, PHOTO_FROM, whenSectionEnters } from "@/components/reveal/letters";
import RevealText from "@/components/reveal/RevealText";
import { qdEgypt as E } from "@/lib/about/a-content";
import { srcSet } from "@/lib/img";

/**
 * OFF THE PAGE (23 Dec), kept to compare with QdEgypt.tsx, the full-screen scene that replaced it the same day: to see it,
 * import this one in app/about/page.tsx. Qatari Diar Egypt, first new layout (Leila and Mark, #59: the type too big, another layout), after the About block of
 * lenvalproperties.com: on Limestone, one small portrait photo (3:4, four of twelve columns; as tall as the copy beside it below xl) on the left, then open
 * space, and on the right half the paragraph as a calm statement (32 / 40 at 1440, not a heading, so not in title case), its first line set in after the
 * tag. At its foot, level with the photo's: the copper mark over the section's title, and the three figures as a short
 * ledger (28 / 40 with a 16 px label), a hairline between the rows. It replaces the 48 px heading and the two large
 * photos. Tablets: the same two halves, the ledger under the mark. Phones: the statement, the photo at two thirds of
 * the width with the mark and title beside its foot, then the ledger.
 * Motion, all of it the site's own: the copy blurs in; the photo opens with the photo sweep, then drifts gently inside
 * its frame as the section crosses the screen (as "Who we are"); the hairlines draw from the left and the figures
 * count up as in "Qatari Diar in numbers". With reduced motion everything simply shows.
 */
export default function QdEgyptEditorial() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current; if (!el || reducedMotion()) return;
    const frame = el.querySelector("[data-frame]")!, zoom = el.querySelector("[data-zoom]"), ledger = el.querySelector("[data-ledger]")!;
    const figs = el.querySelectorAll("[data-fig]"), lines = el.querySelectorAll("[data-line]"), mark = el.querySelector("[data-mark]")!;
    gsap.set(frame, { ...PHOTO_FROM }); gsap.set([mark, ...figs], { ...BLOCK_FROM }); gsap.set(lines, { scaleX: 0 });
    const count = countUp(ledger), played: gsap.core.Animation[] = [];
    const ctx = gsap.context(() => {
      gsap.fromTo("[data-drift]", { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true } });
    }, el);
    const stops = [
      whenSectionEnters(frame, () => { played.push(photoIn(frame, zoom, { delay: 0.1 })); }),
      whenSectionEnters(mark, () => { played.push(blurIn(mark, { delay: 0.3 })); }),
      whenSectionEnters(ledger, () => {
        played.push(blurIn(figs, { delay: 0.4, stagger: 0.12 }),
          gsap.to(lines, { scaleX: 1, duration: 1.4, delay: 0.5, stagger: 0.12, ease: "siteOut" }));
        count.play({ delay: 0.5 });
      }),
    ];
    return () => {
      stops.forEach((s) => s()); played.forEach((t) => t.kill()); count.reset(); ctx.revert();
      gsap.set([frame, zoom, mark, ...figs, ...lines], { clearProps: "all" });
    };
  }, []);
  return (
    <section ref={root} aria-labelledby="qd-egypt-title" className="bg-limestone-50 py-12 text-deepsea-500 container-x lg:py-20">
      <div className="grid grid-cols-12 gap-x-4 gap-y-10 md:grid-rows-[1fr_auto_auto] md:gap-y-8 lg:grid-rows-[1fr_auto] lg:gap-x-6 lg:gap-y-12">
        {/* the tag sits in the first line's indent from lg, above the statement below that */}
        <div className="relative col-span-12 flex flex-col gap-3 md:col-[7/span_6] md:row-start-1">
          <RevealText text={E.tag} className="t-label l-tag lg:absolute lg:left-0 lg:top-[10px] min-[90rem]:top-[13px]" />
          <RevealText text={E.body} className="t-text hd-32 lg:indent-44" delay={0.08} />
        </div>
        <div className="col-span-8 md:col-[1/span_5] md:row-[1/span_3] lg:col-[1/span_4] lg:row-[1/span_2] xl:self-start">
          <div data-frame className="relative aspect-[3/4] overflow-hidden md:max-xl:aspect-auto md:max-xl:h-full">
            <div data-zoom className="absolute inset-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img data-drift data-no-blur src={E.photo.src} srcSet={srcSet(E.photo.src)} alt={E.photo.alt} loading="lazy"
                className="absolute inset-x-0 top-[-8%] h-[116%] w-full object-cover will-change-transform" />
            </div>
          </div>
        </div>
        <div data-mark data-reveal className="col-span-4 flex flex-col items-start gap-3 self-end md:col-[7/span_6] md:row-start-2 lg:col-[7/span_2] lg:gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={E.logo} alt="Qatari Diar" width={80} height={80} className="size-14 md:size-16 xl:size-20" />
          <h2 id="qd-egypt-title" className="t-heading text-[14px] leading-5 md:text-[16px] md:leading-6">{E.title}</h2>
        </div>
        <ul data-ledger className="col-span-12 flex flex-col self-end md:col-[7/span_6] md:row-start-3 lg:col-[9/span_4] lg:row-start-2 xl:col-[10/span_3]">
          {E.figures.map((f, k) => (
            <li key={f.label} className="relative py-3 first:pt-0 last:pb-0 lg:py-4">
              {k > 0 && <span data-line aria-hidden className="absolute inset-x-0 top-0 h-px origin-left bg-deepsea-500/20" />}
              <div data-fig data-reveal className="flex items-baseline justify-between gap-4">
                <span className="grid t-text x-28 tabular-nums">
                  <span className="invisible [grid-area:1/1]" aria-hidden>{f.value}</span>
                  <span className="[grid-area:1/1]" data-count={f.value} aria-hidden>{f.value}</span>
                  <span className="sr-only">{f.value}</span>
                </span>
                <span className="t-body b-16 text-right text-limestone-800 max-md:text-[14px] max-md:leading-5">{f.label}</span>
              </div>
            </li>))}
        </ul>
      </div>
    </section>
  );
}
