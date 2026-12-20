import * as T from "three";
import { makeHall } from "./hall";
import { monitor } from "./monitor";
import { openingVeil } from "./entrance";
import { chapterVertex, chapterFragment } from "./chapters";
import { makeMaquette } from "./maquette";
import { vertex, fragment } from "./relief";
import { silhouettes } from "./silhouettes";

const ramp = (n: number, a: number, b: number) =>
  T.MathUtils.smoothstep(n, a, b);
function noise() {
  const pixels = new Uint8Array(256 * 256 * 4);
  let seed = 873;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let k = 4; k <= 256; k *= 2) {
    const grid = Float32Array.from({ length: k * k }, rand);
    const at = (x: number, y: number) => grid[(y % k) * k + (x % k)];
    for (let y = 0; y < 256; y++)
      for (let x = 0; x < 256; x++) {
        const u = (x * k) / 256,
          v = (y * k) / 256,
          i = Math.floor(u),
          j = Math.floor(v);
        const a = ramp(u - i, 0, 1),
          b = ramp(v - j, 0, 1);
        const value =
          (1 - b) * ((1 - a) * at(i, j) + a * at(i + 1, j)) +
          b * ((1 - a) * at(i, j + 1) + a * at(i + 1, j + 1));
        const offset = 4 * (256 * y + x);
        pixels[offset] += Math.floor(value * 100 * (4 / k) ** 0.66);
        pixels[offset + 1] = Math.floor(value * 255);
      }
  }
  const map = new T.DataTexture(pixels, 256, 256);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.magFilter = map.minFilter = T.LinearFilter;
  map.needsUpdate = true;
  return map;
}

