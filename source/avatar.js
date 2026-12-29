import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
const pin = document.querySelector("#intro .pin"),
  poster = pin.querySelector(".still");
const renderer = new T.WebGLRenderer({ antialias: true, alpha: true }),
  canvas = renderer.domElement;
canvas.id = "avatar";
canvas.setAttribute("aria-hidden", "true");
const scene = new T.Scene(),
  camera = new T.OrthographicCamera(-4, 4, 3, -3, 0.1, 60);
camera.position.set(0, 1.6, 16);
camera.lookAt(0, 0, 0);
const V = (...p) => new T.Vector3(...p);
function put(parent, obj, x = 0, y = 0, z = 0) {
  parent.add(obj);
  obj.position.set(x, y, z);
  return obj;
}
function group(parent, ...p) {
  return put(parent, new T.Group(), ...p);
}
const model = group(scene),
  body = group(model),
  head = group(body, 0, 1.12, 0);
const material = (color, roughness = 0.68, metalness = 0) =>
  new T.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    side: T.DoubleSide,
  });
const skin = material(0xcd8257),
  rose = material(0xb96648),
  hair = material(0x231817, 0.63),
  lock = material(0x332221, 0.61),
  beard = material(0x281c1d),
  black = material(0x171721),
  wine = material(0x801f38),
  lapel = material(0x9d3348),
  gold = material(0xffbb58, 0.3, 0.6),
  pupil = material(0x100b10, 0.2),
  white = material(0xffeee0),
  brown = material(0x643517, 0.35),
  glint = new T.MeshBasicMaterial({ color: 0xffffff });
const sphere = new T.SphereGeometry(1, 40, 28);
function mesh(parent, geo, m, ...pos) {
  return put(parent, new T.Mesh(geo, m), ...pos);
}
function ball(parent, m, x, y, z, w, h = w, d = w) {
  let o = mesh(parent, sphere, m, x, y, z);
  o.scale.set(w, h, d);
  return o;
}
function box(parent, m, x, y, z, w, h, d, r = 0.08) {
  return mesh(parent, new RoundedBoxGeometry(w, h, d, 4, r), m, x, y, z);
}
// Cross sections perpendicular to a spline taper hair, eyebrows and sleeves.
function stroke(parent, m, path, r, depth = 1) {
  const curve = new T.CatmullRomCurve3(path.map((p) => V(...p))),
    geo = new T.TubeGeometry(curve, 32, 1, 12, false),
    a = geo.attributes.position;
  for (let i = 0; i <= 32; i++) {
    const center = curve.getPointAt(i / 32),
      t = (i / 32) * (r.length - 1),
      j = Math.floor(t),
      rad = r[j] + ((r[j + 1] ?? r[j]) - r[j]) * (t - j);
    for (let k = i * 13; k < (i + 1) * 13; k++) {
      let v = V().fromBufferAttribute(a, k).sub(center).multiplyScalar(rad);
      v.z *= depth;
      v.add(center);
      a.setXYZ(k, v.x, v.y, v.z);
    }
  }
  geo.computeVertexNormals();
  return mesh(parent, geo, m);
}
// Smooth head silhouette, broad temples and a tapered chin.
function loft(parent, m, rows) {
  const geo = new T.BufferGeometry(),
    points = [],
    index = [];
  for (let j = 0; j < rows.length; j++) {
    let [y, w, d, z] = rows[j];
    for (let i = 0; i < 80; i++) {
      let a = (i * Math.PI) / 40,
        k = j * 80 + i,
        l = j * 80 + ((i + 1) % 80);
      points.push(w * Math.sin(a), y, d * Math.cos(a) + z);
      if (j) index.push(k - 80, l - 80, k, l - 80, l, k);
    }
  }
  geo.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return mesh(parent, geo, m);
}
loft(head, skin, [
  [-1, 0.33, 0.37, 0.24],
  [-0.83, 0.67, 0.6, 0.16],
  [-0.63, 0.86, 0.77, 0.09],
  [-0.34, 0.98, 0.9, 0.025],
  [0, 1, 0.95, 0],
  [0.38, 1.01, 0.96, -0.02],
  [0.66, 0.97, 0.9, -0.04],
  [0.92, 0.84, 0.78, -0.07],
  [1.1, 0.54, 0.55, -0.08],
  [1.2, 0, 0, 0],
]);
ball(head, hair, 0, 0.46, -0.26, 1.075, 0.94, 0.94);
ball(head, hair, -0.06, 0.957, 0.015, 1.04, 0.474, 0.9);
for (let s of [-1, 1]) {
  ball(head, skin, s * 1.005, -0.12, 0, 0.21, 0.32, 0.185);
  ball(head, rose, s * 1.065, -0.115, 0.149, 0.098, 0.187, 0.04);
  ball(head, skin, s * 1.03, -0.18, 0.174, 0.052, 0.098, 0.032);
  stroke(
    head,
    hair,
    [
      [s * 0.67, 0.95, 0.54],
      [s * 0.94, 0.66, 0.36],
      [s * 0.989, 0.31, 0.21],
      [s * 0.98, -0.18, 0.19],
    ],
    [0.25, 0.155, 0.083, 0.04],
  );
}
for (let i = 0; i < 8; i++) {
  let t = i / 7;
  stroke(
    head,
    i === 1 ? lock : hair,
    [
      [-1.03 + 0.15 * t, 0.5 + 0.5 * t, 0.18],
      [-0.84, 0.81 + 0.46 * t, 0.64 - 0.37 * t],
      [-0.29, 0.89 + 0.52 * t, 0.91 - 0.48 * t],
      [0.46, 1.1 + 0.29 * t, 0.78 - 0.53 * t],
      [0.83, 1.02, 0.45 - 0.3 * t],
      [1.02, 0.66, 0.18],
    ],
    [0.025, 0.151, 0.172, 0.159, 0.13, 0.012],
  );
}
stroke(
  head,
  lock,
  [
    [-0.81, 1, 0.62],
    [-0.43, 0.8, 0.939],
    [0.04, 0.844, 0.992],
    [0.57, 1.104, 0.743],
  ],
  [0.008, 0.061, 0.082, 0.035],
);
stroke(
  head,
  hair,
  [
    [0.51, 1.16, 0.68],
    [0.8, 0.95, 0.63],
    [0.91, 0.61, 0.52],
  ],
  [0.14, 0.084, 0.008],
);
const eyes = [],
  brows = [];
