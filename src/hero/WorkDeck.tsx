"use client";
import { useEffect, useRef, useState } from "react";
import { PROJECTS, WORK_MORE } from "@/portal/work";
import { onProgress, progress } from "./progress";
import { Q, remap, ease } from "./beats";

/**
 * Selected work as exhibits in the sky beside the hand: no card, a phone floating in the air and a label set on
 * the sky in the hero's ink. Each phone rises from below into place; as the next one comes up, the last drifts
 * up and away and its label fades. Position is a pure function of scroll.
 */
const N = PROJECTS.length;
const RISE = 0.9;     // of the viewport height, how far below an arriving phone starts
const LIFT = 0.28;    // of the viewport height, how far a leaving phone drifts up

export function WorkDeck() {
  const [visible, setVisible] = useState(false);
  const items = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const apply = () => {
      const q = progress.q;
      setVisible(q > Q.work[0] - 0.02 && q < Q.work[1] + 0.05);
      // N arrivals spread over the window, each followed by a hold. pos = how many phones have landed (continuous).
      const u = remap(q, Q.work[0], Q.work[1]);
      const seg = 1 / N;
      const i = Math.min(N - 1, Math.floor(u / seg));
      const f = (u - i * seg) / seg;
      const arrive = ease.inOut(remap(f, 0, 0.55));   // the phone comes up over the first part of its segment
      const pos = i + arrive;                          // e.g. 2.4: phone 2 landed at 0, phone 3 arriving
      const vh = window.innerHeight;
      // on phones the label sits under the handset, so it waits until its phone has all but landed
      const inFade = window.innerWidth < 820 ? 8 : 1.667;
      items.current.forEach((el, k) => {
        if (!el) return;
        // d: 1 still below, 0 in place, -1 gone. The first is in place when the window opens; the last one stays.
        const d = Math.max(k === N - 1 ? 0 : -1, Math.min(1, k - pos));
        const phone = el.querySelector<HTMLElement>(".work__phone");
        const text = el.querySelector<HTMLElement>(".work__text");
        let y = 0, s = 1, o = 1, to = 1, ty = 0;
        if (d > 0) { y = d * vh * RISE; to = Math.max(0, 1 - d * inFade); ty = d * 24; }
        else if (d < 0) { y = d * vh * LIFT; s = 1 + d * 0.08; o = Math.max(0, 1 + d * 1.6); to = Math.max(0, 1 + d * 2.5); ty = d * 16; }  // the two labels hand over at 0.4, never an empty column
        const shown = d > -1 && d < 1;
        el.style.visibility = shown ? "visible" : "hidden";
        el.style.zIndex = String(10 + k);
        el.setAttribute("aria-hidden", Math.abs(d) < 0.5 ? "false" : "true");
        el.inert = Math.abs(d) >= 0.5;
        if (phone) { phone.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${s.toFixed(4)})`; phone.style.opacity = o.toFixed(3); }
        if (text) { text.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0)`; text.style.opacity = to.toFixed(3); }
      });
    };
    apply();
    return onProgress(apply);
  }, []);

  return (
    <section className={`work${visible ? " is-visible" : ""}`} aria-labelledby="work-heading">
      <h2 className="work__heading" id="work-heading">Selected work</h2>
      {PROJECTS.map((p, i) => (
        <article key={p.slug} className="work__item" ref={(el) => { items.current[i] = el; }}>
          <div className="work__text">
            <p className="work__meta"><span className="work__index">{String(i + 1).padStart(2, "0")} / {String(N).padStart(2, "0")}</span>{p.kind}</p>
            <h3 className="work__name"><a href={`/work/${p.slug}`}>{p.name}</a></h3>
            <p className="work__line">{p.line}</p>
            <p className="work__links">
              <a className="work__story" href={`/work/${p.slug}`}>Read the story</a>
              {i === N - 1 && <a className="work__more" href={WORK_MORE.href}>{WORK_MORE.label}</a>}
            </p>
          </div>
          <a className="work__phone" href={`/work/${p.slug}`} tabIndex={-1} aria-hidden="true">
            <span className="work__float">
              <img src={p.image} alt="" loading="lazy" width={900} height={1950} />
            </span>
          </a>
        </article>
      ))}
    </section>
  );
}
