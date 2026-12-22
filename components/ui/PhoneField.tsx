"use client";
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import Icon from "./Icon";
import { countries, mainOf, type Country } from "@/lib/countries";

const byIso = new Map(countries.map((c) => [c.iso, c]));
/** The site's home market and its neighbours, above the full list. */
const FIRST = ["EG", "QA", "SA", "AE", "KW"].map((i) => byIso.get(i)!);
const ALL = [...FIRST, ...countries.filter((c) => !FIRST.includes(c))];
/** What people type for a country besides its name. */
const ALIAS: Record<string, string> = { AE: "uae", GB: "uk great britain england", US: "usa america", SA: "ksa", TR: "turkey", CI: "ivory coast", CZ: "czech republic", NL: "holland" };
const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/’/g, "'").toLowerCase();

/** Countries for what is typed: by name (names that start with it first), alias, ISO code or dial code ("20", "+20"). */
const search = (text: string) => {
  const q = plain(text.trim()), d = q.replace(/^(\+|00)/, "");
  if (!q) return ALL;
  if (/^\d+$/.test(d)) return ALL.filter((c) => c.dial.startsWith(d));
  const starts = (c: Country) => plain(c.name).startsWith(q);
  const hits = ALL.filter((c) => plain(c.name).includes(q) || c.iso.toLowerCase() === q || ALIAS[c.iso]?.split(" ").some((a) => a.startsWith(q)));
  return [...hits.filter(starts), ...hits.filter((c) => !starts(c))];
};

/** A number typed, pasted or autofilled in full ("+974 5512 3456", "00974…"): its country and the rest of it. */
const split = (v: string, now: Country) => {
  const m = v.trim().match(/^(?:\+|00)\s*(\d[\d\s().-]*)$/);
  if (!m) return null;
  const digits = m[1].replace(/\D/g, "");
  // no dial code is the start of another, so the first match is the one
  const c = digits.startsWith(now.dial) ? now : countries.find((x) => digits.startsWith(x.dial));
  if (!c) return null;
  let rest = m[1], left = c.dial.length;
  while (left > 0) { if (/\d/.test(rest[0])) left--; rest = rest.slice(1); }
  return { country: byIso.get(mainOf[c.dial]) && c !== now ? byIso.get(mainOf[c.dial])! : c, rest: rest.replace(/^[\s().-]+/, "") };
};

const Flag = ({ iso }: { iso: string }) => (
  // the ring keeps white flags readable on white
  <span className="relative block h-4 w-6 flex-none overflow-hidden after:absolute after:inset-0 after:shadow-[inset_0_0_0_1px_rgb(7_41_60/.12)]">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img data-no-blur src={`/images/flags/${iso.toLowerCase()}.svg`} alt="" loading="lazy" width={24} height={16} className="h-full w-full object-cover" />
  </span>
);

type Box = { left: number; width: number; maxHeight: number; top?: number; bottom?: number };
const ROOM = 384, GAP = 12, EDGE = 16;   // the panel's height, its distance from the field and from the screen's edges

/**
 * The phone field of every form (22 Dec review): the country's flag and dial code, which open a list of countries in
 * the site's own style (a searchable card, 8 px corners, 44 px rows), then the number. The panel is drawn on the page
 * itself, not inside the form, so no card or section can clip it; it follows the field while the page scrolls, opens
 * upwards where there is more room, and closes on Escape, Tab, a click outside or once the field has left the screen.
 * Keyboard: ↑ / ↓, Home / End, Enter, or type to search. A full international number pasted or autofilled into the
 * number picks its own country. The form receives one value under `name`: "+20 100 123 4567", empty with no number.
 * `className`, `labelClass` and `inputClass` are the form's own row, label and input styles.
 */
