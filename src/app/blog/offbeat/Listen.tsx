"use client";

import { useRef, useState } from "react";

const sounds = ["Squelch", "Zap", "Bubble", "Melt"];

export function Listen() {
  const player = useRef<HTMLAudioElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);

  async function play(index: number) {
    const audio = player.current;
    if (!audio) return;
    if (index === active) {
      audio.pause();
      setActive(null);
      return;
    }
    setFailed(false);
    audio.src = `/media/offbeat/bar-${index + 1}.mp3`;
    setActive(index);
    try {
      await audio.play();
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setActive(null);
      setFailed(true);
    }
  }

  return (
    <figure className="listen">
      <figcaption>Hear the same bar four ways <span>124 BPM</span></figcaption>
      <div>
        {sounds.map((name, i) => (
          <button key={name} type="button" onClick={() => play(i)} aria-pressed={active === i}>
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
              <path d={active === i ? "M2 2h10v10H2z" : "M2 1l10 6-10 6z"} />
            </svg>
            {name}
          </button>
        ))}
      </div>
      <audio ref={player} preload="none" onEnded={() => setActive(null)} />
      {failed && <p role="status">Couldn’t play the clip. Try again or <a href="/offbeat/">open Offbeat</a>.</p>}
    </figure>
  );
}
