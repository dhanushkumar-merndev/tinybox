import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

// Sculta works in millimetres. glTF hands us metres, with +Y up and +Z forward.
const exposures = [
  { name: "sunset", crop: [0, 0.327, 1, 0.6667] },
  { name: "friends", crop: [0.363, 0.49, 0.279, 0.223] },
  { name: "wedding", crop: [0.265, 0.33, 0.47, 0.376] },
];

type Pose = { x: number; y: number; z: number; roll: number; pitch: number; yaw: number };
const open: Pose[] = [
  { x: -.147, y: .175, z: .029, roll: .34, pitch: 1.29, yaw: -.12 },
  { x: -.06, y: .231, z: .034, roll: -.075, pitch: 1.17, yaw: .12 },
  { x: .023, y: .187, z: .087, roll: -.31, pitch: 1.08, yaw: -.16 },
];

function smooth(t: number) {
  const x = THREE.MathUtils.clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}
const mix = THREE.MathUtils.lerp;

function shadowTexture() {
  const tile = document.createElement("canvas");
  tile.width = tile.height = 256;
  const ctx = tile.getContext("2d")!;
  const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, "rgba(45,6,12,.72)");
  grad.addColorStop(.48, "rgba(60,13,11,.35)");
  grad.addColorStop(1, "rgba(88,40,29,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(tile);
}

