"use client";
import { useEffect, useRef, type CSSProperties } from "react";
import { gsap, reducedMotion } from "@/lib/gsap";
import { blurIn, BLOCK_FROM, onceInView } from "@/components/reveal/letters";
import RevealText from "@/components/reveal/RevealText";
import { qdEgypt as E } from "@/lib/about/a-content";
import { srcSet } from "@/lib/img";

/** The scroll in screens: a hold, the second figure wipes in, a hold, the third wipes in, a last hold. */
const BEATS = [0.2, 0.8, 0.2, 0.8, 0.3];
const EXTRA = BEATS.reduce((a, b) => a + b, 0);
/** When each figure starts to come in (the first is there from the start). */
const START = [0, BEATS[0], BEATS[0] + BEATS[1] + BEATS[2]];
const HIDDEN = "inset(100% 0% 0% 0%)", SHOWN = "inset(0% 0% 0% 0%)";

/**
 * Qatari Diar Egypt, a full-screen scene (23 Dec, the owner's pick, after the place section of springs.estate). The
 * screen holds while the three figures pass, one step each: the next photo wipes up over the whole screen and, at the
 * same rate, the next photo, figure and label wipe up over the card, which never moves. The mark, the title and the
 * paragraph stay put over the photos, on a Deep Sea shade. From lg the card stands on the right (360 wide, the photo
 * square, the figure 64 / 72 with its 20 / 28 label right under it, on one left edge) with the copy at its foot on the left; below lg the copy is at the top and the card a
 * low one at the foot of the screen, so the photo shows between them.
 * The stage is sticky (as ScrollStory), so no pin spacer; it is as tall as the large viewport, with its content in the
 * small one, so nothing jumps or uncovers as a phone's address bar comes and goes. Every photo drifts slowly up inside
 * its layer while it is on screen. Scrubbed, so it plays backwards on the way up. With reduced motion nothing holds or
 * wipes: the first photo, the copy and the three figures as three low cards.
 */
export default function QdEgypt() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current; if (!el || reducedMotion()) return;
    // a lazy photo inside a clipped layer only starts to load as its wipe begins (a blank frame at first): fetch them
    // all while the scene is still a screen away
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); el.querySelectorAll("img").forEach((i) => { i.loading = "eager"; }); } }, { rootMargin: "100% 0px" });
    near.observe(el);
    const card = el.querySelector("[data-card]")!;
    gsap.set(card, { ...BLOCK_FROM });
    let shown: gsap.core.Tween | undefined;
    const stop = onceInView(card, "top 90%", () => { shown = blurIn(card, { delay: 0.1 }); });
    const ctx = gsap.context(() => {
      const scenes = gsap.utils.toArray<HTMLElement>("[data-scene]"), steps = gsap.utils.toArray<HTMLElement>("[data-step]");
      const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.5, invalidateOnRefresh: true } });
      scenes.forEach((s, k) => {
        const from = START[k], wipe = BEATS[1];
        if (k > 0) {
          tl.fromTo([s, steps[k]], { clipPath: HIDDEN }, { clipPath: SHOWN, duration: wipe }, from)
            .fromTo(steps[k].querySelector("img"), { scale: 1.16 }, { scale: 1, duration: wipe }, from);
        }
        // drawn 116 % tall and moved 6 % of that either way: never an edge
        const until = k < scenes.length - 1 ? START[k + 1] + wipe : EXTRA;
        tl.fromTo(s.querySelector("img"), { yPercent: 6 }, { yPercent: -6, duration: until - from }, from);
      });
    }, el);
    return () => { near.disconnect(); stop(); shown?.kill(); ctx.revert(); gsap.set(card, { clearProps: "all" }); };
  }, []);
  return (
    <section ref={root} aria-labelledby="qd-egypt-title" data-nav="light" data-no-blur className="relative bg-deepsea-900 text-limestone-50 motion-safe:h-[calc(100lvh+var(--extra)*100svh)]"
      style={{ "--extra": EXTRA } as CSSProperties}>
      <div className="relative overflow-hidden motion-safe:sticky motion-safe:top-0 motion-safe:h-lvh">
        {E.figures.map((f, k) => (
          <div key={f.scene} data-scene className={`absolute inset-0 overflow-hidden ${k > 0 ? "motion-safe:[clip-path:inset(100%_0_0_0)] motion-reduce:hidden" : ""}`}>
            {/* sizes: the photos (about 1.8 : 1) cover the screen's height too, so they need far more than its width;
                phones settle for the 2400 copy */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img data-no-blur src={f.scene} srcSet={srcSet(f.scene, [2400])} sizes="(max-width: 1023px) max(100vw, 85vh), max(100vw, 210vh)" alt="" loading="lazy" className="absolute inset-x-0 top-[-8%] h-[116%] w-full object-cover will-change-transform" />
          </div>))}
        <div aria-hidden className="egypt-shade absolute inset-0" />
        <div className="relative flex min-h-svh flex-col justify-between gap-10 pb-6 pt-24 container-x motion-safe:h-svh md:pb-10 lg:flex-row lg:items-center lg:justify-center lg:py-20">
          <div className="flex w-full flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-20 max-lg:contents">
            <div className="flex max-w-[520px] flex-col items-start gap-4 lg:gap-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={E.logo} alt="Qatari Diar" width={80} height={80} className="size-14 md:size-16 lg:size-20" />
              <div className="flex flex-col gap-2 lg:gap-3">
                <RevealText text={E.tag} className="t-label l-tag" />
                <div id="qd-egypt-title"><RevealText as="h2" text={E.title} className="t-heading hd-32" delay={0.05} /></div>
              </div>
              <RevealText text={E.body} className="t-body b-18 text-limestone-50/85" delay={0.1} />
            </div>
            <ul data-card className="relative flex-none overflow-hidden rounded-lg max-lg:w-full max-lg:max-w-[480px] md:max-lg:self-end lg:mr-[7%] lg:w-[360px] lg:motion-reduce:w-[440px] motion-reduce:flex motion-reduce:flex-col motion-reduce:gap-2">
              {E.figures.map((f, k) => (
                <li key={f.label} data-step className={`flex items-stretch gap-4 bg-deepsea-500 p-3 lg:motion-safe:flex-col lg:motion-safe:gap-6 lg:motion-safe:p-5 motion-reduce:rounded-lg ${k > 0 ? "motion-safe:absolute motion-safe:inset-0 motion-safe:[clip-path:inset(100%_0_0_0)]" : ""}`}>
                  <div className="size-28 flex-none overflow-hidden md:size-32 lg:motion-safe:h-[min(320px,36svh)] lg:motion-safe:w-full">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img data-no-blur src={f.card} alt="" loading="lazy" className="h-full w-full object-cover" />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col justify-end gap-1">
                    <span className="t-text x-64">{f.value}</span>
                    <span className="t-body x-20 text-limestone-50/80">{f.label}</span>
                  </div>
                </li>))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
