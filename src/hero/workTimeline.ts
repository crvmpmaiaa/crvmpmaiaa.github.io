import { PROJECTS } from "@/portal/work";
import { Q, HERO_FRACTION, remap } from "./beats";

/**
 * The work hang over the hand, as a pure function of q. Each project owns an equal run of the window: the
 * first part of it is the change from the one before (names roll, prints wipe up over the last), the rest is
 * a hold to read it. The first arrives over empty sky; the last stays until the footer.
 */
export const N = PROJECTS.length;
const SEG = 1 / N;
/** of each run, the share spent on the change */
const CHANGE = 0.42;

export type WorkAt = {
  /** the window has opened: something is on show */
  open: boolean;
  /** the project holding the stage, the incoming one from halfway through a change */
  active: number;
  /** 0 before project k starts arriving, 1 once it is fully in */
  enter: (k: number) => number;
  /** 0 while project k holds, 1 once the next has fully covered it; the last never leaves */
  leave: (k: number) => number;
  /** how far through its whole run project k is, for the index */
  fill: (k: number) => number;
};

export function workAt(q: number): WorkAt {
  const u = remap(q, Q.work[0], Q.work[1]);
  const enter = (k: number) => (k >= N ? 0 : remap(u, k * SEG, (k + CHANGE) * SEG));
  const leave = (k: number) => (k >= N - 1 ? 0 : enter(k + 1));
  const fill = (k: number) => remap(u, k * SEG, (k + 1) * SEG);
  let active = 0;
  for (let k = 0; k < N; k++) if (enter(k) >= 0.5) active = k;
  return { open: q > Q.work[0], active, enter, leave, fill };
}

/** section progress (0..1 over the whole pin) where project k has just settled, for the index buttons */
export function sectionFor(k: number): number {
  const u = (k + CHANGE + 0.04) * SEG;
  const q = Q.work[0] + u * (Q.work[1] - Q.work[0]);
  return HERO_FRACTION + q * (1 - HERO_FRACTION);
}

/** item i of n in a staggered run over t: the items start spread across `spread` of t and each takes the rest */
export function stagger(t: number, i: number, n: number, spread = 0.4): number {
  const s = n > 1 ? spread / (n - 1) : 0;
  return remap(t, i * s, i * s + (1 - spread));
}