for (let s of [-1, 1]) {
  let eye = group(head, s * 0.407, 0.012, 0.856);
  eye.rotation.y = s * 0.32;
  eyes.push(eye);
  ball(eye, white, 0, 0, 0, 0.267, 0.196, 0.113);
  let iris = group(eye, 0, 0, 0.091);
  eye.userData.iris = iris;
  ball(iris, hair, 0, 0, 0, 0.15, 0.159, 0.049);
  ball(iris, brown, 0, 0, 0.018, 0.135, 0.143, 0.043);
  ball(iris, pupil, 0, 0.009, 0.047, 0.099, 0.116, 0.036);
  ball(iris, glint, -0.044, 0.068, 0.082, 0.034);
  ball(iris, glint, 0.048, -0.045, 0.078, 0.013);
  stroke(
    eye,
    hair,
    [
      [-0.265, 0, 0],
      [-0.16, 0.141, 0.032],
      [0, 0.182, 0.037],
      [0.16, 0.14, 0.032],
      [0.264, 0, 0],
    ],
    [0.006, 0.018, 0.024, 0.018, 0.006],
  );
  brows.push(
    stroke(
      head,
      hair,
      [
        [s * 0.147, 0.36, 0.936],
        [s * 0.38, 0.383, 0.893],
        [s * 0.59, 0.35, 0.775],
        [s * 0.765, 0.28, 0.612],
      ],
      [0.029, 0.07, 0.059, 0.009],
      0.7,
    ),
  );
}
ball(head, skin, 0, -0.132, 0.903, 0.119, 0.254, 0.126);
ball(head, skin, 0, -0.218, 1, 0.154, 0.118, 0.135);
for (let s of [-1, 1])
  ball(head, rose, s * 0.097, -0.29, 1.039, 0.038, 0.017, 0.038);
