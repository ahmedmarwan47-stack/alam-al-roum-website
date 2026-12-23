import widths from "./img-sizes.json";

/**
 * `srcset` for a photo with smaller copies (scripts/img-variants.py makes <name>-800.webp and <name>-1400.webp and
 * records the original's width): the browser picks the smallest copy that fills the image at the screen's pixel
 * density. Without a `sizes` attribute it assumes the image is as wide as the screen, so it never picks one too small.
 * `extra` names further copies a photo has (the full-screen Qatari Diar Egypt scenes have one at 2400).
 * Undefined for anything without copies (icons, logos, small images).
 */
export const srcSet = (src?: string, extra: number[] = []) => {
  if (!src) return undefined;
  const w = (widths as Record<string, number>)[src.replace(/^\/alam-al-roum-website/, "")];
  if (!w) return undefined;
  const base = src.replace(/\.webp$/, "");
  return [800, 1400, ...extra].filter((v) => v < w && (v === 800 || w > 1600)).map((v) => `${base}-${v}.webp ${v}w`).concat(`${src} ${w}w`).join(", ");
};
