"use client";
import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, reducedMotion } from "@/lib/gsap";
import RevealText from "@/components/reveal/RevealText";
import { blurIn, onceInView } from "@/components/reveal/letters";
import type { TrackEl } from "@/components/sections/PinnedTrack";
import { history as H } from "@/lib/destination";
import { srcSet } from "@/lib/img";
import { MQ, matches } from "@/lib/breakpoints";

/* eslint-disable @next/next/no-img-element */

/**
 * Since the Romans (Figma 11134:16014), the first part of the merged scene (RomansScene.tsx). As the section scrolls up into view
 * the mosaic behind the title rises into place — opening from the bottom while it eases back from a 1.25 zoom —
 * and "Since the Romans" blurs in as one block. The bougainvillea grows in from its corner, then keeps a slow breeze
 * sway and turns a little further as the track carries it away.
 */
export default function RomansIntro() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current!, q = gsap.utils.selector(el), sec = el.closest("section")!;
    if (reducedMotion()) return;
    const photo = q("[data-mosaic]")[0] as HTMLElement, img = photo.querySelector("img")!;
    const rise = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: sec, start: "top 90%", end: "top top", scrub: 1 } })
      .fromTo(photo, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.out" }, 0)
      .fromTo(img, { scale: 1.25, yPercent: 8 }, { scale: 1, yPercent: 0 }, 0)
      .fromTo(q("[data-flower]"), { scale: 0.6, rotation: -24, yPercent: 30, opacity: 0 }, { scale: 1, rotation: 0, yPercent: 0, opacity: 1, ease: "power2.out" }, 0.15);
    const title = blurIn(q("[data-title]"), { duration: 1.2 }).pause();
    const titleIn = onceInView(sec, "top 85%", () => title.play());
    // while the track slides, the flower turns and lifts a little more (on the outer layer; the sway is CSS)
    let drift: gsap.core.Tween | undefined;
    // below lg there is no sideways track: the flower makes the same turn as the panel scrolls up the page (9 Nov)
    if (!matches(MQ.lg)) drift = gsap.to(q("[data-flower-drift]"), { rotation: 10, yPercent: -12, ease: "none",
      scrollTrigger: { trigger: el, start: "top 40%", end: "bottom top", scrub: 1 } });
    const build = () => {
      const track = el.closest<TrackEl>("[data-track]");
      if (drift || !track?.track) return;
      drift = gsap.to(q("[data-flower-drift]"), { rotation: 10, yPercent: -12, ease: "none",
        scrollTrigger: { trigger: el, containerAnimation: track.track, start: "left left", end: "right left", scrub: 1 } });
    };
    const track = el.closest("[data-track]");
    build();
    track?.addEventListener("track-ready", build);
    return () => { track?.removeEventListener("track-ready", build); rise.scrollTrigger?.kill(); rise.kill(); titleIn(); title.kill(); drift?.scrollTrigger?.kill(); drift?.kill(); };
  }, []);
  const R = H.romans;
  // below lg the title stands above the mosaic (no overlap at phone size), both centred (15 Nov), and the flower sits on
  // the mosaic's lower corner, still reaching the screen's left edge (the mosaic's 8 % inset is 9.52 % of its width)
  return (
    <div ref={root} className="relative flex flex-col gap-8 lg:h-[min(844px,calc(100svh-160px))] lg:w-[1392px] lg:motion-reduce:w-full lg:flex-row lg:items-end lg:gap-[30px]">
      {/* Figma columns: 1041 for the title over the mosaic (the mosaic at 419–1041), 30 gap, 321 for the statement */}
      <div className="relative flex flex-col gap-6 lg:block lg:h-full lg:w-[1041px] lg:flex-none">
        {/* 15 Nov: all three lines right-aligned on one edge (Romans was centred), and the block sits at the top of its column
            (was centred), so "Romans" stays clear of the bougainvillea in the column's lower corner */}
        <h2 data-title data-reveal className="relative z-10 flex w-[4.6em] flex-col max-lg:w-auto gap-[7px] t-serif text-right capitalize leading-none d-120 max-lg:mx-auto max-lg:text-center lg:absolute lg:left-0 lg:top-0">
          {/* below lg "Since The" is one line (15 Nov); from lg the wrapper dissolves and the three lines stack as before */}
          <span className="lg:contents"><span>{R.title[0]}</span>{" "}<span>{R.title[1]}</span></span><span>{R.title[2]}</span>
        </h2>
        <div className="relative mx-auto h-[58svh] max-h-[560px] w-[84%] lg:absolute lg:left-[419px] lg:top-0 lg:mx-0 lg:h-full lg:max-h-none lg:w-[622px]">
          <div data-mosaic className="h-full w-full overflow-hidden">
            <img src={R.photo} srcSet={srcSet(R.photo)} alt="A Roman mosaic of a ship" className="h-full w-full object-cover" />
          </div>
          {/* 15 Nov: from lg the flower is sized to the screen's height (its 0.93 aspect), so on a short screen its top stays
              below the title's last line ("Romans") instead of running into it; 344 px once there is room */}
          <div data-flower-drift className="pointer-events-none absolute -bottom-6 left-[calc(-9.52%-var(--gutter))] w-[200px] origin-bottom-left lg:-bottom-20 lg:left-[calc(-419px-var(--gutter))] lg:w-[min(344px,calc((100svh-470px)*1.07))] lg:max-w-[60vw]">
            <img data-flower src={R.flower} srcSet={srcSet(R.flower)} alt="" className="w-full origin-bottom-left animate-[sway_6s_ease-in-out_infinite]" />
          </div>
        </div>
      </div>
      {/* the statement is desktop only (9 Nov): on a phone the panel goes straight from the mosaic to the coastline */}
      <div className="flex max-w-[360px] flex-col gap-3 t-body max-lg:hidden lg:w-[321px] lg:flex-none lg:motion-reduce:min-w-0 lg:motion-reduce:flex-1 lg:max-xl:motion-reduce:hidden">
        <RevealText text={R.side.title} className="d-36 leading-none" />
        <RevealText text={R.side.body} className="b-20" delay={0.08} />
      </div>
    </div>
  );
}
