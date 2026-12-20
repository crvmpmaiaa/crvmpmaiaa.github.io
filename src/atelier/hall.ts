import * as T from "three";
import type { Monitor } from "./monitor";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Build the architecture once. Batch all static masonry by finish.
export function makeHall(
  renderer: T.WebGLRenderer,
  images: string[],
  invalidate: () => void,
) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(52, 1, 0.05, 65);
  scene.background = new T.Color(0x271b11);
  const textures: T.Texture[] = [];
  const loader = new T.TextureLoader();
  function load(src: string) {
    const texture = loader.load(src, invalidate);
    texture.colorSpace = T.SRGBColorSpace;
    textures.push(texture);
    return texture;
  }
  const batches = new Map<T.Material, T.BufferGeometry[]>();
  let bayAngle = 0,
    bayDepth = 0;
  function add(
    g: T.BufferGeometry,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    g.rotateX(rx)
      .rotateY(ry)
      .rotateZ(rz)
      .translate(x, y, z - bayDepth)
      .rotateY(-bayAngle);
    if (!batches.has(m)) batches.set(m, []);
    batches.get(m)!.push(g.index ? g.toNonIndexed() : g);
    if (g.index) g.dispose();
  }
  const pi = Math.PI;
  // Seeded, tileable veins for the marble, distressed gilt and stonework.
  const size = 512,
    pixels = new Uint8Array(size * size * 4);
  let seed = 71;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const a = (x / size) * 2 * Math.PI,
        b = (y / size) * 2 * Math.PI;
      seed = (seed * 16807) % 2147483647;
      const vein = Math.sin(
        2 * a +
          b +
          Math.cos(3 * b) +
          0.36 * Math.sin(4 * a + 5 * b) +
          0.11 * Math.sin(10 * a - 13 * b),
      );
      const value = Math.min(
        255,
        220 +
          18 * vein -
          45 * Math.pow(1 - Math.abs(vein), 10) +
          29 * (seed / 2147483647 - 0.5),
      );
      pixels.set([value, value, value, 255], 4 * (y * size + x));
    }
  const patina = new T.DataTexture(pixels, size, size);
  patina.wrapS = patina.wrapT = T.RepeatWrapping;
  patina.generateMipmaps = true;
  patina.minFilter = T.LinearMipmapLinearFilter;
  patina.magFilter = T.LinearFilter;
  patina.needsUpdate = true;
  textures.push(patina);
  const stone = (color: number) =>
    new T.MeshStandardMaterial({
      color,
      roughness: 0.82,
      map: patina,
      bumpMap: patina,
      bumpScale: 0.018,
    });
  const gold = new T.MeshStandardMaterial({
    color: 0xe3a747,
    map: patina,
    metalness: 0.44,
    roughness: 0.35,
  });
  const ivory = stone(0xe1c699),
    deep = stone(0x493525),
    cream = stone(0xffedce),
    red = stone(0x642818),
    black = stone(0x272625);
  const fresco = new T.MeshBasicMaterial({
    map: load("/atelier/touch.webp"),
    side: T.DoubleSide,
  });
  const box = (
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) => add(new T.BoxGeometry(w, h, d), m, x, y, z);
  const ring = (
    m: T.Material,
    x: number,
    y: number,
    z: number,
    r: number,
    t: number,
    arc = pi,
  ) => add(new T.TorusGeometry(r, t, 8, 56, arc), m, x, y, z);
  // The frame and its aperture share a tangent plane at each compass point.
  const step = (2 * pi) / images.length;
  const wall = 4 / Math.tan(step / 2);
  const span = 8;
  const sky = new T.MeshBasicMaterial({
    map: load("/atelier/landscape.webp"),
    side: T.DoubleSide,
    color: 0xfff9f4,
  });
  // Diffuse contact shadow behind each frame.
  const shadowMap = document.createElement("canvas");
  shadowMap.width = shadowMap.height = 256;
  const ctx = shadowMap.getContext("2d")!;
  ctx.filter = "blur(9px)";
  ctx.fillRect(20, 20, 216, 216);
  const shadowTexture = new T.CanvasTexture(shadowMap);
  textures.push(shadowTexture);
  const shadow = new T.MeshBasicMaterial({
    map: shadowTexture,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
  });
  // One distant valley behind all the fanlights. Window mullions move
  // across it in perspective as the visitor walks between the exhibits.
  const panorama = new T.CylinderGeometry(16, 16, 23, 152, 1, true);
  const landscapeUV = panorama.getAttribute("uv");
  for (let k = 0; k < landscapeUV.count; k++) {
    const u = landscapeUV.getX(k);
    landscapeUV.setX(k, 1 - Math.abs(2 * u - 1));
  }
  add(panorama, sky, 0, 15.8, 0);
  const trim = stone(0x91683f),
    bronze = stone(0x38271c);
  const pane = new T.MeshBasicMaterial({
    color: 0xffb760,
    transparent: true,
    opacity: 0.075,
    depthWrite: false,
  });
  // Carve each arched opening out of a stone spandrel below the dome.
  const spandrel = new T.Shape();
  spandrel.moveTo(-4.1, 0);
  spandrel.lineTo(-4.1, 4.42);
  spandrel.lineTo(4.1, 4.42);
  spandrel.lineTo(4.1, 0);
  spandrel.lineTo(3.84, 0);
  spandrel.absarc(0, 0, 3.84, 0, pi, false);
  spandrel.closePath();
  const warmStone = stone(0xb08a5d);
  const projectTextures = images.map(load);
  for (let i = 0; i < images.length; i++) {
    bayAngle = i * step;
    bayDepth = wall;
    const x = 0;
    add(
      new T.ExtrudeGeometry(spandrel, {
        depth: 0.38,
        bevelEnabled: false,
        curveSegments: 36,
      }),
      warmStone,
      0,
      5.2,
      -0.22,
    );
    box(red, x, 2.55, -1.4, span + 2.4, 5.1, 0.2);
    box(deep, x, 0.46, -1.22, 8, 0.92, 0.32);
    for (const y of [0.12, 0.77, 0.92, 4.9, 5.18])
      box(gold, x, y, -1.03, 8, 0.05, 0.12);
    // Framed real project captures.
    const src = projectTextures[i];
    add(new T.PlaneGeometry(6.75, 4.7), shadow, x + 0.08, 2.8, -1.08);
    const view = new T.MeshBasicMaterial({ map: src });
    for (const [pad, m] of [
      [0.55, deep],
      [0.46, gold],
      [0.35, black],
      [0.29, gold],
      [0.18, deep],
      [0.08, gold],
    ] as const)
      box(m, x, 2.93, -0.49 - pad * 0.6, 4.8 + pad, 3 + pad, 0.14);
    add(new T.PlaneGeometry(4.8, 3), view, x, 2.93, -0.4);
    // Ribbed antique bronze windows, with a different sunburst in each bay.
    add(new T.CircleGeometry(3.9, 64, 0, pi), pane, x, 5.2, -1.07);
    const spokes = 11 + 2 * (i + 1);
    for (let j = 1; j < spokes; j++) {
      const a = (pi * j) / spokes;
      add(
        new T.BoxGeometry(3.24, 0.047, 0.085),
        bronze,
        x + 2.17 * Math.cos(a),
        5.2 + 2.17 * Math.sin(a),
        -0.99,
        0,
        0,
        a,
      );
      add(
        new T.BoxGeometry(3.24, 0.012, 0.018),
        gold,
        x + 2.17 * Math.cos(a),
        5.2 + 2.17 * Math.sin(a),
        -0.94,
        0,
        0,
        a,
      );
      add(
        new T.SphereGeometry(0.075, 8, 6),
        gold,
        x + 3.29 * Math.cos(a),
        5.2 + 3.29 * Math.sin(a),
        -0.93,
      );
    }
    for (const r of [0.54, 0.66, 3.29, 3.48]) {
      ring(bronze, x, 5.2, -0.98, r, 0.042);
      ring(gold, x, 5.2, -0.93, r, 0.014);
    }
    box(cream, x, 5.12, -0.96, 8, 0.15, 0.42);
    for (const v of [-3.35, 3.35]) {
      // recessed stone pilasters and fine panel trim
      box(deep, x + v, 3, -1.1, 0.54, 4.1, 0.16);
      for (const f of [-0.29, 0.29])
        box(trim, x + v + f, 3, -0.98, 0.07, 4.1, 0.12);
      box(red, x + v, 3, -0.98, 0.37, 3.99, 0.1);
    }
    for (const z of [-0.95, 0.38]) {
      ring(ivory, x, 5.2, z, 3.98, 0.29);
      ring(deep, x, 5.2, z + 0.16, 3.77, 0.1);
      ring(gold, x, 5.2, z + 0.23, 3.83, 0.05);
      ring(cream, x, 5.2, z + 0.2, 4.12, 0.11);
      for (let k = 1; k < 24; k++) {
        const a = (k * pi) / 24;
        add(
          new T.BoxGeometry(0.12, 0.36, 0.16),
          gold,
          x + 3.99 * Math.cos(a),
          5.2 + 3.99 * Math.sin(a),
          z + 0.29,
          0,
          0,
          a - pi / 2,
        );
      }
    }
    for (const z of [0.52]) {
      const cx = -(wall - z) * Math.tan(step / 2);
      box(deep, cx, 0.33, z, 1.24, 0.66, 1.24);
      const profile = [
        [0.62, 0.64],
        [0.62, 0.75],
        [0.48, 0.8],
        [0.51, 0.88],
        [0.43, 0.98],
        [0.37, 4.45],
        [0.45, 4.5],
        [0.45, 4.65],
        [0.63, 5.01],
      ].map(([r, y]) => new T.Vector2(r, y));
      add(new T.LatheGeometry(profile, 32), ivory, cx, 0, z);
      for (let j = 0; j < 20; j++) {
        const a = (j * pi) / 10;
        add(
          new T.CylinderGeometry(0.034, 0.045, 3.5, 6),
          cream,
          cx + 0.39 * Math.cos(a),
          2.74,
          z + 0.39 * Math.sin(a),
        );
        add(
          new T.SphereGeometry(0.095, 8, 6),
          gold,
          cx + 0.57 * Math.cos(a),
          4.94,
          z + 0.57 * Math.sin(a),
        );
      }
      for (const y of [0.8, 0.95, 4.53, 5])
        add(
          new T.CylinderGeometry(
            y === 5 ? 0.67 : 0.52,
            y === 5 ? 0.67 : 0.52,
            0.07,
            32,
          ),
          gold,
          cx,
          y,
          z,
        );
      box(cream, cx, 5.17, z, 1.45, 0.3, 1.45);
      box(gold, cx, 5.35, z, 1.52, 0.08, 1.52);
    }
  }
  bayAngle = 0;
  bayDepth = 0;

  // Radial stone paving. Every joint points towards the centre of the room.
  function band(r: number, y: number, thickness: number, finish: T.Material) {
    add(new T.TorusGeometry(r, thickness, 10, 144), finish, 0, y, 0, pi / 2);
  }
  const navy = stone(0x1d3041),
    enamel = stone(0x24404a);
  add(new T.CircleGeometry(12, 128), deep, 0, -0.035, 0, -pi / 2);
  for (let row = 0; row < 10; row++) {
    const count = row < 3 ? 24 : row < 6 ? 48 : 72;
    const step = (2 * pi) / count;
    for (let j = 0; j < count; j++) {
      add(
        new T.RingGeometry(
          row + 0.012,
          row + 0.988,
          5,
          1,
          j * step + 0.001,
          step - 0.002,
        ),
        (row + j) % 2 ? black : ivory,
        0,
        0,
        0,
        -pi / 2,
      );
    }
  }
  for (const r of [3, 6, 8, 9]) {
    add(
      new T.RingGeometry(r - 0.135, r + 0.135, 160),
      enamel,
      0,
      0.009,
      0,
      -pi / 2,
    );
    band(r - 0.13, 0.006, 0.024, gold);
    band(r + 0.13, 0.006, 0.024, gold);
  }
  // Continuous curved dado and gilded mouldings tie the bays together.
  const drum = wall - 0.07;
  function cylinder(
    radius: number,
    y: number,
    height: number,
    material: T.Material,
  ) {
    const shell = new T.CylinderGeometry(radius, radius, height, 160, 1, true);
    shell.scale(-1, 1, 1);
    // Reverse normals on the interior, facing the camera.
    const n = shell.getAttribute("normal");
    for (let v = 0; v < n.count; v++) n.setXYZ(v, -n.getX(v), 0, -n.getZ(v));
    add(shell, material, 0, y, 0);
  }
  cylinder(drum, 0.36, 0.72, deep);
  for (const [y, r, t, m] of [
    [0.09, drum, 0.085, black],
    [0.56, drum, 0.028, gold],
    [0.7, drum, 0.09, trim],
    [5.04, drum, 0.115, deep],
    [5.17, drum, 0.065, gold],
    [5.28, drum, 0.065, cream],
    [9.15, drum, 0.19, deep],
    [9.32, drum - 0.07, 0.12, gold],
    [9.45, drum - 0.2, 0.15, ivory],
    [9.61, drum - 0.24, 0.07, gold],
  ] as const)
    band(r, y, t, m);
  cylinder(drum, 9.38, 0.7, trim);

  // The cupola is a surface of revolution. A shallow curved fresco fills the crown.
  const spring = 9.55,
    R = drum - 0.26,
    rise = 5.6,
    crown = 0.83;
  function vaultPoint(phi: number, theta: number, inset = 0) {
    const r = (R - inset) * Math.sin(phi);
    return new T.Vector3(
      r * Math.sin(theta),
      spring + (rise - inset) * Math.cos(phi),
      -r * Math.cos(theta),
    );
  }
  function cap(
    start: number,
    end: number,
    material: T.Material,
    painted = false,
  ) {
    const dome = new T.SphereGeometry(
      1,
      128,
      36,
      0,
      2 * pi,
      start,
      end - start,
    );
    const p = dome.getAttribute("position"),
      uv = dome.getAttribute("uv");
    if (painted) {
      // Looking vertically up, positive Z is the top of the painting.
      const size = Math.sin(crown);
      for (let k = 0; k < p.count; k++) {
        uv.setXY(
          k,
          0.5 + (0.46 * p.getX(k)) / size,
          0.5 + (0.5 * Math.tanh((1.52 * p.getZ(k)) / size)) / Math.tanh(1.52),
        );
      }
    }
    dome.scale(R, rise, R);
    material.side = T.DoubleSide;
    add(dome, material, 0, spring, 0);
  }
  cap(0, crown, fresco, true);
  cap(crown, pi / 2, navy);
  const ribs = images.length * 4;
  for (let j = 0; j < ribs; j++) {
    const angle = (j * 2 * pi) / ribs;
    const curve = new T.CatmullRomCurve3(
      Array.from({ length: 17 }, (_, k) =>
        vaultPoint(crown + ((pi / 2 - crown) * k) / 16, angle, 0.04),
      ),
    );
    add(
      new T.TubeGeometry(curve, 16, j % 2 === 0 ? 0.101 : 0.048, 8, false),
      j % 2 === 0 ? trim : gold,
      0,
      0,
      0,
    );
    // A gilded eight-point rosette in each coffer.
    for (const phi of [1, 1.28, 1.49]) {
      const a = angle + pi / ribs;
      const c = vaultPoint(phi, a, 0.09);
      const normal = Math.atan2(rise * Math.sin(phi), R * Math.cos(phi));
      for (const spin of [0, pi / 4]) {
        const tile = new T.BoxGeometry(0.235, 0.235, 0.044);
        tile
          .rotateZ(spin)
          .rotateX(pi / 2 - normal)
          .rotateY(-a);
        add(tile, gold, c.x, c.y, c.z);
      }
    }
  }
  for (const [phi, width, mat] of [
    [crown, 0.14, gold],
    [0.855, 0.095, deep],
    [0.88, 0.041, gold],
    [1.135, 0.066, gold],
    [1.41, 0.07, trim],
  ] as const) {
    const pos = vaultPoint(phi, 0, 0.07);
    band(-pos.z, pos.y, width, mat);
  }
  for (let j = 0; j < 160; j++) {
    const c = vaultPoint(0.86, (j * pi) / 80, 0.2);
    add(new T.SphereGeometry(0.056, 8, 6), gold, c.x, c.y, c.z);
  }
  for (const [mat, parts] of batches) {
    const merged = mergeGeometries(parts);
    scene.add(new T.Mesh(merged, mat));
    parts.forEach((p) => p.dispose());
  }
  batches.clear();
  scene.add(new T.HemisphereLight(0xffecd1, 0x9c7451, 1.3));
  const sunlight = new T.DirectionalLight(0xffdfac, 2.1);
  sunlight.position.set(-6, 6, 4);
  scene.add(sunlight);
  const lantern = new T.PointLight(0xffdea9, 23, 11);
  scene.add(lantern);
  function draw(p: number, aspect: number, screen?: Monitor) {
    camera.aspect = aspect;
    // A full turn around the central mosaic. Ease briefly at each picture.
    const u = Math.min(p, images.length);
    const t = u - Math.floor(u);
    const turn = (u - (0.78 * Math.sin(2 * pi * u)) / (2 * pi)) * step;
    const glide = Math.sin(t * pi) ** 2;
    const lift = T.MathUtils.smoothstep(u, images.length - 1, images.length);
    const firstLook = screen ? 1 - screen.progress : 0;
    // Keep the full frame in view in the smaller, five-sided gallery.
    const radius = (wall - 4.75 - glide * 0.74) * (1 - lift) * (1 - firstLook);
    // Pull back to include the ring of coffers, even on tall screens.
    const tangent = Math.max(
      0.78 + 0.08 * glide - 0.28 * lift,
      (0.58 - 0.16 * lift) / camera.aspect,
    );
    // Project into the display from the first frame. As we approach, widen
    // the visible aperture while the lens settles into the gallery view.
    if (screen) {
      const { cx, cy, progress } = screen;
      const framing = 1 - T.MathUtils.smoothstep(progress, 0.46, 1);
      camera.setViewOffset(
        aspect,
        1,
        (0.5 - cx) * aspect * framing,
        (0.5 - cy) * framing,
        aspect,
        1,
      );
    } else if (camera.view?.enabled) camera.clearViewOffset();
    const focal = screen
      ? T.MathUtils.lerp(
          screen.screenHeight / 0.71,
          1 / tangent,
          screen.progress ** 1.45,
        )
      : 1 / tangent;
    camera.fov = T.MathUtils.radToDeg(2 * Math.atan(1 / focal));
    camera.updateProjectionMatrix();
    const bearing = turn - 0.105 * Math.sin(2 * pi * t) * (1 - lift);
    camera.position.set(
      Math.sin(bearing) * radius,
      2.35 + 0.3 * glide + lift * 0.55,
      -Math.cos(bearing) * radius,
    );
    const pitch = 0.14 + 0.22 * glide + 0.18 * firstLook;
    // Straighten the camera as it reaches the centre of the painted ceiling.
    camera.rotation.set(pitch + (pi / 2 - pitch) * lift, -turn, 0, "YXZ");
    lantern.position.set(
      Math.sin(turn - 0.32) * (wall - 3.2),
      4.35 + lift * 6,
      -Math.cos(turn - 0.32) * (wall - 3.2),
    );
    renderer.render(scene, camera);
  }
  return {
    draw,
    dispose() {
      scene.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          o.material.dispose();
        }
      });
      textures.forEach((t) => t.dispose());
    },
  };
}
