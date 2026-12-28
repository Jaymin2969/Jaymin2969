const root = document.documentElement,
  reduce = matchMedia("(prefers-reduced-motion: reduce)"),
  motion = $("#motion");
let still = reduce.matches;
function mode() {
  root.classList.toggle("static", still);
  motion.textContent = still ? "▷" : "Ⅱ";
  motion.setAttribute(
    "aria-label",
    still ? "Play animation" : "Pause animation",
  );
  renderIntro();
}
motion.onclick = () => {
  const inIntro = scrollY < intro.offsetHeight;
  const oldHeight = intro.offsetHeight;
  still = !still;
  mode();
  scrollTo({
    top: inIntro ? 0 : scrollY + intro.offsetHeight - oldHeight,
    behavior: "instant",
  });
};
const pin = $(".pin"),
  intro = $("#intro");
const unit = (n) => Math.min(1, Math.max(0, n));
function renderIntro() {
  const progress =
    still || root.classList.contains("no3d")
      ? 0
      : unit(scrollY / Math.max(1, intro.offsetHeight - pin.clientHeight));
  const fade = unit(1 - progress / 0.12);
  for (const el of document.querySelectorAll(".lead,.enter")) {
    el.style.opacity = fade;
    el.style.visibility = fade === 0 ? "hidden" : "visible";
  }
  pin.style.setProperty("--opening", 1 - unit((progress - 0.068) / 0.121));
  pin.style.setProperty("--reveal", unit((progress - 0.055) / 0.144));
  pin.style.setProperty("--cover", unit((progress - 0.895) / 0.087));
  pin.style.setProperty("--meter", progress);
  const arrival = unit((progress - 0.817) / 0.156);
  root.style.setProperty("--arrival", arrival * arrival * (3 - 2 * arrival));
  root.style.setProperty("--inside", unit((progress - 0.838) / 0.049));
  pin.style.setProperty("--fade", fade);
}
mode();
window.addEventListener("load", () => {
  if (!window.sceneLoaded) root.classList.add("no3d");
  renderIntro();
});
addEventListener("scroll", renderIntro, { passive: true });
addEventListener("resize", renderIntro);
reduce.addEventListener("change", () => {
  still = reduce.matches;
  mode();
});
$("#hamb").onclick = () =>
  $("#hamb").setAttribute("aria-expanded", $(".bar").classList.toggle("open"));
$(".menu").onclick = () => {
  $(".bar").classList.remove("open");
  $("#hamb").setAttribute("aria-expanded", "false");
};
for (const b of document.querySelectorAll(".filters button"))
  b.onclick = () => {
    document
      .querySelectorAll(".filters button")
      .forEach((x) => x.setAttribute("aria-pressed", x === b));
    document
      .querySelectorAll("details")
      .forEach(
        (x) =>
          (x.hidden =
            b.textContent !== "All" && x.dataset.cat !== b.textContent),
      );
  };
const observe = new IntersectionObserver(
  (items) =>
    items.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      target.classList.add("seen");
      observe.unobserve(target);
      if (target.id === "typed" && !still) {
        const full = target.textContent;
        let i = 0;
        const tick = setInterval(() => {
          target.textContent = full.slice(0, ++i);
          if (i >= full.length) clearInterval(tick);
        }, 65);
      }
    }),
  { rootMargin: "0px 0px -5%" },
);
for (const el of document.querySelectorAll(
  "article, .wrap h2,#typed,.education,#study",
)) {
  if (el.id !== "typed") el.classList.add("reveal");
  observe.observe(el);
}
