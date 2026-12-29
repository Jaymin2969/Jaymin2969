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
camera.position.set(0, 3.15, 16);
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
  head = group(body, 0, 1.076, 0);
const material = (color, roughness = 0.68, metalness = 0) =>
  new T.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    side: T.DoubleSide,
  });
const skin = material(0xde9369),
  rose = material(0xb96648),
  hair = material(0x231817, 0.63),
  lock = material(0x332221, 0.61),
  beard = material(0x281c1d),
  black = material(0x191822),
  wine = material(0x681c30),
  lapel = material(0x862740),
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
// The eye span and nose-to-chin distances are normalized against the portrait.
const faceRows = new T.CatmullRomCurve3(
  [
    [-1.24, 0.001, 0.01, 0.31],
    [-1.19, 0.35, 0.39, 0.295],
    [-1.07, 0.61, 0.57, 0.226],
    [-0.88, 0.784, 0.688, 0.154],
    [-0.59, 0.91, 0.808, 0.096],
    [-0.32, 0.97, 0.9, 0.032],
    [0, 0.988, 0.947, 0],
    [0.34, 1, 0.955, -0.01],
    [0.69, 0.96, 0.91, -0.044],
    [1, 0.77, 0.77, -0.08],
    [1.22, 0.01, 0.01, -0.08],
  ].map(([y, x, z]) => V(x, y, z)),
);
const offsets = [
  0.31, 0.295, 0.226, 0.154, 0.096, 0.032, 0, -0.01, -0.044, -0.08, -0.08,
];
const faceGeo = new T.PlaneGeometry(1, 1, 256, 192),
  pos = faceGeo.attributes.position,
  colors = [];
const bell = (a, w) => Math.exp(-((a / w) ** 2));
const tone = new T.Color(0xe4a07b),
  warm = new T.Color(0xb75544),
  stubble = new T.Color(0x251b1e);
