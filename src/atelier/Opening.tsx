"use client";
import { Gallery, works, type GalleryMode } from "./Gallery";
import { Arrow } from "@/atelier/Arrow";
import Link from "next/link";
import {
  useEffect,
  useState,
  useRef,
  type PointerEvent as ReactPointerEvent,
} from "react";

const contents = [
  ["The idea", "#idea"],
  ["The model", "#model"],
  ["The gallery", "#gallery"],
  ["Services", "#services"],
  ["Contact", "#contact"],
];

// Each anchor lands on the settled part of its scene.
const chapters = [
  {
    id: "idea",
    scene: "workshop",
    title: "Idea",
    heading: (
      <>
        What if our
        <br />
        portfolio were
        <br />
        <i>a place?</i>
      </>
    ),
    at: 0.35,
    enter: [0.21, 0.288],
    leave: [0.397, 0.458],
  },
  {
    id: "model",
    scene: "blueprint",
    title: "Model",
    heading: (
      <>
        We built
        <br />
        <i>a gallery.</i>
      </>
    ),
    at: 0.646,
    enter: [0.505, 0.573],
    leave: [0.704, 0.767],
  },
  {
    id: "entrance",
    scene: "code",
    title: "Entrance",
    heading: (
      <>
        Step
        <br />
        <i>inside.</i>
      </>
    ),
    at: 0.965,
    enter: [0.821, 0.893],
    leave: [1, 1.055],
  },
];
const travelScreens = 6;
const turn = Math.PI / 2;
export function Opening() {
  const root = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<GalleryMode>("pending");
  const [active, select] = useState(0);
  const bearing = useRef(0);
  const drag = useRef<{
    id: number;
    x: number;
    start: number;
    moved: boolean;
  } | null>(null);
  function startTurn(e: ReactPointerEvent<HTMLButtonElement>) {
    if (!e.isPrimary || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      start: bearing.current,
      moved: false,
    };
  }
  function moveTurn(e: ReactPointerEvent<HTMLButtonElement>) {
    const gesture = drag.current;
    if (!gesture || e.pointerId !== gesture.id) return;
    const dx = e.clientX - gesture.x;
    if (!gesture.moved && Math.abs(dx) < 4) return;
    gesture.moved = true;
    bearing.current =
      gesture.start + (dx * Math.PI) / e.currentTarget.clientWidth;
  }
  function endTurn(e: ReactPointerEvent<HTMLButtonElement>) {
    if (drag.current?.id !== e.pointerId) return;
    if (e.type === "pointerup" && !drag.current.moved) bearing.current += turn;
    drag.current = null;
  }
  useEffect(() => {
    const el = root.current!;
    const stage = el.querySelector<HTMLElement>(".artStage")!;
    const cover = el.querySelector<HTMLElement>(".cover")!;
    const folio = el.querySelector<HTMLElement>(".folio")!;
    const scenes = Array.from(el.querySelectorAll<HTMLElement>(".storyScene"));
    const index = el.querySelector<HTMLElement>(".storyIndex")!;
    const anchors = index.querySelectorAll("a");
    const host = el.querySelector<HTMLElement>(".relief")!;
    const gallery = el.querySelector<HTMLElement>(".gallery")!;
    const controls = el.querySelector<HTMLElement>(".galleryStage")!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let live: Awaited<ReturnType<typeof import("./stage").makeStage>>;
    let controller: AbortController | undefined;
    let visible = false,
      frame = 0,
      last = 0,
      time = 0,
      t = -1;
    let x = 0,
      y = 0,
      targetX = 0,
      targetY = 0,
      w = 0,
      h = 0,
      portrait = false;
    let previous = -1,
      previousIndex = -1;
    // Start the drawing as soon as the document paints. Give slow connections
    // the still cover instead of replaying the entrance after it has appeared.
    const loadedAt = performance.now();
    let enteredAt = 0;
    let entrance = motion.matches || location.hash || scrollY > 0 ? 1 : 0;
    const finishIntro = () => {
      entrance = 1;
      stage.removeAttribute("data-arriving");
      stage.style.removeProperty("--open");
    };
    if (entrance === 1) finishIntro();
    const deadline = window.setTimeout(() => {
      if (!enteredAt) finishIntro();
    }, 1600);
    const skipEntrance = () => {
      if (entrance < 1) finishIntro();
    };
    stage.addEventListener("focusin", skipEntrance);
    stage.addEventListener("pointerdown", skipEntrance);
    const smooth = (low: number, high: number) => {
      const p = Math.min(1, Math.max(0, (t - low) / (high - low)));
      return p * p * (3 - 2 * p);
    };
    function tick(now: number) {
      frame = 0;
      const dt = last ? Math.min(0.06, (now - last) / 1000) : 0.016;
      last = now;
      time += dt;
      // One damped scroll position drives the painting, the room and its controls.
      const bounds = gallery.getBoundingClientRect();
      const travel = Math.max(1, bounds.height - h);
      const start = 1 + 1 / travelScreens;
      const desired = motion.matches
        ? 0
        : Math.max(
            0,
            Math.min(
              start + travel / (h * travelScreens),
              start - bounds.top / (h * travelScreens),
            ),
          );
      if (
        t < 0 ||
        motion.matches ||
        Math.abs(desired - t) > (desired > start ? 0.17 : 0.8)
      )
        t = desired;
      if (entrance < 1) {
        if (
          motion.matches ||
          desired > 0.004 ||
          (!enteredAt && now - loadedAt > 1600)
        )
          finishIntro();
        else if (live) {
          if (!enteredAt) enteredAt = now;
          entrance = Math.min(1, (now - enteredAt) / 2230);
          stage.style.setProperty("--open", String(entrance));
          if (entrance === 1) finishIntro();
        }
      }
      t += (desired - t) * (1 - Math.exp(-dt * 16));
      if (Math.abs(t - desired) < 0.00015) t = desired;
      x += (targetX - x) * (1 - Math.exp(-dt * 6.2));
      y += (targetY - y) * (1 - Math.exp(-dt * 6.2));
      const position =
        Math.min(1, Math.max(0, ((t - start) * travelScreens * h) / travel)) *
        works.length;
      const focus = Math.round(position);
      if (focus !== previousIndex) {
        select(focus);
        previousIndex = focus;
      }
      const fade = smooth(0.005, 0.061);
      if (previous !== t) {
        const amount = live ? smooth(start - 0.023, start) : 1;
        controls.style.setProperty("--controls", String(amount));
        controls.style.transform =
          live && amount > 0 && bounds.top > 0
            ? `translateY(-${bounds.top}px)`
            : "";
        controls.inert = amount < 0.4;
        cover.inert = t >= 0.067;
        index.inert = motion.matches || t < 0.085 || t > 1.04;
        const current = t < 0.47 ? 0 : t < 0.773 ? 1 : 2;
        index.dataset.ink = String(t > 0.438 && t < 0.739);
        index.style.setProperty(
          "--visible",
          String(smooth(0.057, 0.101) * (1 - smooth(1, 1.046))),
        );
        index.style.setProperty(
          "--draw",
          String(Math.max(0, Math.min(1, (t - 0.09) / 0.91))),
        );
        chapters.forEach(({ enter, leave }, i) => {
          const arrival = smooth(enter[0], enter[1]);
          const departure = smooth(leave[0], leave[1]);
          const amount = arrival * (1 - departure);
          const scene = scenes[i];
          scene.inert = !motion.matches && amount < 0.35;
          scene.style.setProperty("--show", String(amount));
          scene.style.setProperty("--move", String(1 - arrival - departure));
          if (i === current) anchors[i].setAttribute("aria-current", "step");
          else anchors[i].removeAttribute("aria-current");
        });
      }
      const leaning = motion.matches ? 0 : 1;
      const dx = leaning * (x * 10 + Math.sin(time * 0.54) * 3.4);
      const dy = leaning * (y * 7 + Math.cos(time * 0.76) * 3.2);
      if (fade < 1 || previous < 0.062)
        folio.style.transform =
          "translate3d(calc(-50% + " +
          dx +
          "px)," +
          (dy - 0.055 * h * fade) +
          "px,0) perspective(1000px) rotateY(" +
          x * 4 * leaning +
          "deg) rotateX(" +
          (-y * 3 * leaning + fade * 13) +
          "deg) scale(" +
          (1 - 0.35 * fade) +
          ")";
      if (t !== previous || motion.matches) {
        previous = t;
        el.style.setProperty("--label", String(1 - fade));
        el.style.setProperty("--paperScene", String(smooth(0.417, 0.553)));
        el.style.setProperty("--codeScene", String(smooth(0.707, 0.849)));
        el.style.setProperty(
          "--work",
          String(motion.matches ? 1 : smooth(0.13, 0.244)),
        );
      }
      if (live && !motion.matches && visible) {
        live.draw(t, time, x, y, w, h, entrance, bearing.current, position);
        if (!controller?.signal.aborted && !stage.classList.contains("lit"))
          stage.classList.add("lit");
      }
      if (
        visible &&
        !motion.matches &&
        ((live && t < start) ||
          t !== desired ||
          Math.abs(targetX - x) + Math.abs(targetY - y) > 0.002)
      )
        schedule();
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(tick);
    }
    function stop() {
      controller?.abort();
      controller = undefined;
      live?.dispose();
      live = undefined;
      stage.classList.remove("lit");
      stage.classList.add("still");
      previous = -1;
      controls.inert = false;
      controls.style.transform = "";
      controls.style.removeProperty("--controls");
      if (motion.matches) finishIntro();
    }
    function fallback() {
      stop();
      setMode("flat");
    }
    function start() {
      if (motion.matches || controller) return;
      controller = new AbortController();
      const signal = controller.signal;
      import("./stage")
        .then(async ({ makeStage }) => {
          if (signal.aborted) return;
          const result = await makeStage(
            host,
            portrait,
            signal,
            () => {
              if (!signal.aborted) queueMicrotask(fallback);
            },
            works.map((w) => w.site),
            () => {
              if (!signal.aborted) schedule();
            },
          );
          if (signal.aborted) {
            result?.dispose();
            return;
          }
          live = result;
          previous = -1;
          setMode("live");
          schedule();
        })
        .catch(() => {
          if (!signal.aborted) fallback();
        });
    }
    function resize() {
      previous = -1;
      w = stage.clientWidth;
      h = stage.clientHeight;

      if (motion.matches) fallback();
      else if (portrait !== w / h < 0.84) stop();
      portrait = w / h < 0.84;
      if (visible) start();
      schedule();
    }
    function pointer(event: PointerEvent) {
      if (event.pointerType === "touch" || motion.matches) return;
      targetX = (2 * event.clientX) / w - 1;
      targetY = (2 * event.clientY) / h - 1;
      schedule();
    }
    function reset() {
      targetX = targetY = 0;
      schedule();
    }
    function onScroll() {
      if (visible) schedule();
    }
    const watch = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      last = 0;
      if (visible) {
        start();
        schedule();
      }
    });
    resize();
    watch.observe(el);
    motion.addEventListener("change", resize);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", resize);
    stage.addEventListener("pointermove", pointer);
    stage.addEventListener("pointerleave", reset);
    return () => {
      window.clearTimeout(deadline);
      stage.removeEventListener("focusin", skipEntrance);
      stage.removeEventListener("pointerdown", skipEntrance);
      watch.disconnect();
      cancelAnimationFrame(frame);
      stop();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", resize);
      motion.removeEventListener("change", resize);
      stage.removeEventListener("pointermove", pointer);
      stage.removeEventListener("pointerleave", reset);
    };
  }, []);
  return (
    <div ref={root} className="tour">
      <div className="relief" aria-hidden="true" />
      <section
        className="prologue"
        style={
          { "--travel": travelScreens * 100 + "svh" } as React.CSSProperties
        }
      >
        <div className="artStage" data-arriving="">
          <div className="cover">
            <div className="paint" />
            <svg
              className="construction"
              aria-hidden="true"
              viewBox="-500 -500 1000 1000"
              fill="none"
              stroke="currentColor"
            >
              <g strokeWidth=".8">
                <path
                  pathLength="1"
                  d="M-1100 -360H1100M1100 360H-1100M-200 -500V500M200 500V-500"
                />
                <path
                  pathLength="1"
                  d="M-1120 500L0 -142L1120 500M-1120 -500L0 -142L1120 -500M0 -500V500"
                />
                <circle pathLength="1" cy="-142" r="218" />
                <circle pathLength="1" cy="-142" r="358" />
                <path
                  pathLength="1"
                  d="M-540 410V0a540 540 0 0 1 1080 0V410M-1100 -142H1100"
                />
              </g>
              <circle
                strokeDasharray=".8 4.33"
                strokeWidth="8"
                cy="-142"
                r="226"
              />
            </svg>
            <div className="firstNav">
              <Link
                prefetch={false}
                href="/"
                aria-label="Build Different home"
                className="monogram"
              >
                <svg
                  aria-hidden="true"
                  viewBox="120 79 760 842"
                  fill="currentColor"
                >
                  <path
                    transform="translate(120.00,920.10) scale(-0.47739,-0.47739) translate(-942.0,0.0)"
                    d="M78 0V1760H555Q747 1760 834.5 1666.5Q922 1573 922 1358V1281Q922 1157 877.5 1080.0Q833 1003 742 979Q861 949 901.5 838.5Q942 728 942 569Q942 398 910.0 270.0Q878 142 794.0 71.0Q710 0 555 0ZM422 1097H494Q543 1097 557.0 1135.0Q571 1173 571 1226V1403Q571 1488 496 1488H422ZM457 310Q594 310 594 440V660Q594 735 571.5 778.5Q549 822 487 822H422V312Q444 310 457 310Z"
                  />
                  <path
                    transform="translate(466.58,920.10) scale(0.47739,-0.47739) translate(-78.0,0.0)"
                    d="M78 0V1760H562Q752 1760 848.0 1654.5Q944 1549 944 1346V522Q944 272 856.5 136.0Q769 0 550 0ZM432 311H493Q590 311 590 405V1313Q590 1401 566.5 1426.5Q543 1452 471 1452H432Z"
                  />
                </svg>
              </Link>
              <Link prefetch={false} href="/work/">
                Work
              </Link>
              <Link prefetch={false} href="/about/">
                Studio
              </Link>
              <a href="#contact" className="pill">
                Start a project <Arrow />
              </a>
            </div>
            <div className="folio">
              <h1>
                Build
                <br />
                <i>Different</i>
              </h1>
              <div>
                <p>
                  Websites, apps &amp; 3D
                  <br />
                  from Liverpool.
                </p>
                <nav aria-label="Chapters">
                  {contents.map(([title, url], i) => (
                    <a key={url} href={url}>
                      {title}
                      <span>{["I", "II", "III", "IV", "V"][i]}</span>
                    </a>
                  ))}
                </nav>
              </div>
            </div>
            <a className="descend" href="#idea">
              Scroll to explore <Arrow angle={90} />
            </a>
          </div>
          {chapters.map(({ id, scene, heading }) => (
            <section key={id} className={"storyScene scene-" + scene}>
              <div>
                <h2>{heading}</h2>
                {id === "model" && (
                  <button
                    className="turnModel"
                    type="button"
                    onClick={() => {
                      bearing.current += turn;
                    }}
                  >
                    <svg
                      viewBox="0 0 34 20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      aria-hidden="true"
                    >
                      <path d="M13 16C6 15 2 13 2 10c0-4 7-6 15-6s15 2 15 6c0 3-5 5-11 6m4-5-5 5 6 3" />
                    </svg>
                    Turn the model
                  </button>
                )}
                {id === "entrance" && (
                  <>
                    <p>Choose a project to see how we built it.</p>
                    <a href="#gallery">
                      Explore the gallery <Arrow angle={90} />
                    </a>
                  </>
                )}
              </div>
              {id === "model" && (
                <button
                  type="button"
                  className="modelGrip"
                  aria-label="Rotate the gallery model"
                  tabIndex={-1}
                  onPointerDown={startTurn}
                  onPointerMove={moveTurn}
                  onPointerUp={endTurn}
                  onPointerCancel={endTurn}
                  onLostPointerCapture={endTurn}
                  onClick={(e) => {
                    if (!e.detail) bearing.current += turn;
                  }}
                />
              )}
            </section>
          ))}
          <nav className="storyIndex" aria-label="Inside the studio">
            {chapters.map(({ id, title }) => (
              <a href={"#" + id} key={id}>
                {title}
              </a>
            ))}
            <a href="#services">
              Services <Arrow angle={90} />
            </a>
          </nav>
        </div>
        {chapters.map(({ id, at, scene }, i) => (
          <span
            key={id}
            id={id}
            aria-hidden="true"
            className="storyStop"
            style={
              {
                "--at": at,
                "--still": (i + 1) * 100 + "svh",
              } as React.CSSProperties
            }
          >
            <span id={scene} />
          </span>
        ))}
      </section>
      <Gallery mode={mode} active={active} />
    </div>
  );
}
