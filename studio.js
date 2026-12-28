const $ = (s) => document.querySelector(s),
  create = (parent, tag, text, cls = "") => {
    const item = document.createElement(tag);
    item.textContent = text;
    item.className = cls;
    parent.append(item);
    return item;
  };
let paused = matchMedia("(prefers-reduced-motion: reduce)").matches,
  finish = () => {},
  typing = false;
const canvas = $("canvas"),
  ctx = canvas.getContext("2d");
canvas.width = canvas.height = 1000;
let tilt = 0,
  last = -100,
  raf,
  time = 0;
addEventListener("pointermove", (e) => (tilt = e.clientY / innerHeight - 0.5));
function render(t) {
  if (!paused) raf = requestAnimationFrame(render);
  if (t - last < 33 && !paused) return;
  last = t;
  if (!paused) time += typing ? 0.025 : 0.011;
  ctx.clearRect(0, 0, 1000, 1000);
  ctx.save();
  ctx.translate(546, 450);
  ctx.rotate(-0.52);
  const { sin, cos } = Math;
  for (let j = 0; j < 72; j++) {
    let a = (j * Math.PI) / 36;
    ctx.fillStyle = j < 38 ? "#83ffcf" : "#60b8ff";
    for (let i = 0; i < 190; i++) {
      let u = (i * Math.PI) / 95,
        r = 278 + 68 * cos(a) + 52 * sin(3 * u + time);
      let z = 104 * sin(a) + 89 * cos(2 * u + time) + 35 * sin(5 * u + time);
      let x = r * cos(u),
        y = r * sin(u),
        v = 0.84 + 0.18 * sin(time * 0.65) + tilt * 0.3;
      let depth = y * sin(v) + z * cos(v),
        scale = 1100 / (1250 - depth),
        d = scale * 2.65;
      ctx.globalAlpha = Math.min(0.98, 0.14 + (0.8 * (depth + 410)) / 820);
      ctx.fillRect(x * scale, (y * cos(v) - z * sin(v)) * scale, d, d);
    }
  }
  ctx.restore();
}
function motion() {
  document.documentElement.classList.toggle("paused", paused);
  $("#motion").textContent = paused ? "▶" : "Ⅱ";
  $("#motion").setAttribute(
    "aria-label",
    paused ? "Play animations" : "Pause animations",
  );
  cancelAnimationFrame(raf);
  if (paused) finish();
  render(performance.now());
}
$("#motion").onclick = () => {
  paused = !paused;
  motion();
};
motion();
const cases = [
  [
    "A café owner needs to know what to order and what will run out before delivery. Stockroom compares forecasts, simulates a budget and prepares a draft for review. The same planning engine powers a browser app and four read-only MCP tools.",
    [
      "Daily sales → validated snapshot",
      "Each SKU needs 42 consecutive days. The importer rejects missing dates and inconsistent closing snapshots. Imported sales stay in the browser.",
    ],
    [
      "Rolling validation → forecast",
      "Weekly repeat, a 14-day average and ridge trend compete on historical weeks. In a separate synthetic holdout, the selected model beat weekly repeat on three of six items.",
    ],
    [
      "Budget → reviewed draft",
      "The planner funds earliest shortages first. It can’t fix an early shortage with a late delivery. An MCP assistant can compare plans and explain quantities. Only the browser exports a reviewed draft.",
    ],
  ],
  [
    "A missing password reset email can be described without the word “password”. Issue Echo compares semantic retrieval with a keyword baseline so a reviewer can see which reports move up.",
    [
      "Bug report + backlog",
      "The browser accepts up to 60 short reports. The TF-IDF baseline runs immediately without downloading model weights.",
    ],
    [
      "MiniLM → sentence vectors",
      "Transformers.js loads quantized MiniLM on demand. Mean pooling and normalization turn each report into one vector. The first search costs a model download.",
    ],
    [
      "Cosine ranking → human review",
      "The five closest reports surface for review. Similar wording can hide different causes, so the app leaves the decision to the reviewer.",
    ],
  ],
  [
    "A ticket router should know when to ask for help. Queue Teacher learns from editable examples and shows which terms favor one team over another.",
    [
      "Labeled examples → word counts",
      "Each line pairs a category with a sample ticket. The browser fits a fresh model whenever you train it.",
    ],
    [
      "Naive Bayes → class scores",
      "Add-one smoothing handles unseen word and category pairs. Scores are relative weights. Word order is lost, which can make negations tricky.",
    ],
    [
      "Review gate → evaluation",
      "A gap below 0.20 or no supporting words triggers review. Leave-one-out validation checks each training example against a model fitted without it.",
    ],
  ],
  [
    "DatePe Photo Studio analyzes photo presentation locally. A face detector locates the region to measure. Separate scoring rules make the result easier to inspect.",
    [
      "Image file → browser memory",
      "The app checks the selected image and decodes it locally. The static Node.js host has no photo upload endpoint.",
    ],
    [
      "MediaPipe → face region",
      "BlazeFace detects faces on the CPU. The strongest detection defines the region for measurement. This is face detection, not identity recognition.",
    ],
    [
      "Quality metrics → export",
      "Deterministic rules combine measurements into a report. Text and JSON exports let users inspect the result without storing the original image on a server.",
    ],
  ],
];
let projects = [],
  active = 0,
  topic = -1;
