"use client";
import { useEffect, useRef } from "react";

/**
 * The hero's sky carried on under the footer: the same looping clouds, playing only while the footer is on
 * screen. Under reduced motion it never starts, so the poster frame stays; the same if autoplay is refused.
 */
export function FooterSky() {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return (
    <video ref={ref} className="footer__sky" muted loop playsInline preload="metadata" poster="/media/sky-poster.jpg" aria-hidden="true">
      <source src="/media/sky.webm" type="video/webm" />
      <source src="/media/sky.mp4" type="video/mp4" />
    </video>
  );
}
