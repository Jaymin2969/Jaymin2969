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
function answer(text, links = []) {
  voice.read(text);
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
        a.onclick = () => {
          modal.close();
          select(url);
          requestAnimationFrame(() => $("#work").scrollIntoView());
        };
      } else a.href = url;
    }
    el.removeAttribute("aria-busy");
    log.scrollTop = log.scrollHeight;
    finish = () => {};
  };
  function tick() {
    if (paused || pos >= text.length) return finish();
    pos += 3;
    el.textContent = text.slice(0, pos);
    log.scrollTop = log.scrollHeight;
    timer = setTimeout(tick, 19);
  }
  tick();
}
const contact = [
  ["Email Jaymin ↗", "mailto:pateljaymin2969@gmail.com"],
  ["LinkedIn ↗", "https://www.linkedin.com/in/jaymin-patel-100527238/"],
];
const modal = $("dialog"),
  input = $("input");
const mainChoices = ["I need some help", "I’m hiring", "Show AI projects"];
let stage = "start",
  brief = "",
  route = "";
function suggest(choices) {
  $(".chips").replaceChildren();
  for (let choice of choices)
    create($(".chips"), "button", choice).onclick = () => ask(choice);
}
function say(text, choices = mainChoices, links = []) {
  answer(text, links);
  suggest(choices);
}
function handoff() {
  const msg = brief
    ? "Hi Jaymin,\n\n" + brief + "\n\nCan we discuss next steps?"
    : "Hi Jaymin,\n\nI’d like to discuss ";
  const mail =
    "mailto:pateljaymin2969@gmail.com?subject=" +
    encodeURIComponent(
      route === "hire" ? "Role discussion" : "Project discussion",
    ) +
    "&body=" +
    encodeURIComponent(msg);
  stage = "contact";
  return say(
    brief
      ? "Open the draft below to review your note in your email app. Nothing is sent until you send it."
      : "You can reach Jaymin directly here. If you’d like, I can help you put together a short project note.",
    ["Help me write a brief", "Show AI projects"],
    [[brief ? "Open email draft" : "Email Jaymin", mail], ...contact.slice(1)],
  );
}
function ask(raw) {
  voice.stop();
  raw = raw.trim();
  if (!raw) return;
  finish();
  create($("#dialogue"), "div", raw, "question");
  const q = raw.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, " ");
  const is = (re) => re.test(q);
  if (
    is(
      /who (are|r) (you|u)\b|your name|are you (real|human|a bot|jaymin)|what are you\b/,
    )
  ) {
    stage = "start";
    return say(
      "I’m Jaymin’s automated portfolio guide. I can walk you through his work or help you get in touch with him. What brings you here?",
    );
  }
  if (stage === "brief" && !is(/^(contact jaymin|talk to jaymin)$/)) {
    brief = raw;
    return handoff();
  }
  if (
    is(
      /\b(call|phone|number|human|contact|connect|reach|email|linkedin|telegram|talk to|speak to|send it|send my|open draft)\b/,
    ) &&
    !is(/write|prepare/)
  )
    return handoff();
  if (
    is(
      /write a brief|draft a note|share (a |my )?(role|brief)|describe my project/,
    )
  ) {
    stage = "brief";
    return say(
      route === "hire"
        ? "What role are you hiring for, and what would you like Jaymin to take ownership of? I can put that in an email for you."
        : "What are you building, who will use it, and what’s getting in the way? A sentence or two is plenty. Leave out private data.",
      ["Contact Jaymin"],
    );
  }

  if (
    is(
      /\b(hire|hiring|recruiter|recruiting|interview|candidate|job opening|open role)\b/,
    )
  ) {
    stage = "hire";
    route = "hire";
    topic = -1;
    brief = "";
    return say(
      "What kind of role are you hiring for? I can point you to a project that shows how Jaymin would approach the work.",
      ["Applied AI", "Full-stack or mobile", "Share a role", "Contact Jaymin"],
    );
  }
  if (
    is(
      /salary|pricing|quote|how much|available|availability|time zone|location|notice period|hourly/,
    )
  )
    return say(
      "Jaymin can confirm that with you directly. Would you like to send him the details of the role or project?",
      ["Draft a note", "Contact Jaymin"],
    );
  if (
    is(/^(hi|hello|hey|hola|namaste|good (morning|afternoon|evening))[!. ?]*$/)
  )
    return say(
      "Hi! What are you working on today? I can help you find a relevant example or introduce you to Jaymin.",
    );
  if (is(/^(thanks|thank you|ok|okay|great|cool|nice|ty)\b/))
    return say("You’re welcome. Anything else you’d like to look at?", [
      "Show AI projects",
      "Contact Jaymin",
    ]);
  if (
    is(
      /who is jaymin|who's jaymin|tell me about (him|jaymin)|about you|experience|background|resume|career|years|introduce/,
    )
  )
    return say(
      "Jaymin is a full-stack and mobile developer with 7+ years of experience, including streaming apps for Android TV and Apple TV. He’s now building tools for forecasting, search and computer vision. Which part of his work interests you?",
      ["Applied AI", "Mobile development", "Contact Jaymin"],
    );
  if (
    is(/\b(help|assistance|support|advice|problem)\b/) &&
    !is(
      /stock|ticket|product|app\b|website|inventory|business|project|search|bug|photo|team|sales|shop|store|build/,
    )
  ) {
    topic = -1;
    stage = "help";
    route = "";
    brief = "";
    return say(
      "Of course. What are you trying to do? Tell me in your own words, even if you’re still figuring it out.",
      [
        "Build something",
        "Solve a business problem",
        "I’m hiring",
        "Talk to Jaymin",
      ],
    );
  }
  const found = [
    /stockroom|inventory|reorder|mcp|forecast|warehouse|stockout|supplie|retail|sales|stock\b|demand|café|cafe|shop|store\b|ordering/,
    /issue echo|duplicate|similar|search|embedding|minilm|tf-idf|backlog|bug report/,
    /queue|teacher|ticket|classif|bayes|routing|triage|customer support|support team/,
    /photo|vision|datepe|face|media.?pipe|image/,
  ].findIndex(is);
  let idx = found;
  if (
    idx < 0 &&
    topic >= 0 &&
    is(
      /\b(it|this|that|more|why|how|yes|trade.?offs?|demo|test|its|limits?|limitations?|accuracy|accurate|budget|review|scoring|risk|reliable|models?|architecture|works|code|data|example|privacy|results)\b/,
    ) &&
    !is(/all projects|help|mobile|stack|other projects/)
  )
    idx = topic;
  if (idx >= 0) {
    const follow = topic === idx;
    topic = idx;
    stage = "project";
    const p = projects[idx];
    const intro = [
      "If stock runs out before a delivery, a bigger order won’t fix the timing. Stockroom shows which products need attention first. Do you want to try a sample budget or see how the forecast works?",
      "Issue Echo helps find bugs that sound different but describe the same problem. Try “No link to recover my account” and see where the password reset report ranks.",
      "Queue Teacher learns from tickets you label. When two teams look equally likely, it asks a person to decide. Would you like to see how that works?",
      "DatePe measures photo quality in the browser. The photos stay on the device. Are you interested in the face detector or the scoring rules?",
    ];
    let text = intro[idx];
    if (is(/accurac|accurate|test|evaluat|result|reliable/))
      text = [
        "On six simulated café products, the selected forecast beat a weekly repeat on three. I’d test your own history before relying on it.",
        "The tests check ranking math and keyword matching. There’s no published real-world accuracy score for the semantic model.",
        "The nine example tickets produced seven correct routes and two referrals for review. That sample is too small to estimate real-world accuracy.",
        "The project includes measurement and server tests. There’s no published accuracy benchmark for real customer photos.",
      ][idx];
    else if (is(/limits?|limitations?|trade.?off|risk|weakness/))
      text = [
        "The planner assumes no incoming orders or backorders. If you’ve already placed orders, the draft could overstate what you need.",
        "Similar reports can have different causes. The search narrows down what to read, and a person decides whether to close a duplicate.",
        "Word counts can miss negation. A ticket saying “not a billing issue” may still look like Billing.",
        "The strongest face detection may be the wrong subject in a group photo. The tool checks presentation, not identity.",
      ][idx];
    else if (idx === 0 && is(/budget|sample|try it|example/))
      text =
        "Open the café demo and type “Demand up 20% under 50000”. The draft comes to ₹49,930, but three items still run short before delivery. That’s where you’d check faster supply.";
    else if (idx === 0 && is(/mcp/))
      text =
        "An AI assistant can inspect inventory, simulate an order, compare plans or explain one product. All four tools are read-only. A person reviews and exports the draft.";
    else if (is(/privacy|private|input|my data|upload/))
      text = cases[idx][1][1];
    else if (
      is(/how|model|technical|architecture|algorithm|detector|scoring|more/) ||
      follow
    )
      text = cases[idx][is(/scoring|review|decision/) ? 3 : 2][1];
    return say(
      text,
      [
        idx === 0 ? "Try a sample budget" : "How does it work?",
        "What are its limits?",
        "Other projects",
        "Contact Jaymin",
      ],
      [
        [p.demo ? "Open demo ↗" : "See code ↗", p.demo || p.implementation],
        ["Walk through the design", idx],
      ],
    );
  }
  topic = -1;
  if (
    is(
      /mobile|react native|android|ios|streaming|apple tv|web app|website|full.stack|backend/,
    )
  ) {
    route = stage === "hire" ? "hire" : "build";
    stage = "product";
    return say(
      "Jaymin works across React Native, web interfaces and Node.js APIs. He’s also worked on video playback for Android TV and Apple TV. Are you starting from scratch or improving an existing product?",
      [
        "Starting from scratch",
        "Existing product",
        "Show his stack",
        "Talk to Jaymin",
      ],
    );
  }
  if (is(/stack|skills|language|technolog|framework|database|node|react/))
    return say(
      "For apps, Jaymin uses TypeScript, React and React Native. On the backend he works with Node.js, GraphQL and PostgreSQL. For AI, his projects use MiniLM, MediaPipe and forecasting models.",
      ["Show AI projects", "Mobile development", "Contact Jaymin"],
    );
  if (
    is(
      /(build|develop|create|make|need).*(app\b|software|platform|system|tool|chatbot|bot\b)|starting from scratch/,
    )
  ) {
    route = "build";
    stage = "discovery";
    brief = raw;
    return say(
      "Who would use it, and what’s the first thing they should be able to do? I can help you turn that into a short brief for Jaymin.",
      ["Describe my project", "Show AI projects", "Contact Jaymin"],
    );
  }
  if (
    is(
      /build something|start(ing)? from scratch|existing product|new product|new app|idea|business problem|my business|automate|automation|chatbot|my company|my project/,
    )
  ) {
    route = "build";
    stage = "discovery";
    return say(
      is(/existing/)
        ? "Where are people getting stuck today? A concrete example will help Jaymin understand what needs to change."
        : "What’s one task you’d like to make easier? For example, a shop owner might need to decide what to order each week.",
      [
        "Inventory planning",
        "Routing tickets",
        "Finding duplicate reports",
        "Describe my project",
      ],
    );
  }
  if (
    stage === "hire" &&
    is(/applied ai|ai engineer|machine learning|ai developer/)
  ) {
    topic = 0;
    stage = "project";
    return say(
      "For an AI role, I’d look at Stockroom. Jaymin built a forecasting engine that both a browser and an AI assistant can use. Would you like to see the model evaluation or the integration code?",
      ["How accurate is it?", "MCP tools", "Share a role"],
      [
        ["Explore Stockroom", 0],
        ["Source code ↗", projects[0].implementation],
      ],
    );
  }
  if (
    is(
      /\b(ai|projects?|portfolio|demos?|work|architect|architecture|agent|ml)\b/,
    )
  ) {
    stage = "work";
    return say(
      "I’d start with Stockroom Agent. It turns sales history into a purchase draft and lets an AI assistant explain the numbers. Or pick a different project below.",
      projects.map((p) => p.name),
      [["See the architecture", 0]],
    );
  }
  if (is(/^(no|nope|no thanks)[.! ]*$/))
    return say("No problem. You can explore at your own pace.", [
      "Show AI projects",
      "Talk to Jaymin",
    ]);
  if (
    stage === "discovery" ||
    stage === "help" ||
    stage === "product" ||
    stage === "hire" ||
    stage === "clarify"
  ) {
    brief = brief ? brief + "\n" + raw : raw;
    stage = "offer";
    return say(
      "Would you like to turn that into a note for Jaymin? I can open your email app with what you just wrote, and you can add context before sending.",
      ["Open draft", "No thanks", "Show AI projects"],
    );
  }
  if (stage === "offer" && is(/yes|sure|please/)) return handoff();
  stage = "clarify";
  say(
    "Could you tell me a little more about the outcome you want? I can look for a similar project or help you put a question to Jaymin.",
    ["Solve a business problem", "I’m hiring", "Talk to Jaymin"],
  );
}
function reset() {
  voice.stop();
  finish();
  $("#dialogue").replaceChildren();
  topic = -1;
  stage = "start";
  brief = "";
  route = "";
  input.value = "";
  say("Hi, welcome! Are you here about a project, a role, or something else?");
}
function openChat(q) {
  if (!modal.open) modal.showModal();
  if (!$("#dialogue").children.length && !q) reset();
  if (q) ask(q);
  input.focus({ preventScroll: true });
}
document
  .querySelectorAll("[data-chat],[data-question]")
  .forEach((b) => (b.onclick = () => openChat(b.dataset.question)));
