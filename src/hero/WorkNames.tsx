"use client";
import { useEffect, useRef } from "react";
import { PROJECTS } from "@/portal/work";
import { onProgress, progress } from "./progress";
import { ease, remap } from "./beats";
import { workAt, stagger } from "./workTimeline";

/**
 * The project names, set as large as the wordmark from the same margin, in the layer behind the 3D (the hand waits
 * in the corner below, clear of them). Each name rolls: its letters rise out of a mask as the last name's letters
 * rise away. Decorative; the readable names are in the work deck.
 */
export function WorkNames() {
  const root = useRef<HTMLDivElement>(null);
  const names = useRef<(HTMLElement | null)[]>([]);
  const letters = useRef<(HTMLElement | null)[][]>([]);

  useEffect(() => {
    const apply = () => {
      const w = workAt(progress.q);
      if (root.current) root.current.style.visibility = w.open ? "visible" : "hidden";
      PROJECTS.forEach((_, k) => {
        const name = names.current[k];
        if (!name) return;
        const e = w.enter(k), l = w.leave(k);
        const shown = e > 0 && l < 1;
        name.style.visibility = shown ? "visible" : "hidden";
        if (!shown) return;
        const row = letters.current[k] ?? [];
        const n = row.length;
        row.forEach((el, i) => {
          if (!el) return;
          // the last name rises away over the front half of the change and this one rises in over the back
          // half, so two names never share the line
          const a = ease.out(stagger(remap(e, 0.5, 1), i, n, 0.45));
          const b = ease.in(stagger(remap(l, 0, 0.5), i, n, 0.45));
          const y = (1 - a) * 108 - b * 108;
          el.style.transform = y === 0 ? "none" : `translate3d(0, ${y.toFixed(2)}%, 0)`;
        });
      });
    };
    apply();
    return onProgress(apply);
  }, []);

  // a name too long for the line is set smaller until it fits between the margins
  useEffect(() => {
    const fit = () => {
      names.current.forEach((el) => {
        if (!el) return;
        el.style.fontSize = "";
        const left = el.offsetLeft;
        const room = window.innerWidth - left - (window.innerWidth < 820 ? 44 : left);  // phones: clear of the side nav
        const w = el.scrollWidth;
        if (w > room) el.style.fontSize = `${((parseFloat(getComputedStyle(el).fontSize) * room) / w).toFixed(2)}px`;
      });
    };
    fit();
    document.fonts?.ready.then(fit);
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  return (
    <div className="hero__layer hero__layer--behind work-names" ref={root} aria-hidden="true">
      {PROJECTS.map((p, k) => (
        <p key={p.slug} className="work-name" ref={(el) => { names.current[k] = el; }}>
          {Array.from(p.name.toUpperCase()).map((ch, i) => (
            <span
              key={i}
              className={ch === " " ? "work-name__l work-name__sp" : "work-name__l"}
              ref={(el) => { (letters.current[k] ??= [])[i] = el; }}
            >{ch === " " ? " " : ch}</span>
          ))}
        </p>
      ))}
    </div>
  );
}
