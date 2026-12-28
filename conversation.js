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
function architecture() {
  const art = $("#art");
  let s =
    '<defs><linearGradient id="face" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#2446df"/><stop offset="1" stop-color="#6ccfff"/></linearGradient><linearGradient id="glass" x2="1" y2="1"><stop stop-color="#f8ffff"/><stop offset="1" stop-color="#8babff"/></linearGradient><pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#b8cae8"/></pattern></defs><rect width="620" height="510" fill="url(#dots)"/>';
  function path(d, fill, stroke = "#284ecb", extra = "") {
    s +=
      '<path d="' +
      d +
      '" fill="' +
      fill +
      '" stroke="' +
      stroke +
      '" ' +
      extra +
      "/>";
  }
  function block(x, y, w, h, deep = false) {
    const a = w * 0.46;
    path(
      "M" +
        x +
        " " +
        y +
        "l" +
        w +
        " " +
        a +
        "v" +
        -h +
        "l-" +
        w +
        " -" +
        a +
        "Z",
      deep ? "#102f9e" : "#638afa",
    );
    path(
      "M" +
        x +
        " " +
        y +
        "l-" +
        w +
        " " +
        a +
        "v" +
        -h +
        "l" +
        w +
        " -" +
        a +
        "Z",
      deep ? "#3a5dff" : "#accbff",
    );
    path(
      "M" +
        (x - w) +
        " " +
        (y + a) +
        "l" +
        w +
        " " +
        a +
        "v" +
        -h +
        "l-" +
        w +
        " -" +
        a +
        "Z",
      deep ? "#1d3cd4" : "#82aaff",
    );
    path(
      "M" +
        (x + w) +
        " " +
        (y + a) +
        "l-" +
        w +
        " " +
        a +
        "v" +
        -h +
        "l" +
        w +
        " -" +
        a +
        "Z",
      deep ? "#112675" : "#4567de",
    );
    path(
      "M" +
        x +
        " " +
        (y - h) +
        "l" +
        w +
        " " +
        a +
        " -" +
        w +
        " " +
        a +
        " -" +
        w +
        " -" +
        a +
        "Z",
      deep ? "url(#face)" : "url(#glass)",
      "#fff",
    );
  }
  function label(x, y, text) {
    s +=
      '<text x="' +
      x +
      '" y="' +
      y +
      '" font-family="monospace" font-size="15" fill="#183269">' +
      text +
      "</text>";
  }
  for (let x of [132, 305, 478])
    path(
      "M" + x + " 142v240",
      "none",
      "#456bef",
      'class="flow" stroke-dasharray="6 7"',
    );
  for (let k = 0; k < 3; k++) {
    let y = 389 - k * 123;
    s += '<g class="layer ' + ["bottom", "middle", "top"][k] + '">';
    block(305, y - 90, 196, 14, k === 0);
    for (let i = 0; i <= 8; i++) {
      let x = 109 + 24.5 * i,
        v = y - 14 + 11.27 * i;
      path(
        "M" + x + " " + v + "l196 -90M" + (610 - x) + " " + v + "l-196 -90",
        "none",
        "#fff",
        'opacity=".55"',
      );
    }
    if (k === 0) {
      for (let i = 0; i < 6; i++)
        for (let j = 0; j < 6; j++)
          block(
            305 + (i - j) * 28,
            y - 91 + (i + j) * 12.9,
            24,
            12 + ((i * 7 + j * 3) % 5) * 7,
            (i + j) % 3 !== 0,
          );
      path("M422 422h86l18 19h70", "none");
      label(501, 460, "01  DATA");
    }
    if (k === 1) {
      const nodes = [
        [171, 246],
        [229, 219],
        [286, 193],
        [228, 273],
        [301, 239],
        [368, 209],
        [294, 304],
        [368, 270],
        [433, 236],
      ];
      for (let [i, j] of [
        [0, 3],
        [1, 3],
        [1, 4],
        [2, 4],
        [2, 5],
        [3, 6],
        [3, 7],
        [4, 6],
        [4, 7],
        [4, 8],
        [5, 8],
      ]) {
        let d = "M" + nodes[i].join(" ") + "L" + nodes[j].join(" ");
        path(d, "none", "#2447d9", 'stroke-width="2"');
        path(
          d,
          "none",
          "white",
          'class="flow" stroke-width="2" stroke-dasharray="4 9"',
        );
      }
      nodes.forEach(([x, v], i) =>
        block(x, v - 5, 15, i === 4 ? 24 : 12, true),
      );
      path("M182 266H110l-28 30H14", "none");
      label(12, 319, "02  MODEL");
    }
    if (k === 2) {
      for (let j = 0; j < 6; j++)
        block(205 + j * 37, 160 - j * 9, 21, [20, 38, 30, 62, 53, 88][j], true);
      path(
        "M240 191l46 -33 44 4 45 -38 56 -27",
        "none",
        "#1631b2",
        'stroke-width="3"',
      );
      path("M430 97h55l24 -26h86", "none");
      label(497, 61, "03  PLAN");
    }
    s += "</g>";
  }
  art.innerHTML = s;
}
architecture();
let starterTimer;
function starter() {
  clearInterval(starterTimer);
  let prompts = [
      "What are you trying to build?",
      "Looking for someone to join your team?",
      "How does Stockroom predict demand?",
    ],
    i = 0,
    n = 0;
  const el = $("#starter");
  el.textContent = prompts[0];
  if (paused) return;
  starterTimer = setInterval(() => {
    n++;
    if (n > prompts[i].length + 65) {
      n = 0;
      i = (i + 1) % prompts.length;
    }
    el.textContent = prompts[i].slice(0, n);
  }, 40);
}
function motion() {
  document.documentElement.classList.toggle("paused", paused);
  $("#motion").textContent = paused ? "▶" : "Ⅱ";
  $("#motion").setAttribute(
    "aria-label",
    paused ? "Play animations" : "Pause animations",
  );
  if (paused) finish();
  starter();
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

// Resolve project references before generation. No model-generated URLs or executable markup.
const tags = [
  /stock\s?room|inventory|purchase|forecast|sales|demand|stockout|restock|wholesale|mcp|budget|order|retail|café|cafe/i,
  /issue\s?echo|duplicate|bug|semantic|mini\s?lm|retrieval|keyword|embedding|tf.idf|search/i,
  /queue\s?teacher|ticket|routing|triage|bayes|classif|support team/i,
  /date\s?pe|photo|face|vision|image|media\s?pipe/i,
];
const notes = [
  "Jaymin built Stockroom Agent for cafés and retailers to forecast demand, identify shortages before delivery and plan purchases. For each item, the minimum history is 42 consecutive days. Rolling validation compares a 14-day mean, weekly repeat and ridge trend by mean absolute error. On six synthetic products the selected model beat weekly repeat on three. It prioritizes early shortages within a budget. A person reviews a draft CSV. The café demo with demand up 20% under 50000 plans 49,930 INR of purchases. Four read-only MCP tools inspect inventory, compare plans, simulate restocking and explain one SKU. No orders are sent.",
  "Issue Echo finds duplicate bug reports. It compares TF-IDF keyword matching with cosine similarity of quantized MiniLM embeddings from Transformers.js. The model downloads on demand. A human checks the top five candidates. Similar symptoms may have different causes.",
  "Queue Teacher routes support tickets using multinomial Naive Bayes trained on editable examples. It flags weak evidence or score gaps below 0.20 for human review. Leave-one-out validation on nine synthetic tickets gave seven correct routes and two referrals. Word order is lost.",
  "DatePe Photo Studio is a computer vision prototype. MediaPipe and BlazeFace detect faces locally in the browser. Separate rules measure photo quality and export a report. No identity recognition or image upload.",
];
const bio =
  "Jaymin Patel is a senior full-stack and mobile developer with 7+ years in web and mobile development. The 7+ years refer to web and mobile only. Duration of AI experience is not listed. He builds applied AI tools. Skills include JavaScript, TypeScript, React, React Native, Next.js, Node.js, GraphQL, PostgreSQL, Firebase, and video streaming on Android TV and Apple TV using HLS, DASH and DRM.";
const directory =
  "Projects: Stockroom Agent (inventory forecasting), Issue Echo (semantic bug search), Queue Teacher (support ticket classification), DatePe Photo Studio (photo quality).";
function contextFor(question, prior) {
  let matches = tags.flatMap((r, i) => (r.test(question) ? [i] : []));
  if (
    !matches.length &&
    prior >= 0 &&
    /\b(its|it|that|this|more|how|why|test|limitations|example|data|model|accuracy|architecture|privacy|demo)\b/i.test(
      question,
    ) &&
    !/other projects|all projects|background|who is|experience|skills|stack/i.test(
      question,
    )
  )
    matches = [prior];
  if (/job board|expense tracker|spa booking|spa management/i.test(question))
    matches = [];
  return { matches };
}
// Set to the HTTPS Worker URL ending in /ask after deployment.
const endpoint = "https://jaymin-portfolio-guide.jaymin2969.workers.dev/ask";
async function generate(history, raw, signal) {
  if (!endpoint) throw Error("Not configured");
  const turns = [...history.map((t) => t.content), raw];
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ turns }),
    credentials: "omit",
    referrerPolicy: "no-referrer",
    signal: AbortSignal.any([signal, AbortSignal.timeout(18000)]),
  });
  if (!response.ok) throw Error("Unavailable");
  const { answer } = await response.json();
  if (typeof answer !== "string" || !answer.trim()) throw Error("Empty reply");
  return answer.trim().slice(0, 800);
}
function setupVoice() {
  const Recognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;
  const synth = window.speechSynthesis;
  const canSpeak = !!(synth && window.SpeechSynthesisUtterance);
  const mic = $(".mic"),
    loop = $("#call"),
    speaker = $("#speaker"),
    label = $("#voiceStatus");
  const hint = Recognition
    ? "Your browser may process speech online."
    : "Voice input unavailable here. You can type.";
  let listener = null,
    word = null,
    continuous = false,
    spoken = false,
    timer,
    limit,
    next,
    idleSince = 0,
    failures = 0;
  const report = (v) => (label.textContent = v);
  function sync() {
    mic.disabled = !Recognition || (!continuous && !!job);
    mic.setAttribute("aria-pressed", String(continuous || !!listener));
    mic.setAttribute(
      "aria-label",
      continuous
        ? "End voice chat"
        : listener
          ? "Cancel microphone"
          : canSpeak
            ? "Start hands-free voice chat"
            : "Start microphone",
    );
    mic.title = mic.getAttribute("aria-label");
    loop.disabled = !Recognition || !canSpeak || (!continuous && !!job);
    loop.setAttribute("aria-pressed", String(continuous));
    loop.textContent = continuous ? "End conversation" : "Start voice chat";
    speaker.hidden = !canSpeak || continuous;
    speaker.textContent = spoken ? "Sound on" : "Sound off";
    speaker.setAttribute("aria-pressed", String(spoken));
    input.readOnly = !!listener;
  }
  function interrupt() {
    clearTimeout(next);
    clearTimeout(timer);
    const r = listener;
    listener = null;
    if (r)
      try {
        r.abort();
      } catch {}
    if (word) {
      word = null;
      synth.cancel();
    }
    sync();
  }
  function stop(reason = hint) {
    continuous = false;
    clearTimeout(limit);
    interrupt();
    report(reason);
  }
  function again(delay = 420) {
    if (continuous)
      next = setTimeout(() => {
        if (continuous && !job) listen();
      }, delay);
    else report(hint);
  }
  function read(text) {
    if (!continuous && !spoken) {
      report(hint);
      return;
    }
    if (document.hidden || !modal.open) return stop();
    interrupt();
    const u = (word = new SpeechSynthesisUtterance(text.replace(/[*#`]/g, "")));
    u.lang = "en-IN";
    u.rate = 1.02;
    u.onend = () => {
      if (word === u) {
        word = null;
        clearTimeout(timer);
        again();
      }
    };
    u.onerror = () => {
      if (word === u) stop("Audio playback failed. Read the answer above.");
    };
    report("Speaking…");
    timer = setTimeout(
      () => stop("Audio stopped. You can restart voice chat."),
      90000,
    );
    try {
      synth.speak(u);
    } catch {
      stop("Audio unavailable. Read the answer above.");
    }
  }
  function listen() {
    if (!Recognition || document.hidden || !modal.open || job) return stop();
    if (input.value.trim())
      return stop("Send or clear your typed question before speaking.");
    interrupt();
    try {
      const r = (listener = new Recognition());
      r.lang = navigator.language?.startsWith("en")
        ? navigator.language
        : "en-IN";
      r.continuous = false;
      r.interimResults = true;
      sync();
      report("Waiting for microphone…");
      timer = setTimeout(() => {
        if (listener === r) silence();
      }, 30000);
      r.onstart = () => {
        if (listener !== r) return;
        if (!idleSince) idleSince = Date.now();
        report(
          continuous
            ? "Listening… Say “end conversation” to stop."
            : "Listening… Tap the mic to cancel.",
        );
      };
      function silence() {
        if (listener !== r) return;
        interrupt();
        if (continuous && idleSince && Date.now() - idleSince < 60000) {
          report("Still here. Listening again…");
          again(700);
        } else stop("No speech detected. Tap to try again.");
      }
      r.onend = silence;
      r.onerror = (e) => {
        if (listener !== r) return;
        if (e.error === "no-speech") return silence();
        if (continuous && e.error === "network" && failures < 2) {
          interrupt();
          report("Reconnecting to speech service…");
          again(1000 * ++failures);
          return;
        }
        stop(
          {
            "not-allowed":
              "Microphone access blocked. Allow it in site settings or type.",
            network: "Speech service unavailable. You can still type.",
            "audio-capture": "No microphone found.",
          }[e.error] || "Voice input stopped. Try typing instead.",
        );
      };
      r.onresult = (e) => {
        if (listener !== r) return;
        const parts = Array.from(e.results),
          text = parts
            .map((p) => p[0].transcript)
            .join(" ")
            .trim();
        if (!text) return;
        if (!parts.every((p) => p.isFinal))
          return report("Listening… " + text.slice(-58));
        interrupt();
        idleSince = failures = 0;
        if (
          /^(please )?(stop|cancel|and conversation|(end|stop|finish)( the| this)? (conversation|voice chat|chat|call)|stop listening|good ?bye)[.!?]*$/i.test(
            text,
          )
        )
          return stop("Voice chat ended.");
        if (text.length > input.maxLength) {
          input.value = text.slice(0, input.maxLength);
          return stop("Question shortened. Review it before sending.");
        }
        ask(text);
      };
      r.start();
    } catch {
      stop("Voice input could not start. Please type instead.");
    }
  }
  loop.onclick = () => {
    if (continuous) {
      if (job) cancel();
      stop("Voice chat ended.");
      return;
    }
    continuous = true;
    idleSince = failures = 0;
    limit = setTimeout(
      () => stop("Voice chat ended after ten minutes."),
      600000,
    );
    listen();
  };
  mic.onclick = () => {
    if (canSpeak) return loop.onclick();
    if (listener) return stop("Listening cancelled. Tap the mic to try again.");
    listen();
  };
  speaker.onclick = () => {
    spoken = !spoken;
    sync();
    if (!spoken) {
      interrupt();
      report(hint);
    }
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });
  window.addEventListener("pagehide", () => stop());
  sync();
  report(hint);
  return { read, stop, interrupt, sync, report };
}

const modal = $("dialog"),
  input = $("form input"),
  log = $("#dialogue");
let job = null,
  historyTurns = [],
  epoch = 0;
if (!endpoint) $("#mode").textContent = "Offline preview · Profile notes only";
const voice = setupVoice();
function update() {
  input.disabled = !!job;
  $('form button[aria-label="Send message"]').disabled = input.disabled;
  $("#cancel").hidden = !job;
  voice.sync();
}
function welcome() {
  log.replaceChildren();
  create(
    log,
    "div",
    endpoint
      ? "Hi, I’m Jaymin’s AI guide. Are you hiring for a role or exploring a project? Tell me what you’re working on."
      : "Cloud AI isn’t connected yet. Type a project name to see saved notes.",
    "answer",
  );
  suggestions([
    "What has Jaymin built?",
    "How does Stockroom work?",
    "What’s his mobile experience?",
  ]);
}
function suggestions(arr) {
  $(".chips").replaceChildren();
  arr.forEach((s) => (create($(".chips"), "button", s).onclick = () => ask(s)));
}
function reset() {
  cancel();
  historyTurns = [];
  topic = -1;

  input.value = "";
  $(".direct a").href = "mailto:pateljaymin2969@gmail.com";
  $(".direct a").textContent = "Email Jaymin ↗";

  welcome();
}
function cancel() {
  epoch++;
  voice.stop();
  if (job) {
    job.abort();
    job = null;
    log.querySelector(".thinking")?.remove();
  }
  update();
}
function openChat(q) {
  if (!modal.open) modal.showModal();
  if (q) ask(q);
  else input.focus({ preventScroll: true });
}
async function ask(raw) {
  raw = raw.trim();
  if (!raw || job) return;

  voice.interrupt();
  if (/hire|hiring|role|job opening|brief|project idea/i.test(raw)) {
    const a = $(".direct a");
    a.href =
      "mailto:pateljaymin2969@gmail.com?subject=Portfolio%20enquiry&body=" +
      encodeURIComponent(
        "Hi Jaymin,\n\n" + raw + "\n\nCould we discuss next steps?",
      );
    a.textContent = "Review email draft ↗";
  }
  const { matches } = contextFor(raw, topic);
  const ticket = ++epoch,
    controller = (job = new AbortController());
  update();
  voice.report("Thinking…");
  create(log, "div", raw, "question");
  const el = create(log, "div", "Reading the portfolio…", "answer thinking");
  el.setAttribute("aria-busy", "true");
  log.scrollTop = log.scrollHeight;
  let text;
  try {
    text = await generate(historyTurns, raw, controller.signal);
    if (ticket !== epoch) return;
    topic = matches[0] ?? -1;
    historyTurns.push(
      { role: "user", content: raw },
      { role: "assistant", content: text },
    );
    historyTurns = historyTurns.slice(-6);
    el.textContent = text;
    for (const [name, slug] of [
      ["Expense Tracker", "Expense-Tracker"],
      ["Dynamic Job Board", "Dynamic-Job-Board"],
      ["Natureland", "spa-booking-system"],
    ]) {
      if (text.toLowerCase().includes(name.toLowerCase())) {
        create(el, "br", "");
        create(el, "a", name + " ↗").href =
          "https://github.com/Jaymin2969/" + slug;
      }
    }
    for (const i of matches) {
      const p = projects[i];
      create(el, "br", "");
      create(el, "a", p.name + " ↗").href = p.demo || p.repository;
      const a = create(el, "a", "Design notes");
      a.href = "#work";
      a.onclick = () => {
        modal.close();
        select(i);
        requestAnimationFrame(() => $("#work").scrollIntoView());
      };
    }
    suggestions(
      matches.length
        ? [
            "What are its limitations?",
            "How was it tested?",
            "Show other projects",
          ]
        : ["Compare Stockroom and Issue Echo", "What are his skills?"],
    );
  } catch (e) {
    if (ticket !== epoch) return;
    const note = notes[matches[0]] || (/project/i.test(raw) ? directory : bio);
    el.textContent =
      (endpoint ? "Cloud AI unavailable. " : "") + "Profile notes · " + note;
    voice.stop("Voice chat paused. You can retry or email Jaymin.");
  } finally {
    if (ticket === epoch) {
      el.classList.remove("thinking");
      el.removeAttribute("aria-busy");
      log.scrollTop = log.scrollHeight;
      job = null;
      update();
      if (text) voice.read(text);
    }
  }
}
$("#cancel").onclick = cancel;
$("#reset").onclick = reset;
$("#close").onclick = () => modal.close();
modal.onclick = (e) => {
  if (e.target === modal) modal.close();
};
modal.addEventListener("close", () => {
  cancel();
  if (location.hash === "#ask")
    history.replaceState(null, "", location.pathname + location.search);
});
document
  .querySelectorAll("[data-chat],[data-question]")
  .forEach((b) => (b.onclick = () => openChat(b.dataset.question)));
$("form").onsubmit = (e) => {
  e.preventDefault();
  let q = input.value;
  input.value = "";
  ask(q);
};
function fromLink() {
  if (location.hash === "#ask") openChat();
}
addEventListener("hashchange", fromLink);
welcome();
update();
fromLink();
