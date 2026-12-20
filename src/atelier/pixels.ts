const tau = Math.PI * 2;

function cube(ctx: CanvasRenderingContext2D, size: number, angle: number) {
  // Project a cube viewed from above, with the upper corner nearest the viewer.
  const x = size * Math.cos(angle),
    y = size * Math.sin(angle);
  const h = size * 0.88;
  const face = (a: number, b: number, c: number, d: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(a, b);
    ctx.lineTo(a + c, b + d);
    ctx.lineTo(c, d);
    ctx.closePath();
    ctx.fill();
  };
  face(-x, -y * 0.47, y, -x * 0.47, "#fff2cc");
  face(-x, -y * 0.47, 0, h, "#daa95c");
  face(y, -x * 0.47, 0, h, "#926033");
}

export function createPixels(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const host = canvas.parentElement!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0,
    last = 0,
    time = 0,
    active = 0,
    spin = 0,
    lastX = 0;
  let visible = false,
    ready = false;

  function queue() {
    if (visible && !ready && !frame) frame = requestAnimationFrame(draw);
  }

  // Keep a rotating geometric figure in the same place without WebGL.
  function orbits(c: CanvasRenderingContext2D) {
    c.save();
    c.translate(0.5, 0.395);
    c.scale(1.75, 1.75);
    c.rotate(-0.28 + active * 0.23 + spin);
    c.strokeStyle = "#efcd93";
    c.lineWidth = 0.0025;
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.ellipse(
        0,
        0,
        0.16,
        i === 0 ? 0.16 : 0.085 + 0.036 * Math.cos(time * 0.72 + i),
        i * 1.4,
        0,
        tau,
      );
      c.stroke();
    }
    const n = [4, 8, 6, 5, 3, 10][active];
    c.rotate(time * 0.38);
    for (let i = 0; i < n; i++) {
      c.rotate(tau / n);
      c.save();
      c.translate(0, 0.052);
      cube(c, 0.032, 0.7 + 0.45 * Math.sin(time + i));
      c.restore();
    }
    c.restore();
  }

  function draw(now: number) {
    frame = 0;
    if (!ctx || !visible || ready || !canvas.width) return;
    if (!reduced.matches) {
      const dt = last ? Math.min(0.06, (now - last) / 1000) : 0;
      time += dt;
    }
    last = now;
    const w = canvas.width,
      h = canvas.height;
    ctx.setTransform(w, 0, 0, w, 0, 0);
    ctx.clearRect(0, 0, 1, h / w);
    orbits(ctx);
    if (!reduced.matches) queue();
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    last = 0;
    queue();
  });
  const resize = new ResizeObserver(() => {
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(host.clientWidth * ratio);
    canvas.height = Math.round(host.clientHeight * ratio);
    queue();
  });
  function point(e: PointerEvent) {
    if (ready) return;
    if (e.type === "pointerdown") host.setPointerCapture(e.pointerId);
    else if (host.hasPointerCapture(e.pointerId)) {
      spin += ((e.clientX - lastX) * tau) / host.clientWidth;
      queue();
    }
    lastX = e.clientX;
  }
  observer.observe(host);
  resize.observe(host);
  reduced.addEventListener("change", queue);
  host.addEventListener("pointermove", point);
  host.addEventListener("pointerdown", point);
  return {
    show(index: number) {
      active = index;
      spin = 0;
      queue();
    },
    setInstrumentReady(value: boolean) {
      ready = value;
      canvas.style.display = ready ? "none" : "block";
      queue();
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      reduced.removeEventListener("change", queue);
      host.removeEventListener("pointermove", point);
      host.removeEventListener("pointerdown", point);
    },
  };
}