export async function makeStage(
  host: HTMLElement,
  phone: boolean,
  signal: AbortSignal,
  stop: () => void,
  sites: string[],
  invalidate: () => void,
) {
  const loader = new T.TextureLoader();
  const [hero, land, bench, paper, water] = await Promise.all(
    [
      phone ? "portrait" : "touch",
      "landscape",
      "bench",
      "study",
      "waterfront",
    ].map((n) => loader.loadAsync("/atelier/" + n + ".webp")),
  );
  if (signal.aborted) {
    for (const map of [hero, land, bench, paper, water]) map.dispose();
    return;
  }
  const renderer = new T.WebGLRenderer({
    alpha: false,
    antialias: true,
    powerPreference: "high-performance",
  });
  const canvas = renderer.domElement;
  canvas.addEventListener("webglcontextlost", stop);
  renderer.debug.onShaderError = stop;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(
      (2 * Math.atan(0.25) * 180) / Math.PI,
      1,
      0.05,
      6,
    );
  camera.position.z = 2;
  scene.background = new T.Color(0x10121f);
  const cut = silhouettes(phone),
    grain = noise();
  for (const map of [hero, land, bench, paper, water])
    map.colorSpace = T.SRGBColorSpace;
  const common = {
    progress: { value: 0 },
    chapter: { value: 0 },
    entrance: { value: 1 },
    clock: { value: 0 },
    contact: { value: 0 },
    eye: { value: new T.Vector2() },
    mobile: { value: phone ? 1 : 0 },
    cut: { value: cut },
    land: { value: land },
    grain: { value: grain },
  };
  const plane = new T.PlaneGeometry(1, 1, 100, 76);
  const layers = [bench, phone ? hero : land, hero, hero].map((art, i) => {
    const material = new T.ShaderMaterial({
      uniforms: {
        ...common,
        art: { value: art },
        kind: { value: [3, 0, 1, 2][i] },
        size: { value: new T.Vector2() },
        offset: { value: new T.Vector2() },
      },
      vertexShader: vertex,
      fragmentShader: fragment,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    const mesh = new T.Mesh(plane, material);
    mesh.renderOrder = i;
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  });
  // Gold leaf travelling through depth, driven by contact time so scroll reversal
  // sweeps each piece back to the same point. Some stay aloft as motes of dust.
  const count = phone ? 3200 : 6700;
  const seeds = new Float32Array(count * 3);
  for (let i = 0; i < seeds.length; i++)
    seeds[i] = i % 3 === 2 ? i / seeds.length : Math.random();
  const points = new T.BufferGeometry();
  points.setAttribute("position", new T.BufferAttribute(seeds, 3));
  const dust = new T.Points(
    points,
    new T.ShaderMaterial({
      uniforms: { ...common, ratio: { value: 1 }, resolution: { value: 1 } },
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
   uniform float clock,progress,contact,ratio,resolution;
   uniform vec2 eye;
   varying float intensity;
   void main(){
    vec3 seed=position;
    float phase=seed.x*6.28318;
    float t=progress;
    vec3 p;
    float radius=0.;
    if(seed.z<.043){
      float layer=seed.z/.043;
      p=vec3((seed.x-.5)*ratio*1.21,fract(seed.y+clock*(.01+.012*layer))-.5,layer*.9);
      p.x+=.03*sin(clock*.53+seed.y*21.);
      p.xy*=1.-p.z*.5;
      radius=1.+layer*4.;
      intensity=(.24+.2*sin(clock*1.9+phase*13.))*layer;
    }else{
      float age=(t-.242-seed.y*.18)*2.65;
      float life=clamp(age,0.,1.);
      float r=life*(.4+seed.z*1.23);
      phase+=life*(1.-seed.z)*1.9+.02*sin(clock*2.+seed.y*212.);
      p=vec3(r*cos(phase)*ratio,(1.-life)*contact+r*sin(phase)-.45*life*life,life*(seed.y-.29)*2.1);
      intensity=smoothstep(0.,.055,age)*(1.-smoothstep(.42,1.,age))*(.53+.47*sin(seed.z*57.+clock*3.));
      radius=(1.2+4.3*seed.x*seed.y)*intensity;
    }
    p.xy-=eye*p.z*.52;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    gl_PointSize=clamp(radius*resolution/(1.-p.z*.5),1.,25.);
   }`,
      fragmentShader: `
   varying float intensity;
   void main(){
    vec2 p=abs(gl_PointCoord-.5);
    float star=pow(max(0.,1.-2.*length(p)),2.)+.36*exp(-110.*min(p.x,p.y))*(1.-2.*max(p.x,p.y));
    gl_FragColor=vec4(1.,.78,.43,intensity*star);
   }`,
    }),
  );
  dust.renderOrder = 5;
  dust.frustumCulled = false;
  scene.add(dust);
  // Three engraved orbital scales echo the compass and the armillary sphere.
  const orbits = new T.Group();
  scene.add(orbits);
  const brass = new T.LineBasicMaterial({
    color: 0xffce78,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const rings = [0.19, 0.32, 0.45].map((r, index) => {
    const vertices = [];
    for (let k = 0; k < 240; k++) {
      const a = (k * Math.PI) / 120,
        b = ((k + 1) * Math.PI) / 120;
      const tip = r + (k % 10 === 0 ? 0.022 : 0.005);
      vertices.push(
        r * Math.cos(a),
        r * Math.sin(a),
        0,
        r * Math.cos(b),
        r * Math.sin(b),
        0,
        r * Math.cos(a),
        r * Math.sin(a),
        0,
        tip * Math.cos(a),
        tip * Math.sin(a),
        0,
      );
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
    const line = new T.LineSegments(g, brass);
    line.renderOrder = 4;
    line.rotation.z = index * 1.12;
    orbits.add(line);
    return line;
  });
  const pages = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.ShaderMaterial({
      uniforms: {
        ...common,
        paper: { value: paper },
        water: { value: water },
        aspect: { value: 1 },
        portal: { value: new T.Vector4() },
        room: { value: null as T.Texture | null },
        passage: { value: 0 },
      },
      vertexShader: chapterVertex,
      fragmentShader: chapterFragment,
      transparent: true,
      depthWrite: false,
      depthTest: false,
    }),
  );
  pages.frustumCulled = false;
  pages.renderOrder = 7;
  scene.add(pages);
  const veil = new T.Mesh(
    pages.geometry,
    new T.ShaderMaterial({
      uniforms: pages.material.uniforms,
      vertexShader: chapterVertex,
      fragmentShader: openingVeil,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    }),
  );
  veil.frustumCulled = false;
  veil.renderOrder = 20;
  scene.add(veil);
  const model = makeMaquette(scene, sites.length);
  let hall: ReturnType<typeof makeHall> | undefined;
  const glass = new T.WebGLRenderTarget(1, 1, {
    colorSpace: T.SRGBColorSpace,
    samples: 2,
  });
  let dirty = true;
  function refresh() {
    dirty = true;
    invalidate();
  }
  let width = 0,
    height = 0;
  let scale = 1,
    slowFrames = 0,
    lastTime = 0;
  function draw(
    chapter: number,
    clock: number,
    x: number,
    y: number,
    w: number,
    h: number,
    entrance: number,
    bearing: number,
    position: number,
  ) {
    veil.visible = entrance < 1;
    common.entrance.value = entrance;
    // Give the reach a little more time, then accelerate out of contact.
    const t =
      chapter < 0.132
        ? chapter * (0.26 / 0.132)
        : Math.min(1, 0.26 + (chapter - 0.132) * (0.74 / 0.215));
    common.chapter.value = chapter;
    // Prepare the architecture while the miniature is on screen.
    if (!hall && chapter > 0.52) hall = makeHall(renderer, sites, refresh);
    // Back off the fill rate on devices that miss consecutive frames.
    const duration = clock - lastTime;
    lastTime = clock;
    slowFrames = duration > 0.029 ? slowFrames + 1 : 0;
    if (slowFrames > 12 && scale > 0.7) {
      scale *= 0.82;
      slowFrames = 0;
      width = 0;
    }
    if (width !== w || height !== h) {
      width = w;
      height = h;
      const ratio = w / h;
      const pixelRatio = Math.max(
        Math.min(1, Math.sqrt(2100000 / (w * h))),
        scale * Math.min(1.7, devicePixelRatio, Math.sqrt(2100000 / (w * h))),
      );
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(w, h, false);
      dirty = true;
      camera.aspect = ratio;
      pages.material.uniforms.aspect.value = ratio;
      camera.updateProjectionMatrix();
      const heroW = phone
        ? Math.max(0.46, ratio)
        : Math.max(Math.min(1.35, ratio * 1.28), ratio);
      const heroH = phone
        ? Math.min(1.4, (heroW * 1823) / 863)
        : Math.max(1, heroW / 1.777);
      const pin = phone ? 0.036 : 0.143;
      const dy = phone
        ? pin * (1 - heroH)
        : ratio > 2.05
          ? pin * (1 - heroH)
          : 0;
      common.contact.value = pin * heroH + dy;
      for (const m of layers.slice(1)) {
        m.material.uniforms.size.value.set(heroW, heroH);
        m.material.uniforms.offset.value.set(0, dy);
      }
      const benchW = Math.max(ratio, 1.777);
      layers[0].material.uniforms.size.value.set(benchW, benchW / 1.777);
      layers[0].material.uniforms.offset.value.set(
        phone ? (ratio - benchW) * 0.22 : 0,
        0,
      );
      dust.material.uniforms.ratio.value = ratio;
      dust.material.uniforms.resolution.value = pixelRatio;
    }
    // A gallery deep link can make the hall the very first rendered frame.
    if (!canvas.parentElement) host.append(canvas);
    if (hall && chapter > 0.69) {
      const aspect = w / h;
      const box = monitor(aspect, chapter);
      if (box.progress >= 1) {
        hall.draw(position, aspect);
        return;
      }
      const uniforms = pages.material.uniforms;
      uniforms.portal.value.set(box.x, box.y, box.w, box.h);
      uniforms.passage.value = box.progress;
      // Before the push the room is stationary. Reuse its image until either
      // the camera, the viewport or one of the streamed textures changes.
      if (dirty || box.progress > 0) {
        glass.setSize(canvas.width, canvas.height);
        renderer.setRenderTarget(glass);
        hall.draw(0, aspect, box);
        renderer.setRenderTarget(null);
        uniforms.room.value = glass.texture;
        dirty = box.progress > 0;
      }
    }
    common.progress.value = t;
    common.clock.value = clock;
    common.eye.value.set(
      x * 0.105 + Math.sin(clock * 0.49) * 0.034,
      -y * 0.078 + Math.cos(clock * 0.61) * 0.019,
    );
    layers[0].visible = t > 0.25 && chapter < 0.56;
    pages.visible = chapter > 0.385;
    dust.visible = chapter < 0.55;
    model.draw(chapter, clock, w / h, phone, x, y, bearing);
    layers[1].visible = layers[2].visible = layers[3].visible = t < 0.765;
    orbits.visible = t > 0.235 && t < 0.74;
    if (orbits.visible) {
      orbits.position.y = common.contact.value * (1 - ramp(t, 0.24, 0.56));
      orbits.scale.setScalar(
        0.015 + 1.2 * ramp(t, 0.23, 0.47) + 3.8 * ramp(t, 0.43, 0.75),
      );
      brass.opacity = 0.66 * ramp(t, 0.235, 0.32) * (1 - ramp(t, 0.46, 0.72));
      rings.forEach((m, i) => {
        m.rotation.x =
          (t - 0.31) * (i + 1) * 2.95 + 0.17 * Math.cos(clock * 0.6 + i);
        m.rotation.y = (t - 0.47) * (i - 1) * 6.4 + 0.26 * i;
        m.rotation.z = t * 3.3 + i + 0.04 * clock;
      });
    }
    points.setDrawRange(
      0,
      t > 0.24 && t < 0.81 ? count : Math.ceil(count * 0.043),
    );
    renderer.render(scene, camera);
  }
  return {
    draw,
    dispose() {
      canvas.removeEventListener("webglcontextlost", stop);
      canvas.remove();
      model.dispose();
      glass.dispose();
      hall?.dispose();
      for (const m of layers) m.material.dispose();
      for (const line of rings) line.geometry.dispose();
      for (const thing of [
        pages.geometry,
        pages.material,
        veil.material,
        paper,
        water,
        brass,
        plane,
        points,
        dust.material,
        hero,
        land,
        bench,
        cut,
        grain,
        renderer,
      ])
        thing.dispose();
    },
  };
}
