import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
const canvas = document.querySelector("#stage"),
  scene = new T.Scene(),
  cam = new T.PerspectiveCamera(34, 1, 0.04, 45);
const renderer = new T.WebGLRenderer({
  canvas,
  alpha: true,
  antialias: true,
  powerPreference: "low-power",
});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
const V = T.Vector3,
  PI = Math.PI;
function add(parent, o, x, y, z) {
  parent.add(o);
  o.position.set(x, y, z);
  return o;
}
function group(p, x = 0, y = 0, z = 0) {
  return add(p, new T.Group(), x, y, z);
}
const mats = new Map();
function mesh(p, g, c, x, y, z) {
  if (!mats.has(c))
    mats.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.68 }));
  const m = add(p, new T.Mesh(g, mats.get(c)), x, y, z);
  m.castShadow = m.receiveShadow = true;
  return m;
}
const sphere = new T.SphereGeometry(1, 28, 20);
function ball(p, c, x, y, z, a, b = a, d = a) {
  const m = mesh(p, sphere, c, x, y, z);
  m.scale.set(a, b, d);
  return m;
}
function box(p, c, x, y, z, a, b, d, r = 0.04) {
  return mesh(p, new RoundedBoxGeometry(a, b, d, 3, r), c, x, y, z);
}
function cyl(p, c, x, y, z, r, h, r2 = r) {
  return mesh(p, new T.CylinderGeometry(r, r2, h, 48), c, x, y, z);
}
function line(p, c, r, ...points) {
  return mesh(
    p,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(points.map((a) => new V(...a))),
      18,
      r,
      9,
    ),
    c,
    0,
    0,
    0,
  );
}
function ring(p, c, x, y, z, r, w) {
  return mesh(p, new T.TorusGeometry(r, w, 10, 48), c, x, y, z);
}
function label(p, w, h, x, y, z, bg, draw) {
  const e = document.createElement("canvas");
  e.width = 1024;
  e.height = (1024 * h) / w;
  const ctx = e.getContext("2d");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, e.height);
  draw(ctx);
  const map = new T.CanvasTexture(e);
  map.colorSpace = T.SRGBColorSpace;
  return add(
    p,
    new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map, transparent: true }),
    ),
    x,
    y,
    z,
  );
}
const hair = 0x241b20,
  skin = 0xc78357,
  black = 0x211f24,
  hood = 0x732e31,
  cream = 0xfff2db,
  red = 0xdf471c;
scene.add(new T.HemisphereLight(0xfff7ef, 0xffdfcf, 1.72));
const key = add(scene, new T.DirectionalLight(0xfff5eb, 2.5), 4, 7, 4);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
Object.assign(key.shadow.camera, {
  left: -4,
  right: 4,
  top: 4,
  bottom: -4,
  near: 0.5,
  far: 16,
});
key.shadow.normalBias = 0.012;
key.shadow.bias = -0.00025;
add(scene, new T.DirectionalLight(0xffdbbf, 2.1), -3, 5, -4);
const desk = group(scene);
box(desk, 0xe2b78a, 0, -0.105, 0.55, 5.35, 0.21, 2.34, 0.095);
for (const s of [-1, 1])
  for (const j of [-1, 1])
    cyl(
      desk,
      0xc59669,
      s * 2.16,
      -1.4,
      0.55 + j * 0.76,
      0.12,
      2.5,
      0.085,
    ).rotation.z = s * 0.06;
box(scene, 0x454045, 0, 0.3, -0.88, 1.76, 2.4, 0.35, 0.17);
const person = group(scene, 0, 0, -0.26);
ball(person, hood, 0, 0.48, 0, 0.89, 0.97, 0.56);
ball(person, 0x572328, 0, 1.15, -0.2, 0.78, 0.32, 0.59);
ball(person, skin, 0, 1.36, 0.03, 0.36, 0.48, 0.36);
const head = group(person, 0, 2.12, 0.06);
ball(head, hair, 0, 0.08, -0.1, 0.898, 0.99, 0.84);
box(head, skin, 0, 0.015, 0.105, 1.59, 1.61, 1.53, 0.69);
ball(head, 0x322326, 0, -0.413, 0.17, 0.775, 0.586, 0.757);
ball(head, skin, 0, -0.031, 0.215, 0.797, 0.708, 0.728);
const eyes = [],
  hands = [];
