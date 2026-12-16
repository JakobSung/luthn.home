import { Camera, Geometry, Mesh, Program, Renderer, Texture, Transform } from "ogl";

const spinSpeed = (2 * Math.PI) / 26;
const floatSpeed = (2 * Math.PI) / 6.4;

// Unwrap each pair of faces onto the same cut stone. The ridge runs down
// the centre of the photograph; the widest cross-section is just above 1/2.
function crystalGeometry(gl: Renderer["gl"]) {
  const position: number[] = [];
  const normal: number[] = [];
  const uv: number[] = [];
  const radius = 0.46;
  const equator = [[-1, 0], [0, 1], [1, 0], [0, -1]];
  for (const pole of [1, -1]) {
    equator.forEach((a, i) => {
      const b = equator[(i + 1) % 4];
      position.push(0, pole, 0);
      uv.push(0.5, pole > 0 ? 0.01 : 0.99);
      for (const [x, z] of pole > 0 ? [a, b] : [b, a]) {
        position.push(x * radius, 0, z * radius);
        uv.push(0.5 + x * 0.486, 0.484);
      }
      for (let j = 0; j < 3; j++) {
        normal.push(a[0] + b[0], pole * radius, a[1] + b[1]);
      }
    });
  }
  return new Geometry(gl, {
    position: { size: 3, data: new Float32Array(position) },
    normal: { size: 3, data: new Float32Array(normal) },
    uv: { size: 2, data: new Float32Array(uv) },
  });
}

