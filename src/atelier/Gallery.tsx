"use client";
import { Arrow } from "@/atelier/Arrow";
import Link from "next/link";
import { useRef, useState } from "react";
import { PORTFOLIO } from "@/portal/work";

export const works = [
  "momos",
  "offbeat",
  "cm-taylor",
  "ucl",
  "spencer-lynch",
  "pensionable",
  "jack-crump",
].map((slug) => PORTFOLIO.find((p) => p.slug === slug)!);
export type GalleryMode = "pending" | "live" | "flat";

export function Gallery({
  mode,
  active,
}: {
  mode: GalleryMode;
  active: number;
}) {
  const room = useRef<HTMLElement>(null);
  const [slide, select] = useState(0);
  const flat = mode === "flat";
  const index = flat ? slide : active;
  const exit = index === works.length;
  const work = works[index % works.length];
  const title = exit ? "What we build" : (work.short ?? work.name);
  const href = exit ? "#services" : "/work/" + work.slug + "/";
  function visit(i: number) {
    if (flat) {
      select(i);
      return;
    }
    const root = room.current!;
    window.scrollTo({
      top:
        root.getBoundingClientRect().top +
        window.scrollY +
        ((root.offsetHeight - root.firstElementChild!.clientHeight) * i) /
          works.length,
      behavior: Math.abs(index - i) > 1 ? "instant" : "smooth",
    });
  }
  return (
    <section
      ref={room}
      id="gallery"
      className={"gallery " + mode}
      style={{ "--exhibits": works.length } as React.CSSProperties}
      aria-label="Project gallery"
    >
      <div className="galleryStage">
        <div className="galleryTop">
          <h2>
            The <i>gallery.</i>
          </h2>
          <Link prefetch={false} href="/work/">
            All projects <Arrow />
          </Link>
        </div>
        <a
          className="exhibit"
          aria-label={exit ? title : "Explore " + title}
          href={href}
          style={
            flat ? { backgroundImage: "url(" + work.site + ")" } : undefined
          }
        />
        <div className="plaque">
          <button
            type="button"
            aria-label="Previous project"
            onClick={() => visit((index + works.length - 1) % works.length)}
          >
            <Arrow angle={180} />
          </button>
          <a href={href}>
            {title} <Arrow />
            <small>
              {exit
                ? "Explore services"
                : index + 1 + " / " + works.length + " · " + work.kind}
            </small>
          </a>
          <button
            type="button"
            aria-label={
              !flat && index === works.length - 1
                ? "Look up at the dome"
                : exit
                  ? "First project"
                  : "Next project"
            }
            onClick={() =>
              visit(exit ? 0 : flat ? (index + 1) % works.length : index + 1)
            }
          >
            <Arrow angle={0} />
          </button>
        </div>
      </div>
    </section>
  );
}