loft(head, beard, [
  [-1.157, 0, 0, 0.35],
  [-1.136, 0.3, 0.28, 0.35],
  [-1.06, 0.535, 0.478, 0.26],
  [-0.905, 0.738, 0.642, 0.16],
  [-0.71, 0.887, 0.76, 0.093],
  [-0.48, 0.974, 0.858, 0.03],
  [-0.32, 0.958, 0.85, 0.015],
]);
ball(head, skin, 0, -0.565, 0.864, 0.341, 0.165, 0.053);
stroke(
  head,
  rose,
  [
    [-0.274, -0.564, 0.895],
    [0, -0.662, 0.919],
    [0.274, -0.564, 0.895],
  ],
  [0.003, 0.058, 0.003],
);
stroke(
  head,
  hair,
  [
    [-0.273, -0.552, 0.905],
    [-0.145, -0.601, 0.924],
    [0, -0.612, 0.933],
    [0.149, -0.599, 0.924],
    [0.273, -0.552, 0.905],
  ],
  [0.006, 0.017, 0.019, 0.017, 0.006],
);
for (let s of [-1, 1]) {
  stroke(
    head,
    beard,
    [
      [s * 0.99, 0.13, 0.224],
      [s * 0.92, -0.346, 0.393],
      [s * 0.744, -0.639, 0.564],
      [s * 0.416, -0.869, 0.725],
      [0, -0.93, 0.708],
    ],
    [0.033, 0.105, 0.16, 0.137, 0.13],
  );
  stroke(
    head,
    beard,
    [
      [0, -0.419, 0.939],
      [s * 0.21, -0.444, 0.942],
      [s * 0.355, -0.531, 0.863],
      [s * 0.445, -0.762, 0.78],
    ],
    [0.057, 0.082, 0.079, 0.038],
  );
}
ball(body, skin, 0, -0.063, 0, 0.394, 0.665, 0.392);
box(body, black, 0, -1.41, -0.59, 2.61, 2.6, 0.44, 0.22);
loft(body, wine, [
  [-2.13, 1.18, 0.64, 0],
  [-1.5, 1.2, 0.702, 0],
  [-0.66, 1.34, 0.696, 0],
  [-0.434, 1.22, 0.627, 0],
  [-0.267, 0.87, 0.514, 0],
  [-0.165, 0.44, 0.4, 0],
]);
ball(body, black, 0, -1.23, 0.475, 0.578, 1.109, 0.301);
for (let s of [-1, 1]) {
  let collar = box(
    body,
    black,
    s * 0.352,
    -0.349,
    0.536,
    0.298,
    0.609,
    0.18,
    0.046,
  );
  collar.rotation.z = -s * 0.39;
  let fold = box(
    body,
    lapel,
    s * 0.402,
    -0.99,
    0.677,
    0.303,
    1.74,
    0.138,
    0.041,
  );
  fold.rotation.z = -s * 0.415;
  box(
    body,
    wine,
    s * 0.684,
    -0.479,
    0.638,
    0.43,
    0.5,
    0.116,
    0.046,
  ).rotation.z = -s * 0.69;
  stroke(
    body,
    wine,
    [
      [s * 1.008, -0.735, 0],
      [s * 1.273, -0.87, 0.12],
      [s * 1.482, -1.657, 0.46],
      [s * 1.302, -1.766, 0.976],
      [s * 0.857, -1.793, 1.37],
    ],
    [0.396, 0.415, 0.366, 0.339, 0.279],
  );
  ball(body, skin, s * 0.69, -1.803, 1.457, 0.341, 0.156, 0.268);
  for (let i = 0; i < 4; i++)
    ball(
      body,
      skin,
      s * (0.468 + i * 0.127),
      -1.86,
      1.667,
      0.077,
      0.083,
      0.222,
    );
}
ball(body, gold, -0.728, -0.584, 0.739, 0.056);
box(body, white, 0.947, -0.954, 0.59, 0.365, 0.12, 0.057, 0.024).rotation.z =
  0.13;
const desk = material(0xcf9265),
  metal = material(0x9093a0, 0.32, 0.49);
box(model, desk, 0, -2.14, 1, 23, 0.36, 4.6);
box(model, metal, 0.48, -1.912, 1.86, 2.83, 0.086, 1.38);
const lid = box(model, metal, 0.48, -1.245, 2.48, 2.66, 1.44, 0.104, 0.087);
lid.rotation.x = 0.147;
const badge = box(model, black, 0.48, -1.245, 2.558, 0.318, 0.318, 0.026, 0.04);
badge.rotation.z = 0.785;
ball(model, gold, 0.48, -1.245, 2.585, 0.068);
const mug = material(0xffe6c7);
mesh(
  model,
  new T.CylinderGeometry(0.28, 0.245, 0.602, 48),
  mug,
  -1.78,
  -1.649,
  1.93,
);
mesh(
  model,
  new T.TorusGeometry(0.185, 0.051, 12, 40),
  mug,
  -2.045,
  -1.642,
  1.93,
);
mesh(
  model,
  new T.TorusGeometry(0.271, 0.016, 12, 48),
  mug,
  -1.78,
  -1.349,
  1.93,
).rotation.x = Math.PI / 2;
mesh(
  model,
  new T.CylinderGeometry(0.254, 0.254, 0.005, 48),
  hair,
  -1.78,
  -1.346,
  1.93,
);
function shadow(x, z, w, d) {
  const el = document.createElement("canvas");
  el.width = el.height = 128;
  const ctx = el.getContext("2d"),
    g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "#481005a8");
  g.addColorStop(1, "#48100500");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  mesh(
    model,
    new T.PlaneGeometry(w, d),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(el),
      transparent: true,
      depthWrite: false,
    }),
    x,
    -1.954,
    z,
  ).rotation.x = -Math.PI / 2;
}
shadow(0.25, 1.64, 5.9, 3.1);
shadow(-1.78, 1.93, 1.31, 0.91);
scene.add(new T.HemisphereLight(0xfff6ea, 0xfcc5ab, 1.43));
put(scene, new T.DirectionalLight(0xfff1df, 2.02), -4, 6, 4);
put(scene, new T.DirectionalLight(0xffe2bf, 3.26), 3, 4, -3);
put(scene, new T.DirectionalLight(0xc5dbff, 0.67), 4, 2, 3);
let tx = 0,
  ty = 0.44,
  x = 0,
  y = 0.44,
  ex = 0,
  ey = 0.44,
  last = 0,
  frame = 0,
  timer,
  active = false,
  paused = false,
  next = 3100,
  clock = 0;
