// The face mesh and texture come from Jaymin's supplied portrait.
// Only a small region of the intro is rendered. No webcam or tracking service.
(async () => {
  const still = document.querySelector("#intro .still"),
    pin = still.parentElement;
  const face = new Image();
  face.src = "portrait.png";
  const [, , buf] = await Promise.all([
    still.decode(),
    face.decode(),
    fetch("portrait.bin").then((r) => r.arrayBuffer()),
  ]);
  const c = document.createElement("canvas");
  c.width = 555;
  c.height = 645;
  c.id = "gaze";
  c.setAttribute("aria-hidden", "true");
  c.style.cssText =
    "position:absolute;pointer-events:none;opacity:var(--fade,1);mask-image:radial-gradient(ellipse 50% 50%, black 85%,transparent)";
  const g = c.getContext("webgl2", {
    antialias: true,
    alpha: false,
    preserveDrawingBuffer: true,
  });
  if (!g) return;
  const program = g.createProgram();
  function shader(type, s) {
    const sh = g.createShader(type);
    g.shaderSource(sh, "#version 300 es\nprecision highp float;\n" + s);
    g.compileShader(sh);
    if (!g.getShaderParameter(sh, g.COMPILE_STATUS))
      throw Error(g.getShaderInfoLog(sh));
    g.attachShader(program, sh);
  }
  shader(
    g.VERTEX_SHADER,
    `
layout(location=0) in vec3 vertex;
uniform vec2 look;
out vec2 p;
void main(){
vec3 v=vertex/32.;
p=v.xy;
float w=1.-smoothstep(.71,1.22,length((p-vec2(185,207))/vec2(145,171)));
vec3 a=v-vec3(180,234,78);
vec2 turn=look*vec2(-.155,.116);
float co=cos(turn.x),si=sin(turn.x);
vec3 b=vec3(co*a.x+si*a.z,a.y,co*a.z-si*a.x);
b.y=cos(turn.y)*b.y-sin(turn.y)*b.z;
float tilt=look.x*.046;
b.xy=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*b.xy;
vec2 pos=p+w*(b.xy-a.xy);
gl_Position=vec4(pos/vec2(185.,-215.)+vec2(-1,1),0,1);
}`,
  );
  shader(
    g.FRAGMENT_SHADER,
    `
in vec2 p;
uniform sampler2D desk,portrait;
uniform vec2 look;
uniform float blink;
out vec4 frag;
vec2 gaze(vec2 uv,vec2 center){
 vec2 r=uv-center;
 float h=r.y-r.x*.22;
 float d=length(vec2(r.x/14.,h/5.9));
 float lid=1.-smoothstep(.55,1.12,d);
 vec2 offset=vec2(look.x*3.4+1.25,look.y*1.65+.85);
 offset.y+=offset.x*.22;
 return uv-lid*mix(offset,vec2(0,7.),blink);
}
void main(){
 vec3 base=texture(desk,(p+vec2(610,80))/vec2(1672,941)).rgb;
 vec2 uv=(p-vec2(50,45))/vec2(1.405,1.4);
 vec2 q=uv-vec2(96,122);
 float mask=1.-smoothstep(.78,1.,length(vec2(q.x+.19*q.y,q.y*.75)/vec2(76,84)));
 mask=max(mask,1.-smoothstep(.50,1.,length((p-vec2(251,234))/vec2(33,32))));
 uv=gaze(gaze(uv,vec2(74,105)),vec2(136,121));
 vec3 skin=texture(portrait,uv/vec2(180,240)).rgb;
 frag=vec4(mix(base,skin*vec3(1.04,1.01,.95),mask),1);
}`,
  );
  g.linkProgram(program);
  if (!g.getProgramParameter(program, g.LINK_STATUS))
    throw Error(g.getProgramInfoLog(program));
  g.useProgram(program);
  const n = new Uint32Array(buf, 0, 1)[0],
    indices = new Uint16Array(buf, 4 + n * 6);
  for (const [type, data] of [
    [g.ARRAY_BUFFER, new Int16Array(buf, 4, n * 3)],
    [g.ELEMENT_ARRAY_BUFFER, indices],
  ]) {
    g.bindBuffer(type, g.createBuffer());
    g.bufferData(type, data, g.STATIC_DRAW);
  }
  g.enableVertexAttribArray(0);
  g.vertexAttribPointer(0, 3, g.SHORT, false, 0, 0);
  const uniform = (name) => g.getUniformLocation(program, name);
  for (const [i, img] of [still, face].entries()) {
    g.activeTexture(g.TEXTURE0 + i);
    g.bindTexture(g.TEXTURE_2D, g.createTexture());
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, img);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
    g.uniform1i(uniform(i ? "portrait" : "desk"), i);
  }
  const look = uniform("look"),
    blink = uniform("blink");
  let x = 0.28,
    y = 0.84,
    u = 0.28,
    v = 0.84,
    frame,
    last = 0,
    timer,
    reset,
    on = false,
    next = 0;
  function wake() {
    if (on && !frame) frame = requestAnimationFrame(draw);
  }
  function draw(t) {
    frame = 0;
    if (!on) return;
    const k = 1 - Math.exp(-Math.min(45, t - last) / 112);
    last = t;
    x += (u - x) * k;
    y += (v - y) * k;
    const dt = t - next;
    let lid = 0;
    if (next > 0 && dt >= 0 && dt < 166) lid = Math.sin((Math.PI * dt) / 166);
    if (!next || dt >= 166) next = t + 3200 + Math.random() * 2600;
    g.uniform2f(look, x, y);
    g.uniform1f(blink, lid);
    g.drawElements(g.TRIANGLES, indices.length, g.UNSIGNED_SHORT, 0);
    clearTimeout(timer);
    if (Math.abs(u - x) + Math.abs(v - y) > 0.001 || lid > 0) wake();
    else timer = setTimeout(wake, Math.max(16, next - t));
  }
  function sync() {
    const css = getComputedStyle(still),
      w = still.clientWidth,
      h = still.clientHeight;
    const s = (css.objectFit === "contain" ? Math.min : Math.max)(
      w / 1672,
      h / 941,
    );
    const [a, b] = css.objectPosition
      .split(" ")
      .map((t) => parseFloat(t) / 100);
    Object.assign(c.style, {
      width: 370 * s + "px",
      height: 430 * s + "px",
      left: still.offsetLeft + (w - 1672 * s) * a + 610 * s + "px",
      top: still.offsetTop + (h - 941 * s) * b + 80 * s + "px",
    });
    on =
      !document.hidden &&
      !document.documentElement.classList.contains("static") &&
      scrollY <
        Math.max(1, (pin.parentElement.offsetHeight - pin.clientHeight) * 0.12);
    c.hidden = !on;
    if (!on) {
      u = x = 0.28;
      v = y = 0.84;
      clearTimeout(timer);
    } else wake();
  }
  function rest() {
    u = 0.28;
    v = 0.84;
    wake();
  }
  function move(e) {
    if (!on) return;
    const clamp = (z) => Math.max(-1, Math.min(1, z));
    u = clamp((e.clientX / innerWidth) * 2 - 1);
    v = clamp((e.clientY / innerHeight) * 2 - 1);
    wake();
    clearTimeout(reset);
    reset = setTimeout(rest, e.pointerType === "touch" ? 1500 : 3800);
  }
  still.after(c);
  sync();
  new ResizeObserver(sync).observe(still);
  new MutationObserver(sync).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  window.addEventListener(
    "scroll",
    () => {
      if (
        on ===
        scrollY >=
          Math.max(
            1,
            (pin.parentElement.offsetHeight - pin.clientHeight) * 0.12,
          )
      )
        sync();
    },
    { passive: true },
  );
  document.addEventListener("visibilitychange", sync);
  for (const evt of ["pointermove", "pointerdown"])
    pin.addEventListener(evt, move, { passive: true });
  pin.addEventListener("pointerleave", (e) => {
    if (e.pointerType !== "touch") rest();
  });
  c.addEventListener("webglcontextlost", () => c.remove());
})().catch(() => {
  /* Keep the original portrait if WebGL or the mesh is unavailable. */
});
