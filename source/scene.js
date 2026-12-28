import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
const $ = (s) => document.querySelector(s),
  canvas = $("#stage"),
  pin = $(".pin"),
  intro = $("#intro");
function startScene(binary) {
  const context = canvas.getContext("webgl2", {
    antialias: true,
    powerPreference: "low-power",
  });
  if (!context) {
    document.documentElement.classList.add("no3d");
    return;
  }
  window.sceneLoaded = true;
  canvas.addEventListener("webglcontextlost", () =>
    document.documentElement.classList.add("no3d"),
  );
  const render = new T.WebGLRenderer({
    canvas,
    context,
    antialias: true,
    powerPreference: "low-power",
  });
  render.shadowMap.enabled = true;
  render.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(39, 1, 0.012, 42);
  const V = T.Vector3,
    PI = Math.PI,
    clamp = (x) => Math.min(1, Math.max(0, x)),
    smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
  const color = (c, r = 0.57, m = 0) =>
    new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
  const metal = color(0x656062, 0.32, 0.52),
    silver = color(0xb4aeac, 0.29, 0.57),
    black = color(0x141417),
    graphite = color(0x28262a, 0.38),
    ceramic = color(0xfff4dc, 0.28),
    gold = color(0xc58947, 0.31, 0.46);
  function add(g, o, x = 0, y = 0, z = 0) {
    g.add(o);
    o.position.set(x, y, z);
    return o;
  }
  function mesh(g, geo, m, ...xyz) {
    const o = add(g, new T.Mesh(geo, m), ...xyz);
    o.castShadow = o.receiveShadow = true;
    return o;
  }
  const box = (g, m, x, y, z, w, h, d, r = 0.01) =>
    mesh(g, new RoundedBoxGeometry(w, h, d, 3, r), m, x, y, z);
  const cylinder = (g, m, x, y, z, r, h, b = r) =>
    mesh(g, new T.CylinderGeometry(r, b, h, 64), m, x, y, z);
  function texture(w, h, draw) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    draw(c.getContext("2d"));
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = Math.min(8, render.capabilities.getMaxAnisotropy());
    return t;
  }
  scene.background = new T.Color(0xecd9c3);
  scene.add(new T.HemisphereLight(0xfff7f1, 0xd9bda8, 1.53));
  const sun = add(scene, new T.DirectionalLight(0xffeedb, 2.25), -3, 6, 2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, {
    left: -4,
    right: 4,
    top: 4,
    bottom: -4,
    near: 0.3,
    far: 14,
  });
  sun.shadow.normalBias = 0.003;
  sun.shadow.bias = -0.00025;
  add(scene, new T.DirectionalLight(0xffdbc0, 1.2), 1, 2, -3);
  const wood = color(0xfff5ed);
  wood.map = texture(1024, 1024, (c) => {
    c.fillStyle = "#dfb796";
    c.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 4200; i++) {
      let y = Math.random() * 1024,
        x = Math.random() * 1400 - 600;
      c.strokeStyle = i % 3 ? "#944b2010" : "#fff5cf29";
      c.lineWidth = 0.25 + Math.random() * 1.7;
      c.beginPath();
      c.moveTo(x, y);
      c.bezierCurveTo(
        x + 230,
        y + Math.random() * 7,
        x + 317,
        y - 4,
        x + 230 + Math.random() * 550,
        y,
      );
      c.stroke();
    }
  });
  wood.map.wrapS = wood.map.wrapT = T.RepeatWrapping;
  wood.map.repeat.set(2, 2);
  box(scene, wood, 0, -0.092, -1, 16, 0.18, 6.7, 0.062);
  function shade(x, z, w, d, opacity, y = 0.001) {
    const map = texture(128, 128, (c) => {
      const a = c.createRadialGradient(64, 64, 0, 64, 64, 64);
      a.addColorStop(0, "#29130d");
      a.addColorStop(0.6, "#29130d75");
      a.addColorStop(1, "#29130d00");
      c.fillStyle = a;
      c.fillRect(0, 0, 128, 128);
    });
    const o = add(
      scene,
      new T.Mesh(
        new T.PlaneGeometry(w, d),
        new T.MeshBasicMaterial({
          map,
          transparent: true,
          opacity,
          depthWrite: false,
        }),
      ),
      x,
      y,
      z,
    );
    o.rotation.x = -PI / 2;
  }
  shade(0.08, 0, 5.2, 3.55, 0.83);
  const cup = add(scene, new T.Group(), -2.26, 0, 0.04);
  shade(-2.18, 0, 1.6, 1.48, 0.55);
  function profile(points, m) {
    return mesh(
      cup,
      new T.LatheGeometry(
        points.map(([x, y]) => new T.Vector2(x, y)),
        64,
      ),
      m,
    );
  }
  profile(
    [
      [0, 0.01],
      [0.3, 0.01],
      [0.51, 0.037],
      [0.554, 0.069],
      [0.54, 0.077],
      [0.33, 0.056],
      [0, 0.055],
    ],
    ceramic,
  );
  profile(
    [
      [0, 0.06],
      [0.17, 0.06],
      [0.19, 0.1],
      [0.247, 0.18],
      [0.28, 0.36],
      [0.282, 0.535],
      [0.275, 0.547],
      [0.26, 0.545],
      [0.25, 0.44],
      [0.2, 0.18],
      [0, 0.14],
    ],
    ceramic,
  );
  mesh(
    cup,
    new T.TorusGeometry(0.132, 0.034, 12, 40),
    ceramic,
    -0.287,
    0.327,
    0,
  );
  cylinder(cup, color(0x4a2212), 0, 0.499, 0, 0.26, 0.012);
  mesh(
    cup,
    new T.TorusGeometry(0.25, 0.009, 8, 60),
    color(0xc68043),
    0,
    0.507,
    0,
  ).rotation.x = PI / 2;
  box(scene, metal, 0, 0.054, 0, 3.38, 0.106, 2.28, 0.052);
  box(scene, black, 0, 0.109, -0.345, 3.154, 0.012, 1.24, 0.006);
  box(scene, black, 0, 0.107, 0.692, 1.36, 0.004, 0.766);
  box(scene, metal, 0, 0.11, 0.692, 1.35, 0.005, 0.758);
  box(scene, graphite, 0, 0.117, -1.061, 2.91, 0.105, 0.12, 0.036);
  box(scene, black, 0, 0.055, 1.135, 0.52, 0.019, 0.011);
  const lid = add(scene, new T.Group(), 0, 0.115, -1.057);
  lid.rotation.x = -0.211;
  box(lid, metal, 0, 1, 0, 3.38, 2.04, 0.055, 0.027);
  box(lid, black, 0, 1, 0.028, 3.355, 2.015, 0.012, 0.006);
  const display = texture(1536, 900, () => {});
  const screen = add(
    lid,
    new T.Mesh(
      new T.PlaneGeometry(3.244, 1.901),
      new T.MeshBasicMaterial({ map: display }),
    ),
    0,
    1,
    0.036,
  );
  const txt = display.image.getContext("2d");
  const lines = [
    "const jaymin = {",
    '    role: "AI Engineer",',
    '    stack: ["React", "Node", "Python"],',
    '    tools: ["Agents", "MCP", "RAG"]',
    "}",
  ];
  let last = -1;
  function draw(t, q) {
    const n = Math.min(127, Math.floor(18 + t * 12)),
      phase = Math.round(q * 90);
    const id = n + phase * 1000 + (((t * 2) | 0) % 2) * 200000;
    if (id === last) return;
    last = id;
    const c = txt;
    c.fillStyle = "#1b1918";
    c.fillRect(0, 0, 1536, 900);
    c.save();
    c.globalAlpha = 1 - smooth(q * 2.9);
    c.fillStyle = "#302e2d";
    c.fillRect(0, 0, 1536, 76);
    ["#ff794f", "#ffcf96", "#a8c493"].forEach((k, i) => {
      c.fillStyle = k;
      c.beginPath();
      c.arc(42 + i * 32, 37, 9, 0, 7);
      c.fill();
    });
    c.fillStyle = "#ecded7";
    c.font = "25px monospace";
    c.fillText("jaymin / portfolio.ts", 610, 47);
    c.font = "bold 83px Arial";
    c.fillStyle = "#fff2dd";
    c.fillText("Hello, world.", 135, 229);
    c.font = "42px monospace";
    let left = n;
    lines.forEach((line, i) => {
      const y = 364 + i * 71;
      c.fillStyle = "#796e65";
      c.fillText("0" + (i + 1), 110, y);
      c.fillStyle = i === 0 ? "#ff946e" : "#fce7cd";
      let s = line.slice(0, Math.max(0, left));
      c.fillText(s, 228, y);
      if (left >= 0 && (left < line.length || i === 4) && ((t * 2) | 0) % 2)
        c.fillRect(231 + c.measureText(s).width, y - 35, 4, 44);
      left -= line.length;
    });
    c.fillStyle = "#ff946e";
    c.font = "30px monospace";
    c.fillText(">  open portfolio", 130, 788);
    c.restore();
    c.globalAlpha = smooth((q - 0.34) * 4.3) * (1 - smooth((q - 0.72) * 4));
    c.fillStyle = "#ff8962";
    c.textAlign = "center";
    c.font = "italic 63px Georgia";
    c.fillText("Jaymin Patel", 768, 468);
    c.globalAlpha = 1;
    c.textAlign = "left";
    display.needsUpdate = true;
  }
  const keys = [],
    keyShape = new RoundedBoxGeometry(0.183, 0.039, 0.171, 2, 0.016);
  const rows = [
    "esc 1 2 3 4 5 6 7 8 9 0 - = del",
    "tab Q W E R T Y U I O P [ ] /",
    'caps A S D F G H J K L : " enter',
    "shift Z X C V B N M , . ? shift",
    "fn ctrl alt cmd space cmd alt ← ↑ →",
  ];
  const glyphs = [];
  const map = texture(1024, 512, (c) => {
    c.font = "bold 23px monospace";
    c.textAlign = "center";
    c.fillStyle = "#f9eddf";
    rows.forEach((row, i) => {
      let parts = row.split(" "),
        ws = parts.map(
          (a) =>
            ({ esc: 1.5, del: 1.5, enter: 2, caps: 2, shift: 2.5, space: 6 })[
              a
            ] || 1,
        );
      let step = 3.11 / ws.reduce((a, b) => a + b, 0),
        x = -1.555;
      parts.forEach((label, j) => {
        const w = ws[j] * step,
          z = -0.847 + i * 0.245;
        x += w / 2;
        const k = mesh(scene, keyShape, graphite, x, 0.135, z);
        k.scale.x = (w - 0.018) / 0.183;
        k.scale.z = 1.24;
        keys.push(k);
        if (label !== "space") {
          const g = new T.PlaneGeometry(Math.min(0.23, w * 0.95), 0.124),
            uv = g.attributes.uv;
          for (let a = 0; a < 4; a++)
            uv.setXY(a, (j + uv.getX(a)) / 16, 1 - (i + 1 - uv.getY(a)) / 8);
          g.rotateX(-PI / 2);
          g.translate(x, 0.155, z);
          glyphs.push(g);
          c.font = (label.length > 1 ? 17 : 26) + "px monospace";
          c.fillText(label, j * 64 + 32, i * 64 + 40);
        }
        x += w / 2;
      });
    });
  });
  add(
    scene,
    new T.Mesh(
      mergeGeometries(glyphs),
      new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
    ),
  );
  // Elliptic cross-sections follow the wrist, palm and each curved finger.
  function loft(group, material, sections) {
    const seg = 18,
      pts = [],
      idx = [];
    for (let i = 0; i < sections.length; i++) {
      const [x, y, z, a, b] = sections[i];
      for (let j = 0; j < seg; j++) {
        let u = (j * PI * 2) / seg;
        pts.push(x + a * Math.cos(u), y + b * Math.sin(u), z);
        if (i) {
          let l = i * seg + j,
            r = i * seg + ((j + 1) % seg);
          idx.push(l - seg, r - seg, l, l, r - seg, r);
        }
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    material.side = T.DoubleSide;
    return mesh(group, g, material);
  }
  const skin = color(0xb57655, 0.58),
    suit = color(0x531825, 0.86),
    shirt = color(0x211b1b),
    nail = color(0xda977e, 0.42);
  const joints = [
    [
      [-0.191, 0.366, 0.061],
      [-0.23500000000000001, 0.39, -0.1552],
      [-0.2582, 0.318, -0.29550000000000004],
      [-0.271, 0.246, -0.3714],
      0.057,
    ],
    [
      [-0.056, 0.377, 0.037],
      [-0.06865, 0.401, -0.21680000000000002],
      [-0.07532, 0.318, -0.38150000000000006],
      [-0.079, 0.246, -0.4706000000000001],
      0.061,
    ],
    [
      [0.075, 0.365, 0.057],
      [0.09315, 0.389, -0.178],
      [0.10272, 0.318, -0.3305],
      [0.108, 0.246, -0.413],
      0.055,
    ],
    [
      [0.196, 0.344, 0.104],
      [0.2466, 0.368, -0.08259000000000001],
      [0.27328, 0.318, -0.20367500000000005],
      [0.28800000000000003, 0.246, -0.26918000000000003],
      0.047,
    ],
    [
      [-0.139, 0.309, 0.426],
      [-0.241, 0.284, 0.326],
      [-0.312, 0.246, 0.254],
      [-0.384, 0.231, 0.217],
      0.064,
    ],
  ];
  const count = new DataView(binary).getUint32(0, true),
    source = new Int16Array(binary, 4, 4 * count);
  const handGeo = new T.BufferGeometry(),
    positions = [],
    tones = [],
    poses = joints.map(() => []);
  function bend(id, x, y, z) {
    const [knuckle, mid, , end] = joints[id];
    const u = clamp((knuckle[2] + 0.06 - z) / (knuckle[2] + 0.06 - end[2]));
    const v = clamp((mid[2] - z) / (mid[2] - end[2]));
    const drop = (id === 4 ? 0.029 : 0.047) * (0.72 * u + 0.28 * v);
    return [0, -drop, 0.017 * u * (1 - v)];
  }
  for (let n = 0; n < count; n++) {
    const [x, y, z, id] = [
      source[n * 4] / 24000,
      source[n * 4 + 1] / 24000,
      source[n * 4 + 2] / 24000,
      source[n * 4 + 3],
    ];
    positions.push(x, y, z);
    const [base, mid, distal, end] = joints[id];
    const crease = [mid, distal].reduce(
      (f, p) => f + 0.1 * Math.exp(-(((z - p[2]) / 0.009) ** 2)),
      0,
    );
    const warm = clamp((0.23 - z) * 2),
      tone = 0.97 - crease + Math.random() * 0.038;
    tones.push(tone, tone * (1 - 0.122 * warm), tone * (1 - 0.077 * warm));
    for (let i = 0; i < 5; i++)
      poses[i].push(...(i === id ? bend(i, x, y, z) : [0, 0, 0]));
  }
  skin.vertexColors = true;
  handGeo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  handGeo.setAttribute("color", new T.Float32BufferAttribute(tones, 3));
  handGeo.setIndex(
    new T.BufferAttribute(new Uint16Array(binary, 4 + 8 * count), 1),
  );
  handGeo.computeVertexNormals();
  handGeo.morphTargetsRelative = true;
  handGeo.morphAttributes.position = poses.map(
    (p) => new T.Float32BufferAttribute(p, 3),
  );
  const fingers = [],
    palms = [];
  for (const side of [-1, 1]) {
    const arm = add(scene, new T.Group(), side * 0.55, 0, 0);
    arm.scale.x = side;
    palms.push(arm);
    const palm = mesh(arm, handGeo, skin);
    loft(arm, shirt, [
      [0.093, 0.308, 0.719, 0.197, 0.145],
      [0.105, 0.31, 0.724, 0.234, 0.165],
      [0.17, 0.32, 0.99, 0.261, 0.192],
    ]);
    loft(arm, suit, [
      [0.13, 0.31, 0.81, 0.228, 0.168],
      [0.14, 0.31, 0.82, 0.288, 0.212],
      [0.164, 0.31, 0.85, 0.302, 0.237],
      [0.2, 0.324, 1.08, 0.32, 0.247],
      [0.263, 0.344, 1.29, 0.337, 0.264],
      [0.32, 0.35, 1.34, 0.352, 0.27],
      [0.35, 0.373, 1.48, 0.34, 0.27],
      [0.65, 0.45, 2.42, 0.39, 0.32],
      [1, 0.59, 3.5, 0.41, 0.35],
    ]);
    for (let j = 0; j < 3; j++)
      cylinder(
        arm,
        gold,
        0.255 + 0.042 * j,
        0.548 + j * 0.016,
        0.99 + j * 0.12,
        0.044,
        0.022,
      );

    joints.forEach(([start, mid, dip, end, r], i) => {
      const tip = mesh(arm, new T.SphereGeometry(1, 18, 12), nail);
      const a = new V(...dip),
        b = new V(...end),
        direction = b.clone().sub(a).normalize();
      const normal = new V(0, 1, 0)
        .addScaledVector(direction, -direction.y)
        .normalize();
      if (i === 4) normal.set(-0.24, 0.83, -0.48).normalize();
      const across = normal.clone().cross(direction).normalize();
      tip.quaternion.setFromRotationMatrix(
        new T.Matrix4().makeBasis(
          across,
          direction.clone().cross(across),
          direction,
        ),
      );
      tip.scale.set(r * 0.614, 0.008, r * 0.835);
      const center = b
        .clone()
        .lerp(a, 0.29)
        .addScaledVector(normal, r * 0.786);
      tip.position.copy(center);
      const contact = arm.localToWorld(b.clone());
      const key = keys.reduce((a, b) =>
        a.position.distanceToSquared(contact) <
        b.position.distanceToSquared(contact)
          ? a
          : b,
      );
      fingers.push({
        palm,
        tip,
        i,
        key,
        center,
        delta: new V(...bend(i, ...end)),
        id: i + (side === 1 ? 5 : 0),
      });
    });
  }
  const order = [1, 5, 7, 0, 6, 2, 4, 8, 5, 0, 3, 7, 1, 6, 9, 0];
  function type(t) {
    const beat = t * 4.9,
      b = Math.floor(beat),
      v = beat - b;
    for (const k of keys) k.position.y = 0.135;
    palms.forEach((a, i) => {
      a.position.x = (i ? 1 : -1) * (0.55 + 0.023 * Math.sin(t * 2.8 + i));
      a.position.z = 0.023 * Math.sin(t * 3.4 + i);
      a.rotation.y = (i ? 1 : -1) * (0.073 + 0.018 * Math.sin(t * 2 + i));
    });
    fingers.forEach(({ palm, tip, i, key, center, delta, id }) => {
      const press = order[b % order.length] === id ? Math.sin(PI * v) ** 2 : 0;
      const amount =
        press - 0.19 * (0.5 + 0.5 * Math.sin(7 * t + id)) * (1 - press);
      palm.morphTargetInfluences[i] = amount;
      tip.position.copy(center).addScaledVector(delta, amount * 0.92);
      key.position.y = Math.min(key.position.y, 0.135 - 0.012 * press);
    });
  }
  const point = new V(),
    look = new V();
  function resize() {
    const w = pin.clientWidth,
      h = pin.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    render.setPixelRatio(Math.min(devicePixelRatio, 1.65));
    render.setSize(w, h, false);
  }
  resize();
  window.addEventListener("resize", resize);
  let previous = -100,
    start = null,
    prevP = -1;
  function frame(now) {
    requestAnimationFrame(frame);
    if (
      document.hidden ||
      intro.getBoundingClientRect().bottom < 0 ||
      document.querySelector("dialog[open]") ||
      document.documentElement.classList.contains("static")
    )
      return;
    const p = clamp(
      scrollY / Math.max(1, intro.offsetHeight - pin.clientHeight),
    );
    if (
      (p === prevP && now - previous < 32) ||
      (p === prevP && (p < 0.06 || p > 0.995))
    )
      return;
    previous = now;
    prevP = p;
    if (start === null || p < 0.08) start = now;
    const t = (now - start) / 1000;
    const s = smooth((p - 0.085) / 0.55),
      z = smooth((p - 0.51) / 0.46),
      a = (1 - s) * 1.36;
    const narrow = clamp((1.35 - camera.aspect) / 0.93);
    const d = (4.21 + 0.59 * s + narrow * 2.45) * (1 - z) + z * 0.27;
    const center = 1.057 + Math.sin(0.211);
    point.set(
      Math.sin(a) * d,
      1.86 + 1.13 * Math.sin(s * 2.15) + narrow * 0.52,
      Math.cos(a) * d,
    );
    point.y += (1.152 - point.y) * z;
    point.z -= center * z;
    look.set(
      0,
      0.58 + 0.27 * s + 0.24 * z,
      -0.17 - (center - 0.17) * smooth((p - 0.26) / 0.51),
    );
    camera.position.copy(point);
    camera.lookAt(look);
    type(t);
    draw(t, smooth((p - 0.635) / 0.29));
    render.render(scene, camera);
    canvas.classList.add("ready");
  }
  requestAnimationFrame(frame);
}
window.scenePending = true;
fetch("hand.bin")
  .then((r) => {
    if (!r.ok) throw Error("Hand asset unavailable");
    return r.arrayBuffer();
  })
  .then((bytes) => {
    startScene(bytes);
    if (window.sceneLoaded) document.documentElement.classList.remove("no3d");
  })
  .catch(() => document.documentElement.classList.add("no3d"));
