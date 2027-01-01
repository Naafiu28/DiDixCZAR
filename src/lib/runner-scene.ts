// The 3D runner. Kept apart from React and loaded only when it is needed, because Three.js is large.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { KNITS, TABS } from "./shop.ts";
import type { Finish } from "./types.ts";

const FIXED: Record<string, { color: string; roughness: number; metalness?: number }> = {
  lining: { color: "#3a3d38", roughness: 0.95 }, eyelet: { color: "#8b8b88", roughness: 0.35, metalness: 1 }, lace: { color: "#f2f0ea", roughness: 0.85 },
  mid: { color: "#e9e7df", roughness: 0.55 }, out: { color: "#2a2c28", roughness: 0.6 },
};
const REST = THREE.MathUtils.degToRad(-38);

export interface RunnerScene {
  paint(finish: Finish): void;
  turn(radians: number): void;
  resize(): void;
  dispose(): void;
}

export async function createRunner(canvas: HTMLCanvasElement, model: string, finish: Finish, still: boolean): Promise<RunnerScene> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 60);
  const studio = new THREE.PMREMGenerator(renderer);
  scene.environment = studio.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  const key = new THREE.DirectionalLight(0xffffff, 2.5);
  key.position.set(-3, 7, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 9;
  key.shadow.blurSamples = 20;
  key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 16 });
  const rim = new THREE.DirectionalLight(0xffffff, 1.5);
  rim.position.set(5, 3, -5);
  scene.add(key, rim);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: 0.34 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;

  // The upper's picture is a mask: red is knit, green the overlay, blue the tab. These three colours are mixed in on the graphics card.
  const now = { knit: new THREE.Color(), overlay: new THREE.Color(), tab: new THREE.Color() };
  const goal = { knit: new THREE.Color(), overlay: new THREE.Color(), tab: new THREE.Color() };
  const aim = (f: Finish) => { goal.knit.set(KNITS[f.knit][0]); goal.overlay.set(KNITS[f.knit][1]); goal.tab.set(TABS[f.tab]); };
  aim(finish);
  for (const part of ["knit", "overlay", "tab"] as const) now[part].copy(goal[part]);

  const shoe = (await new GLTFLoader().loadAsync(model)).scene;
  shoe.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    object.castShadow = object.receiveShadow = true;
    const from = object.material as THREE.MeshStandardMaterial;
    if (from.name.startsWith("upper")) {
      const mask = from.map!;
      mask.colorSpace = THREE.NoColorSpace;
      mask.anisotropy = 4;
      const upper = new THREE.MeshStandardMaterial({ map: mask, bumpMap: from.emissiveMap, bumpScale: 2.5, roughness: 0.82 });
      upper.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, { uKnit: { value: now.knit }, uOverlay: { value: now.overlay }, uTab: { value: now.tab } });
        shader.fragmentShader = `uniform vec3 uKnit; uniform vec3 uOverlay; uniform vec3 uTab;\n${shader.fragmentShader.replace("#include <map_fragment>", "vec3 part = texture2D(map, vMapUv).rgb; diffuseColor.rgb = part.r * uKnit + part.g * uOverlay + part.b * uTab;")}`;
      };
      object.material = upper;
    } else {
      const fixed = FIXED[from.name];
      const material = new THREE.MeshStandardMaterial(fixed ?? { roughness: 0.9 });
      if (!fixed) material.color = from.name === "tab" ? now.tab : now.knit; // shared, so they follow the knit without extra work
      object.material = material;
    }
  });
  const left = shoe.clone();
  shoe.position.set(0.15, 0, 0.62);
  shoe.rotation.y = THREE.MathUtils.degToRad(-8);
  left.position.set(-0.15, 0, -0.62);
  left.scale.z *= -1;
  left.rotation.y = THREE.MathUtils.degToRad(6);
  const pair = new THREE.Group();
  pair.add(shoe, left, floor);
  pair.position.y = -0.55;
  scene.add(pair);

  let yaw = still ? REST : REST - 1.9;
  let want = REST;
  let frame = 0;
  function draw() {
    frame = 0;
    let moving = false;
    yaw += (want - yaw) * (still ? 1 : 0.09);
    if (Math.abs(want - yaw) > 0.0008) moving = true; else yaw = want;
    for (const part of ["knit", "overlay", "tab"] as const) {
      now[part].lerp(goal[part], still ? 1 : 0.14);
      if (Math.abs(now[part].r - goal[part].r) + Math.abs(now[part].g - goal[part].g) + Math.abs(now[part].b - goal[part].b) > 0.002) moving = true;
    }
    pair.rotation.y = yaw;
    renderer.render(scene, camera);
    if (moving) ask();
  }
  const ask = () => { if (!frame) frame = requestAnimationFrame(draw); }; // draws only while something changes

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas.parentElement!;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const room = Math.max(7.2, 10.6 / camera.aspect); // steps back on narrow screens so the pair always fits
    camera.position.set(0, room * 0.2, room);
    camera.lookAt(0, 0.05, 0);
    camera.updateProjectionMatrix();
    ask();
  }
  resize();

  return {
    paint(f) { aim(f); ask(); },
    turn(radians) { want += radians; ask(); },
    resize,
    dispose() {
      cancelAnimationFrame(frame);
      scene.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); } });
      studio.dispose();
      renderer.dispose();
    },
  };
}
