import { gsap } from "@/lib/gsap";

/** "$39B" → prefix "$", number 39, suffix "B"; decimals and thousands separators are kept too. */
const parse = (v: string) => {
  const m = v.match(/^([^\d]*)([\d.,]+)(.*)$/);
  if (!m) return null;
  const dec = m[2].includes(".") ? m[2].split(".")[1].length : 0;
  return { pre: m[1], n: parseFloat(m[2].replace(/,/g, "")), dec, group: m[2].includes(","), post: m[3] };
};
const fmt = (p: NonNullable<ReturnType<typeof parse>>, x: number) =>
  p.pre + x.toLocaleString("en-US", { minimumFractionDigits: p.dec, maximumFractionDigits: p.dec, useGrouping: p.group }) + p.post;

/**
 * The About page's figures counting up (Qatari Diar in numbers, Qatari Diar Egypt): every [data-count] inside `el`
 * starts at 0 and counts to its value in 2 s, one after another, keeping its format ("$3.1B"). `reset` shows the final
 * values and stops the count: call it on cleanup.
 */
export const countUp = (el: Element) => {
  const items = [...el.querySelectorAll<HTMLElement>("[data-count]")].map((c) => ({ c, p: parse(c.dataset.count!) }));
  const tweens: gsap.core.Tween[] = [];
  items.forEach(({ c, p }) => { if (p) c.textContent = fmt(p, 0); });
  return {
    play: ({ delay = 0.45, stagger = 0.12 } = {}) => items.forEach(({ c, p }, k) => {
      if (!p) return;
      const o = { x: 0 };
      tweens.push(gsap.to(o, { x: p.n, duration: 2, delay: delay + k * stagger, ease: "power2.out",
        onUpdate: () => { c.textContent = fmt(p, o.x); }, onComplete: () => { c.textContent = c.dataset.count!; } }));
    }),
    reset: () => { tweens.forEach((t) => t.kill()); items.forEach(({ c }) => { c.textContent = c.dataset.count!; }); },
  };
};
