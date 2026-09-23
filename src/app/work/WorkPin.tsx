"use client";
import { useEffect, useState } from "react";

/**
 * Start a project, kept on screen down the work pages as the front page keeps it. It arrives once the header has
 * scrolled away and steps aside when the footer's own buttons are on screen.
 */
export function WorkPin() {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const footer = document.getElementById("contact");
    let inFooter = false;
    const update = () => setShown(!inFooter && window.scrollY > window.innerHeight * 0.75);
    const io = footer ? new IntersectionObserver(([e]) => { inFooter = e.isIntersecting; update(); }) : null;
    if (footer && io) io.observe(footer);
    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => { io?.disconnect(); window.removeEventListener("scroll", update); };
  }, []);
  return <a className={`cta wp__pin${shown ? "" : " is-away"}`} href="#contact" tabIndex={shown ? undefined : -1} aria-hidden={shown ? undefined : true}>Start a project</a>;
}