for (const s of [-1, 1]) {
  ball(head, skin, 0.794 * s, -0.16, 0.07, 0.185, 0.24, 0.155);
  ball(head, 0xae5a40, 0.842 * s, -0.15, 0.195, 0.087, 0.136, 0.045);
  ball(head, hair, s * 0.77, 0.215, 0, 0.112, 0.39, 0.405);
  const eye = group(head, s * 0.317, 0.016, 0.896);
  eye.rotation.y = s * 0.27;
  ball(eye, 0x22171b, 0, 0, 0, 0.067, 0.093, 0.046);
  ball(eye, 0xffffff, 0.016, 0.033, 0.044, 0.015);
  eyes.push(eye);
  const lens = ring(head, black, s * 0.342, 0.015, 0.941, 0.262, 0.023);
  lens.rotation.y = s * 0.22;
  lens.scale.y = 0.89;
  line(
    head,
    black,
    0.019,
    [s * 0.59, 0.03, 0.88],
    [s * 0.78, 0.05, 0.48],
    [s * 0.85, 0.01, 0.02],
  );
  line(
    head,
    hair,
    0.043,
    [s * 0.144, 0.294, 0.882],
    [s * 0.32, 0.325, 0.837],
    [s * 0.496, 0.266, 0.76],
  );
  ball(head, hair, s * 0.111, -0.345, 0.898, 0.16, 0.061, 0.048).rotation.z =
    -s * 0.26;
  const arm = group(person, s * 0.635, 0.91, 0);
  line(
    arm,
    hood,
    0.246,
    [0, 0, 0],
    [s * 0.29, -0.59, 0.26],
    [s * 0.226, -0.69, 0.56],
    [s * 0.012, -0.68, 0.94],
  );
  ball(arm, 0x591d29, 0, -0.69, 0.94, 0.216, 0.19, 0.13);
  const hand = group(arm, -s * 0.085, -0.72, 1.064);
  hands.push(hand);
  ball(hand, skin, 0, 0, 0, 0.213, 0.112, 0.163);
  for (let k = 0; k < 4; k++)
    ball(
      hand,
      skin,
      s * (k - 1.5) * 0.086,
      -0.036,
      0.117,
      0.054,
      0.058,
      0.135 - Math.abs(k - 1) * 0.013,
    );
  line(
    person,
    cream,
    0.016,
    [s * 0.29, 1.174, 0.293],
    [s * 0.198, 1, 0.43],
    [s * 0.2, 0.65, 0.56],
  );
  ball(person, cream, s * 0.2, 0.65, 0.56, 0.025, 0.048, 0.025);
}
line(
  head,
  black,
  0.021,
  [-0.096, 0.028, 0.982],
  [0, 0.061, 1],
  [0.096, 0.028, 0.982],
);
ball(head, 0xd48b5e, 0, -0.17, 0.95, 0.12, 0.096, 0.117);
line(
  head,
  0x4a221f,
  0.02,
  [-0.16, -0.44, 0.894],
  [0, -0.489, 0.91],
  [0.16, -0.44, 0.894],
);
for (let k = 0; k < 7; k++) {
  const x = (k - 3) * 0.208;
  ball(
    head,
    hair,
    x,
    0.73 - 0.46 * x * x,
    0.38,
    0.31,
    0.339 + 0.07 * Math.cos(k),
    0.436,
  ).rotation.z = -0.42;
}
ball(head, hair, -0.15, 0.927, 0.217, 0.68, 0.338, 0.61).rotation.z = -0.21;
ball(head, hair, -0.355, 0.85, 0.586, 0.494, 0.216, 0.293).rotation.z = 0.26;
const pc = group(scene, 0, 0, 0.98);
box(pc, 0x98351c, 0, 0.054, 0, 1.98, 0.088, 1.14);
box(pc, 0x28252a, 0, 0.104, 0.093, 1.84, 0.017, 0.695);
for (let k = 0; k < 5; k++)
  for (let j = 0; j < 13; j++)
    box(
      pc,
      0x504b4a,
      (j - 6) * 0.136,
      0.12,
      k * 0.124 - 0.17,
      0.121,
      0.02,
      0.104,
      0.008,
    );
