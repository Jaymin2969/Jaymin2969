const $ = (s) => document.querySelector(s),
  create = (parent, tag, text, cls = "") => {
    const item = document.createElement(tag);
    item.textContent = text;
    item.className = cls;
    parent.append(item);
    return item;
  };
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
  $("#study h3").textContent = p.name;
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
});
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
  "Jaymin has 5 years of professional experience and 7+ years in software overall, including projects. He builds React and React Native apps, Node.js APIs and AI tools. He is available for remote work from Surat, India.";
const directory =
  "Try Stockroom Agent for read-only MCP tools, Showra for product recognition, Kindred for on-device vision, Ladlio for local forecasting and Issue Echo for semantic bug search. Jaymin also built Queue Teacher and DatePe Photo Studio.";

// Answer verified hiring facts here so an older model response can't change them.
function profileAnswer(question) {
  if (/\b(?:e-?mail|contact|reach (?:jaymin|him))\b/i.test(question))
    return "Email Jaymin at pateljaymin2969@gmail.com. He is available for remote work from Surat, India.";
  if (/\b(?:how many years|how long|years of experience|overall experience|professional experience|who is jaymin|tell me about jaymin)\b/i.test(question))
    return bio;
  if (/\b(?:showra|ladlio|kindred)\b/i.test(question) && /\b(?:compare|versus|and)\b/i.test(question))
    return null;
  if (/\bshowra\b/i.test(question))
    return "Showra is a video editor. Its on-device scanner suggests product labels from a photo or video frame. The user reviews them before the app fills empty fields, so it does not overwrite existing edits.";
  if (/\bladlio\b/i.test(question))
    return "Ladlio estimates portions per dish from seven similar sales days. The forecast weights recency and weekday. Cost checks use rules rather than generated answers.";
  if (/\bkindred\b/i.test(question))
    return "Kindred ranks outfits and uses pose detection for a private preview. Jaymin also wrote a separate Web Worker that runs quantized SmolLM2 with Transformers.js for local text generation.";
  if (/\b(?:iot|device integration)\b/i.test(question))
    return "Jaymin connected devices to APIs using Node.js and Python, validated tool inputs and processed messages. He packaged services with Docker and worked with Azure Functions, Event Hubs and Service Bus.";
  if (/\b(?:LLMs?|AI APIs?|language models?)\b/i.test(question))
    return "This guide calls an AI endpoint through a Cloudflare Worker, checks the JSON response and falls back to project notes on failure. Kindred has a separate local SmolLM2 worker. Stockroom Agent exposes four read-only MCP tools; its browser commands do not call an LLM.";
  if (/\b(?:mobile experience|react native experience)\b/i.test(question))
    return "Jaymin led a React Native team and built audio practice and in-app purchases for E-Swar. He took Quara Finance and Home Owner through Google Play review. His on-device AI demos, including Showra and Kindred, are separate web projects.";
  if (/^what has jaymin built\??$/i.test(question)) return directory;
  return null;
}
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
    text = profileAnswer(raw) ?? await generate(historyTurns, raw, controller.signal);
    if (ticket !== epoch) return;
    topic = matches[0] ?? -1;
    historyTurns.push(
      { role: "user", content: raw },
      { role: "assistant", content: text },
    );
    historyTurns = historyTurns.slice(-6);
    el.textContent = text;
    for (const [name, slug] of [["Showra", "showra-web"], ["Ladlio", "ladlio"], ["Kindred", "kindred-wardrobe-web"]]) {
      if (text.includes(name)) {
        create(el, "br", "");
        create(el, "a", name + " ↗").href = "https://jaymin2969.github.io/" + slug + "/";
      }
    }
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
