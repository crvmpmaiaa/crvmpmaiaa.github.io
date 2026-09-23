"use client";
import { diag } from "@/hero/diag";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { qa } from "@/hero/qa";
import { FooterSky } from "./FooterSky";
import { FooterParallax } from "./Parallax";

// Atlas brings three.js, a 424 KB model and the Draco decoder: only fetched once the footer is close to the screen
const AtlasSpace = () => <div className="footer__atlas" aria-hidden="true" />;
const AtlasCanvas = dynamic(() => import("./AtlasCanvas").then((m) => m.AtlasCanvas), { ssr: false, loading: AtlasSpace });

const MAIL = "jack@builddifferent.dev";
const BOOKING = "https://calendar.app.google/nEeqRH1jn8LBGVUQ9";
// wa.me wants the number in international form with no plus, spaces or leading zero
const WHATSAPP = `https://wa.me/447961748420?text=${encodeURIComponent("Hi, I'd like to talk about a project")}`;

/** One viewport at the end: the hero's sky, Atlas turning, and how to reach us. Also the whole of the contact page. */
export function Footer({ standalone = false }: { standalone?: boolean }) {
  // ?plain and ?noatlas leave the WebGL Atlas out. Phones get the rendered still of him instead of the live model.
  const [flags, setFlags] = useState({ atlas: false, still: false });
  useEffect(() => {
    diag("footer mounted");
    const phone = window.innerWidth < 820;
    const live = !qa("plain") && !qa("noatlas") && (!phone || qa("rig"));
    setFlags({ atlas: live, still: !live });
  }, []);
  const root = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "1000px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  // No form: a call booking, WhatsApp, the mail app, and the address with a copy button for everyone without one.
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(MAIL); setCopied(true); setTimeout(() => setCopied(false), 2400); } catch { /* clipboard may be blocked; the address is on the page */ }
  };
  // on the contact page this is the page heading
  const Title = standalone ? "h1" : "h2";
  return (
    <footer className={`footer${standalone ? " footer--page" : ""}`} id="contact" ref={root}>
      <FooterSky />
      <div className="footer__scrim" aria-hidden="true" />
      <FooterParallax />
      <div className="footer__inner">
        <div className="footer__copy">
          <Title className="footer__title">Let us take the weight off your shoulders.</Title>
          <div className="footer__reach">
            <p className="footer__lede">Tell us what you are building. You talk to the person who builds it, and you get a plan and a price before any work starts. Book a call, or message us if you would rather write.</p>
            <div className="footer__actions">
              <a className="cta" href={BOOKING} target="_blank" rel="noopener">Book a call</a>
              <a className="cta cta--quiet" href={WHATSAPP} target="_blank" rel="noopener">WhatsApp</a>
              <a className="cta cta--quiet" href={`mailto:${MAIL}?subject=${encodeURIComponent("New project")}`}>Email us</a>
            </div>
            <p className="footer__direct">
              <a className="footer__address" href={`mailto:${MAIL}`}>{MAIL}</a>
              <button className="footer__copy-btn" type="button" onClick={copy}>{copied ? "Copied" : "Copy"}</button>
            </p>
            <p className="sr-only" role="status" aria-live="polite">{copied ? "Email address copied" : ""}</p>
          </div>
        </div>
        {flags.atlas && (near ? <AtlasCanvas /> : <AtlasSpace />)}
        {flags.still && <div className="footer__atlas footer__atlas--still" aria-hidden="true"><img src="/images/mobile/atlas.webp" alt="" width={1134} height={1278} loading="lazy" /></div>}
      </div>
      <div className="footer__base">
        <span className="footer__brand">Build Different</span>
        <nav className="footer__nav" aria-label="Site">
          <a href="/work">Work</a>
          <a href="/#services">Services</a>
          <a href="/about">About us</a>
          <a href="/contact">Contact</a>
          <a href="/credits">Credits</a>
        </nav>
        <span className="footer__place">Liverpool, UK</span>
      </div>
    </footer>
  );
}
