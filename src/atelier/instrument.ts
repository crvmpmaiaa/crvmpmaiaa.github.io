import * as T from "three";

// The brass rings stay in place while the object in the instrument changes.
export function createInstrument(
  host: HTMLElement,
  setReady: (ready: boolean) => void,
) {
  const controls = host.parentElement!;
  const renderer = new T.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(32, 1, 0.1, 24);
  camera.position.z = 7.3;
  const canvas = renderer.domElement;
  host.append(canvas);
  let rendered = false;
  function lost() {
    rendered = false;
    setReady(false);
  }
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", queue);
  const brass = new T.MeshStandardMaterial({
    color: 0xe2a654,
    metalness: 0.48,
    roughness: 0.3,
  });
  const gilt = new T.MeshStandardMaterial({
    color: 0xffdf94,
    metalness: 0.29,
    roughness: 0.23,
  });
  const cobalt = new T.MeshStandardMaterial({
    color: 0x184884,
    flatShading: true,
    metalness: 0.33,
    roughness: 0.18,
  });
  const pearl = new T.MeshStandardMaterial({
    color: 0xfff1d1,
    metalness: 0.2,
    roughness: 0.26,
  });
  const lacquer = new T.MeshStandardMaterial({
    color: 0x0e234d,
    metalness: 0.17,
    roughness: 0.21,
  });
  const enamel = new T.MeshStandardMaterial({
    color: 0xb22b18,
    metalness: 0.27,
    roughness: 0.26,
  });
  scene.add(new T.HemisphereLight(0xffede1, 0x6974a0, 1.2));
  function lamp(c: number, x: number, y: number, z: number, i: number) {
    const l = new T.DirectionalLight(c, i);
    l.position.set(x, y, z);
    scene.add(l);
  }
  lamp(0xffebc5, -3, 6, 3, 3.1);
  lamp(0xe7f3ff, 4, 1, -2, 3.6);
  lamp(0xffa742, 1, -4, 2, 1.4);
  const device = new T.Group(),
    armature = new T.Group();
  scene.add(device);
  device.add(armature);
  function part(
    parent: T.Object3D,
    geo: T.BufferGeometry,
    mat: T.Material,
    x = 0,
    y = 0,
    z = 0,
  ) {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  const circle = (
    parent: T.Object3D,
    r: number,
    t: number,
    m: T.Material = brass,
  ) => part(parent, new T.TorusGeometry(r, t, 10, 100), m);
  const ball = (
    parent: T.Object3D,
    r: number,
    m: T.Material,
    x = 0,
    y = 0,
    z = 0,
  ) => part(parent, new T.SphereGeometry(r, 20, 14), m, x, y, z);
  const tau = Math.PI * 2;
  circle(armature, 1.49, 0.041);
  circle(armature, 1.59, 0.012, gilt);
  // A single instanced draw for the finely engraved graduation scale.
  const scale = new T.InstancedMesh(new T.BoxGeometry(), gilt, 180);
  const tick = new T.Object3D();
  for (let i = 0; i < 180; i++) {
    const a = (tau * i) / 180;
    tick.scale.set(
      0.012,
      i % 15 === 0 ? 0.17 : i % 5 === 0 ? 0.102 : 0.05,
      0.021,
    );
    tick.position.set(Math.sin(a) * 1.554, Math.cos(a) * 1.554, 0);
    tick.rotation.z = -a;
    tick.updateMatrix();
    scale.setMatrixAt(i, tick.matrix);
  }
  armature.add(scale);
  for (const y of [-1.58, 1.58]) {
    ball(armature, 0.084, gilt, 0, y);
    part(
      armature,
      new T.ConeGeometry(0.065, 0.21, 12),
      brass,
      0,
      y * 1.085,
    ).rotation.z = y > 0 ? 0 : Math.PI;
  }
  const zodiac = circle(armature, 1.71, 0.032, gilt);
  const meridian = circle(armature, 1.34, 0.025);
  const sun = ball(armature, 0.107, gilt);
  const moon = ball(armature, 0.065, pearl);
  const forms = Array.from({ length: 6 }, () => new T.Group());
  device.add(...forms);
  const [gem, web, apps, ai, search, leads] = forms;
  // Spherical coordinates, a faceted solid and a mechanical movement.
  const cut = new T.IcosahedronGeometry(0.83);
  part(gem, cut, cobalt);
  gem.add(
    new T.LineSegments(
      new T.EdgesGeometry(cut),
      new T.LineBasicMaterial({ color: 0xffde96 }),
    ),
  );
  const tips = cut.getAttribute("position");
  const unique = new Set<string>();
  for (let i = 0; i < tips.count; i++) {
    const p = new T.Vector3().fromBufferAttribute(tips, i);
    const key = p.toArray().join();
    if (!unique.has(key)) ball(gem, 0.053, gilt, p.x, p.y, p.z);
    unique.add(key);
  }
  ball(web, 0.738, lacquer);
  for (let n = 0; n < 10; n++)
    circle(web, 0.765, 0.015, gilt).rotation.y = (n * Math.PI) / 10;
  for (let j = -3; j <= 3; j++) {
    const a = j * 0.37,
      m = circle(web, 0.764 * Math.cos(a), 0.018, gilt);
    m.position.y = 0.764 * Math.sin(a);
    m.rotation.x = Math.PI / 2;
  }
  web.rotation.z = -0.36;
  function gear(x: number, y: number, n: number, m: T.Material) {
    const rotor = new T.Group();
    apps.add(rotor);
    rotor.position.set(x, y, 0);
    const r = 0.03 * n;
    const outline = new T.Shape();
    for (let j = 0; j < n * 4; j++) {
      const angle = (tau * j) / (n * 4),
        d = r + (j % 4 < 2 ? 0.052 : -0.034);
      if (j === 0) outline.moveTo(d, 0);
      else outline.lineTo(Math.cos(angle) * d, Math.sin(angle) * d);
    }
    outline.closePath();
    const bore = new T.Path();
    bore.absarc(0, 0, r * 0.69, 0, tau, true);
    outline.holes.push(bore);
    part(
      rotor,
      new T.ExtrudeGeometry(outline, {
        depth: 0.11,
        bevelSegments: 2,
        bevelSize: 0.009,
        bevelThickness: 0.012,
      }),
      m,
    );
    for (let j = 0; j < 3; j++)
      part(
        rotor,
        new T.BoxGeometry(r * 1.52, 0.058, 0.096),
        m,
        0,
        0,
        0.055,
      ).rotation.z = (j * Math.PI) / 3;
    ball(rotor, 0.116, gilt, 0, 0, 0.07);
    return rotor;
  }
  const big = gear(-0.313, 0.18, 16, gilt),
    small = gear(0.402, -0.229, 11, pearl);
  const lattice = new T.IcosahedronGeometry(0.826, 0);
  const edges = new T.EdgesGeometry(lattice);
  const pairs = edges.getAttribute("position");
  for (let i = 0; i < pairs.count; i += 2) {
    const a = new T.Vector3().fromBufferAttribute(pairs, i),
      b = new T.Vector3().fromBufferAttribute(pairs, i + 1);
    const line = part(
      ai,
      new T.CylinderGeometry(0.012, 0.012, a.distanceTo(b), 6),
      brass,
    );
    line.position.lerpVectors(a, b, 0.5);
    line.quaternion.setFromUnitVectors(
      new T.Vector3(0, 1, 0),
      b.sub(a).normalize(),
    );
  }
  lattice.dispose();
  edges.dispose();
  for (const m of gem.children.slice(2))
    ball(ai, 0.104, pearl, ...m.position.toArray());
  ball(ai, 0.32, enamel);
  // A lens and a compass needle.
  const lens = circle(search, 0.555, 0.077, gilt);
  lens.position.set(-0.14, 0.14, 0);
  const glass = ball(search, 0.525, cobalt, -0.14, 0.14, 0);
  glass.scale.z = 0.2;
  part(
    search,
    new T.CylinderGeometry(0.078, 0.098, 0.74, 18),
    brass,
    0.53,
    -0.53,
  ).rotation.z = 0.785;
  ball(search, 0.103, gilt, 0.79, -0.79);
  circle(leads, 0.79, 0.037, gilt);
  circle(leads, 0.72, 0.013);
  for (let i = 0; i < 8; i++) {
    const a = (tau * i) / 8;
    const l = part(
      leads,
      new T.ConeGeometry(0.094, i % 2 === 0 ? 0.68 : 0.44, 4),
      i % 2 === 0 ? gilt : brass,
      Math.sin(a) * 0.32,
      Math.cos(a) * 0.32,
    );
    l.rotation.z = -a;
  }
  const needle = new T.Group();
  leads.add(needle);
  for (const y of [-1, 1]) {
    const l = part(
      needle,
      new T.ConeGeometry(0.143, 0.94, 4),
      y > 0 ? enamel : pearl,
      0,
      y * 0.46,
      0.12,
    );
    if (y < 0) l.rotation.z = Math.PI;
  }
  ball(needle, 0.114, gilt, 0, 0, 0.21);

  let active = 0,
    requested = 0,
    factor = 1,
    dragging = false,
    yaw = 0,
    tilt = 0,
    targetYaw = 0,
    targetTilt = 0;
  let frame = 0,
    then = 0,
    clock = 0,
    visible = false,
    lastX = 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function queue() {
    if (visible && !frame) frame = requestAnimationFrame(draw);
  }
  function draw(now: number) {
    frame = 0;
    if (!visible || renderer.getContext().isContextLost()) return;
    const dt = then ? Math.min(0.055, (now - then) / 1000) : 0.016;
    then = now;
    const still = reduced.matches;
    if (!still) clock += dt;
    const damping = still ? 1 : 1 - Math.exp(-dt * 10);
    yaw += (targetYaw - yaw) * damping;
    tilt += (targetTilt - tilt) * damping;
    if (active !== requested) {
      factor = Math.max(0, factor - dt * 6.8);
      if (still || factor === 0) active = requested;
    } else factor = Math.min(1, factor + dt * 4.8);
    if (still) factor = 1;
    forms.forEach((m, i) => {
      m.visible = i === active;
    });
    forms[active].scale.setScalar(
      Math.max(0.001, factor * factor * (3 - 2 * factor)),
    );
    device.position.y = 0.042 * Math.sin(clock * 1.43);
    armature.rotation.set(
      0.09 + tilt,
      -0.32 + 0.34 * Math.sin(clock * 0.51) + yaw,
      -0.28,
    );
    zodiac.rotation.set(1.16, 0.39 * Math.sin(clock * 0.61), 0);
    meridian.rotation.set(0.16, 0.87 + clock * 0.47, 0);
    sun.position
      .set(Math.cos(clock * 0.6) * 1.71, Math.sin(clock * 0.6) * 1.71, 0)
      .applyQuaternion(zodiac.quaternion);
    moon.position
      .set(Math.sin(clock * 0.7) * 1.34, Math.cos(clock * 0.7) * 1.34, 0)
      .applyQuaternion(meridian.quaternion);
    forms[active].rotation.y =
      yaw +
      (active < 2 || active === 3 ? clock * 0.48 : 0.25 * Math.sin(clock));
    forms[active].rotation.x = tilt + 0.2 + Math.sin(clock * 0.58) * 0.15;
    big.rotation.z = clock * 0.34;
    small.rotation.z = (-clock * 0.34 * 16) / 11 + 0.12;
    needle.rotation.z = -0.6 + 0.22 * Math.sin(1.7 * clock);
    renderer.render(scene, camera);
    if (!rendered) {
      rendered = true;
      setReady(true);
    }
    if (!still) queue();
  }
  const resize = new ResizeObserver(() => {
    if (!host.clientWidth) return;
    const size = Math.min(
      950,
      host.clientWidth * Math.min(2, devicePixelRatio),
    );
    renderer.setSize(size, size, false);
    queue();
  });
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    then = 0;
    queue();
  });
  observer.observe(host);
  resize.observe(host);
  reduced.addEventListener("change", queue);
  function down(e: PointerEvent) {
    dragging = true;
    lastX = e.clientX;
    controls.setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent) {
    if (reduced.matches && !dragging) return;
    const rect = controls.getBoundingClientRect();
    if (dragging) targetYaw += ((e.clientX - lastX) * 6) / rect.width;
    else if (e.pointerType === "mouse")
      targetYaw = ((e.clientX - rect.left) / rect.width - 0.5) * 1.3;
    targetTilt = ((e.clientY - rect.top) / rect.height - 0.5) * 0.84;
    lastX = e.clientX;
    queue();
  }
  function end() {
    dragging = false;
    const turns = Math.round(targetYaw / tau) * tau;
    yaw -= turns;
    targetYaw -= turns;
    targetTilt = 0;
    queue();
  }
  controls.addEventListener("pointerdown", down);
  controls.addEventListener("pointermove", move);
  controls.addEventListener("lostpointercapture", end);
  return {
    show(i: number) {
      requested = i;
      // Start each service face-on, even after a previous model was spun.
      if (!dragging) targetYaw = targetTilt = 0;
      queue();
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      reduced.removeEventListener("change", queue);
      controls.removeEventListener("pointerdown", down);
      controls.removeEventListener("pointermove", move);
      controls.removeEventListener("lostpointercapture", end);
      scene.traverse((m) => {
        if (m instanceof T.Mesh || m instanceof T.LineSegments) {
          m.geometry.dispose();
          m.material.dispose();
        }
      });
      scale.dispose();
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", queue);
      renderer.dispose();
      canvas.remove();
    },
  };
}
