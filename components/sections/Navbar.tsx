"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import { nav } from "@/lib/content";
import SiteMenu, { MENU_BTN, MenuGlyph } from "./SiteMenu";

/** Bar height; every hero runs up under it. */
const BAR_H = 76;

/** The page's hero: one marked `data-hero`, else the first block after the bar (GSAP's pin-spacer once a hero is pinned). */
const heroOf = (bar: HTMLElement) => document.querySelector<HTMLElement>("[data-hero]")
  ?? ([...(bar.parentElement?.children ?? [])].find((c) => c !== bar && !c.hasAttribute("data-site-menu")) as HTMLElement | undefined);

/**
 * Fixed glass bar (a Limestone gradient over a backdrop blur, `.nav-glass`), so the hero's photo or film shows
 * through it. Wherever it sits over a photo, a film or a dark band (`data-nav="light"` sections, or any section whose
 * own background is dark: the community band, galleries, events) the bar is all but clear instead (`.nav-veil`, a
 * deep blur, 29 Oct review) and its MENU and logo turn Limestone; over light sections it is the frosted Limestone bar. It stays put until the hero has scrolled past it (pinned heroes included), then hides while scrolling
 * down and returns on the way up, with a hairline once it sits over the page. MENU opens the side menu (Figma "Menu"
 * 11012:14922), whose CLOSE takes MENU's exact place.
 */
export default function Navbar() {
  const bar = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  useEffect(() => {
    const el = bar.current!;
    let last = window.scrollY;
    // what the bar sits over, sampled at its left, centre and right (MENU, logo, button): dark only if every point is
    // over a marked media section, a visible photo / film / canvas, or a dark painted background
    const darkAt = (x: number) => {
      for (const n of document.elementsFromPoint(x, BAR_H / 2)) {
        if (el.contains(n) || n.closest("[data-site-menu]")) continue;
        if (n.closest("[data-nav=light]")) return true;
        const cs = getComputedStyle(n);
        if (/^(IMG|VIDEO|CANVAS)$/.test(n.tagName) && +cs.opacity > 0.5) return true;
        const c = cs.backgroundColor.match(/[\d.]+/g)?.map(Number);
        if (c && (c.length < 4 || c[3] > 0.5)) return (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255 < 0.4;
      }
      return false;
    };
    const dark = () => [0.1, 0.5, 0.9].every((f) => darkAt(window.innerWidth * f));
    const pastHero = () => { const hero = heroOf(el); return !hero || hero.getBoundingClientRect().bottom <= BAR_H; };
    const tone = () => { el.dataset.over = dark() ? "media" : pastHero() ? "page" : "hero"; };
    // scrubbed scenes run on for about a second after the scroll stops, so what is under the bar can still change
    // (Destination: the film closing back into the coin); the tone is read again until they have settled
    let until = 0, settle: ReturnType<typeof setInterval> | undefined;
    const watch = () => {
      until = performance.now() + 1500;
      settle ??= setInterval(() => { tone(); if (performance.now() > until) { clearInterval(settle); settle = undefined; } }, 150);
    };
    const on = () => {
      const y = window.scrollY, past = pastHero();
      tone(); watch();
      el.style.transform = past && y > last && y > 120 ? "translateY(-100%)" : "translateY(0)";
      last = y;
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => { window.removeEventListener("scroll", on); clearInterval(settle); };
  }, []);
  return (
    <>
      <header ref={bar} data-over="hero" className="group/bar fixed inset-x-0 top-0 z-50 flex h-[76px] items-center justify-between px-5 md:px-10 transition-transform duration-500 [transition-timing-function:var(--ease-site)]">
        <div aria-hidden className="nav-glass pointer-events-none absolute inset-0 -z-10 transition-opacity duration-500 group-data-[over=media]/bar:opacity-0" />
        <div aria-hidden className="nav-veil pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-500 group-data-[over=media]/bar:opacity-100" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-deepsea-500/12 opacity-0 transition-opacity duration-500 group-data-[over=page]/bar:opacity-100" />
        {/* phones: the menu icon alone (a 44 px target, its glyph on the gutter), as on Discovery Land; the word from 640 up.
            SiteMenu's CLOSE copies this box exactly (MENU_BTN), so it opens where the cursor already is */}
        <button onClick={() => setOpen(true)} aria-expanded={open} aria-controls="site-menu" className={`${MENU_BTN} transition-colors duration-500 group-data-[over=media]/bar:text-limestone-50 group-data-[over=media]/bar:drop-shadow-[0_1px_6px_rgb(1_15_26/.45)]`}>
          <MenuGlyph open={open} /><span className="max-sm:sr-only">{nav.menu}</span></button>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <Link href="/" className="absolute left-1/2 -translate-x-1/2 max-lg:py-[14px]"><img src="/images/logotype.svg" alt="Alam Al Roum" width={255} height={22} className="h-auto w-[150px] transition-[filter] duration-500 group-data-[over=media]/bar:brightness-0 group-data-[over=media]/bar:invert group-data-[over=media]/bar:drop-shadow-[0_1px_6px_rgb(1_15_26/.45)] md:w-[200px] lg:w-[255px]" /></Link>
        {/* the full register button from tablet up; below that, its arrow chip alone, so menu / logo / register stay balanced */}
        {/* 12 Nov review: the Qatari Diar mark sits in the bar (it left the Home hero); 22 Dec review: after the button, at the
            bar's right edge.
            17 Nov: the light version (limestone square, navy letters, from the brand file's vector) over photos and dark bands, and the
            navy one (navy square, copper letters, qataridiar.com's own logo.svg) over light, crossfading with the wordmark. From tablet up only: on
            phones the bar keeps menu / wordmark / arrow, and the mark is in the footer */}
        <div className="flex items-center md:gap-6">
          <div className="hidden md:block"><Button label={nav.cta} href="/contact" size={48} variant="primary" compact /></div>
          <Link href="/contact" aria-label={nav.cta} className="grid size-10 place-items-center rounded-lg bg-deepsea-500 text-limestone-500 md:hidden">
            <Icon name="arrow-up-right" size={20} /></Link>
          <span className="relative hidden size-11 md:block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/qatari-diar-navy.svg" alt="Qatari Diar" width={44} height={44} className="absolute inset-0 size-11 transition-opacity duration-500 group-data-[over=media]/bar:opacity-0" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/qatari-diar-white.svg" alt="" aria-hidden width={43} height={44} className="absolute inset-0 m-auto h-11 w-auto opacity-0 transition-opacity duration-500 group-data-[over=media]/bar:opacity-100" />
          </span>
        </div>
      </header>
      <SiteMenu open={open} onClose={close} />
    </>
  );
}
