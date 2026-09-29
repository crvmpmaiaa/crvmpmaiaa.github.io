"use client";
import { useEffect, useRef } from "react";
import { PROJECTS, WORK_MORE } from "@/portal/work";
import { onProgress, progress, scrollControl } from "./progress";
import { ease, remap } from "./beats";
import { pointer, bindPointer } from "./pointer";
import { N, workAt, sectionFor } from "./workTimeline";

/**
 * Selected work, hung in the sky beside the hand. Each project is two prints on one baseline, the desktop site
 * and the phone view, with a label beneath; its name stands huge above them (WorkNames). A change wipes
 * the next prints up over the last, which sinks and dims beneath them. An index along the top names all five,
 * fills as you go and jumps on a click. Everything is a pure function of scroll except a slight lean towards
 * the pointer.
 */
const SHADOW = 80;  // px the clip reaches past each print so its shadow is not cut off

export function WorkDeck() {
  const root = useRef<HTMLElement>(null);
  const items = useRef<(HTMLElement | null)[]>([]);
  const rail = useRef<HTMLElement>(null);
  const railItems = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const clip = (e: number) => `inset(calc(${((1 - e) * 100).toFixed(2)}% - ${(e * SHADOW).toFixed(1)}px) -${SHADOW}px -${SHADOW}px -${SHADOW}px)`;
    const apply = () => {
      const w = workAt(progress.q);
      const el = root.current;
      if (!el) return;
      el.classList.toggle("is-open", w.open);

      // the index arrives with the first project and stays
      const r = ease.out(remap(w.enter(0), 0.1, 0.9));
      if (rail.current) {
        rail.current.style.opacity = r.toFixed(3);
        rail.current.style.transform = r >= 1 ? "" : `translate3d(0, ${((1 - r) * -14).toFixed(1)}px, 0)`;
      }
      railItems.current.forEach((b, k) => {
        if (!b) return;
        const fill = b.querySelector<HTMLElement>(".work__rail-fill");
        if (fill) fill.style.transform = `scaleX(${w.fill(k).toFixed(4)})`;
        b.classList.toggle("is-active", k === w.active);
        if (k === w.active) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
      });

      items.current.forEach((item, k) => {
        if (!item) return;
        const e = w.enter(k), l = w.leave(k);
        const shown = e > 0 && l < 1;
        item.style.visibility = shown ? "visible" : "hidden";
        item.style.zIndex = String(10 + k);
        const live = k === w.active;
        item.inert = !live;
        item.setAttribute("aria-hidden", live ? "false" : "true");
        if (!shown) return;

        // the site print leads, the phone follows a beat behind it
        const prints: [string, number][] = [[".work__print--site", ease.inOut(remap(e, 0, 0.86))], [".work__print--phone", ease.inOut(remap(e, 0.14, 1))]];
        const sink = ease.inOut(l);
        for (const [sel, t] of prints) {
          const print = item.querySelector<HTMLElement>(sel);
          if (!print) continue;
          const img = print.querySelector<HTMLElement>("img");
          const shade = print.querySelector<HTMLElement>(".work__shade");
          print.style.clipPath = t >= 1 ? "" : clip(t);
          print.style.transform = sink > 0 ? `scale(${(1 - sink * 0.06).toFixed(4)})` : "";
          if (img) img.style.transform = t >= 1 ? "" : `scale(${(1 + (1 - t) * 0.22).toFixed(4)})`;
          if (shade) shade.style.opacity = (sink * 0.5).toFixed(3);
        }

        // the label rises out of its masks once the prints are mostly up, and rises away first on the way out
        const cin = ease.out(remap(e, 0.45, 1));
        const cout = ease.in(remap(l, 0, 0.45));
        item.querySelectorAll<HTMLElement>(".work__mask > *").forEach((line, j) => {
          const lag = j * 0.08;
          const a = ease.out(remap(cin, lag, 1)), b = ease.in(remap(cout, 0, 1 - lag));
          const y = (1 - a) * 105 - b * 105;
          line.style.transform = y === 0 ? "none" : `translate3d(0, ${y.toFixed(2)}%, 0)`;
        });
      });
    };
    apply();
    return onProgress(apply);
  }, []);

  // a slight lean towards the pointer: prints tilt, the names behind drift the other way
  useEffect(() => {
    bindPointer();
    const stage = root.current?.closest<HTMLElement>(".hero__stage");
    if (!stage || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let raf = 0, x = 0, y = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!root.current?.classList.contains("is-open")) return;
      const tx = pointer.active ? pointer.x : 0, ty = pointer.active ? pointer.y : 0;
      x += (tx - x) * 0.06; y += (ty - y) * 0.06;
      if (Math.abs(tx - x) < 0.0005 && Math.abs(ty - y) < 0.0005) return;
      stage.style.setProperty("--wx", x.toFixed(4));
      stage.style.setProperty("--wy", y.toFixed(4));
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <section className="work" ref={root} aria-labelledby="work-heading">
      <h2 className="sr-only" id="work-heading">Selected work</h2>
      <nav className="work__rail" ref={rail} aria-label="Selected work">
        <span className="work__rail-title" aria-hidden="true">Selected work</span>
        <ol className="work__rail-list">
          {PROJECTS.map((p, k) => (
            <li key={p.slug}>
              <button
                type="button"
                className="work__rail-item"
                ref={(el) => { railItems.current[k] = el; }}
                onClick={() => scrollControl.toSection(sectionFor(k))}
              >
                <span className="work__rail-name">{p.short ?? p.name}</span>
                <span className="work__rail-bar" aria-hidden="true"><span className="work__rail-fill" /></span>
              </button>
            </li>
          ))}
        </ol>
        <a className="work__rail-all" href={WORK_MORE.href}>
          All work
          <Arrow />
        </a>
      </nav>

      <div className="work__hang">
        {PROJECTS.map((p, k) => (
          <article key={p.slug} className="work__item" ref={(el) => { items.current[k] = el; }} aria-labelledby={`work-${p.slug}`}>
            <h3 className="sr-only" id={`work-${p.slug}`}>{p.name}, {k + 1} of {N}</h3>
            <a className="work__print work__print--site" href={`/work/${p.slug}`} tabIndex={-1} aria-hidden="true">
              <img src={p.site} alt="" width={1440} height={900} decoding="async" />
              <span className="work__shade" />
            </a>
            <a className="work__print work__print--phone" href={`/work/${p.slug}`} tabIndex={-1} aria-hidden="true">
              <img src={p.image} alt="" width={900} height={1950} decoding="async" />
              <span className="work__shade" />
            </a>
            <div className="work__caption">
              <span className="work__mask"><span className="work__meta"><span className="work__kind">{p.kind}</span>{p.tags.join(", ")}</span></span>
              <span className="work__mask work__mask--line"><span className="work__line">{p.line}</span></span>
              <span className="work__mask work__mask--story">
                <a className="work__story" href={`/work/${p.slug}`}>
                  Read the story<span className="sr-only">: {p.name}</span>
                  <Arrow />
                </a>
              </span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

/** a drawn arrow, the stroke of the type beside it */
function Arrow() {
  return (
    <svg className="work__arrow" viewBox="0 0 20 12" width="20" height="12" aria-hidden="true" focusable="false">
      <path d="M0 6h18.5M13.5 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
