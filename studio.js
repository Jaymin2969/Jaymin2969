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
  still = !still;
  mode();
};
function renderIntro() {
  const progress = still
    ? 0
    : Math.min(
        1,
        scrollY / Math.max(1, $("#intro").offsetHeight - innerHeight),
      );
  for (const el of document.querySelectorAll(".lead,.enter")) {
    el.style.opacity = Math.max(0, 1 - progress * 6);
    el.style.visibility = progress > 0.17 ? "hidden" : "visible";
  }
  $(".pin").style.setProperty("--cover", Math.max(0, (progress - 0.92) * 12.5));
  $(".pin").style.setProperty("--fade", Math.max(0, 1 - progress * 3));
}
mode();
addEventListener("scroll", renderIntro, { passive: true });
addEventListener("resize", renderIntro);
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