function select(i) {
  active = i;
  const p = projects[i];
  $("#focus").textContent = p.focus;
  $("h3").textContent = p.name;
  $("#story").textContent = cases[i][0];
  Array.from($("#tabs").children).forEach((b, j) =>
    b.setAttribute("aria-pressed", i === j),
  );
  $("#links").replaceChildren();
  $("#steps").replaceChildren();
  for (const [label, url] of [
    ["Live demo ↗", p.demo],
    ["Code ↗", p.implementation],
    ["Repository ↗", p.repository],
  ])
    if (url) create($("#links"), "a", label).href = url;
  cases[i].slice(1).forEach(([title, note], k) => {
    let b = create($("#steps"), "button", "0" + (k + 1) + "    " + title);
    b.onclick = () => {
      Array.from($("#steps").children).forEach((el) =>
        el.setAttribute("aria-pressed", el === b),
      );
      $("#note").textContent = note;
    };
  });
  $("#steps button").click();
}
function answer(text, links = []) {
  const log = $("#dialogue"),
    el = create(log, "div", "", "answer typing");
  el.setAttribute("aria-busy", "true");
  let pos = 0,
    timer;
  typing = true;
  finish = () => {
    clearTimeout(timer);
    el.textContent = text;
    el.classList.remove("typing");
    typing = false;
    if (links.length) create(el, "br", "");
    for (let [label, url] of links) {
      const a = create(el, "a", label);
      if (typeof url === "number") {
        a.href = "#work";
        a.onclick = () => select(url);
      } else a.href = url;
    }
    el.removeAttribute("aria-busy");
    log.scrollTop = log.scrollHeight;
    finish = () => {};
  };
  function tick() {
    if (paused || pos >= text.length) return finish();
    pos += 2;
    el.textContent = text.slice(0, pos);
    log.scrollTop = log.scrollHeight;
    timer = setTimeout(tick, 23);
  }
  tick();
}
const contact = [
  ["Email Jaymin ↗", "mailto:pateljaymin2969@gmail.com"],
  ["LinkedIn ↗", "https://linkedin.com/in/jayminpatel"],
];
function ask(raw) {
  let q = raw.toLowerCase().trim();
  if (!q) return;
  finish();
  create($("#dialogue"), "div", raw, "question");
  const all = projects.map((p, i) => [p.name, i]);
  if (
    /contact|hire|hiring|reach|email|linkedin|interview|availability|available|salary|rate\b|job|location|connect|message|talk to/.test(
      q,
    )
  )
    return answer(
      "You can reach Jaymin directly by email or LinkedIn. For a role, include the team, the problem you’re solving and a good time to talk.",
      contact,
    );
  let idx = [
    /stockroom|inventory|mcp|agent|forecast|reorder|business|stockout|supply|retail|sales|budget/,
    /search|echo|duplicate|semantic|embedding|minilm|tf-idf|nlp/,
    /queue|teacher|ticket|classif|bayes|routing|triage/,
    /photo|vision|datepe|face|media.?pipe/,
  ].findIndex((r) => r.test(q));
  if (
    idx < 0 &&
    !/project|stack|skills|experience|portfolio|mobile|\bai\b/.test(q) &&
    /how does it|how it|its |trade.?off|demo|evaluate|test|tell me more|code|limitations|why that|model/.test(
      q,
    )
  )
    idx = topic;
  if (idx >= 0) {
    topic = idx;
    select(idx);
    const p = projects[idx];
    let part = /limitation|trade.?off|evaluat|test|review|risk/.test(q)
      ? 3
      : /model|how|architecture|algorithm/.test(q)
        ? 2
        : 0;
    return answer(part ? p.name + " — " + cases[idx][part][1] : cases[idx][0], [
      ["Explore data flow", idx],
      p.demo ? ["Try demo ↗", p.demo] : ["Open code ↗", p.implementation],
    ]);
  }
  topic = -1;
  if (
    /experience|years|background|about|who|introduce|resume|career|senior/.test(
      q,
    )
  )
    return answer(
      "Jaymin Patel has 7+ years in web and mobile development, including streaming apps for Android TV and Apple TV. His applied AI portfolio covers demand forecasting, MCP tools, semantic search and computer vision.",
      [["View profile JSON", "profile.json"], ...contact],
    );
  if (
    /stack|skills|languages|react|node|mobile|stream|backend|frontend|technolog|framework|database/.test(
      q,
    )
  )
    return answer(
      "AI work includes MCP tools, ridge regression, time-series validation, Transformers.js, MiniLM, MediaPipe and BlazeFace. For products, Jaymin works with TypeScript, React, React Native, Next.js, Node.js, GraphQL and PostgreSQL. His streaming work includes HLS, DASH and DRM.",
      [["Full skills list", "profile.json"]],
    );
  if (/architecture|system design|privacy|local|on.device|security/.test(q))
    return answer(
      "Stockroom separates forecasting from the assistant. A local MCP server exposes four read-only tools. The browser uses the same planning code and requires a human to review the draft. Choose a project to inspect its data flow.",
      all,
    );
  if (
    /project|portfolio|\bai\b|work|machine learning|built|build|demo|show/.test(
      q,
    )
  )
    return answer(
      "Start with Stockroom Agent for demand forecasting and MCP integration. Issue Echo finds duplicate bugs, Queue Teacher routes tickets and DatePe analyzes photos locally.",
      all,
    );
  if (/^(hi|hello|hey)\b/.test(q))
    return answer(
      "Hi! I can show you Jaymin’s AI work, explain an architecture decision or help you contact him.",
      all,
    );
  answer(
    "I don’t have a verified answer for that. Try asking about semantic search, ticket classification or computer vision, or ask Jaymin directly.",
    contact,
  );
}
$("form").onsubmit = (e) => {
  e.preventDefault();
  ask($("input").value);
  $("input").value = "";
};
document
  .querySelectorAll(".chips button")
  .forEach((b) => (b.onclick = () => ask(b.textContent)));
