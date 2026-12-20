import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// A study for the gallery. Build the stone courses separately so that the
// visitor can take the building apart by turning the scroll wheel backwards.
export function makeMaquette(scene: T.Scene, bays: number) {
  const root = new T.Group();
  const courses = Array.from({ length: 4 }, () => new T.Group());
  root.add(...courses);
  scene.add(root);
  const sun = new T.DirectionalLight(0xfff1d4, 2.2);
  sun.position.set(-3, 4, 2);
  const rim = new T.DirectionalLight(0xffc068, 2);
  rim.position.set(2, 3, -3);
  scene.add(sun, rim, new T.HemisphereLight(0xfff5e6, 0x93715b, 1.35));
  const tau = Math.PI * 2;
  const stone = 0xd9b786,
    gold = 0xba7926,
    deep = 0x593517,
    blue = 0x1d3a59;
  const batches = courses.map(() => new Map<number, T.BufferGeometry[]>());
  function add(
    i: number,
    color: number,
    geometry: T.BufferGeometry,
    y: number,
    x = 0,
    z = 0,
    a = 0,
  ) {
    geometry.translate(x, y, z).rotateY(a);
    const batch = batches[i];
    if (!batch.has(color)) batch.set(color, []);
    batch.get(color)!.push(geometry.index ? geometry.toNonIndexed() : geometry);
    if (geometry.index) geometry.dispose();
  }
  function disc(i: number, r: number, y: number, h: number, color: number) {
    add(i, color, new T.CylinderGeometry(r, r, h, 72), y);
  }
  disc(0, 1, -0.77, 0.055, deep);
  disc(0, 0.99, -0.732, 0.026, gold);
  disc(0, 0.937, -0.697, 0.05, stone);
  disc(0, 0.88, -0.66, 0.03, gold);
  disc(0, 0.85, -0.634, 0.03, stone);
  // Match the arches in the full-size gallery as the collection grows.
  const archScale = Math.sin(Math.PI / bays) / Math.sin(Math.PI / 5);
  for (let k = 0; k < bays; k++) {
    const angle = (tau * k) / bays;
    for (const side of [-1, 1]) {
      const a = angle + Math.PI / bays + side * 0.098;
      for (const [y, r, h, c] of [
        [-0.59, 0.079, 0.08, deep],
        [-0.54, 0.076, 0.04, stone],
        [-0.5, 0.067, 0.036, gold],
        [-0.016, 0.061, 0.03, deep],
        [0.014, 0.072, 0.038, gold],
        [0.047, 0.087, 0.034, stone],
      ])
        add(1, c, new T.CylinderGeometry(r, r, h, 20), y, 0, 0.77, a);
      add(
        1,
        stone,
        new T.CylinderGeometry(0.043, 0.057, 0.48, 20),
        -0.254,
        0,
        0.77,
        a,
      );
      for (let j = 0; j < 10; j++) {
        const b = (tau * j) / 10;
        add(
          1,
          stone,
          new T.CylinderGeometry(0.007, 0.008, 0.445, 6),
          -0.25,
          0.046 * Math.cos(b),
          0.77 + 0.046 * Math.sin(b),
          a,
        );
      }
    }
    for (const [r, t, c] of [
      [0.373, 0.055, stone],
      [0.325, 0.012, deep],
      [0.342, 0.014, gold],
      [0.414, 0.015, gold],
    ]) {
      add(
        2,
        c,
        new T.TorusGeometry(r, t, 8, 40, Math.PI).scale(archScale, 1, 1),
        0.052,
        0,
        0.654,
        angle,
      );
    }
    add(2, gold, new T.BoxGeometry(0.084, 0.106, 0.126), 0.43, 0, 0.65, angle);
  }
  disc(2, 0.83, 0.506, 0.064, deep);
  disc(2, 0.857, 0.55, 0.034, gold);
  disc(2, 0.797, 0.59, 0.063, stone);
  disc(2, 0.81, 0.626, 0.018, gold);
  add(
    3,
    blue,
    new T.SphereGeometry(0.75, 64, 20, 0, tau, 0, Math.PI / 2).scale(
      1,
      0.67,
      1,
    ),
    0.63,
  );
  for (let j = 0; j < 20; j++) {
    const arc = new T.TorusGeometry(
      0.758,
      j % 2 ? 0.009 : 0.016,
      6,
      28,
      Math.PI / 2,
    );
    add(3, gold, arc.scale(1, 0.67, 1), 0.63, 0, 0, (tau * j) / 20);
  }
  for (const phi of [0.34, 0.76, 1.12]) {
    add(
      3,
      gold,
      new T.TorusGeometry(0.754 * Math.cos(phi), 0.009, 6, 64).rotateX(
        Math.PI / 2,
      ),
      0.63 + 0.502 * Math.sin(phi),
    );
  }
  disc(3, 0.139, 1.134, 0.048, gold);
  disc(3, 0.092, 1.2, 0.111, stone);
  disc(3, 0.109, 1.257, 0.022, deep);
  add(3, gold, new T.SphereGeometry(0.089, 20, 10), 1.274);
  const materials = courses.map(() => [] as T.MeshPhongMaterial[]);
  const meshes: T.Mesh[] = [];
  batches.forEach((batch, i) =>
    batch.forEach((parts, color) => {
      const material = new T.MeshPhongMaterial({
        color,
        shininess: color === gold ? 52 : 9,
        specular: color === gold ? 0xffce7b : 0x392619,
        transparent: true,
      });
      const mesh = new T.Mesh(mergeGeometries(parts), material);
      mesh.renderOrder = 11 + i;
      materials[i].push(material);
      meshes.push(mesh);
      courses[i].add(mesh);
      parts.forEach((g) => g.dispose());
    }),
  );
  // Construction circles and extended axes, drawn from the pivot of the dividers.
  const vertices: number[] = [];
  for (const r of [1.08, 1.25, 1.28]) {
    for (let i = 0; i < 180; i++) {
      const a = (tau * i) / 180,
        b = (tau * (i + 1)) / 180;
      vertices.push(
        Math.cos(a) * r,
        -0.798,
        Math.sin(a) * r,
        Math.cos(b) * r,
        -0.798,
        Math.sin(b) * r,
      );
      if (r === 1.28) {
        const end = i % 9 === 0 ? 1.45 : 1.32;
        vertices.push(
          Math.cos(a) * r,
          -0.798,
          Math.sin(a) * r,
          Math.cos(a) * end,
          -0.798,
          Math.sin(a) * end,
        );
      }
    }
  }
  const guide = new T.LineSegments(
    new T.BufferGeometry(),
    new T.LineBasicMaterial({
      color: 0x69461f,
      transparent: true,
      depthWrite: false,
    }),
  );
  guide.geometry.setAttribute(
    "position",
    new T.Float32BufferAttribute(vertices, 3),
  );
  guide.renderOrder = 10;
  root.add(guide);
  const smooth = T.MathUtils.smoothstep;
  let angle = 0,
    previous = 0;
  function draw(
    p: number,
    time: number,
    ratio: number,
    mobile: boolean,
    x: number,
    y: number,
    bearing: number,
  ) {
    root.visible = p > 0.472 && p < 0.855;
    if (!root.visible) return;
    const dt = Math.min(0.08, time - previous);
    previous = time;
    angle += (bearing - angle) * (1 - Math.exp(-14 * dt));
    const build = smooth(p, 0.472, 0.623),
      transfer = smooth(p, 0.704, 0.851);
    const start = smooth(build, 0, 0.29);
    const width = mobile
      ? Math.min(0.242 * ratio, 0.178)
      : Math.min(0.115 * ratio, 0.204);
    const cx = mobile ? 0.284 : 0.468;
    const cy = mobile ? 0.477 : 0.64;
    const size = width * (0.32 + 0.68 * start) * (1 - 0.54 * transfer);
    root.scale.setScalar(size);
    const base = 0.5 - cy + 0.046 + size * 0.98;
    root.position.set(
      (T.MathUtils.lerp(cx, mobile ? 0.389 : 0.536, transfer) - 0.5) * ratio,
      T.MathUtils.lerp(base, mobile ? 0.16 : 0, transfer) +
        0.009 * Math.sin(time * 1.17),
      0,
    );
    root.rotation.set(
      0.16 + 0.43 * (1 - build) + 0.04 * y,
      build * 1.8 + transfer * 1.9 + 0.135 * time + x * 0.19 + angle,
      0,
      "XYZ",
    );
    // Each course descends as one piece, maintaining its proportions.
    const fade = smooth(p, 0.796, 0.849);
    courses.forEach((g, i) => {
      const f = smooth(build, i * 0.216, 0.352 + i * 0.216);
      g.visible = f > 0.001;
      g.position.y = (1 - f) * (i === 0 ? 0 : 0.22);
      g.rotation.y = (1 - f) * (i % 2 ? -1 : 1) * 0.56;
      for (const m of materials[i]) {
        m.opacity = smooth(f, 0, 0.52) * (1 - fade);
        m.emissive.setRGB(fade * 0.62, fade * 0.31, fade * 0.1);
      }
    });
    guide.geometry.setDrawRange(
      0,
      Math.floor((smooth(build, 0, 0.42) * vertices.length) / 6) * 2,
    );
    guide.material.opacity = 0.78 * (1 - transfer);
  }
  return {
    draw,
    dispose() {
      meshes.forEach((m) => m.geometry.dispose());
      materials.flat().forEach((m) => m.dispose());
      guide.geometry.dispose();
      guide.material.dispose();
    },
  };
}
