(() => {
  const paths = [
    { title: "First signals", brief: "Short jobs. Simple locks. A good place to start.", chapters: ["First contact", "Cipher room"] },
    { title: "Break-in jobs", brief: "Crack keys, catch forged packets, and take back a relay.", chapters: ["Secret keys", "Public keys", "Tamper lab", "Final relay"] },
    { title: "Deep network", brief: "Tougher puzzles where a small clue can crack the whole system.", chapters: ["Machine room", "Hard problems", "Proof chamber", "Limits lab", "Entropy frontier"] }
  ];
  const course = paths.flatMap(path => path.chapters.map(name => window.course.find(operation => operation.name === name)));
  const screen = document.querySelector("#screen");
  const book = document.querySelector("#fieldbook");
  const bookBody = document.querySelector("#book-body");
  const place = document.querySelector("#journey-place");
  const world = window.cairn;
  const bookNames = { map: "Transit map", log: "Field journal", kit: "Equipment", signals: "Signal catalog", notes: "Packet notes" };
  const key = "cryptic-code-course-v1";
  const missions = course.flatMap((operation, chapter) => operation.missions.map((mission, position) =>
    ({ ...mission, chapter, position })));
  const byId = new Map(missions.map(mission => [mission.id, mission]));
  const first = missions[0].id;
  const difficulty = { Starter: "Easy", Core: "Standard", Advanced: "Expert", Capstone: "Finale" };
  const links = id => `#mission/${id}`;
  const pad = n => String(n).padStart(2, "0");
  const escape = value => String(value).replace(/[&<>"']/g, char =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  const binaryIds = new Set(["xor", "otp", "reuse", "relay-key", "relay-open", "relay-tamper"]);

  const remixes = {
    shift: ["KHOOR", "These letters moved three places forward. Decode the word.", "HELLO", "K → H. Shift the rest back by the same amount.", "Undoing the same shift gives H, E, L, L, O."],
    binary: ["01000010", "Which decimal value does this byte represent?", "66", "The two switches that are on are worth 64 and 2.", "64 + 2 = 66. In ASCII this is B."],
    hex: ["3C", "Convert this hexadecimal byte to decimal.", "60", "C is 12. The left place is worth 16.", "3 × 16 + 12 = 60."],
    xor: ["0101 ⊕ 0011", "Enter the four output bits.", "0110", "Different bits yield 1. The rightmost pair matches.", "Reading left to right gives 0, 1, 1, 0."],
    mod: ["8 + 9 (mod 12)", "Advance nine steps from eight on the twelve-position dial.", "5", "Remove a complete lap from 17.", "17 − 12 = 5."],
    vigenere: ["EQH  /  KEY BC", "Undo the repeating shifts 1, 2, 1.", "DOG", "E → D, Q → O. Apply the first shift to the last letter again.", "E − 1 = D, Q − 2 = O, H − 1 = G."],
    otp: ["M = 1011  /  C = 1001", "Find the four-bit one-time key.", "0010", "Compute C ⊕ M.", "1001 ⊕ 1011 = 0010."],
    reuse: ["M₁ = 0010  /  C₁ = 0101  /  C₂ = 1110", "These packets used the same four-bit mask. Recover M₂.", "1001", "K = 0010 ⊕ 0101 = 0111.", "The second plaintext is 1110 ⊕ 0111 = 1001."],
    dh: ["B = 8  /  a = 2  /  p = 23", "Compute Bᵃ mod 23.", "18", "8² is 64. Subtract two copies of 23.", "64 − 46 = 18."],
    sumcheck: ["g(x) = 1 + 3x  /  x = 6 (mod 11)", "Compute the new claim g(6) mod 11.", "8", "1 + 3 × 6 = 19.", "19 − 11 = 8."],
    extract: ["c₁ = 1, s₁ = 3  /  c₂ = 3, s₂ = 4", "Solve the difference equation 2x ≡ 1 mod 11.", "6", "2 × 6 = 12.", "12 ≡ 1 mod 11, so the witness is 6."],
    min: ["pmax = 1/8", "How many bits of min-entropy does this source have?", "3", "1/8 is 2⁻³.", "−log₂(1/8) = 3 bits."],
    wiretap: ["Bob erases 20%  /  Eve erases 50%", "Give the secrecy rate for the degraded erasure model in bits per use.", "0.3", "Subtract Eve’s capacity from Bob’s.", "0.80 − 0.50 = 0.30."]
  };

  const examples = {
    shift: "Start with D and go back one place: C. Apply the same move to every letter. E becomes D and F becomes E.",
    binary: "The last four places are worth 8, 4, 2, and 1. In 0101, only 4 and 1 are on, so the number is 5.",
    hex: "The left place counts groups of 16. In 2A, the 2 gives 32 and A adds 10, making 42.",
    xor: "Compare 01 with 11. The left pair differs, so write 1. The right pair matches, so write 0. The result is 10.",
    mod: "On a dial numbered 0 through 5, step forward from 4 three times. You land on 5, then 0, then 1.",
    vigenere: "Key AB means use shifts 0 and 1. To decode AC, leave A alone and move C back one place to B.",
    frequency: "If Z appears 30 times and no other letter comes close, try Z as E. It’s a lead you can test against the rest of the text.",
    period: "If a pattern repeats after 8 letters and again after 12, a four-letter key could line up both times. Both gaps are multiples of 4.",
    "known-text": "If P became R, the sender moved it two letters forward. Subtract two from each letter to undo that shift.",
    otp: "Say the input is 0101 and the output is 0110. Compare the two rows. They differ in the last two places, so the mask is 0011.",
    reuse: "If A = 01 becomes 11, the shared mask flipped the first bit. Apply that same flip to a second packet to read it.",
    aes: "Take two tiny rows [A, B] and [C, D]. Shifting the second row makes [D, C]. That moves the values without changing the values themselves.",
    ecb: "A deterministic codebook replaces each A with the same token, say 8F. A B A becomes 8F C2 8F, so you can still spot the repeat.",
    aead: "If a courier edits the encrypted delivery, a receiver checking a secret-key tag can reject it. A public checksum is something the courier could recalculate.",
    rsa: "Find a number d such that 3d leaves remainder 1 mod 10. Try d = 7: 3 × 7 is 21, one more than 20.",
    factor: "If one factor of 35 is 5, divide 35 by 5 to find the other factor, 7.",
    dh: "To compute 2³ mod 5, first get 8. Remove one group of 5, leaving 3."
  };

  let canSave = true;
  function load() {
    let saved;
    try {
      saved = JSON.parse(localStorage.getItem(key) ?? "null");
    } catch {
      canSave = false;
    }
    const done = {};
    for (const { id } of missions) {
      const entry = saved?.done?.[id];
      if (entry && Number.isInteger(entry.attempts) && entry.attempts > 0) {
        done[id] = { attempts: entry.attempts, hinted: entry.hinted === true, reviews: Math.max(0, Number(entry.reviews) || 0) };
      }
    }
    return {
      done,
      cursor: byId.has(saved?.cursor) ? saved.cursor : first,
      runs: Number.isSafeInteger(saved?.runs) && saved.runs > 0 ? saved.runs : 0
    };
  }

  const state = load();
  let current, view, attempts, selected, hintUsed, cleared, drill, activeRoute, regionId;

  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(state));
      canSave = true;
    } catch {
      canSave = false;
    }
  }

  const count = (operation = missions) => operation.filter(({ id }) => Object.hasOwn(state.done, id)).length;
  const percent = (n, total) => Math.floor(100 * n / total);
  const inOperation = chapter => missions.filter(mission => mission.chapter === chapter);
  const continueOp = operation => operation.find(mission => !Object.hasOwn(state.done, mission.id)) ?? operation[0];

  function scene(name, region = "", visual = region || "blackout", beat = "arrival") {
    place.textContent = name;
    regionId = region;
    const body = document.body;
    const [accent, wash, , night] = window.cairnScenes.palette(visual);
    body.dataset.scene = visual;
    body.dataset.beat = beat;
    body.style.setProperty("--scene-accent", accent);
    body.style.setProperty("--scene-wash", wash);
    body.style.setProperty("--scene-night", night);
  }

  function intro(label, heading, brief) {
    return `<div class="intro"><p class="eyebrow">${label}</p><h1 id="page-title" tabindex="-1">${heading}</h1><p>${brief}</p></div>`;
  }

  function status(mission) {
    const entries = inOperation(mission.chapter);
    const total = count();
    const operation = course[mission.chapter];
    return `<aside class="status panel" aria-labelledby="status-heading">
      <h2 class="eyebrow" id="status-heading">Operation status</h2>
      <div class="status-id"><span class="status-mark mono" aria-hidden="true">${pad(mission.chapter + 1)}</span><div><strong>${operation.name}</strong><small>${difficulty[operation.level]} · Untimed</small></div></div>
      <dl class="metrics"><div><dt>Mission</dt><dd>${pad(mission.position + 1)}</dd></div><div><dt>Cleared</dt><dd id="op-cleared">${count(entries)}/${entries.length}</dd></div><div><dt>Catalog</dt><dd id="course-percent">${percent(total, missions.length)}%</dd></div></dl>
      <p class="progress-label"><label for="progress" class="eyebrow">Missions cleared</label><span id="progress-count">${total}/${missions.length}</span></p>
      <progress id="progress" value="${total}" max="${missions.length}"></progress>
      <div class="map"><h3 class="eyebrow">This operation</h3><ol>${entries.map(({ id, title }, i) => `<li><a href="${links(id)}"${id === mission.id ? ' aria-current="step"' : ""}><span data-mark="${id}" aria-hidden="true">${Object.hasOwn(state.done, id) ? "✓" : pad(i + 1)}</span><span>${title}</span></a></li>`).join("")}</ol></div>
      <button type="button" class="button quiet" data-book="signals">Signal catalog</button>
    </aside>`;
  }

  function updateStatus(mission) {
    const total = count();
    const entries = inOperation(mission.chapter);
    document.querySelector("#op-cleared").textContent = `${count(entries)}/${entries.length}`;
    document.querySelector("#course-percent").textContent = `${percent(total, missions.length)}%`;
    document.querySelector("#progress-count").textContent = `${total}/${missions.length}`;
    document.querySelector("#progress").value = total;
    document.querySelector(`[data-mark="${mission.id}"]`).textContent = "✓";
  }

  function response(answer) {
    if (typeof answer === "string") {
      return '<label class="sr-only" for="answer-value">Your answer</label><input type="text" name="answer" id="answer-value" placeholder="Enter your answer" maxlength="80" required autocomplete="off" autocapitalize="off" spellcheck="false">';
    }
    if (answer.type === "order") {
      return `<div class="choice-list" id="steps" role="group" aria-label="Steps to put in order">${answer.choices.map((step, i) =>
        `<button class="choice" data-step="${i}" type="button" aria-pressed="false"><span class="order-count" aria-hidden="true"></span>${step}</button>`).join("")}
        <button class="button quiet" id="undo" type="button" disabled>Undo last step</button></div>`;
    }
    return `<fieldset class="choice-list"><legend class="sr-only">Choose an answer</legend>${answer.choices.map((choice, i) =>
      `<label class="choice"><input type="radio" name="answer" value="${i}" required> <span>${choice}</span></label>`).join("")}</fieldset>`;
  }

  function routeMeter({ region, routeStep, cleared }) {
    return `<span class="route-count">${cleared}/${region.quests.length} route jobs cleared</span><span class="route-marks" aria-hidden="true">${region.quests.map((_, i) =>
      `<i class="${i < cleared ? "passed" : i + 1 === routeStep ? "current" : ""}"></i>`).join("")}</span>`;
  }

  function renderMission(mission, isDrill = false) {
    current = mission;
    attempts = [];
    selected = [];
    hintUsed = false;
    cleared = false;
    const op = course[mission.chapter];
    const packet = view === "job" ? world.dispatch(mission.id) : null;
    const job = packet?.region;
    const label = isDrill ? `Recall run <span>· ${drill.index + 1} of ${drill.queue.length}</span>`
      : job ? `${job.name} <span>· Field job</span>` : `Operation ${pad(mission.chapter + 1)} <span>· ${op.name}</span>`;
    const badge = isDrill ? "Recall" : difficulty[op.level];
    const number = isDrill ? drill.index + 1 : packet ? packet.routeStep : mission.position + 1;
    const total = isDrill ? drill.queue.length : job ? job.quests.length : op.missions.length;
    const sequence = packet && !packet.routeStep ? "Side job" : `${pad(number)} / ${pad(total)} <span aria-hidden="true">—</span> ${job ? "Route job" : "Mission"}`;
    const dispatch = packet ? `<aside class="packet-dispatch">${window.cairnScenes.render(job.id, "intercept-art")}
      <div><span class="eyebrow">${job.speaker} · Incoming</span><p>${packet.brief}</p></div></aside>` : "";
    screen.innerHTML = `<div class="dashboard"><div class="primary">
      ${intro(label, mission.title, mission.brief)}
      ${dispatch}
      <section class="mission panel" aria-labelledby="mission-heading">
        <div class="mission-head"><h2 class="eyebrow" id="mission-heading">${sequence}</h2><span class="eyebrow">${badge}</span></div>
        ${packet ? `<div class="route-meter" data-route-meter>${routeMeter(packet)}</div>` : ""}
        ${!isDrill && examples[mission.id] ? `<details class="mission-example"${op.level === "Starter" ? " open" : ""}><summary>Show me a quick demo</summary><p>${examples[mission.id]}</p></details>` : ""}
        <div class="packet"><samp class="signal${mission.signal.length <= 10 ? " short" : ""}">${mission.signal}</samp><p id="prompt">${mission.prompt}</p></div>
        <form class="answer" id="answer-form" aria-describedby="prompt">${response(mission.answer)}
          <button class="button action" type="submit">${job ? "Transmit" : "Check answer"}</button>
          <button class="button quiet" id="hint-button" type="button" aria-expanded="false" aria-controls="hint">Hint</button>
        </form>
        <p class="hint" id="hint" hidden>${mission.hint}</p>
        <div class="feedback" id="feedback" aria-live="polite"></div>
        <div class="ledger" id="ledger" hidden><p class="eyebrow">Attempts</p><ol id="attempts"></ol></div>
      </section>
      ${mission.lab ? '<details class="bench panel"><summary>Open workbench</summary><div class="lab" id="lab"></div></details>' : ""}
    </div>${isDrill ? drillStatus() : job ? `<aside class="status panel fight" id="fight" aria-labelledby="fight-heading">${window.cairn.encounter()}</aside>` : status(mission)}</div>`;
    if (mission.lab) window.workbenches[mission.lab](document.querySelector("#lab"));
  }

  function drillStatus() {
    return `<aside class="status panel"><h2 class="eyebrow">Recall run</h2><p class="status-id">Three old jobs at most. Some come back with a different packet.</p><div class="metrics"><div><dt>Mission</dt><dd>${drill.index + 1}/${drill.queue.length}</dd></div><div><dt>Clean</dt><dd>${drill.clean}</dd></div><div><dt>Time</dt><dd>∞</dd></div></div><button type="button" class="button quiet" data-book="log">Field journal</button></aside>`;
  }

  function signals() {
    const cards = course.map((operation, i) => {
      const entries = inOperation(i);
      return `<section class="cairn-panel book-card"><p class="eyebrow">${pad(i + 1)} · ${difficulty[operation.level]} · ${count(entries)}/${entries.length}</p><h3>${operation.name}</h3><p>${operation.description}</p>
        <a class="button" href="${links(continueOp(entries).id)}">Play operation →</a>
        <details class="cairn-log"><summary>All signals</summary><ul class="job-list">${entries.map(item => `<li><a href="${links(item.id)}">${item.title}${Object.hasOwn(state.done, item.id) ? " ✓" : ""}</a></li>`).join("")}</ul></details>
      </section>`;
    });
    const { cleared, total } = window.fieldOps.record();
    return `<div class="book-replays">
        <a class="button" href="#signal-run">Random signal run</a>
        ${count() ? '<a class="button" href="#drill">Recall run</a>' : ""}
        ${cleared >= 5 ? '<a class="button" href="#play/replay">Replay Blackout</a>' : ""}
        ${cleared >= total ? '<a class="button" href="#play/relay">Replay Ghost Relay</a>' : ""}
      </div>
      ${paths.map(path => `<section class="path-band"><h3>${path.title}</h3><p>${path.brief}</p><div class="course-grid">${path.chapters.map(name => cards[course.findIndex(op => op.name === name)]).join("")}</div></section>`).join("")}`;
  }

  function notes() {
    return `<p class="cairn-note">Open an operation to see the rule behind a signal.</p>
      ${course.map((operation, i) => `<details class="cairn-panel chapter book-card"><summary>${pad(i + 1)} · ${operation.name}</summary>
        ${operation.missions.map(mission => `<section class="theory"><h3>${mission.title}</h3><p>${mission.theory}</p><a href="${links(mission.id)}">Try the signal →</a></section>`).join("")}
        <ul class="reading" aria-label="Sources and links">${operation.sources.map(([label, url]) => `<li><a href="${url}" target="_blank" rel="noopener">${label} ↗</a></li>`).join("")}</ul>
      </details>`).join("")}`;
  }

  function playbackRecord() {
    const field = window.fieldOps.record();
    return `<section class="cairn-panel book-card"><p class="eyebrow">Playback history</p><h3>Signals cleared</h3>
      <p class="cairn-note">${field.cleared}/${field.total} prologue rooms · ${count()}/${missions.length} catalog signals · ${field.runs} random runs · ${state.runs} recall runs</p>
      <button type="button" class="button" data-book="signals">Open signal catalog</button>
      ${field.blackout ? '<a class="button" href="#night-calls">Night Calls</a>' : ""}
      ${count() ? '<a class="button" href="#drill">Start recall run</a>' : ""}
    </section>`;
  }

  function openBook(pane) {
    if (!Object.hasOwn(bookNames, pane)) return;
    document.querySelector("#book-title").textContent = bookNames[pane];
    book.querySelectorAll(".book-tabs [data-book]").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.book === pane)));
    if (pane === "signals") bookBody.innerHTML = signals();
    else if (pane === "notes") bookBody.innerHTML = notes();
    else {
      world.desk(bookBody, pane, regionId);
      if (pane === "log") bookBody.insertAdjacentHTML("beforeend", playbackRecord());
    }
    bookBody.scrollTop = 0;
    if (!book.open) book.showModal();
  }

  function startDrill() {
    const queue = missions.filter(({ id }) => Object.hasOwn(state.done, id))
      .map(mission => ({ mission, tie: Math.random() }))
      .sort((a, b) => state.done[a.mission.id].reviews - state.done[b.mission.id].reviews || a.tie - b.tie)
      .slice(0, 3).map(({ mission }) => mission);
    drill = { queue, index: 0, clean: 0 };
    renderDrill();
  }

  function renderDrill() {
    const base = drill.queue[drill.index];
    const remix = remixes[base.id];
    if (!remix) {
      renderMission({ ...base, lab: undefined }, true);
      return;
    }
    const [signal, prompt, answer, hint, result] = remix;
    renderMission({ ...base, brief: "Same idea, new packet. Recall the rule and apply it here.", signal, prompt, answer, hint, result, lab: undefined }, true);
  }

  function showDrillEnd() {
    const { clean, queue } = drill;
    state.runs++;
    save();
    drill = undefined;
    screen.innerHTML = `<div class="library">${intro("Recall run complete", clean === queue.length ? "Clean sweep." : "Run cleared.", `${clean} of ${queue.length} solved on the first try without a hint.`)}
      <section class="panel"><button type="button" class="button" data-book="log">Field journal</button> <a class="button action" href="#play" data-journey>Return to journey →</a></section></div>`;
  }

  function focusTitle() {
    screen.querySelector("h1")?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  function route(focus = false) {
    const raw = location.hash.slice(1);
    const aliases = { journal: "kit", catalog: "signals", course: "signals", intel: "notes", archive: "log" };
    const pane = Object.hasOwn(aliases, raw) ? aliases[raw] : "";
    if (pane && activeRoute) {
      history.replaceState(null, "", `#${activeRoute}`);
      openBook(pane);
      return;
    }
    if (book.open) book.close();
    const hash = !raw || raw === "play" || pane ? world.resume() : raw;
    if (pane) history.replaceState(null, "", `#${hash}`);
    activeRoute = hash;
    const fieldMode = ({ play: "story", "play/replay": "replay", "play/relay": "relay", "signal-run": "run" })[hash];
    const jobId = hash.startsWith("job/") ? hash.slice(4) : "";
    const night = hash === "night-calls" || hash.startsWith("night-calls/");
    if (night && window.fieldOps.record().blackout) {
      view = "world";
      document.body.dataset.mode = "world";
      window.cairnNightCalls.mount(screen, hash.split("/")[1], scene);
    } else if (hash === "world" || hash.startsWith("world/") || hash === "ending" || hash.startsWith("counterfile/") || hash === "afterlight" || hash === "winter" || hash.startsWith("winter/") || (jobId && !world.gate(jobId))) {
      view = "world";
      document.body.dataset.mode = "world";
      world.mount(screen, jobId ? "world" : hash, scene);
    } else if (jobId && world.begin(jobId)) {
      view = "job";
      document.body.dataset.mode = "job";
      const { region } = world.dispatch(jobId);
      scene(region.name, region.id, region.id, "intercept");
      renderMission(byId.get(jobId));
    } else if (typeof fieldMode === "string" || night) {
      view = "field";
      document.body.dataset.mode = "field";
      if (night) {
        history.replaceState(null, "", "#play");
        activeRoute = "play";
      }
      window.fieldOps.mount(screen, fieldMode ?? "story", scene);
    } else {
      document.body.dataset.mode = "course";
      if (hash === "drill" && count()) {
        view = "drill";
        scene("Recall run");
        startDrill();
      } else {
        view = "mission";
        const mission = byId.get(hash.startsWith("mission/") ? hash.slice(8) : state.cursor) ?? byId.get(state.cursor);
        if (state.cursor !== mission.id) {
          state.cursor = mission.id;
          save();
        }
        scene(course[mission.chapter].name);
        renderMission(mission);
        if (hash === "drill") openBook("log");
      }
    }
    if (focus && !book.open) {
      const decision = hash.startsWith("world/") && hash.endsWith("/decision") && screen.querySelector("#district-decision-title");
      if (decision) {
        decision.focus({ preventScroll: true });
        decision.scrollIntoView({ block: "start" });
      } else focusTitle();
    }
    if (pane) openBook(pane);
  }

  function normalize(value) {
    return value.trim().normalize("NFKC").toLowerCase();
  }

  function matches(value, correct, id) {
    const text = normalize(value);
    if (binaryIds.has(id)) return text.replace(/\s/g, "") === correct;
    if (!/^\d+(\.\d+)?$/.test(correct)) return text === normalize(correct);
    if (/^\d*\.?\d+$/.test(text)) return Number(text) === Number(correct);
    const fraction = /^(\d+)\s*\/\s*(\d+)$/.exec(text);
    return fraction !== null && Number(fraction[1]) / Number(fraction[2]) === Number(correct);
  }

  function submit(form) {
    if (cleared || (view === "job" && window.cairn.jammed())) return;
    const { answer } = current;
    const feedback = document.querySelector("#feedback");
    let pass, label;
    if (answer.type === "order") {
      if (selected.length !== answer.choices.length) {
        feedback.innerHTML = '<p class="retry">Choose all the steps before checking.</p>';
        return;
      }
      label = selected.map(i => answer.choices[i]).join(" → ");
      pass = selected.every((item, i) => item === answer.correct[i]);
    } else {
      label = new FormData(form).get("answer")?.trim() ?? "";
      if (!label) {
        feedback.innerHTML = '<p class="retry">Enter an answer first.</p>';
        return;
      }
      pass = typeof answer === "string" ? matches(label, answer, current.id) : Number(label) === answer.correct;
      if (typeof answer !== "string") label = answer.choices[Number(label)];
    }

    attempts.push({ label, pass });
    document.querySelector("#ledger").hidden = false;
    document.querySelector("#attempts").innerHTML = attempts.slice(-3).reverse().map(({ label, pass }, i) =>
      `<li><span>#${pad(attempts.length - i)}</span><span>${escape(label)}</span><span>${pass ? "Clear" : "Retry"}</span></li>`).join("");

    if (!pass) {
      const trace = view === "job" ? window.cairn.mistake() : "";
      feedback.innerHTML = `<p class="retry">${trace ? trace + " " : "Try again. "}${current.hint}</p>`;
      if (view === "job") {
        refreshEncounter();
        if (window.cairn.jammed()) document.querySelector("[data-retune]").focus();
      }
      return;
    }

    cleared = true;
    const clean = attempts.length === 1 && !hintUsed;
    if (view === "drill") {
      if (clean) drill.clean++;
      state.done[current.id].reviews++;
    } else if (!Object.hasOwn(state.done, current.id)) {
      state.done[current.id] = { attempts: attempts.length, hinted: hintUsed, reviews: 0 };
    }
    save();
    if (view === "mission") updateStatus(current);
    const gain = view === "job" ? window.cairn.clear(current.id, clean) : 0;
    if (view === "job") refreshEncounter();
    document.querySelector("#hint").hidden = true;
    form.hidden = true;

    const next = missions[missions.indexOf(current) + 1] ?? missions.find(mission => !Object.hasOwn(state.done, mission.id));
    const forward = view === "drill" ? '<button type="button" class="button action" id="drill-next">Continue →</button>'
      : view === "job" ? window.cairn.nextAction(current.id)
      : next ? `<a class="button action" href="${links(next.id)}">Next mission →</a>`
        : '<button type="button" class="button action" data-book="log">Open field journal</button>';
    let receipt = "";
    if (view === "job") {
      const packet = world.dispatch(current.id);
      screen.querySelector("[data-route-meter]").innerHTML = routeMeter(packet);
      const memory = world.fragment(current.id, true);
      document.body.dataset.beat = memory ? "discovery" : "clear";
      receipt = `<p class="packet-receipt"><strong>${memory ? "Memory recovered" : "What came through"}</strong> ${packet.receipt}</p>${memory}`;
    }
    feedback.innerHTML = `<p class="success">${clean ? "First-pass clear" : "Mission cleared"}${gain ? ` · +${gain} XP` : ""}</p>${receipt}<p class="explain">${current.result}</p>
      ${view === "job" ? `<div class="job-forward">${forward}</div>` : ""}
      <details class="deep"><summary>How it worked</summary><p>${current.theory}</p></details>
      ${canSave ? "" : '<p class="storage-note">This browser blocked local saving. Progress lasts for this tab only.</p>'}${view === "job" ? "" : forward}`;
    feedback.tabIndex = -1;
    feedback.focus();
  }

  function updateOrder() {
    document.querySelectorAll("[data-step]").forEach(button => {
      const position = selected.indexOf(Number(button.dataset.step));
      button.classList.toggle("selected", position !== -1);
      button.setAttribute("aria-pressed", String(position !== -1));
      button.firstElementChild.textContent = position === -1 ? "" : `${position + 1}.`;
    });
    document.querySelector("#undo").disabled = !selected.length;
  }

  function refreshEncounter() {
    document.querySelector("#fight").innerHTML = window.cairn.encounter();
    document.querySelector('#answer-form button[type="submit"]').disabled = window.cairn.jammed();
  }

  function showHint(show) {
    const hint = document.querySelector("#hint");
    hint.hidden = !show;
    document.querySelector("#hint-button").setAttribute("aria-expanded", String(show));
    if (show) hintUsed = true;
  }

  function useTool(id) {
    if (!window.cairn.use(id)) return;
    let message = "";
    if (id === "lantern") {
      showHint(true);
      message = "Field Lantern lit the clue.";
    } else if (id === "bench") {
      const bench = document.querySelector(".bench") ?? document.querySelector(".mission-example");
      if (bench) {
        bench.open = true;
        bench.scrollIntoView({ block: "nearest" });
        message = "Bench Relay connected.";
      } else {
        showHint(true);
        message = "Bench Relay found a clue for this packet.";
      }
    } else if (id === "clamp") {
      const { answer } = current;
      hintUsed = true;
      if (answer.type === "pick") {
        const wrong = [...document.querySelectorAll('#answer-form input[type="radio"]')]
          .find(input => Number(input.value) !== answer.correct);
        wrong.checked = false;
        wrong.disabled = true;
        wrong.closest("label").classList.add("ruled-out");
        message = "Witness Clamp ruled out one choice.";
      } else if (answer.type === "order") {
        message = `First step: ${answer.choices[answer.correct[0]]}`;
      } else {
        showHint(true);
        message = "Witness Clamp found a clue for this packet.";
      }
    } else message = "Pocket Spool cleared Trace.";

    refreshEncounter();
    const feedback = document.querySelector("#feedback");
    feedback.textContent = message;
    feedback.tabIndex = -1;
    feedback.focus({ preventScroll: true });
  }

  screen.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    if (view === "job" && button.dataset.kit) useTool(button.dataset.kit);
    else if (view === "job" && button.hasAttribute("data-retune")) {
      window.cairn.repair();
      refreshEncounter();
      showHint(true);
      document.querySelector('#answer-form button[type="submit"]').focus();
    } else if (button.id === "hint-button") {
      showHint(document.querySelector("#hint").hidden);
    } else if (button.id === "drill-next" && drill && cleared) {
      drill.index++;
      if (drill.index === drill.queue.length) showDrillEnd();
      else renderDrill();
      focusTitle();
    } else if (button.id === "undo") {
      selected.pop();
      updateOrder();
    } else if (button.hasAttribute("data-step")) {
      const item = Number(button.dataset.step);
      if (selected.includes(item)) selected.splice(selected.indexOf(item), 1);
      else selected.push(item);
      updateOrder();
    }
  });

  screen.addEventListener("submit", event => {
    if (event.target.id !== "answer-form") return;
    event.preventDefault();
    submit(event.target);
  });

  document.addEventListener("click", event => {
    if (event.target.closest("[data-echo-audio]")) {
      window.fieldOps.knock();
      return;
    }
    const section = event.target.closest("[data-book]");
    if (section) {
      openBook(section.dataset.book);
      return;
    }
    const link = event.target.closest("a");
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.hasAttribute("data-journey")) {
      event.preventDefault();
      if (book.open) book.close();
      if (activeRoute !== world.resume()) {
        if (location.hash === "#play") route(true);
        else location.hash = "play";
      }
    } else if (book.open && book.contains(link) && link.hash && !link.target) {
      book.close();
    }
  });

  document.querySelector(".skip").addEventListener("click", event => {
    event.preventDefault();
    focusTitle();
  });
  window.addEventListener("hashchange", () => route(true));
  route();
})();
