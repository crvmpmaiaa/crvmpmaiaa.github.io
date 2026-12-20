"use client";
import { useEffect, useRef, useState } from "react";
import { createPixels } from "./pixels";
import { Arrow } from "./Arrow";

const services = [
  {
    title: "Websites",
    description:
      "For novelist C. M. Taylor, we built a site around his own films and paintings, with an editor he can use to publish new work himself.",
    href: "/work/cm-taylor/",
    action: "See C. M. Taylor’s site",
  },
  {
    title: "Custom apps",
    description:
      "We build mobile apps and the systems behind them, from crew scheduling to live fleet maps.",
    href: "/work/ucl/",
    action: "Explore the UCL app",
  },
  {
    title: "AI consulting",
    description:
      "We look at where your team spends time, test what AI can take on and help you decide what to buy or build.",
    href: "/contact/",
    action: "Talk through a workflow",
  },
  {
    title: "Search & advertising",
    description:
      "We build landing pages, run Google and Meta campaigns and track which searches and ads lead to enquiries.",
    href: "/contact/",
    action: "Discuss a campaign",
  },
  {
    title: "Lead generation",
    description:
      "We find the right people to contact, write the first email and handle follow-ups until it’s time for a call.",
    href: "/contact/",
    action: "Discuss outreach",
  },
];

const titles = ["3D experiences", ...services.map((s) => s.title)];

export function Services() {
  const mount = useRef<HTMLDivElement>(null);
  const instrument = useRef<ReturnType<
    typeof import("./instrument").createInstrument
  > | null>(null);
  const [active, select] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pixels = useRef<ReturnType<typeof createPixels>>(null);
  const current = useRef(0);
  useEffect(() => {
    const host = mount.current!;
    pixels.current = createPixels(canvas.current!);
    let cancelled = false;
    const observer = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        observer.disconnect();
        import("./instrument")
          .then(({ createInstrument }) => {
            if (cancelled) return;
            instrument.current = createInstrument(host, (ready) =>
              pixels.current?.setInstrumentReady(ready),
            );
            instrument.current.show(current.current);
          })
          .catch(() => {
            // The canvas keeps its orbital diagram if WebGL is unavailable.
          });
      },
      { rootMargin: "500px" },
    );
    observer.observe(host);
    return () => {
      cancelled = true;
      observer.disconnect();
      pixels.current?.dispose();
      pixels.current = null;
      instrument.current?.dispose();
      instrument.current = null;
    };
  }, []);
  function show(index: number) {
    if (current.current === index) return;
    pixels.current?.show(index);
    current.current = index;
    select(index);
    instrument.current?.show(index);
  }
  function cycle(n: number) {
    show((active + n + titles.length) % titles.length);
  }
  return (
    <section id="services" className="servicesPaper">
      <figure className="workshopArch">
        <div className="archWindow">
          <svg
            aria-hidden="true"
            viewBox="-112 -112 224 112"
            fill="none"
            stroke="currentColor"
          >
            <path
              d="M-104 0a104 104 0 0 1 208 0"
              strokeWidth="5"
              strokeDasharray=".35 2.37"
            />
            <path
              d="M-106 0a106 106 0 0 1 212 0"
              strokeWidth="9"
              strokeDasharray=".65 13.225"
            />
          </svg>
          <div className="archPainting" aria-hidden="true">
            <canvas className="pixels" ref={canvas} />
            <div ref={mount} className="instrument" />
          </div>
        </div>
        <figcaption>
          <button
            type="button"
            aria-label="Previous service"
            onClick={() => cycle(-1)}
          >
            <Arrow angle={180} />
          </button>
          <span aria-live="polite">{titles[active]}</span>
          <button
            type="button"
            aria-label="Next service"
            onClick={() => cycle(1)}
          >
            <Arrow angle={0} />
          </button>
        </figcaption>
      </figure>
      <div className="serviceList">
        <h2>
          What we <i>build.</i>
        </h2>
        <a
          className="oldSite"
          href="/services/3d-experiences/"
          onPointerEnter={() => show(0)}
          onFocus={() => show(0)}
          data-chosen={active === 0}
        >
          3D experiences <Arrow />
        </a>
        {services.map(({ title, description, href, action }, i) => (
          <details
            key={title}
            name="service"
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") show(i + 1);
            }}
            onFocus={() => show(i + 1)}
            onToggle={(e) => {
              if (e.currentTarget.open) show(i + 1);
            }}
            data-chosen={active === i + 1}
          >
            <summary>{title}</summary>
            <p>{description}</p>
            <a href={href}>
              {action} <Arrow />
            </a>
          </details>
        ))}
      </div>
    </section>
  );
}
