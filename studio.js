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
  if (!window.scenePending && !window.sceneLoaded) root.classList.add("no3d");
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
    }),
  { rootMargin: "0px 0px -5%" },
);
for (const el of document.querySelectorAll(
  "article, .wrap h2,.education,#study",
)) {
  el.classList.add("reveal");
  observe.observe(el);
}
const rails = [...document.querySelectorAll(".rail")].map((el) => {
  const track = el.querySelector(".track"),
    items = [...el.querySelectorAll(".tool,.slide")],
    buttons = el.querySelectorAll(".dial button"),
    out = el.querySelector("output"),
    lock = el.querySelector(".locked");
  let index = -1;
  const distance = () => el.offsetHeight - lock.offsetHeight;
  function seek(i) {
    const range = distance();
    const fraction = i / (items.length - 1);
    scrollTo({
      top: el.offsetTop + range * fraction,
      behavior: still ? "instant" : "smooth",
    });
  }
  buttons.forEach(
    (button, n) =>
      (button.onclick = () =>
        seek(Math.max(0, Math.min(items.length - 1, index + (n ? 1 : -1))))),
  );
  let startX = 0,
    startY = 0;
  el.addEventListener(
    "touchstart",
    (e) => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    },
    { passive: true },
  );
  el.addEventListener(
    "touchend",
    (e) => {
      const x = startX - e.changedTouches[0].clientX;
      if (
        distance() > 0 &&
        Math.abs(x) > 65 &&
        Math.abs(x) > Math.abs(startY - e.changedTouches[0].clientY) * 1.5
      )
        buttons[x > 0 ? 1 : 0].click();
    },
    { passive: true },
  );
  return () => {
    const rect = el.getBoundingClientRect();
    if (distance() <= 0 || still) {
      items.forEach((t) => (t.inert = false));
      index = -1;
      return;
    }
    const v = unit(-rect.top / distance());
    const count = items.length - 1;
    let next = Math.round(v * count);
    if (track) {
      const max = track.scrollWidth - innerWidth;
      const x = max * v;
      track.style.transform = "translate3d(" + -x + "px,0,0)";
      el.style.setProperty("--pct", (1 + v * count) / (count + 1));
      buttons[0].disabled = next === 0;
      buttons[1].disabled = next === count;
    }
    if (index !== next) {
      index = next;
      if (!track) {
        items.forEach((item, k) => {
          item.classList.toggle("on", k === index);
          item.inert = k !== index;
        });
        buttons[0].disabled = index === 0;
        buttons[1].disabled = index === count;
      }
      out.textContent = "0" + (index + 1) + " / 0" + items.length;
    }
  };
});
const words = [];
function splitWords(node) {
  for (const item of [...node.childNodes]) {
    if (item.nodeType === 3) {
      const frag = document.createDocumentFragment();
      for (const word of item.textContent.split(/(\s+)/)) {
        if (!word.trim()) {
          frag.append(word);
          continue;
        }
        const el = document.createElement("span");
        el.textContent = word;
        words.push(el);
        frag.append(el);
      }
      item.replaceWith(frag);
    } else splitWords(item);
  }
}
splitWords($(".manifest h2"));
const jobs = [...document.querySelectorAll(".jobs article")];
const links = [...document.querySelectorAll(".menu a")];
const counts = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    counts.unobserve(target);
    const total = Number(target.dataset.total),
      begin = performance.now();
    function tick(now) {
      const v = still ? 1 : unit((now - begin) / 1000);
      target.textContent = Math.round(total * (1 - (1 - v) ** 3));
      if (v < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
});
document.querySelectorAll("[data-total]").forEach((el) => counts.observe(el));
document.querySelectorAll("[data-design]").forEach(
  (el) =>
    (el.onclick = () => {
      topic = Number(el.dataset.design);
      select(topic);
      $("#work").scrollIntoView();
    }),
);
document.querySelectorAll(".slide a").forEach(
  (a) =>
    (a.onclick = (e) => {
      e.preventDefault();
      $(".filters button").click();
      const name = a.closest(".slide").dataset.name;
      const row = [...document.querySelectorAll("details")].find(
        (x) => x.querySelector("strong").textContent.trim() === name,
      );
      if (row) {
        row.open = true;
        row.scrollIntoView({ block: "center" });
        row.querySelector("summary").focus({ preventScroll: true });
      }
    }),
);
function updatePage() {
  const h = innerHeight;
  motion.hidden = !still && intro.getBoundingClientRect().bottom < h * 1.25;
  const heading = $(".manifest h2").getBoundingClientRect();
  const fraction = unit(
    (h * 0.84 - heading.top) / Math.max(1, heading.height * 0.95),
  );
  words.forEach(
    (w, i) =>
      (w.style.opacity = still || i / words.length < fraction ? "1" : ".28"),
  );
  for (const rail of rails) rail();
  let current = jobs[0];
  for (const job of jobs) {
    const shown = job.getBoundingClientRect().top < h * 0.66;
    job.classList.toggle("past", shown || still);
    if (shown) current = job;
  }
  const text = current.querySelector("small").textContent.match(/\d{4}/g).pop();
  if ($(".year").textContent !== text) {
    $(".year").textContent = text;
    if (!still)
      $(".year").animate(
        [
          { opacity: 0, transform: "translateY(20px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 330 },
      );
  }
  const section =
    scrollY + h >= document.documentElement.scrollHeight - 4
      ? links.at(-1)
      : links
          .filter((a) => $(a.hash).getBoundingClientRect().top < h * 0.48)
          .pop();
  links.forEach((a) => a.classList.toggle("current", a === section));
}
let pendingFrame = false;
function schedulePage() {
  if (!pendingFrame) {
    pendingFrame = true;
    requestAnimationFrame(() => {
      pendingFrame = false;
      updatePage();
    });
  }
}
addEventListener("scroll", schedulePage, { passive: true });
addEventListener("resize", schedulePage);
motion.addEventListener("click", schedulePage);
reduce.addEventListener("change", schedulePage);
document.fonts.ready.then(schedulePage);
updatePage();

const photo = $(".photoFrame");
for (let i = 0; i < 120; i++) {
  const t = document.createElement("i");
  t.className = "tile";
  t.style.cssText =
    "left:" +
    10 * (i % 10) +
    "%;top:" +
    (100 * Math.floor(i / 10)) / 12 +
    "%;--delay:" +
    (Math.floor(i / 10) * 0.036 + Math.random() * 0.25) +
    "s;border-radius:0;box-shadow:none";
  photo.insertBefore(t, photo.querySelector("span"));
}
const mosaic = new IntersectionObserver((entries) => {
  if (entries[0].isIntersecting) {
    photo.classList.add("open");
    mosaic.disconnect();
  }
});
mosaic.observe(photo);
const revealCase = new IntersectionObserver(
  (entries) =>
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) {
        target.classList.add("shown");
        revealCase.unobserve(target);
      }
    }),
  { threshold: 0.08 },
);
for (const card of document.querySelectorAll(".case")) {
  const holder = document.createElement("div");
  holder.className = "case-slot";
  card.before(holder);
  holder.append(card);
  revealCase.observe(holder);
}
