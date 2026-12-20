"use client";
import Image from "next/image";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Arrow } from "@/atelier/Arrow";

export function StoryIndex({ headings }: { headings: string[] }) {
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    const chapters = Array.from(document.querySelectorAll(".chapters section"));
    let frame = 0;
    function read() {
      frame = 0;
      let index = 0;
      chapters.forEach((chapter, i) => {
        if (chapter.getBoundingClientRect().top <= innerHeight * 0.32)
          index = i;
      });
      setCurrent(index);
    }
    const update = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <nav aria-label="In this project" className="storyLinks">
      {headings.map((h, i) => (
        <a
          href={`#chapter-${i + 1}`}
          key={h}
          aria-current={current === i ? "location" : undefined}
        >
          <span aria-hidden="true">{["I", "II", "III", "IV"][i]}</span>
          {h}
        </a>
      ))}
    </nav>
  );
}

type PreviewProps = {
  name: string;
  site: string;
  alt: string;
  mobile: string;
  app: boolean;
};

export function ProjectPreview({ name, site, alt, mobile, app }: PreviewProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [phone, setPhone] = useState(false);
  const [zoom, setZoom] = useState(false);
  const desktopLabel = app ? "Back office" : "Desktop";
  const mobileLabel = app ? "Manager app" : "Mobile";
  const phoneAlt = app
    ? "UCL manager dashboard with fleet, staff, project and compliance tools"
    : name + " on a phone";
  function choose(isPhone: boolean) {
    setZoom(false);
    setPhone(isPhone);
    dialog.current?.querySelector(".fullCapture")?.scrollTo(0, 0);
  }
  function toggleZoom(event: MouseEvent<HTMLButtonElement>) {
    const image = event.currentTarget;
    const viewport = image.parentElement!;
    const rect = image.getBoundingClientRect();
    // Centre keyboard zoom. Pointer zoom keeps the selected detail in view.
    const x = event.detail ? (event.clientX - rect.left) / rect.width : 0.5;
    const y = event.detail ? (event.clientY - rect.top) / rect.height : 0.5;
    setZoom(!zoom);
    if (zoom) return;
    requestAnimationFrame(() => {
      if (!image.isConnected) return;
      viewport.scrollLeft = x * image.offsetWidth - viewport.clientWidth / 2;
      viewport.scrollTop = y * image.offsetHeight - viewport.clientHeight / 2;
    });
  }
  function open(isPhone: boolean) {
    choose(isPhone);
    dialog.current?.showModal();
  }
  return (
    <>
      <figure className={mobile ? "mount paired" : "mount"}>
        <svg
          className="divisions"
          aria-hidden="true"
          viewBox="0 0 1000 1000"
          fill="none"
          stroke="currentColor"
        >
          <circle cx="500" cy="500" r="465" strokeWidth="1" />
          <circle
            cx="500"
            cy="500"
            r="480"
            strokeWidth="9"
            strokeDasharray=".8 5.483"
          />
          <circle
            cx="500"
            cy="500"
            r="480"
            strokeWidth="25"
            strokeDasharray="1.2 61.63"
          />
          <circle cx="500" cy="500" r="371" strokeWidth=".7" />
          <path d="M500 0v1000M0 500h1000" strokeWidth=".6" />
        </svg>
        <button
          type="button"
          className="desktopCapture"
          onClick={() => open(false)}
          aria-haspopup="dialog"
          aria-label={`Enlarge ${name} ${desktopLabel.toLowerCase()} view`}
        >
          <Image
            src={site}
            alt={alt}
            width={1440}
            height={900}
            loading="eager"
            fetchPriority="high"
          />
        </button>
        {mobile && (
          <button
            type="button"
            className="mobileCapture"
            onClick={() => open(true)}
            aria-haspopup="dialog"
            aria-label={`Enlarge ${name} ${mobileLabel.toLowerCase()} view`}
          >
            <Image
              src={mobile}
              alt={phoneAlt}
              width={900}
              height={1950}
              loading="eager"
            />
          </button>
        )}
        <button
          className="enlarge"
          type="button"
          onClick={() => open(false)}
          aria-haspopup="dialog"
          aria-label="View full size"
        >
          <Arrow />
          <Arrow angle={135} />
        </button>
      </figure>
      <dialog
        className="viewer"
        aria-label={name + " screenshots"}
        ref={dialog}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <div className="viewerBar">
          {mobile && (
            <>
              <button
                type="button"
                aria-pressed={!phone}
                onClick={() => choose(false)}
              >
                {desktopLabel}
              </button>
              <button
                type="button"
                aria-pressed={phone}
                onClick={() => choose(true)}
              >
                {mobileLabel}
              </button>
            </>
          )}
          <button
            type="button"
            className="closeView"
            onClick={() => dialog.current?.close()}
          >
            Close <span aria-hidden="true">×</span>
          </button>
        </div>
        <div
          className="fullCapture"
          key={String(phone)}
          onClick={(e) => {
            if (e.target === e.currentTarget) dialog.current?.close();
          }}
        >
          <button
            type="button"
            className={zoom ? "zoomed" : undefined}
            onClick={toggleZoom}
            aria-label={zoom ? "Fit to screen" : "Zoom in"}
          >
            <Image
              src={phone ? mobile : site}
              width={phone ? 900 : 1440}
              height={phone ? 1950 : 900}
              alt={phone ? phoneAlt : alt}
            />
          </button>
        </div>
      </dialog>
    </>
  );
}
