"use client";
import { diag } from "./diag";
import { useGLTF } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Q, ease, remap } from "./beats";
import { progress } from "./progress";
import { pointer, bindPointer } from "./pointer";
import { MODEL_VERSION, PHONE } from "./Statue";

const TEMPLE = `/models/temple${PHONE ? "-m" : ""}.glb?v=${MODEL_VERSION}`;
const DRACO = "/draco/";

/**
 * During the work the hand steps out of the way: smaller, down in the bottom left corner, turned so the palm and
 * the temple reach to the right, and still. It only turns when the pointer moves over it, following the pointer
 * a little, and settles back when the pointer leaves.
 */
const REST_YAW = 2.45;    // Jack's pose: the steps up the left of the arm, the palm and the temple reaching right
const WORK = { x: -3.35, y: -0.95, scale: 1 };  // tucked into the bottom left corner, full size
const HOVER_YAW = 0.55;    // radians either side of rest at the edges of the model
const HOVER_TILT = 0.08;

/** shortest signed turn from a to b */
function turnTo(a: number, b: number) {
  const d = (b - a) % (Math.PI * 2);
  return d > Math.PI ? d - Math.PI * 2 : d < -Math.PI ? d + Math.PI * 2 : d;
}

/** The hand holding the temple. Rises out of the dust where the pillar stood and holds, turning slowly. */
export function Temple({ frozen = false }: { frozen?: boolean }) {
  const gltf = useGLTF(TEMPLE, DRACO);
  useEffect(() => { diag("temple loaded"); bindPointer(); }, []);
  const group = useRef<THREE.Group>(null);
  const clock = useRef(0);
  const look = useRef({ x: 0, y: 0 });
  const box = useMemo(() => new THREE.Box3(), []);
  const corner = useMemo(() => new THREE.Vector3(), []);
  const rect = useRef({ x0: 0, x1: 0, y0: 0, y1: 0, frame: 0 });
  const scene = useMemo(() => {
    const s = gltf.scene;
    s.traverse((o) => { if ((o as THREE.Mesh).isMesh) { (o as THREE.Mesh).castShadow = true; (o as THREE.Mesh).receiveShadow = true; } });
    return s;
  }, [gltf.scene]);

  const size = useThree((st) => st.size);
  useFrame(({ camera }, dt) => {
    const g = group.current;
    if (!g) return;
    if (!frozen) clock.current += Math.min(dt, 0.05);
    const rise = ease.out(remap(progress.q, Q.hand[0], Q.hand[1]));
    g.visible = rise > 0;
    // on a phone the work cards run full width, so the temple only steps a little left and shows above them
    const wide = size.width / size.height > 1.2;
    const work = ease.inOut(remap(progress.q, Q.work[0] - 0.03, Q.work[0] + 0.05));
    const to = wide ? WORK : { x: -0.45, y: 0, scale: 1 };
    g.position.x = THREE.MathUtils.lerp(0, to.x, work);
    g.position.y = THREE.MathUtils.lerp(-5.2, 0, rise) + to.y * work;
    g.scale.setScalar(1.2 * THREE.MathUtils.lerp(1, to.scale, work));

    // where the model sits on screen, in pointer units (-1..1, y up), refreshed a few times a second
    const r = rect.current;
    if (work > 0 && r.frame++ % 6 === 0) {
      box.setFromObject(g);
      r.x0 = r.y0 = Infinity; r.x1 = r.y1 = -Infinity;
      for (let i = 0; i < 8; i++) {
        corner.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(camera);
        r.x0 = Math.min(r.x0, corner.x); r.x1 = Math.max(r.x1, corner.x);
        r.y0 = Math.min(r.y0, corner.y); r.y1 = Math.max(r.y1, corner.y);
      }
    }
    const over = work > 0.9 && pointer.active && pointer.x > r.x0 && pointer.x < r.x1 && pointer.y > r.y0 && pointer.y < r.y1;
    const tx = over ? ((pointer.x - (r.x0 + r.x1) / 2) / ((r.x1 - r.x0) / 2)) : 0;
    const ty = over ? ((pointer.y - (r.y0 + r.y1) / 2) / ((r.y1 - r.y0) / 2)) : 0;
    const k = 1 - Math.exp(-Math.min(dt, 0.05) * (over ? 5 : 2.5));  // follow briskly, settle back slowly
    look.current.x += (tx - look.current.x) * k;
    look.current.y += (ty - look.current.y) * k;

    // clockwise seen from above, steady, until the work: then it turns the short way to its rest and holds
    const turning = -0.35 + clock.current * 0.16;
    const rest = REST_YAW + look.current.x * HOVER_YAW;
    g.rotation.y = turning + turnTo(turning, rest) * work;
    g.rotation.x = -look.current.y * HOVER_TILT * work;
  });

  return (
    <group ref={group} visible={false} scale={1.2}>
      <primitive object={scene} />
    </group>
  );
}

useGLTF.preload(TEMPLE, DRACO);
