"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import dynamic from "next/dynamic";
import { gsap, ScrollTrigger, reducedMotion } from "@/lib/gsap";
import { MQ } from "@/lib/breakpoints";
import { COIN_FILL, idlePose, type CoinPose } from "@/components/ui/Coin3D";
import { BLOCK_FROM, BLOCK_TO } from "@/components/reveal/letters";
import { coin as C } from "@/lib/about/a-content";
import { history as H } from "@/lib/destination";
import { frameLoader } from "@/lib/frames";
import { srcSet } from "@/lib/img";
import RomansIntro from "./RomansIntro";

/* eslint-disable @next/next/no-img-element */
const Coin3D = dynamic(() => import("@/components/ui/Coin3D"), { ssr: false });
/** The coastline drawing's frame (Figma 11134:16026) and its path's own box. */
const W = 1218, Ht = 273, PW = 1219.5, PH = 115.166;
const pct = (v: number, of: number) => `${(v / of) * 100}%`;
/** Figma's Landmark Reveal frame, and the coin's silhouette the window is cut to. */
const FW = 1512, FH = 1024, MASK = `url(${C.mask}) no-repeat`, SIL = 259.04 / 260;
/** One turn in all: the coin is edge-on (EDGE) just as the line reaches Today, and the window takes its place there and
 *  finishes the turn. (It first came back to face-on at Today and turned away again before opening: one turn too many.) */
const EDGE = Math.PI * 1.5, OPENED = Math.PI * 2;
const IDLE_SPIN = 0.12;
/** The sky-fall film as frames on a canvas (see lib/about/a-coin-stage.tsx for why it is not a <video>). */
const FRAMES = 359;
const frameSrc = (i: number) => `/seq/skyfall-30/${String(i + 1).padStart(4, "0")}.webp`;
const clamp01 = (v: number) => Math.min(Math.max(v, 0), 1);

/** Viewports of scroll per beat. */
const BEATS = {
  lg: { tail: 0.5, flip: 0.65, grow: 0.85, fill: 1.1, copy: 1.25, hold: 0.8 },
  sm: { tail: 1.5, flip: 0.45, grow: 0.35, fill: 0.45, copy: 0.55, hold: 0.4 },
};

/**
 * About Alam Al Roum: the history and the coin as one scene (22 Dec review, Mark #91; the owner's sequence). It replaces
 * the coin section ("Behind the name") and the history track, which stood one after the other with a coin each.
 *  1 Since the Romans: the title over the mosaic. From lg the row then slides left to the coastline.
 *  2 The coast that guided the Romans: the line draws itself, each date rising as it is reached, while the coin turns.
 *  3 The line reaches Today just as the coin passes edge-on: it comes round as a window in its own shape, no turn between.
 *  4 The window grows over the page (the title and the drawing blur out ahead of its edge) while the scroll plays the
 *    film, and it ends as the coin section did: "A landmark restored".
 * One timeline, scrubbed, playing backwards on the way up. From lg the whole scene is pinned and the coastline is a
 * full-screen panel, so the row stops with the coin in the middle of the screen; below lg the first part scrolls past
 * and only the coastline's screen pins. With reduced motion nothing pins: the parts stand one under another.
 */