function draw(t) {
  frame = 0;
  const dt = Math.min(0.066, (t - last) / 1000);
  last = t;
  if (!paused) clock += dt * 1000;
  const follow = (a, b, k) => a + (b - a) * (1 - Math.exp(-k * dt));
  x = follow(x, tx, 7);
  y = follow(y, ty, 7);
  ex = follow(ex, tx, 19);
  ey = follow(ey, ty, 19);
  head.rotation.set(
    y * 0.319 + 0.015 * Math.sin(clock * 0.0021),
    x * 0.46,
    -x * 0.086 + 0.014 * Math.sin(clock * 0.0014),
    "YXZ",
  );
  body.position.y = 0.019 * Math.sin(clock * 0.002);
  body.rotation.y = x * 0.064;
  let progress = (clock - next) / 182;
  const blink =
    progress >= 0 && progress <= 1 ? Math.sin(progress * Math.PI) ** 2 : 0;
  if (progress > 1) next = clock + 2600 + Math.random() * 2600;
  eyes.forEach((eye, i) => {
    eye.scale.y = 1 - blink * 0.95;
    eye.userData.iris.position.set(
      0.051 * ex + (i ? -0.011 : 0.011),
      -0.034 * ey,
      0.084 - 0.017 * Math.abs(ex),
    );
    brows[i].position.y = -0.027 * ey;
  });
  renderer.render(scene, camera);
  if (active && !paused) frame = requestAnimationFrame(draw);
}
function sync() {
  paused = document.documentElement.classList.contains("static");
  active =
    !document.hidden &&
    Number(pin.style.getPropertyValue("--opening") || 1) > 0;
  canvas.hidden = !active;
  if (!active || paused) {
    cancelAnimationFrame(frame);
    frame = 0;
  }
  if (active && !frame) draw(performance.now());
}
function resize() {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  if (!w || !h) return;
  const height = Math.max(6.24, (4.85 * h) / w),
    width = (w * height) / h;
  camera.left = -width / 2;
  camera.right = width / 2;
  camera.top = height * 0.561;
  camera.bottom = -height * 0.439;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7, 1600 / w));
  renderer.setSize(w, h, false);
  sync();
}
function rest() {
  tx = 0;
  ty = 0.56;
}
function aim(e) {
  if (!active || paused) return;
  const r = canvas.getBoundingClientRect(),
    limit = (n) => Math.max(-1, Math.min(1, n));
  tx = limit((e.clientX - innerWidth / 2) / (innerWidth * 0.45));
  ty = limit(((e.clientY - r.top) / r.height - 0.35) * 2.55);
  clearTimeout(timer);
  timer = setTimeout(rest, e.pointerType === "touch" ? 1750 : 4200);
}
poster.after(canvas);
resize();
pin.classList.add("character");
new ResizeObserver(resize).observe(canvas);
new MutationObserver(sync).observe(document.documentElement, {
  attributes: true,
  attributeFilter: ["class"],
});
new MutationObserver(() => {
  if (active !== Number(pin.style.getPropertyValue("--opening")) > 0) sync();
}).observe(pin, { attributes: true, attributeFilter: ["style"] });
document.addEventListener("visibilitychange", sync);
for (const name of ["pointerdown", "pointermove"])
  pin.addEventListener(name, aim, { passive: true });
pin.addEventListener("pointerleave", (e) => {
  if (e.pointerType !== "touch") rest();
});
canvas.addEventListener("webglcontextlost", () => {
  active = false;
  cancelAnimationFrame(frame);
  pin.classList.remove("character");
  canvas.remove();
});