const vertex = `
  attribute vec3 position, normal;
  attribute vec2 uv;
  uniform mat4 modelViewMatrix, projectionMatrix;
  uniform mat3 normalMatrix;
  varying vec2 vUv;
  varying vec3 vNormal;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;

const fragment = `
  precision highp float;
  varying vec2 vUv;
  varying vec3 vNormal;
  uniform sampler2D stone;
  uniform float phase;
  void main() {
    vec3 surface = texture2D(stone, vUv).rgb;
    vec3 light = normalize(vec3(0.82, 0.48 + 0.22 * sin(phase), 1.0));
    float flash = pow(max(dot(vNormal, light), 0.0), 60.0);
    float rim = pow(1.0 - abs(vNormal.z), 3.0);
    vec3 gleam = vec3(0.52, 1.0, 0.91) * (0.23 * rim + 0.12 * flash);
    gl_FragColor = vec4(surface * (0.74 + 0.41 * vNormal.z) + gleam, 1.0);
  }`;

export function mountCrystal(button: HTMLButtonElement, image: HTMLImageElement) {
  const canvas = document.createElement("canvas");
  const options = { alpha: true, antialias: true, premultipliedAlpha: false, powerPreference: "low-power" } as const;
  if (!canvas.getContext("webgl2", options)) return;

  const renderer = new Renderer({ canvas, ...options, dpr: Math.min(devicePixelRatio, 2) });
  const { gl } = renderer;
  const camera = new Camera(gl, { left: -1.08, right: 1.08, top: 1.08, bottom: -1.08 });
  camera.position.z = 5;
  const texture = new Texture(gl, { image, flipY: false });
  const geometry = crystalGeometry(gl);
  const program = new Program(gl, {
    vertex, fragment, uniforms: { stone: { value: texture }, phase: { value: 0 } },
  });
  const scene = new Transform();
  const core = new Mesh(gl, { geometry, program });
  // Tilt in camera space so the rotating tip stays above the reflection.
  core.rotation.reorder("XYZ");
  scene.addChild(core);
  const shards = [
    [-0.57, 0.23, 0.015], [-0.47, -0.43, 0.05], [-0.35, -0.61, 0.022],
    [0.41, 0.5, 0.023], [0.54, 0.36, 0.051], [0.5, -0.31, 0.056],
    [0.6, -0.12, 0.012], [-0.52, -0.31, 0.01],
  ].map(([x, y, size], i) => {
    const mesh = new Mesh(gl, { geometry, program });
    mesh.scale.set(size);
    scene.addChild(mesh);
    const radius = 0.62 + (i % 3) * 0.045;
    const offset = Math.acos(x / radius) * (i % 2 ? 1 : -1);
    return { mesh, radius, offset, y };
  });

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false;
  let frame = 0;
  let last = 0;
  let time = 0;
  let yaw = 0;
  let target = 0;
  let tilt = 0;
  let pointer: { x: number; yaw: number } | null = null;
  let dragged = false;

  function draw(now: number) {
    frame = 0;
    if (!visible || document.hidden) return;
    const step = Math.min((now - last) / 1000, 0.1);
    last = now;
    if (!reduced.matches) {
      time += step;
      // The same easing drives both the drag and the return to free rotation.
      if (!pointer) target += step * spinSpeed;
    }
    yaw += (target - yaw) * (reduced.matches ? 1 : 1 - Math.exp(-step * 12));
    core.rotation.y = yaw;
    core.rotation.x = reduced.matches ? 0 : core.rotation.x + (tilt - core.rotation.x) * (1 - Math.exp(-step * 5));
    // The orthographic frame has 0.08 units of clearance above each tip.
    const lift = 0.062 * Math.sin(time * floatSpeed) + 0.009 * Math.sin(time * 1.63);
    core.position.y = lift;
    program.uniforms.phase.value = time * 0.72;
    shards.forEach(({ mesh, radius, offset, y }, i) => {
      const orbit = offset + time * (0.15 + i * 0.012);
      mesh.rotation.set(i * 0.81, time * 0.35 + yaw, i * 0.67 + time * 0.15);
      mesh.position.set(
        radius * Math.cos(orbit),
        y + lift * 0.5 + 0.07 * Math.sin(time * 0.65 + i),
        radius * Math.sin(orbit),
      );
    });
    renderer.render({ scene, camera });
    if (!canvas.isConnected) {
      button.appendChild(canvas);
      button.disabled = false;
    }
    if (!reduced.matches) frame = requestAnimationFrame(draw);
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  const resize = new ResizeObserver(() => {
    const size = button.clientHeight;
    renderer.setSize(size, size);
    schedule();
  });
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  });
  observer.observe(button);
  resize.observe(button);

  const events = new AbortController();
  const { signal } = events;
  document.addEventListener("visibilitychange", schedule, { signal });
  reduced.addEventListener("change", schedule, { signal });
  button.addEventListener("pointerdown", (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    button.setPointerCapture(e.pointerId);
    target = yaw;
    pointer = { x: e.clientX, yaw };
    dragged = false;
  }, { signal });
  button.addEventListener("pointermove", (e) => {
    if (!e.isPrimary) return;
    if (pointer) {
      const dx = e.clientX - pointer.x;
      dragged ||= Math.abs(dx) > 4;
      target = pointer.yaw + dx * 9 / button.clientHeight;
      schedule();
    }
    if (!reduced.matches) tilt = (e.offsetY / button.clientHeight - 0.5) * 0.24;
  }, { signal });
  button.addEventListener("pointerleave", () => { tilt = 0; }, { signal });
  button.addEventListener("lostpointercapture", () => { pointer = null; }, { signal });
  button.addEventListener("click", (e) => {
    if (dragged && e.detail) return;
    target += Math.PI / 2;
    schedule();
  }, { signal });
  button.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    target += e.key === "ArrowLeft" ? -Math.PI / 8 : Math.PI / 8;
    schedule();
  }, { signal });

  function dispose() {
    if (signal.aborted) return;
    events.abort();
    visible = false;
    observer.disconnect();
    resize.disconnect();
    cancelAnimationFrame(frame);
    geometry.remove();
    program.remove();
    gl.deleteTexture(texture.texture);
    canvas.remove();
    button.disabled = true;
  }
  canvas.addEventListener("webglcontextlost", dispose, { signal });
  return dispose;
}