export async function createGiftScene(canvas: HTMLCanvasElement) {
  const [model, ...images] = await Promise.all([
    new GLTFLoader().loadAsync("/models/gift-box.glb"),
    ...exposures.map(({ name }) => new THREE.TextureLoader().loadAsync(`/studio/${name}.webp`)),
  ]);
  const scene = new THREE.Scene();
  const get = (key: string) => {
    const part = model.scene.getObjectByName(key);
    if (!part) throw new Error("Missing Sculta part " + key);
    return part;
  };
  const base = get("Base");
  const lid = get("Lid");
  const bow = get("bow");
  const cards = exposures.map(({ crop }, index) => {
    const card = get("Print" + (index + 1));
    const texture = images[index];
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.offset.set(crop[0], crop[1]);
    texture.repeat.set(crop[2], crop[3]);
    texture.anisotropy = 4;
    const photo = new THREE.Mesh(
      new THREE.PlaneGeometry(.07, .07),
      new THREE.MeshBasicMaterial({ map: texture })
    );
    photo.rotation.x = -Math.PI / 2;
    photo.position.set(0, .00064, -.010);
    card.add(photo);
    return card;
  });
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .01, 4);
  const room = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(room, .025);
  scene.environment = env.texture;
  scene.environmentIntensity = .39;
  pmrem.dispose();
  room.dispose();

  model.scene.traverse(obj => {
    if (!(obj instanceof THREE.Mesh)) return;
    obj.castShadow = true;
    obj.receiveShadow = true;
    if (obj.material.name === "Champagne satin") {
      obj.material.metalness = .53;
      obj.material.roughness = .37;
      obj.material.color.set("#efc890");
    }
    if (obj.material.name === "Mulberry paper") {
      obj.material.color.set("#731633");
      obj.material.roughness = .62;
    }
  });
  // Soften each face away from the key light, with subtle uncoated paper grain.
  const touched = new Set<THREE.Material>();
  model.scene.traverse(part => {
    if (!(part instanceof THREE.Mesh) || !part.material.isMeshStandardMaterial || touched.has(part.material)) return;
    const material: THREE.MeshStandardMaterial = part.material;
    touched.add(material);
    const satin = material.name === "Champagne satin";
    material.customProgramCacheKey = () => satin ? "satin" : "paper";
    material.onBeforeCompile = shader => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `float grain = fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))) * 43758.5453);
        float studio = 0.5 + 0.62 * smoothstep(-0.15, 0.12, -vViewPosition.y + vViewPosition.x * 0.46);
        ${satin ? "studio += 0.32 + 0.23 * cos(vViewPosition.y * 69.0 - vViewPosition.x * 34.0);" : ""}
        outgoingLight *= studio * (0.965 + 0.07 * grain);
        #include <opaque_fragment>`
      );
    };
  });
  const key = new THREE.DirectionalLight(0xffedd8, 1.36);
  key.position.set(-.4, .66, .38);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -.31, right: .31, bottom: -.32, top: .32, near: .05, far: 1.6 });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.normalBias = .0007;
  key.shadow.bias = -.00015;
  key.shadow.radius = 3;
  const rim = new THREE.DirectionalLight(0xffdeb7, 1.32);
  rim.position.set(.34, .32, -.38);
  // Depth-tested light through the mouth of the box. The case, lid and
  // photographs occlude the haze before the much brighter camera flare.
  const glow = new THREE.PointLight(0xffbf68, 0, .36);
  const haze = new THREE.Mesh(new THREE.PlaneGeometry(.46, .34), new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { energy: { value: 0 }, time: { value: 0 } },
    vertexShader: `
      varying vec2 local;
      void main(){
        local = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 local;
      uniform float energy, time;
      void main(){
        vec2 p = local + vec2(0., .12);
        float theta = atan(p.x, max(.001, p.y));
        float bands = .57 + .22 * sin(17.*theta + time*1.9)
          + .13 * sin(36.*theta - time) + .08 * sin(63.*theta);
        float rays = bands * (1. - smoothstep(.16, .89, abs(theta)))
          * (1. - smoothstep(.012, .28, length(p))) * smoothstep(.0, .044, p.y);
        float core = exp(-length(p * vec2(11., 16.)) * 2.45);
        float edge = smoothstep(-.05, -.012, p.y);
        float power = (core * 2.5 + rays * .8) * energy;
        vec3 warm = mix(vec3(1., .43, .085), vec3(1., .99, .78), smoothstep(.0, 1.15, power));
        gl_FragColor = vec4(warm, edge * min(power, 1.));
        #include <colorspace_fragment>
      }`,
  }));
  haze.renderOrder = 2;
  const shadowMap = shadowTexture();
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(.44, .31),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: .55, map: shadowMap, depthWrite: false }));
  shade.rotation.x = -Math.PI / 2;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(.33, .30),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: .84, map: shadowMap, depthWrite: false }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -.0008;
  
  scene.add(key, rim, glow, haze, shade, floor, model.scene);

  const size = new THREE.Vector2();
  function resize(width: number, height: number) {
    renderer.setSize(width, height, false);
    renderer.getSize(size);
  }
  // The animation and the static artwork are rendered by the same pose function.
  function frame(seconds: number) {
    const lift = smooth((seconds - .61) / .59);
    const drift = smooth((seconds - .86) / 1.12);
    const settle = smooth((seconds - 1.25) / 1.5);
    const pullBack = smooth((seconds - .7) / 1.5);
    const angle = -.54 + .21 * smooth(seconds / 1.2) - .06 * settle;
    base.position.x = -.036 * settle;
    base.rotation.y = angle;
    shade.position.set(base.position.x + .033, -.0004, -.02);
    floor.position.x = base.position.x;
    for (const part of base.children) {
      if (part.name.startsWith("band_")) part.scale.y = 1 + .314 * lift;
    }
    lid.position.set(
      mix(base.position.x, .112, drift),
      .092 + .082 * lift + .103 * Math.sin(Math.PI * drift),
      -.081 * drift
    );
    lid.rotation.set(.18 * drift, mix(angle, .22, drift), -.4 * drift, "ZXY");
    const tension = Math.sin(smooth((seconds - .32) / .72) * Math.PI);
    bow.scale.set(1 + .04 * tension, 1 - .045 * tension, 1);
    cards.forEach((card, index) => {
      const pose = open[index];
      const rise = smooth((seconds - 1.05 - (2 - index) * .096) / .81);
      const fan = smooth((seconds - 1.36 - (2 - index) * .08) / .93);
      card.position.set(
        mix(base.position.x, pose.x, fan),
        mix(.066 + .001 * index, pose.y, rise) + .028 * Math.sin(Math.PI * fan),
        fan * pose.z
      );
      card.rotation.set(pose.pitch * fan, mix(angle, pose.yaw, fan), pose.roll * fan, "ZYX");
      card.scale.setScalar(1 + .17 * fan);
    });
    const charge = smooth((seconds - .78) / 1.28);
    const flare = smooth((seconds - 2.04) / .19);
    const energy = (.36 * smooth((seconds - .73) / .36) + .54 * charge + 2.9 * flare)
      * (1 - smooth((seconds - 2.36) / .36));
    glow.position.set(base.position.x, .099 + charge * .018, .012);
    glow.intensity = .081 * energy;
    haze.visible = energy > 0;
    haze.position.set(base.position.x, .227, .018);
    haze.material.uniforms.energy.value = energy;
    haze.material.uniforms.time.value = seconds;
    const aspect = size.width / size.height;
    // Frame the moving bow, including its high point halfway through the lift.
    const arc = Math.sin(Math.PI * drift);
    const height = Math.max(.345, .509 / aspect);
    const push = smooth((seconds - 1.97) / .34) * (1 - smooth((seconds - 2.38) / .42));
    const h = mix(Math.max(.238, .356 / aspect), height, pullBack) * (1 - .19 * push)
      + .024 * (1 - smooth(seconds / .77)) + .153 * arc + .098 * Math.sin(Math.PI * pullBack);
    const focusY = mix(.073, .129, pullBack) + .050 * arc + .031 * Math.sin(Math.PI * pullBack);
    camera.position.set(.004 * settle, focusY + mix(.45, .31, pullBack), 1);
    camera.lookAt(.004 * settle, focusY, 0);
    Object.assign(camera, { left: -h * aspect / 2, right: h * aspect / 2, top: h / 2, bottom: -h / 2 });
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }
  function dispose() {
    scene.traverse(obj => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        obj.material.dispose();
      }
    });
    images.forEach(image => image.dispose());
    shadowMap.dispose();
    key.shadow.dispose();
    env.dispose();
    renderer.dispose();
  }
  // Render-time only (scripts/render-gift.mjs): show one part so the hero can
  // animate the lid and each print separately. Hidden parts still cast their
  // shadows; the box writes depth so prints dipping into it stay clipped.
  const hiddenMaterial = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  const depthMaterial = new THREE.MeshBasicMaterial({ colorWrite: false });
  const originals = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();
  function isolate(part: "base" | "lid" | "print1" | "print2" | "print3" | null) {
    originals.forEach((material, mesh) => { mesh.material = material; });
    originals.clear();
    if (!part) return;
    const roots: THREE.Object3D[] = part === "base" ? [base, shade, floor]
      : part === "lid" ? [lid, bow] : [cards[+part.slice(5) - 1]];
    const keep = new Set<THREE.Object3D>();
    roots.forEach(root => root.traverse(obj => keep.add(obj)));
    const occluders = new Set<THREE.Object3D>();
    base.traverse(obj => occluders.add(obj));
    scene.traverse(obj => {
      if (!(obj instanceof THREE.Mesh) || keep.has(obj) || obj === haze) return;
      originals.set(obj, obj.material);
      obj.material = occluders.has(obj) ? depthMaterial : hiddenMaterial;
    });
  }
  return { frame, resize, dispose, isolate };
}