for (let i = 0; i < pos.count; i++) {
  const a = pos.getX(i) * 2 * Math.PI,
    t = pos.getY(i) + 0.5,
    section = faceRows.getPoint(t);
  const x = section.x * Math.sin(a),
    y = section.y,
    u = Math.abs(x),
    f = Math.cos(a);
  const q = t * 10,
    j = Math.min(9, Math.floor(q));
  let z = f * section.z + T.MathUtils.lerp(offsets[j], offsets[j + 1], q - j);
  let cheek = bell(u - 0.53, 0.32) * bell(y + 0.23, 0.22),
    socket = bell(u - 0.395, 0.245) * bell(y, 0.145);
  if (f > 0) {
    z +=
      Math.min(1, f * 3) *
      (0.062 * cheek -
        0.065 * socket +
        0.056 * bell(u - 0.4, 0.32) * bell(y - 0.218, 0.11) +
        0.154 * bell(x, 0.128) * bell(y + 0.172, 0.384) +
        0.224 * bell(x, 0.154) * bell(y + 0.437, 0.131) +
        0.109 * bell(u - 0.147, 0.082) * bell(y + 0.463, 0.091) +
        0.144 * bell(x, 0.422) * bell(y + 0.731, 0.17));
  }
  const line =
    -0.801 +
    0.438 * Math.pow(u, 1.35) +
    0.245 * Math.pow(u, 9) -
    0.105 * bell(x, 0.26);
  let shade = T.MathUtils.smoothstep(
    line - y + 0.022 * Math.sin(302 * x + 31 * y) * Math.sin(231 * y),
    -0.124,
    0.028,
  );
  if (f < 0.08)
    shade = Math.max(shade, 1 - T.MathUtils.smoothstep(y, -0.65, -0.29));
  const col = tone
    .clone()
    .lerp(
      warm,
      0.29 * cheek +
        0.35 * socket +
        0.21 * bell(x, 0.215) * bell(y + 0.417, 0.116),
    );
  col
    .lerp(stubble, shade)
    .multiplyScalar(
      (1 - 0.17 * socket) * (1 + shade * 0.23 * Math.sin(i * 123.23)),
    );
  colors.push(col.r, col.g, col.b);
  pos.setXYZ(i, x, y, z);
}
faceGeo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
faceGeo.computeVertexNormals();
mesh(
  head,
  faceGeo,
  new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.78 }),
);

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
      [s * 0.67, 0.89, 0.59],
      [s * 0.94, 0.66, 0.36],
      [s * 0.979, 0.31, 0.21],
      [s * 0.98, -0.18, 0.19],
    ],
    [0.26, 0.155, 0.083, 0.04],
  );
}
for (let i = 0; i < 8; i++) {
  let t = i / 7;
  stroke(
    head,
    i === 1 ? lock : hair,
    [
      [-1.03 + 0.15 * t, 0.5 + 0.5 * t, 0.18],
      [-0.84, 0.757 + 0.428 * t, 0.64 - 0.37 * t],
      [-0.29, 0.815 + 0.516 * t, 0.91 - 0.48 * t],
      [0.46, 1.032 + 0.287 * t, 0.78 - 0.53 * t],
      [0.78, 0.94, 0.52 - 0.3 * t],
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
for (let i = 0; i < 4; i++) {
  const k = i * 0.025;
  stroke(
    head,
    i === 2 ? lock : hair,
    [
      [0.77, 0.803, 0.632],
      [0.492, 0.698 + k, 0.87],
      [-0.052, 0.612 + k, 0.941],
      [-0.427, 0.586 + k, 0.854],
    ],
    [0.044, 0.036, 0.022, 0.001],
  );
}
const eyes = [],
  brows = [];
for (const s of [-1, 1]) {
  const eye = group(head, s * 0.393, 0.004, 0.85);
  eye.rotation.y = s * 0.36;
  eyes.push(eye);
  const lens = new T.SphereGeometry(1, 48, 32),
    points = lens.attributes.position;
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i),
      y = points.getY(i);
    points.setY(i, y * (1 - 0.46 * x * x) * (y < 0 ? 0.76 : 1) + s * x * 0.044);
  }
  lens.computeVertexNormals();
  const iris = new T.Vector2();
  eye.userData.iris = iris;
  const optic = white.clone();
  optic.onBeforeCompile = (shader) => {
    shader.uniforms.watch = { value: iris };
    shader.vertexShader =
      "varying vec2 cornea;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\ncornea=position.xy;",
      );
    shader.fragmentShader =
      "varying vec2 cornea;uniform vec2 watch;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
vec2 uv=(cornea-watch)*vec2(1.6,1.);
float r=length(uv);
vec3 color=mix(vec3(.152,.048,.013),vec3(.018,.007,.006),smoothstep(-.8,.68,uv.y));
color*=1.+.1*sin(atan(uv.y,uv.x)*38.);
color=mix(vec3(.006,.003,.005),color,smoothstep(.42,.47,r)*(1.-smoothstep(.73,.84,r)));
diffuseColor.rgb=mix(color,diffuseColor.rgb,smoothstep(.84,.89,r))*(1.-.44*smoothstep(.12,.94,cornea.y));
diffuseColor.rgb+=vec3(1.2)*(1.-smoothstep(.11,.157,length(uv-vec2(-.21,.31))));
diffuseColor.rgb+=vec3(.42)*(1.-smoothstep(.04,.075,length(uv-vec2(.155,-.23))));
`,
      );
  };
  const sclera = mesh(eye, lens, optic);
  sclera.scale.set(0.215, 0.118, 0.096);

  stroke(
    eye,
    hair,
    [
      [-0.209, 0, 0],
      [-0.121, 0.075, 0.046],
      [0, 0.113, 0.043],
      [0.121, 0.075, 0.046],
      [0.209, 0, 0],
    ],
    [0.005, 0.013, 0.017, 0.012, 0.004],
  );
  stroke(
    eye,
    rose,
    [
      [-0.209, 0, 0],
      [-0.121, -0.057, 0.046],
      [0, -0.087, 0.034],
      [0.121, -0.057, 0.046],
      [0.209, 0, 0],
    ],
    [0.001, 0.01, 0.013, 0.01, 0.001],
  );
  brows.push(
    stroke(
      head,
      hair,
      [
        [s * 0.136, 0.247, 0.986],
        [s * 0.34, 0.272, 0.956],
        [s * 0.56, 0.231, 0.826],
        [s * 0.722, 0.153, 0.654],
      ],
      [0.024, 0.063, 0.052, 0.005],
      0.58,
    ),
  );
  ball(head, material(0x632e29), s * 0.113, -0.51, 1.088, 0.036, 0.018, 0.019);
  stroke(
    head,
    beard,
    [
      [s * 0.977, 0.29, 0.191],
      [s * 0.932, -0.177, 0.267],
      [s * 0.811, -0.514, 0.436],
      [s * 0.644, -0.823, 0.492],
    ],
    [0.036, 0.061, 0.091, 0.033],
  );
  stroke(
    head,
    beard,
    [
      [0, -0.615, 1.034],
      [s * 0.174, -0.621, 0.991],
      [s * 0.31, -0.64, 0.937],
      [s * 0.372, -0.849, 0.823],
    ],
    [0.054, 0.064, 0.053, 0.023],
  );
}
stroke(
  head,
  rose,
  [
    [-0.294, -0.707, 0.933],
    [0, -0.805, 0.996],
    [0.294, -0.707, 0.933],
  ],
  [0.002, 0.061, 0.002],
);
stroke(
  head,
  material(0x602d2b),
  [
    [-0.303, -0.693, 0.95],
    [-0.167, -0.743, 1.013],
    [0, -0.747, 1.032],
    [0.167, -0.743, 1.013],
    [0.303, -0.693, 0.95],
  ],
  [0.006, 0.014, 0.011, 0.014, 0.006],
);

ball(body, skin, 0, -0.063, 0, 0.394, 0.665, 0.392);
box(body, black, 0, -1.58, -0.59, 2.48, 2.26, 0.44, 0.22);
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
    model,
    wine,
    [
      [s * 0.946, -0.685, s * 0.167],
      [s * 1.225, -0.87, 0.121 + s * 0.152],
      [s * 1.482, -1.657, 0.46],
      [s * 1.256, -1.648, 0.852],
      [s * 0.735, -1.604, 1.11],
    ],
    [0.19, 0.411, 0.366, 0.316, 0.209],
  );
}
stroke(
  body,
  gold,
  [
    [-0.23, -0.235, 0.557],
    [0, -0.356, 0.692],
    [0.23, -0.235, 0.557],
  ],
  [0.013, 0.014, 0.013],
);
const hands = [];
for (const s of [-1, 1]) {
  const wrist = group(model, s * 0.604, -1.579, 1.155);
  wrist.rotation.y = -s * 0.27;
  ball(wrist, skin, 0, 0, 0.12, 0.291, 0.127, 0.313);
  stroke(
    wrist,
    skin,
    [
      [-s * 0.135, -0.005, 0.019],
      [-s * 0.285, -0.055, 0.214],
      [-s * 0.364, -0.137, 0.321],
    ],
    [0.12, 0.09, 0.066],
  );
  const fingers = [];
  for (let j = 0; j < 4; j++) {
    const joint = group(wrist, s * (j - 1.5) * 0.131, 0.013, 0.278);
    const len = [0.38, 0.417, 0.398, 0.325][j];
    stroke(
      joint,
      skin,
      [
        [0, 0, 0],
        [0, 0.012, len * 0.41],
        [0, -0.051, len * 0.79],
        [0, -0.13, len],
      ],
      [0.079, 0.066, 0.06, 0.049],
    );
    ball(joint, skin, 0, -0.13, len, 0.05);
    fingers.push(joint);
  }
  hands.push({ wrist, fingers, s });
}

ball(body, gold, -0.728, -0.584, 0.739, 0.056);
box(body, white, 0.947, -0.954, 0.59, 0.365, 0.12, 0.057, 0.024).rotation.z =
  0.13;
const desk = material(0xcf9265),
  metal = material(0x9093a0, 0.32, 0.49);
box(scene, desk, 0, -2.15, 1, 26, 0.36, 6.4);
box(model, metal, 0, -1.912, 1.78, 2.62, 0.086, 1.54);
const keys = [];
for (let i = 0; i < 12; i++)
  for (let j = 0; j < 4; j++) {
    const key = box(
      model,
      black,
      (i - 5.5) * 0.195,
      -1.851,
      1.38 + j * 0.195,
      0.176,
      0.046,
      0.165,
      0.017,
    );
    keys.push(key);
  }
const lid = group(model, 0, -1.898, 2.52);
lid.rotation.x = 0.34;
box(lid, metal, 0, 0.77, 0, 2.622, 1.54, 0.093, 0.059);
box(lid, black, 0, 0.77, -0.046, 2.52, 1.429, 0.024, 0.01);
box(lid, black, 0, 0.78, 0.055, 0.274, 0.274, 0.023, 0.018).rotation.z = 0.785;
ball(lid, gold, 0, 0.78, 0.076, 0.052);
model.rotation.y = 0.994;
model.position.x = -0.62;
head.scale.set(0.871, 0.903, 0.916);

const mug = material(0xffe6c7);
mesh(
  model,
  new T.CylinderGeometry(0.28, 0.245, 0.602, 48),
  mug,
  -2.18,
  -1.649,
  1.12,
);
mesh(
  model,
  new T.TorusGeometry(0.185, 0.051, 12, 40),
  mug,
  -2.445,
  -1.642,
  1.12,
);
mesh(
  model,
  new T.TorusGeometry(0.271, 0.016, 12, 48),
  mug,
  -2.18,
  -1.349,
  1.12,
).rotation.x = Math.PI / 2;
mesh(
  model,
  new T.CylinderGeometry(0.254, 0.254, 0.005, 48),
  hair,
  -2.18,
  -1.346,
  1.12,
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
shadow(0.08, 1.64, 5.9, 3.1);
shadow(-2.18, 1.12, 1.31, 0.91);
scene.add(new T.HemisphereLight(0xfff6ea, 0xfcc5ab, 1.05));
const keyLight = put(scene, new T.DirectionalLight(0xfff1df, 2.24), -4, 6, 5);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
Object.assign(keyLight.shadow.camera, {
  top: 4,
  bottom: -4,
  left: -4,
  right: 4,
  near: 0.2,
  far: 17,
});
keyLight.shadow.normalBias = 0.016;
keyLight.shadow.bias = -0.00036;
scene.traverse((o) => {
  if (o.isMesh && !o.material.transparent) {
    o.castShadow = o.parent !== scene;
    o.receiveShadow = true;
  }
});

put(scene, new T.DirectionalLight(0xffe2bf, 3.26), 3, 4, -3);
put(scene, new T.DirectionalLight(0xc5dbff, 0.67), 4, 2, 3);
let idle = true,
  typing = 1;
let tx = 0.55,
  ty = 0.44,
  x = 0.55,
  y = 0.69,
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
  const targetX = idle ? 0.56 + 0.046 * Math.sin(clock * 0.002) : tx;
  const targetY = idle ? 0.61 + 0.027 * Math.sin(clock * 0.004) : ty;
  x = follow(x, targetX, 6);
  y = follow(y, targetY, 6);
  ex = follow(ex, idle ? 0.49 + 0.075 * Math.sin(clock * 0.004) : tx, 20);
  ey = follow(ey, targetY, 20);
  head.rotation.set(
    y * 0.34 - 0.084 + 0.012 * Math.sin(clock * 0.0021),
    x * 0.376 - 0.878,
    -x * 0.058 + 0.016 * Math.sin(clock * 0.0014),
    "YXZ",
  );
  body.position.y = 0.012 * Math.sin(clock * 0.002);
  body.rotation.y = -0.273 + 0.055 * x;
  typing = follow(typing, idle ? 1 : 0, 6);
  if (canvas.dataset.pose !== (idle ? "typing" : "following"))
    canvas.dataset.pose = idle ? "typing" : "following";
  const beat = clock / 152,
    step = Math.floor(beat),
    pulse = Math.sin(Math.PI * (beat - step)) ** 2 * typing;
  const pattern = [0, 5, 2, 4, 1, 6, 3, 7, 1, 5, -1, 0, 6, 4, 2, 5, -1, -1];
  const finger = pattern[step % pattern.length];
  keys.forEach((key) => (key.position.y = -1.851));
  hands.forEach(({ wrist, fingers, s }, i) => {
    wrist.position.y =
      -1.579 +
      0.018 * Math.sin(clock * 0.012 + i * 3) * typing -
      0.026 * (finger >= 4 * i && finger < 4 * i + 4 ? pulse : 0) +
      0.048 * (1 - typing);
    wrist.position.x = s * 0.604 + typing * 0.068 * Math.sin(clock * 0.004 + i);
    fingers.forEach((joint, j) => {
      const active = finger === i * 4 + j;
      joint.rotation.x =
        (active ? 0.224 * pulse : 0) + 0.039 * Math.sin(beat * 3 + j) * typing;
      if (active) {
        const tip = joint.children[1].position
          .clone()
          .applyEuler(joint.rotation)
          .add(joint.position)
          .applyEuler(wrist.rotation)
          .add(wrist.position);
        const col = T.MathUtils.clamp(Math.round(tip.x / 0.195 + 5.5), 0, 11);
        const row = T.MathUtils.clamp(Math.round((tip.z - 1.38) / 0.195), 0, 3);
        keys[col * 4 + row].position.y -= T.MathUtils.clamp(
          -1.778 - tip.y,
          0,
          0.022,
        );
      }
    });
  });

  let progress = (clock - next) / 182;
  const blink =
    progress >= 0 && progress <= 1 ? Math.sin(progress * Math.PI) ** 2 : 0;
  if (progress > 1) next = clock + 2600 + Math.random() * 2600;
  eyes.forEach((eye, i) => {
    eye.scale.y = 1 - blink * 0.95;
    eye.userData.iris.set(
      0.216 * ex + (i ? -0.05 : 0.05) + 0.012 * Math.sin(clock * 0.003),
      -0.187 * ey + 0.048,
    );
    brows[i].position.y = -0.013 * ey;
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
  const height = Math.max(6.24, (5.59 * h) / w),
    width = (w * height) / h;
  camera.left = -width / 2;
  camera.right = width / 2;
  camera.top = height * 0.536;
  camera.bottom = -height * 0.464;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7, 1600 / w));
  renderer.setSize(w, h, false);
  sync();
}
function rest() {
  idle = true;
  tx = 0;
  ty = 0.56;
}
function aim(e) {
  if (!active || paused) return;
  idle = false;
  const r = canvas.getBoundingClientRect(),
    limit = (n) => Math.max(-1, Math.min(1, n));
  tx = limit((e.clientX - innerWidth / 2) / (innerWidth * 0.45));
  ty = limit(((e.clientY - r.top) / r.height - 0.35) * 2.55);
  clearTimeout(timer);
  timer = setTimeout(rest, e.pointerType === "touch" ? 1600 : 2350);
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