export default function PhoneField({ label, name = "phone", className, labelClass, inputClass }:
  { label: string; name?: string; className: string; labelClass: string; inputClass: string }) {
  const id = useId();
  const [country, setCountry] = useState<Country>(FIRST[0]), [number, setNumber] = useState("");
  const [open, setOpen] = useState(false), [box, setBox] = useState<Box | null>(null);
  const [q, setQ] = useState(""), [active, setActive] = useState(0);
  const row = useRef<HTMLDivElement>(null), trigger = useRef<HTMLButtonElement>(null), field = useRef<HTMLInputElement>(null);
  const panel = useRef<HTMLDivElement>(null), list = useRef<HTMLUListElement>(null), find = useRef<HTMLInputElement>(null);
  const items = useMemo(() => search(q), [q]);

  const place = useCallback(() => {
    const r = row.current?.getBoundingClientRect(); if (!r) return;
    const vw = document.documentElement.clientWidth, vh = window.visualViewport?.height ?? window.innerHeight;
    if (r.bottom < 0 || r.top > vh) { setOpen(false); return; }
    const width = Math.min(r.width < 288 ? 320 : Math.min(r.width, 360), vw - 2 * EDGE);   // as wide as the field, unless that is too narrow for a name
    const below = vh - r.bottom - GAP - EDGE, above = r.top - GAP - EDGE;
    const up = below < 280 && above > below;
    setBox({ left: Math.min(Math.max(EDGE, r.left), vw - EDGE - width), width, maxHeight: Math.min(ROOM, up ? above : below),
      ...(up ? { bottom: window.innerHeight - r.top + GAP } : { top: r.bottom + GAP }) });
  }, []);
  const show = () => { setQ(""); setActive(Math.max(0, ALL.indexOf(country))); place(); setOpen(true); };
  const pick = (c: Country) => { setCountry(c); setOpen(false); field.current?.focus({ preventScroll: true }); };

  useEffect(() => {
    if (!open) return;
    // a touch screen keeps its keyboard down until the search is tapped, so the list has the screen to itself
    if (!matchMedia("(pointer: coarse)").matches) find.current?.focus({ preventScroll: true });
    const out = (e: PointerEvent) => { const t = e.target as Node; if (!panel.current?.contains(t) && !trigger.current?.contains(t)) setOpen(false); };
    const esc = (e: globalThis.KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); trigger.current?.focus({ preventScroll: true }); } };
    document.addEventListener("pointerdown", out); document.addEventListener("keydown", esc);
    window.addEventListener("scroll", place, { passive: true }); window.addEventListener("resize", place);
    window.visualViewport?.addEventListener("resize", place);
    return () => {
      document.removeEventListener("pointerdown", out); document.removeEventListener("keydown", esc);
      window.removeEventListener("scroll", place); window.removeEventListener("resize", place);
      window.visualViewport?.removeEventListener("resize", place);
    };
  }, [open, place]);

  // the active row stays in view (the list alone scrolls, never the page)
  useLayoutEffect(() => {
    const l = list.current, o = l?.querySelector<HTMLElement>("[data-active]"); if (!open || !l || !o) return;
    if (o.offsetTop < l.scrollTop) l.scrollTop = o.offsetTop - 8;
    else if (o.offsetTop + o.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = o.offsetTop + o.offsetHeight - l.clientHeight + 8;
  }, [open, active, items]);

  const keys = (e: KeyboardEvent) => {
    const n = items.length - 1;
    const to = { ArrowDown: active >= n ? 0 : active + 1, ArrowUp: active <= 0 ? n : active - 1, Home: 0, End: n }[e.key];
    if (to !== undefined) { e.preventDefault(); setActive(to); }
    else if (e.key === "Enter") { e.preventDefault(); if (items[active]) pick(items[active]); }
    else if (e.key === "Tab") { e.preventDefault(); setOpen(false); (e.shiftKey ? trigger.current : field.current)?.focus({ preventScroll: true }); }
  };
  const type = (v: string) => {
    const full = split(v, country);
    if (full) { setCountry(full.country); setNumber(full.rest); } else setNumber(v.replace(/[^\d\s()+.-]/g, ""));
  };

  return (
    // not a <label> round it all: a click on the word "Phone" would then press the country button
    <div ref={row} className={className}>
      <label htmlFor={`${id}-n`} className={labelClass}>{label}</label>
      <div className="flex min-w-0 items-center gap-2">
        <button ref={trigger} type="button" onClick={() => (open ? setOpen(false) : show())}
          onKeyDown={(e) => { if (open) keys(e); else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); show(); } }}
          aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? `${id}-l` : undefined} aria-label={`Country code: ${country.name}, +${country.dial}`}
          className={`${inputClass} relative flex w-auto! flex-none cursor-pointer items-center gap-2 rounded-sm before:absolute before:-inset-x-2 before:-inset-y-[10px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-deepsea-500`}>
          <Flag iso={country.iso} />
          <span className="tabular-nums">+{country.dial}</span>
          <Icon name="arrow-down-01-sharp" size={16} className={`transition-transform duration-300 [transition-timing-function:var(--ease-site)] motion-reduce:transition-none ${open ? "rotate-180" : ""}`} />
        </button>
        <span aria-hidden className="h-4 w-px flex-none bg-deepsea-500/20" />
        <input ref={field} id={`${id}-n`} type="tel" autoComplete="tel" placeholder="Phone number" value={number} onChange={(e) => type(e.target.value)} className={`${inputClass} min-w-0 flex-1`} />
        <input type="hidden" name={name} value={number.trim() ? `+${country.dial} ${number.trim()}` : ""} />
      </div>
      {open && box && createPortal(
        <div ref={panel} data-no-tie data-phone-panel style={box}
          className={`fixed z-[55] flex flex-col overflow-hidden rounded-lg border border-deepsea-500/10 bg-white text-deepsea-500 shadow-[0_24px_60px_-20px_rgb(1_15_26/.35)] transition-[opacity,translate] duration-200 ease-out motion-reduce:transition-none starting:opacity-0 ${box.top === undefined ? "starting:translate-y-1" : "starting:-translate-y-1"}`}>
          <div className="flex flex-none items-center gap-3 border-b border-deepsea-500/10 px-4">
            <Icon name="search-01" size={18} className="text-limestone-800" />
            <input ref={find} value={q} onChange={(e) => { setQ(e.target.value); setActive(0); }} onKeyDown={keys} placeholder="Search country or code"
              role="combobox" aria-label="Search country or code" aria-expanded aria-controls={`${id}-l`} aria-autocomplete="list" aria-activedescendant={items[active] ? `${id}-${items[active].iso}` : undefined}
              autoComplete="off" autoCorrect="off" spellCheck={false} className="h-12 w-full min-w-0 bg-transparent t-text x-16 outline-none placeholder:text-limestone-800" />
          </div>
          {/* data-lenis-prevent: the wheel scrolls the list, not the page behind it */}
          <ul ref={list} id={`${id}-l`} role="listbox" aria-label="Countries" data-lenis-prevent className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain p-2 [scrollbar-color:var(--color-limestone-600)_transparent] [scrollbar-width:thin]">
            {items.map((c, k) => (
              <li key={c.iso} id={`${id}-${c.iso}`} role="option" aria-selected={c === country} data-active={k === active ? "" : undefined}
                onClick={() => pick(c)} onPointerMove={() => { if (k !== active) setActive(k); }}
                className={`flex h-11 cursor-pointer items-center gap-3 rounded-sm px-2 ${k === active ? "bg-limestone-300" : ""} ${!q && k === FIRST.length ? "relative mt-4 before:absolute before:inset-x-2 before:-top-2 before:h-px before:bg-deepsea-500/10" : ""}`}>
                <Flag iso={c.iso} />
                <span className="min-w-0 flex-1 truncate t-text x-16">{c.name}</span>
                {c === country && <Icon name="tick-02" size={18} className="text-teal-600" />}
                <span className="flex-none t-text x-14 tabular-nums text-limestone-800">+{c.dial}</span>
              </li>))}
            {!items.length && <li role="presentation" className="px-2 py-6 text-center t-text x-14 text-limestone-800">No country or code matches your search.</li>}
          </ul>
        </div>, document.body)}
    </div>
  );
}