export default function RomansScene({ path, poster }: { path: string; poster?: string }) {
  const root = useRef<HTMLElement>(null), wrap = useRef<HTMLDivElement>(null), track = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null);
  const line = useRef<SVGPathElement>(null), coinBox = useRef<HTMLDivElement>(null), win = useRef<HTMLDivElement>(null), film = useRef<HTMLCanvasElement>(null);
  const pose = useRef<CoinPose>({ ...idlePose(), spin: IDLE_SPIN });
  const [coinLive, setCoinLive] = useState(true);   // stop rendering the 3D coin once the window has taken its place

  useEffect(() => {
    const el = root.current!, st = stage.current!, tr = track.current!, p = line.current!, box = coinBox.current!, w = win.current!, v = film.current!;
    const q = gsap.utils.selector(el), stops = q("[data-stop]") as HTMLElement[], caps = q("[data-cap]") as HTMLElement[];
    const ctx = v.getContext("2d")!;
    const cover = (img: HTMLImageElement) => {
      const k = Math.max(v.width / img.naturalWidth, v.height / img.naturalHeight), iw = img.naturalWidth * k, ih = img.naturalHeight * k;
      ctx.drawImage(img, (v.width - iw) / 2, (v.height - ih) / 2, iw, ih);
    };
    const fitCanvas = () => { const d = Math.min(window.devicePixelRatio || 1, 2); v.width = v.offsetWidth * d; v.height = v.offsetHeight * d; };

    if (reducedMotion()) {
      pose.current.spin = 0; pose.current.bob = 0;
      gsap.set(caps, { opacity: (k: number) => (k === caps.length - 1 ? 1 : 0) });   // they share one cell: the last one, Today
      gsap.set(w, { opacity: 1, visibility: "visible", maskImage: "none", webkitMaskImage: "none" });
      gsap.set(q("[data-shade]"), { opacity: 1 });
      const last = new Image(), show = () => { fitCanvas(); if (last.naturalWidth) cover(last); };
      last.onload = show; last.src = frameSrc(FRAMES - 1);
      window.addEventListener("resize", show);
      return () => window.removeEventListener("resize", show);
    }

    // the film: the frame the scroll asks for, or the nearest one that has arrived
    let cur = -1, want = 0;
    const paint = (i: number) => { const f = frames.nearest(i); if (f) { cover(f[0]); cur = f[1]; } };
    const frames = frameLoader(FRAMES, frameSrc, (i) => { if (cur < 0 || Math.abs(i - want) < Math.abs(cur - want)) paint(want); });
    const stopLoading = frames.startWhenNear(el);

    const mm = gsap.matchMedia();
    mm.add({ lg: MQ.lg, sm: MQ.belowLg }, (mctx) => {
      const lg = !!mctx.conditions!.lg, B = lg ? BEATS.lg : BEATS.sm;
      // the desktop slide leaves an empty transform on the row when the window shrinks below lg, and a transformed parent
      // would hold the pinned (fixed) screen inside itself instead of on the viewport
      if (!lg) tr.removeAttribute("style");
      const dist = () => (lg ? tr.scrollWidth - window.innerWidth : 0);

      // The line. Its dashes are measured on screen (non-scaling-stroke) and below lg the drawing is squeezed more
      // across than down, so its length is measured as drawn, and each stop is placed by its share of that length
      const N = 400, xs: number[] = [], cum: number[] = [];
      let drawn = 1;
      const measureLine = () => {
        const svg = p.ownerSVGElement!, kx = svg.clientWidth / PW, ky = svg.clientHeight / PH, len = p.getTotalLength();
        let prev = p.getPointAtLength(0);
        xs[0] = prev.x; cum[0] = 0;
        for (let k = 1; k <= N; k++) {
          const pt = p.getPointAtLength((k / N) * len);
          cum[k] = cum[k - 1] + Math.hypot((pt.x - prev.x) * kx, (pt.y - prev.y) * ky); xs[k] = pt.x; prev = pt;
        }
        drawn = cum[N];
        // the gap a little longer than the line, so nothing shows before it starts (its round caps left a dot at each end)
        p.style.strokeDasharray = `${drawn} ${drawn + 8}`;
      };
      measureLine();
      const share = (x: number) => { const sx = (x / W) * PW, k = xs.findIndex((a) => a >= sx); return (k < 0 ? drawn : cum[k]) / drawn; };

      // The window, in the stage's own pixels: it starts as the coin (same size, same centre)
      const SW = () => st.offsetWidth, SH = () => st.offsetHeight;
      const rest = () => COIN_FILL * box.offsetHeight;
      const coinCy = () => { const a = box.getBoundingClientRect(), b = st.getBoundingClientRect(); return (a.top - b.top + a.height / 2) / b.height; };
      const open900 = () => (lg ? 900 * Math.min(SW() / FW, SH() / FH) : Math.min(0.92 * SW(), 0.8 * SH()));
      const P = { size: rest(), cy: coinCy() };
      const draw = () => {
        const s = P.size, sh = s * SIL, a = pose.current.rotY, open = a >= EDGE, sw = s * Math.max(Math.abs(Math.cos(a)), 0.001);
        for (const pre of ["", "-webkit-"]) {
          w.style.setProperty(`${pre}mask-size`, `${sw}px ${sh}px`);
          w.style.setProperty(`${pre}mask-position`, `${SW() / 2 - sw / 2}px ${P.cy * SH() - sh / 2}px`);
        }
        w.style.opacity = open ? "1" : "0"; w.style.visibility = open ? "visible" : "hidden";
        // the bar reads what is under it by hit-testing, which ignores masks: the film counts only once it fills the screen
        w.style.pointerEvents = open && s > 1.15 * Math.hypot(SW(), SH()) ? "auto" : "none";
        box.style.visibility = open ? "hidden" : "visible";
      };

      // Beats, in viewports of scroll. From lg the line starts as the coastline comes in from the right (80 % across)
      const S = dist() / window.innerHeight;
      const D0 = lg ? Math.max(0, (dist() - 0.8 * window.innerWidth) / window.innerHeight) : 0, D1 = S + B.tail, D = D1 - D0;
      const F = D1, G = F + B.flip, L = G + B.grow, R = L + B.fill, END = R + B.copy, ALL = END + B.hold;

      const tl = gsap.timeline({ defaults: { ease: "none" }, onUpdate: () => {
        const t = tl.time();
        pose.current.spin = t < D0 + 0.02 ? IDLE_SPIN : 0;                 // idles until the scroll drives it
        pose.current.bob = idlePose().bob * clamp01((F - t) / 0.3);        // and stands still for the swap
        draw();
        want = Math.round(clamp01((t - G) / (END - G)) * (FRAMES - 1));
        if (want !== cur) paint(want);
        setCoinLive(t < G);
      } });
      if (lg) tl.to(tr, { x: () => -dist(), duration: S }, 0)
        .to(q("[data-flower-drift]"), { rotation: 10, yPercent: -12, duration: S }, 0);
      // 2 · the line and its dates, the coin turning to edge-on
      tl.fromTo(p, { strokeDashoffset: () => drawn + 4 }, { strokeDashoffset: 0, duration: D }, D0)
        .fromTo(pose.current, { rotY: 0 }, { rotY: EDGE, duration: D }, D0);
      gsap.set([...stops, ...caps], { ...BLOCK_FROM });
      const times = stops.map((s) => D0 + D * Math.max(0, share(+s.dataset.x!) - 0.04));
      stops.forEach((s, k) => {
        tl.to(s, { ...BLOCK_TO, duration: 0.1 * D, ease: "power2.out" }, times[k])
          .to(caps[k], { ...BLOCK_TO, duration: 0.06 * D, ease: "power2.out" }, times[k] + 0.02 * D);
        if (k > 0) tl.to(caps[k - 1], { opacity: 0, y: -16, filter: "blur(12px)", duration: 0.05 * D, ease: "power2.in" }, times[k] - 0.03 * D);
      });
      // 3 · the same turn goes on as the window (draw() swaps them edge-on), easing to face-on
      tl.to(pose.current, { rotY: OPENED, duration: B.flip, ease: "sine.out" }, F)
        .fromTo(q("[data-coast-fade]"), { opacity: 1, filter: "blur(0px)" }, { opacity: 0, filter: "blur(12px)", duration: 0.4 * B.grow, immediateRender: false }, G - 0.15 * B.flip)
      // 4 · the window grows past the screen; the film rides up into place with it
        .fromTo(P, { size: rest, cy: coinCy }, { size: open900, cy: 0.5, duration: B.grow }, G)
        .fromTo(v, { y: () => (coinCy() - 0.5) * SH() * 0.86 }, { y: 0, duration: B.grow }, G)
        .to(P, { size: () => 3000 * Math.max(SW() / FW, SH() / FH), duration: B.fill }, L)
      // the coin section's own ending
        .fromTo(q("[data-shade]"), { opacity: 0 }, { opacity: 1, duration: B.copy }, R)
        .fromTo(q("[data-rise]"), { ...BLOCK_FROM }, { ...BLOCK_TO, duration: 0.6 * B.copy, stagger: 0.1 * B.copy }, R + 0.12 * B.copy)
        .fromTo(q("[data-points]"), { ...BLOCK_FROM }, { ...BLOCK_TO, duration: 0.6 * B.copy }, R + 0.4 * B.copy)
        .to({}, { duration: B.hold }, END);

      const size = () => { fitCanvas(); cur = -1; paint(want); draw(); };
      size(); window.addEventListener("resize", size);
      // pinned by an inner node, so the pin spacer sits inside the element React owns
      const trig = ScrollTrigger.create({ trigger: lg ? wrap.current : st, start: "top top", end: () => `+=${ALL * window.innerHeight}`,
        pin: true, pinSpacing: true, scrub: 1, animation: tl, invalidateOnRefresh: true, onRefreshInit: measureLine, onRefresh: draw });
      return () => { window.removeEventListener("resize", size); trig.kill(true); tl.kill(); };
    });
    return () => { mm.revert(); stopLoading(); };
  }, []);

  const T = H.line;
  return (
    <section ref={root} className="relative overflow-hidden bg-limestone-50 text-deepsea-900">
      <div ref={wrap} className="lg:motion-safe:h-svh lg:motion-safe:min-h-[600px]">
        <div ref={track} className="flex flex-col lg:motion-safe:h-full lg:motion-safe:w-max lg:motion-safe:flex-row lg:motion-safe:items-center lg:motion-safe:gap-10">
          <div className="py-12 container-x lg:motion-safe:py-0 lg:motion-safe:pr-0"><RomansIntro /></div>

          {/* the coastline's screen, which the film then fills */}
          <div ref={stage} className="relative flex h-svh min-h-[600px] w-full flex-none flex-col items-center justify-center overflow-hidden motion-reduce:h-auto lg:motion-safe:h-full lg:motion-safe:w-screen">
            <div className="flex w-full flex-col items-center gap-8 container-x lg:gap-10 motion-reduce:py-12">
              <h2 data-coast-fade className="max-w-[842px] text-center t-serif capitalize leading-none d-60">{H.coast.title}</h2>
              <div ref={coinBox} className="aspect-square w-[min(56vw,32svh)] flex-none lg:h-[clamp(100px,calc(100svh-635px),371px)] lg:w-auto">
                <Coin3D pose={pose} active={coinLive} className="h-full w-full" />
              </div>
              {/* phones: the whole drawing at the screen's width, a little taller than desktop so its curves read */}
              <div data-coast-fade className="relative w-full max-w-[1218px] max-lg:aspect-[335/150]!" style={{ aspectRatio: `${W} / ${Ht}` }}>
                <svg viewBox={`0 0 ${PW} ${PH}`} preserveAspectRatio="none" className="absolute left-0 w-full overflow-visible" style={{ top: pct(77.5, Ht), height: pct(113.7, Ht) }} aria-hidden>
                  <path ref={line} d={path} stroke="#07293C" strokeWidth={1.5} strokeLinecap="round" fill="none" vectorEffect="non-scaling-stroke" />
                </svg>
                {/* each stop's wrapper fills the drawing: it is animated, and a transformed wrapper becomes the positioning
                    box of its dot and label, so it must be the drawing's size for their percentages to land on the line */}
                {T.stops.map((s, k) => (
                  <div key={s.date} data-stop data-x={s.x} className="absolute inset-0">
                    <img src={T.stop} srcSet={srcSet(T.stop)} alt="" className="absolute h-[7px] w-[7px] -translate-x-1/2 -translate-y-1/2" style={{ left: pct(s.x, W), top: pct(s.y, Ht) }} />
                    {/* lg to xl the drawing is smaller and the lines wrap to three: a label above the line then stands on its stop
                        (its foot 20 px over the dot) rather than hanging from Figma's spot, or it would run into the line */}
                    <div className={`absolute top-[var(--label)] flex w-[170px] -translate-x-1/2 flex-col items-center gap-1 text-center max-lg:hidden max-xl:w-[148px] ${s.label === "above" ? "max-xl:top-[calc(var(--dot)-20px)] max-xl:-translate-y-full" : ""}`}
                      style={{ left: pct(s.x, W), "--label": pct(s.ly, Ht), "--dot": pct(s.y, Ht) } as CSSProperties}>
                      <span className="t-label l-12 uppercase">{s.date}</span>
                      <span className="t-text x-12 text-limestone-800">{s.text}</span>
                    </div>
                    {/* phones: the date alone, alternately above and below the line */}
                    <span className={`absolute -translate-x-1/2 whitespace-nowrap t-label l-12 uppercase lg:hidden ${k % 2 ? "translate-y-3" : "-translate-y-[calc(100%+12px)] md:-translate-y-[calc(100%+20px)]"}`} style={{ left: pct(s.x, W), top: pct(s.y, Ht) }}>{s.date}</span>
                  </div>))}
                <div data-stop data-x={T.today.x} className="absolute inset-0">
                  <img src={T.mark} srcSet={srcSet(T.mark)} alt="" className="absolute h-14 w-14 -translate-x-1/2 max-lg:h-8 max-lg:w-8 max-lg:-translate-y-[calc(100%+8px)] max-lg:[top:var(--mark-sm)]!" style={{ left: pct(T.today.x, W), top: pct(64, Ht), "--mark-sm": pct(T.today.y, Ht) } as CSSProperties} />
                  <img src={T.todayDot} srcSet={srcSet(T.todayDot)} alt="" className="absolute h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2" style={{ left: pct(T.today.x, W), top: pct(T.today.y, Ht) }} />
                  <div className="absolute flex -translate-x-1/2 flex-col items-center gap-1 whitespace-nowrap text-center max-lg:hidden" style={{ left: pct(T.today.x, W), top: pct(168, Ht) }}>
                    <span className="t-label l-12 uppercase">{T.today.date}</span><span className="t-text x-12 text-limestone-800">{T.today.text}</span>
                  </div>
                  <span className="absolute -translate-x-1/2 translate-y-3 whitespace-nowrap t-label l-12 uppercase lg:hidden" style={{ left: pct(T.today.x, W), top: pct(T.today.y, Ht) }}>{T.today.date}</span>
                </div>
              </div>
              {/* phones: each stop's line of history, in one place under the drawing, as the line reaches it */}
              <div data-coast-fade className="grid w-full max-w-[420px] text-center lg:hidden">
                {[...T.stops, T.today].map((s) => (
                  <p key={s.date} data-cap className="flex flex-col gap-1 [grid-area:1/1]">
                    <span className="t-label l-14 uppercase">{s.date}</span><span className="t-text b-14 text-limestone-800">{s.text}</span>
                  </p>))}
              </div>
            </div>

            {/* the film, cut to the coin's silhouette, and the coin section's ending over it */}
            <div className="pointer-events-none absolute inset-0 text-limestone-50 motion-reduce:relative motion-reduce:h-svh motion-reduce:min-h-[600px] motion-reduce:w-full">
              <div ref={win} className="absolute inset-0" style={{ mask: MASK, WebkitMask: MASK, opacity: 0, visibility: "hidden" }}>
                <canvas ref={film} className="absolute inset-0 h-full w-full bg-cover bg-center" style={poster ? { backgroundImage: `url(${poster})` } : undefined} aria-hidden />
              </div>
              <div data-shade className="absolute inset-0 opacity-0" style={{ background: "linear-gradient(180deg, rgb(3 30 46 / 0), rgb(3 30 46 / .4))" }} />
              <div data-shade className="absolute inset-0 opacity-0" style={{ background: "linear-gradient(90deg, rgb(3 30 46 / .55), rgb(3 30 46 / .35) 45%, rgb(3 30 46 / 0) 75%)" }} />
              {/* below lg the copy runs the full width, over the bright tower: an even shade behind the whole top of the frame */}
              <div data-shade className="absolute inset-0 opacity-0 lg:hidden" style={{ background: "linear-gradient(180deg, rgb(3 30 46 / .55), rgb(3 30 46 / .45) 60%, rgb(3 30 46 / .15))" }} />
              <div className="absolute left-[var(--gutter)] right-[var(--gutter)] top-[16%] flex max-w-[600px] flex-col gap-7 lg:top-[29.3%]">
                {/* the owner's break (9 Nov), as in Figma: "A landmark" / "restored", at every width */}
                <h2 data-rise data-reveal className="t-heading hd-80 max-md:text-[32px]! max-md:leading-9!">{C.title.replace(/ (\S+)$/, "")}<br />{C.title.match(/\S+$/)![0]}</h2>
                <p data-rise data-reveal className="max-w-[520px] t-body b-20 text-limestone-50/85 max-md:text-[16px]! max-md:leading-6!">{C.body}</p>
                <div data-points data-reveal className="mt-5 grid max-w-[552px] grid-cols-2 gap-8 max-md:grid-cols-1 max-md:gap-5">
                  {C.points.map((x) => (
                    <div key={x.title} className="flex flex-col gap-2 border-t border-deepsea-400 pt-4">
                      <h3 className="t-heading hd-20">{x.title}</h3>
                      <p className="t-body b-16">{x.body}</p>
                    </div>))}
                </div>
              </div>
              <p className="sr-only">{C.caption}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