$("#close").onclick = () => modal.close();
$("#reset").onclick = reset;
modal.onclick = (e) => {
  if (e.target === modal) modal.close();
};
$("form").onsubmit = (e) => {
  e.preventDefault();
  ask(input.value);
  input.value = "";
  input.focus();
};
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
    linkedin: "https://www.linkedin.com/in/jaymin-patel-100527238/",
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

const voice = setupVoice($("form"), true);
modal.addEventListener("close", () => {
  voice.stop();
  if (location.hash === "#ask")
    history.replaceState(null, "", location.pathname + location.search);
});
function openFromLink() {
  if (location.hash === "#ask") {
    openChat();
    $(".mic").focus({ preventScroll: true });
  }
}
addEventListener("hashchange", openFromLink);
openFromLink();
/* One utterance per explicit click. No recording or audio storage by this page. */
function setupVoice(form, autoSend) {
  const recognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;
  const synth = window.speechSynthesis;
  const mic = form.querySelector(".mic"),
    field = form.querySelector("input");
  const status = document.querySelector("#voiceStatus"),
    speaker = document.querySelector("#speaker");
  const hint = "Your browser may process speech online.";
  let session = null,
    watchdog,
    spoken = false,
    currentSpeech;
  const report = (s) => (status.textContent = s);
  function quiet() {
    if (currentSpeech) {
      currentSpeech = null;
      synth.cancel();
    }
  }
  function cancel(message = "") {
    const r = session;
    session = null;
    clearTimeout(watchdog);
    if (r) {
      try {
        r.abort();
      } catch {}
    }
    mic.setAttribute("aria-pressed", "false");
    mic.setAttribute("aria-label", "Start microphone");
    field.readOnly = false;
    if (recognition) report(message || hint);
  }
  function stop() {
    cancel();
    quiet();
  }
  if (!recognition) {
    mic.disabled = true;
    mic.title = "Speech recognition unavailable";
    report("Voice input unavailable in this browser. Type a question instead.");
  } else report(hint);
  if (!synth || !window.SpeechSynthesisUtterance) speaker.hidden = true;
  speaker.onclick = () => {
    spoken = !spoken;
    speaker.setAttribute("aria-pressed", String(spoken));
    speaker.textContent = spoken ? "Spoken replies on" : "Spoken replies off";
    if (!spoken) quiet();
  };
  function read(text) {
    if (!spoken || session || document.hidden) return;
    quiet();
    const u = new SpeechSynthesisUtterance(text);
    currentSpeech = u;
    u.lang = "en-IN";
    u.onend = () => {
      if (currentSpeech === u) currentSpeech = null;
    };
    u.onerror = () => {
      if (currentSpeech === u) {
        currentSpeech = null;
        report("Playback unavailable. Read the reply above.");
      }
    };
    synth.speak(u);
  }
  mic.onclick = () => {
    if (session) {
      cancel("Listening cancelled. Tap the mic to try again.");
      return;
    }
    quiet();
    const original = field.value.trim();
    try {
      const r = new recognition();
      session = r;
      r.lang = navigator.language?.startsWith("en")
        ? navigator.language
        : "en-IN";
      r.interimResults = true;
      r.continuous = false;
      field.readOnly = true;
      mic.setAttribute("aria-pressed", "true");
      mic.setAttribute("aria-label", "Cancel microphone");
      report("Waiting for microphone access…");
      watchdog = setTimeout(() => {
        if (session === r) cancel("Timed out. Tap the mic to try again.");
      }, 30000);
      r.onstart = () => {
        if (session === r) report("Listening… Tap the mic to cancel.");
      };
      r.onerror = (e) => {
        if (session !== r) return;
        const errors = {
          "not-allowed":
            "Microphone access blocked. Allow it in site settings or type below.",
          "service-not-allowed":
            "Voice service unavailable. Type your question instead.",
          "no-speech": "I didn’t catch that. Tap the mic and try again.",
          network:
            "Speech service unreachable. Check your connection or type below.",
          "audio-capture": "No microphone available. Check your input device.",
        };
        cancel(
          errors[e.error] || "Couldn’t hear you. Try again or type below.",
        );
      };
      r.onend = () => {
        if (session === r) cancel("No question received. Tap to try again.");
      };
      r.onresult = (e) => {
        if (session !== r) return;
        const results = Array.from(e.results),
          text = results
            .map((x) => x[0].transcript)
            .join(" ")
            .trim();
        if (!text) return;
        if (!results.every((x) => x.isFinal)) {
          report("Listening… " + text.slice(-64));
          return;
        }
        const full = [original, text].filter(Boolean).join(" ");
        cancel("Check your words, then press ↑ to send.");
        field.value = full.slice(0, field.maxLength);
        if (full.length > field.maxLength)
          report("Message shortened. Review it before sending.");
        else if (autoSend && !original) form.requestSubmit();
      };
      r.start();
    } catch {
      cancel("Microphone could not start. You can still type.");
    }
  };
  form.addEventListener("submit", stop, true);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });
  window.addEventListener("pagehide", stop);
  return { read, stop };
}
