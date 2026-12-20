// Centre and extent of the waterfront painting in viewport units. The same
// projection places the monitor glass and the 3D camera's optical centre.
const ease = (n: number) => {
  const x = Math.max(0, Math.min(1, n));
  return x * x * (3 - 2 * x);
};
export function monitor(aspect: number, chapter: number) {
  const phone = aspect < 0.84;
  const progress = ease((chapter - 1) * 6);
  const startX = phone
    ? 0.389
    : 0.536 + 0.054 * (1 - ease((aspect - 1) / 0.65));
  const width = phone
    ? Math.max(0.845 / aspect, 1.38)
    : Math.max(1.04, 1.54 / aspect);
  const height = phone
    ? Math.max(0.69, aspect * 0.86)
    : Math.max(1.02, aspect * 0.59);
  // Leave a little overscan on every side as the bezel passes the camera.
  const endZoom = Math.max(1.18 / (0.305 * width), 1.18 / (0.276 * height));
  const approach =
    1 +
    0.54 * (1 - ease((chapter - 0.749) / 0.22)) +
    0.062 * ease((chapter - 0.939) / 0.061);
  const zoom = approach * (endZoom / 1.062) ** progress;
  const x = 0.5 + (startX - 0.5) * (1 - progress);
  const y = 0.5 - (phone ? 0.16 : 0) * (1 - progress);
  const w = width * zoom,
    h = height * zoom;
  return {
    x,
    y,
    w,
    h,
    progress,
    // x=.536,y=.5 is the painting pivot, just off the display centre.
    cx: x + (0.538 - 0.536) * w,
    cy: y + (0.497 - 0.5) * h,
    screenHeight: height * 1.062 * 0.28,
  };
}
export type Monitor = ReturnType<typeof monitor>;