$("#copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText("pateljaymin2969@gmail.com");
    $("#copy").textContent = "Copied";
  } catch {
    $("#copy").textContent = "Select the email address to copy";
  }
};
function init(data) {
  projects = data.ai_projects;
  projects.forEach(
    (p, i) =>
      (create($("#tabs"), "button", p.name).onclick = () => {
        topic = i;
        select(i);
      }),
  );
  select(0);
  answer(
    "Hi, I’m Jaymin’s guide. Want to see how Stockroom Agent plans inventory?",
  );
}
init({
  name: "Jaymin Patel",
  headline: "Applied AI Developer | Senior Full-Stack & Mobile Developer",
  experience: { years_minimum: 7, area: "Web and mobile development" },
  contact: {
    email: "pateljaymin2969@gmail.com",
    linkedin: "https://linkedin.com/in/jayminpatel",
    github: "https://github.com/Jaymin2969",
  },
  ai_projects: [
    {
      name: "Stockroom Agent",
      focus: "Demand forecasting and MCP tools",
      skills: [
        "Time-series forecasting",
        "Ridge regression",
        "Rolling validation",
        "MCP tool design",
        "Scenario planning",
        "Human review",
      ],
      repository: "https://github.com/Jaymin2969/stockroom-agent",
      implementation:
        "https://github.com/Jaymin2969/stockroom-agent/blob/master/server.mjs",
      demo: "https://jaymin2969.github.io/stockroom-agent/",
    },
    {
      name: "Issue Echo",
      focus: "Semantic search",
      skills: [
        "Natural language processing",
        "Transformers.js",
        "MiniLM embeddings",
        "Cosine similarity",
        "TF-IDF",
        "Quantized inference",
      ],
      repository: "https://github.com/Jaymin2969/issue-echo",
      implementation:
        "https://github.com/Jaymin2969/issue-echo/blob/HEAD/model.mjs",
      demo: "https://jaymin2969.github.io/issue-echo/",
    },
    {
      name: "Queue Teacher",
      focus: "Explainable text classification",
      skills: [
        "Multinomial Naive Bayes",
        "Leave-one-out cross-validation",
        "Feature attribution",
        "Human review thresholds",
      ],
      repository: "https://github.com/Jaymin2969/queue-teacher",
      implementation:
        "https://github.com/Jaymin2969/queue-teacher/blob/HEAD/model.mjs",
      demo: "https://jaymin2969.github.io/queue-teacher/",
    },
    {
      name: "DatePe Photo Studio",
      focus: "Computer vision",
      skills: [
        "MediaPipe Tasks Vision",
        "BlazeFace",
        "Face detection",
        "On-device inference",
        "Image quality assessment",
      ],
      repository: "https://github.com/Jaymin2969/datepe-photo-analyzer",
      implementation:
        "https://github.com/Jaymin2969/datepe-photo-analyzer/blob/HEAD/public/vision.js",
    },
  ],
  engineering_skills: {
    languages: ["JavaScript", "TypeScript", "PHP"],
    web_and_mobile: ["React", "Next.js", "React Native"],
    backend: ["Node.js", "Express", "GraphQL", "Firebase"],
    databases: ["PostgreSQL", "MySQL", "MongoDB"],
    streaming: ["Android TV", "Apple TV", "HLS", "DASH", "DRM"],
  },
});