const lid = group(pc, 0, 0.088, 0.536);
lid.rotation.x = 0.19;
box(lid, red, 0, 0.608, 0, 2.02, 1.24, 0.073, 0.06);
label(lid, 0.71, 0.37, 0, 0.61, 0.038, "transparent", (c) => {
  c.fillStyle = "#fff3de";
  c.font = "bold 350px monospace";
  c.textAlign = "center";
  c.fillText("</>", 512, 380);
});
box(lid, black, 0, 0.608, -0.038, 1.986, 1.205, 0.018, 0.04);
const display = label(lid, 1.91, 1.117, 0, 0.606, -0.049, "#191818", (c) => {
  c.fillStyle = "#ff6841";
  c.font = "24px monospace";
  c.fillText("●  ●  ●       jaymin / studio", 55, 60);
  c.fillStyle = "#fff8ee";
  c.font = "bold 92px Arial";
  c.fillText("Hello, world.", 60, 232);
  c.font = "36px monospace";
  [
    "const engineer = {",
    '  name: "Jaymin Patel",',
    '  focus: ["AI", "web", "mobile"]',
    "}",
  ].forEach((l, i) => {
    c.fillStyle = i === 1 ? "#ff906f" : "#ece2d5";
    c.fillText(l, 64, 337 + i * 55);
  });
});
display.rotation.y = PI;
const mug = group(scene, 1.51, 0, 0.96);
cyl(mug, cream, 0, 0.25, 0, 0.221, 0.475, 0.197);
cyl(mug, 0x462720, 0, 0.49, 0, 0.195, 0.008);
ring(mug, cream, 0, 0.494, 0, 0.21, 0.018).rotation.x = PI / 2;
ring(mug, cream, 0.221, 0.263, 0, 0.133, 0.038);
const plant = group(scene, -1.755, 0, 0.79);
cyl(plant, 0xe6d6be, 0, 0.243, 0, 0.306, 0.48, 0.22);
cyl(plant, 0x5b4131, 0, 0.484, 0, 0.272, 0.01);
for (let i = 0; i < 17; i++) {
  const a = i * 2.4,
    r = 0.08 + i * 0.012;
  const leaf = ball(
    plant,
    [0x3d6a47, 0x6c9155, 0x517f50][i % 3],
    r * Math.sin(a),
    0.69 + (17 - i) * 0.012,
    r * Math.cos(a),
    0.095,
    0.26 + (17 - i) * 0.015,
    0.087,
  );
  leaf.rotation.set(Math.cos(a) * r * 3.6, 0, -Math.sin(a) * r * 3.6);
}
for (let i = 0; i < 2; i++)
  ball(scene, black, (i ? 1 : -1) * 0.425, -0.87, -0.03, 0.37, 0.44, 0.88);
const reduce = matchMedia("(prefers-reduced-motion: reduce)"),
  hero = document.querySelector("#intro"),
  clamp = (x) => Math.max(0, Math.min(1, x)),
  ease = (x) => x * x * (3 - 2 * x);
let mx = 0,
  my = 0,
  previous = -100,
  progress = -1,
  angle = 0;
onpointermove = (e) => {
  mx = e.clientX / innerWidth - 0.5;
  my = e.clientY / innerHeight - 0.5;
};
function resize() {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  renderer.setSize(w, h, false);
  cam.aspect = w / h;
  cam.updateProjectionMatrix();
  previous = -100;
  progress = -1;
}
resize();
addEventListener("resize", resize);
function frame(now) {
  requestAnimationFrame(frame);
  if (
    document.hidden ||
    hero.getBoundingClientRect().bottom < 0 ||
    document.querySelector("dialog[open]")
  )
    return;
  const p = document.documentElement.classList.contains("static")
    ? 0
    : clamp(scrollY / Math.max(1, hero.offsetHeight - innerHeight));
  if (
    (document.documentElement.classList.contains("static") &&
      progress === 0 &&
      previous === -200) ||
    (now - previous < 32 && p === progress)
  )
    return;
  previous = document.documentElement.classList.contains("static") ? -200 : now;
  progress = p;
  const t = document.documentElement.classList.contains("static")
    ? 2
    : now / 1000;
  const spin = ease(clamp(p / 0.92)),
    zoom = ease(clamp((p - 0.51) / 0.46)),
    mobile = cam.aspect < 0.98;
  angle += (mx * 0.155 - angle) * 0.05;
  const a = 0.16 + spin * 2.98159 + angle * (1 - spin),
    d =
      (mobile
        ? Math.max(7.8, 6.94 / cam.aspect)
        : Math.max(9.15, 13.7 / cam.aspect)) *
        (1 - zoom) +
      1.02 * zoom;
  const z = 0.24 + 1.36 * ease(clamp((p - 0.34) / 0.4)),
    y = (mobile ? 1.3 : 1.48) - 0.78 * zoom;
  person.visible = p < 0.84;
  cam.position.set(
    Math.sin(a) * d + 1.22 * Math.sin(PI * zoom),
    2.66 + spin * 0.8 - zoom * 2.57 + my * 0.15 * (1 - spin),
    z + Math.cos(a) * d,
  );
  cam.lookAt(0, y, z);
  head.rotation.x =
    0.176 +
    0.032 * Math.sin(2 * t) -
    0.172 * Math.pow(Math.max(0, Math.cos(0.96 * t)), 6);
  head.rotation.y = 0.1 + 0.092 * Math.sin(t) + angle * 2;
  eyes.forEach(
    (e) => (e.scale.y = Math.abs((t % 4.2) - 3.8) < 0.075 ? 0.065 : 1),
  );
  hands.forEach((h, i) => {
    h.position.y = -0.72 + 0.026 * Math.sin(15 * t + PI * i);
    h.rotation.x = 0.123 * Math.sin(17 * t + PI * i);
  });
  person.position.y = 0.009 * Math.sin(t * 2);
  renderer.render(scene, cam);
  canvas.classList.add("ready");
}
requestAnimationFrame(frame);
