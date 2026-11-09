(() => {
  const story = window.cairnStory;
  const endings = window.cairnEndings;
  const intercepts = window.cairnIntercepts ?? {};
  const echoes = window.cairnEchoes;
  const scenes = window.cairnScenes;
  const chronicle = window.cairnChronicle;
  const key = "cryptic-code-cairnrelay-v1";
  const gear = {
    spool: { name: "Pocket Spool", mark: "↶", text: "Clear two Trace once per job." },
    lantern: { name: "Field Lantern", mark: "◈", text: "Read the clue for the current packet." },
    plate: { name: "Clearplate", mark: "▰", text: "Adds one Trace slot before the channel jams.", passive: true },
    bench: { name: "Bench Relay", mark: "⌁", text: "Connect to a simulator or small worked example." },
    clamp: { name: "Witness Clamp", mark: "⊢", text: "Cross out one wrong choice or find the first step." },
    quiet: { name: "Quiet Coil", mark: "∿", text: "Absorbs the first mistake in each job.", passive: true }
  };

  const districts = story.map((region, index) => ({
    ...region, index,
    jobs: window.course.filter(operation => region.operations.includes(operation.name)).flatMap(operation => operation.missions)
  }));
  const byRegion = new Map(districts.map(region => [region.id, region]));
  const byJob = new Map(districts.flatMap(region => region.jobs.map(job => [job.id, region])));
  const last = districts.at(-1);
  const pad = n => String(n).padStart(2, "0");

  function read() {
    let saved;
    try { saved = JSON.parse(localStorage.getItem(key)); } catch {}
    const done = {};
    const choices = {};
    for (const id of byJob.keys()) if (saved?.done?.[id] === 1 || saved?.done?.[id] === 2) done[id] = saved.done[id];
    for (const region of districts) {
      const index = saved?.choices?.[region.id];
      if (Number.isInteger(index) && region.options?.[index]) choices[region.id] = index;
    }
    return {
      done, choices,
      kit: Array.isArray(saved?.kit) ? [...new Set(saved.kit)].filter(id => typeof id === "string" && Object.hasOwn(gear, id)).slice(0, 2) : ["spool", "lantern"],
      ending: typeof saved?.ending === "string" && Object.hasOwn(endings, saved.ending) ? saved.ending : "",
      pending: byJob.has(saved?.pending) ? saved.pending : "",
      seen: Array.isArray(saved?.seen) ? [...new Set(saved.seen)].filter(id => typeof id === "string" && Object.hasOwn(endings, id)) : []
    };
  }

  const state = read();
  let fight;

  function save() {
    try { localStorage.setItem(key, JSON.stringify(state)); } catch {}
  }

  const complete = id => Object.hasOwn(state.done, id);
  const decided = region => Object.hasOwn(state.choices, region.id);
  const finished = region => region.quests.every(complete);
  const firstOpen = () => districts.find(region => !decided(region)) ?? last;
  const tutorialDone = () => {
    const { cleared, total } = window.fieldOps.record();
    return cleared === total;
  };
  const allowed = region => tutorialDone() && region.index <= firstOpen().index;
  const owned = id => id === "spool" || id === "lantern" || districts.some(region => region.reward === id && decided(region));
  const jobLink = id => `#job/${id}`;
  const worldLink = region => `#world/${region.id}`;
  const fileLink = region => `#counterfile/${region.id}`;
  const fileOpen = region => allowed(region) && finished(region);
  const nextJob = region => region.quests.find(id => !complete(id));

  function standing() {
    let trust = 0, proof = 0, side = 0, xp = 0;
    for (const region of districts) {
      if (decided(region)) {
        if (region.options[state.choices[region.id]].kind === "trust") trust++;
        else proof++;
        xp += 40;
      }
      for (const { id } of region.jobs) {
        if (!complete(id)) continue;
        const main = region.quests.includes(id);
        if (!main) side++;
        xp += (main ? 30 : 20) + (state.done[id] === 2 ? 5 : 0);
      }
    }
    return { trust, proof, side, xp, rank: 1 + Math.floor(xp / 90) };
  }

  function hasWitnessRoute() {
    const { trust, proof, side } = standing();
    return trust >= 2 && proof >= 2 && side >= 2;
  }

  function gate(id) {
    const region = byJob.get(id);
    return region && allowed(region) && (!region.quests.includes(id) || complete(id) || nextJob(region) === id) ? region : null;
  }

  function resume() {
    if (!tutorialDone()) return "play";
    if (state.pending && !complete(state.pending) && gate(state.pending)) return `job/${state.pending}`;
    if (state.ending) return "ending";
    return `world/${firstOpen().id}`;
  }

  function dispatch(id) {
    const region = byJob.get(id);
    const [brief, receipt] = intercepts[id] ?? [
      `An extra signal comes in from ${region.name}. Follow it before you leave the district.`,
      `Veybit filed the result with the other ${region.name} records.`
    ];
    return { region, brief, receipt, routeStep: region.quests.indexOf(id) + 1, cleared: region.quests.filter(complete).length };
  }

  function fragment(id, expanded = false) {
    const echo = echoes[id];
    if (!echo || !complete(id)) return "";
    return `<details class="memory-slip"${expanded ? " open" : ""}><summary>${echo.title}</summary>
      <div class="relic-detail">${scenes.relic(id)}<div><p>${echo.text}</p>
      ${id === "bb84" ? '<button type="button" class="button quiet" data-echo-audio>Play the knock</button>' : ""}</div></div></details>`;
  }

  function begin(id) {
    const region = gate(id);
    if (!region) return null;
    const kit = state.kit.slice();
    fight = { id, region, kit, trace: 0, max: kit.includes("plate") ? 4 : 3, used: new Set(), cleared: false };
    if (!complete(id) && state.pending !== id) {
      state.pending = id;
      save();
    }
    return region;
  }

  function mistake() {
    if (fight.kit.includes("quiet") && !fight.used.has("quiet")) {
      fight.used.add("quiet");
      return "Quiet Coil absorbed that miss.";
    }
    fight.trace = Math.min(fight.max, fight.trace + 1);
    return fight.trace === fight.max ? "Channel jammed. Retune to try again." : "The relay noticed that attempt.";
  }

  function repair() {
    if (!fight || fight.cleared) return;
    fight.trace = 0;
  }

  function use(id) {
    if (!fight || fight.cleared || !fight.kit.includes(id) || !owned(id) || gear[id].passive || fight.used.has(id)) return false;
    if (id === "spool" && fight.trace === 0) return false;
    fight.used.add(id);
    if (id === "spool") fight.trace = Math.max(0, fight.trace - 2);
    return true;
  }

  function clear(id, clean) {
    if (!fight || fight.id !== id || fight.cleared) return 0;
    fight.cleared = true;
    if (complete(id)) return 0;
    const before = standing().xp;
    state.done[id] = clean ? 2 : 1;
    if (state.pending === id) state.pending = "";
    save();
    return standing().xp - before;
  }

  function nextAction(id) {
    const region = byJob.get(id);
    const next = nextJob(region);
    const decision = `<a class="button action" href="${worldLink(region)}/decision">${region === last ? "Choose the final dispatch" : decided(region) ? "Read the decision" : "Make the district decision"} →</a>`;
    if (fileOpen(region) && !chronicle.progress(region.id)) {
      return `${decision} <a class="button" href="${fileLink(region)}">Open counterfile</a>`;
    }
    if (region.quests.includes(id) && next) {
      const title = region.jobs.find(job => job.id === next).title.replace(/\.$/, "");
      return `<a class="button action" href="${jobLink(next)}">Next · ${title} →</a> <a class="button" href="${worldLink(region)}">District map</a>`;
    }
    return finished(region) ? decision : `<a class="button action" href="${worldLink(region)}">Return to district →</a>`;
  }

  function kitToggle(id) {
    if (!owned(id)) return "That tool is still locked.";
    const i = state.kit.indexOf(id);
    if (i !== -1) state.kit.splice(i, 1);
    else if (state.kit.length < 2) state.kit.push(id);
    else return "Both clips are occupied. Unclip a tool first.";
    save();
    return i !== -1 ? `${gear[id].name} unclipped.` : `${gear[id].name} equipped.`;
  }

  function pick(region, choice) {
    if (!allowed(region) || !finished(region) || decided(region) || !region.options?.[choice]) return false;
    state.choices[region.id] = choice;
    save();
    return true;
  }

  function finish(id) {
    if (!Object.hasOwn(endings, id) || !allowed(last) || !finished(last) || (id === "witness" && !hasWitnessRoute())) return false;
    state.ending = id;
    if (!state.seen.includes(id)) state.seen.push(id);
    save();
    return true;
  }

  function encounter() {
    const equipped = fight.kit.map(id => {
      const item = gear[id];
      const spent = fight.used.has(id);
      return `<div class="fight-tool"><span class="tool-mark" aria-hidden="true">${item.mark}</span><div><strong>${item.name}</strong><p>${item.text}</p></div>
        ${item.passive ? `<small>${spent ? "Spent" : "Passive"}</small>` : `<button type="button" class="button" data-kit="${id}"${fight.cleared || spent || (id === "spool" && fight.trace === 0) ? " disabled" : ""}>${spent ? "Spent" : "Use"}</button>`}</div>`;
    }).join("");
    return `<h2 id="fight-heading">Channel status</h2><p class="eyebrow">${fight.region.name}</p>
      <div class="fight-meter"><span>Trace</span><output aria-label="Trace">${fight.trace}/${fight.max}</output></div>
      <div class="fight-pips" aria-hidden="true">${Array.from({ length: fight.max }, (_, i) => `<span${i < fight.trace ? ' class="hot"' : ""}></span>`).join("")}</div>
      ${fight.trace >= fight.max && !fight.cleared ? '<button type="button" class="button action" data-retune>Retune channel</button><p class="fight-caption">Retuning clears Trace. Your answers and clues stay here.</p>' : ""}
      <div class="fight-tools"><h3 class="eyebrow">Equipped kit</h3>${equipped || '<p class="fight-caption">No tools clipped.</p>'}</div>
      <a class="button quiet" href="${worldLink(fight.region)}">← ${fight.region.name}</a>`;
  }

  function skyline() {
    return `<svg class="cairn-art" viewBox="0 0 800 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="cairn-sky" cx=".64" cy=".4" r=".7"><stop stop-color="#465475"/><stop offset=".6" stop-color="#212c49"/><stop offset="1" stop-color="#10192c"/></radialGradient>
        <linearGradient id="cairn-water" x2="0" y2="1"><stop stop-color="#2c3b54"/><stop offset="1" stop-color="#0d1527"/></linearGradient>
        <radialGradient id="cairn-moon"><stop stop-color="#f3e6bc" stop-opacity=".53"/><stop offset="1" stop-color="#e5d4a2" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="800" height="520" fill="url(#cairn-sky)"/>
      <circle cx="607" cy="122" r="108" fill="url(#cairn-moon)"/><circle cx="607" cy="122" r="36" fill="#e9dbb7" opacity=".87"/>
      <g fill="#cbd5eb" opacity=".62"><circle cx="117" cy="84" r="1.4"/><circle cx="323" cy="47" r="1.2"/><circle cx="367" cy="101" r="1.2"/><circle cx="706" cy="84" r="1"/><circle cx="477" cy="68" r="1"/><circle cx="94" cy="158" r="1"/><circle cx="741" cy="143" r="1.7"/><circle cx="194" cy="126" r="1"/><circle cx="269" cy="81" r="1.1"/></g>
      <path d="M0 288l55-47 51 13 60-49 50 26 50-62 79 45 42-40 55 28 55-33 58 40 43-35 46 17 66-49 90 73v282H0Z" fill="#34405a" opacity=".67"/>
      <path d="M0 336l55-57 83 16 70-50 56 39 72-45 62 24 30-16 60 36 46-32 43 12 61-41 54 44 62-26 46 40v240H0Z" fill="#26324b"/>
      <path d="M0 362l88-19 65 22 65-22 91 11 44-24 64 9 58-26 89 16 74-21 82 33 80-18v177H0Z" fill="url(#cairn-water)"/>
      <g fill="#18253c" stroke="#455470" stroke-width="1">
        <path d="M72 347v-24h14v-18h18v18h17v22M162 311v-37h13v-13h28v14h17v36m23-6v-42h16v-32h12v32h15v40M310 341v-41h17v-33h17v33h21v37m37-38v-53h15v-34h10v34h14v49M478 342v-51h13v-13h28v13h16v50m22-39v-64h11v-18h17v18h13v67m37-18v-71h14v-28h17v28h11v71"/>
        <path d="M0 394q128 32 282-4t283-7q108 25 235-4m-800 47q128 24 251-4t236-5q162 29 313-5" fill="none" opacity=".63"/>
      </g>
      <g stroke="#b0a9aa" fill="none" opacity=".22"><ellipse cx="397" cy="261" rx="330" ry="155"/><ellipse cx="397" cy="261" rx="271" ry="124"/><path d="M0 261h800M397 18v463"/></g>
      <polyline points="${districts.map(region => region.point.join(",")).join(" ")}" fill="none" stroke="#d4bf92" stroke-width="1.5" stroke-dasharray="3 5" opacity=".78"/>
      <polyline class="opened-route" points="${districts.filter(allowed).map(region => region.point.join(",")).join(" ")}" fill="none" stroke-width="2"/>
    </svg>`;
  }

  function mapView(region) {
    return `<div class="cairn-map" aria-label="Cairnrelay route map">
      ${skyline()}
      ${districts.map(stop => {
        const current = stop === region;
        const mark = decided(stop) || (stop === last && state.ending) ? "✓" : pad(stop.index + 1);
        const style = `--x:${stop.point[0] / 8}%;--y:${stop.point[1] / 5.2}%`;
        const label = `${stop.name}${allowed(stop) ? "" : " · locked"}`;
        return allowed(stop) ? `<a class="cairn-node" style="${style}" href="${worldLink(stop)}" aria-label="${label}"${current ? ' aria-current="location"' : ""}>${mark}</a>`
          : `<span class="cairn-node locked" style="${style}" aria-label="${label}">${mark}</span>`;
      }).join("")}
      <p class="map-caption mono">CAIRNRELAY TRANSIT · ${region.name}</p>
    </div>`;
  }

  function routeList(region) {
    return `<nav class="district-list" aria-label="Districts">${districts.map(stop => {
      const label = `<span>${pad(stop.index + 1)}</span> ${stop.name}`;
      return allowed(stop) ? `<a href="${worldLink(stop)}"${stop === region ? ' aria-current="location"' : ""}>${label}</a>`
        : `<span class="district-locked">${label}</span>`;
    }).join("")}</nav>`;
  }

  function jobList(jobs) {
    return `<ul class="job-list">${jobs.map(job => {
      const label = `<span>${job.title}</span><small>${complete(job.id) ? "Cleared" : gate(job.id) ? "Open" : "Queued"}</small>`;
      return `<li>${gate(job.id) ? `<a href="${jobLink(job.id)}">${label}</a>` : `<span>${label}</span>`}</li>`;
    }).join("")}</ul>`;
  }

  function decisionView(region) {
    if (!allowed(region) || !finished(region)) return "";
    const title = text => `<h3 id="district-decision-title" class="eyebrow" tabindex="-1">${text}</h3>`;
    if (region === last) {
      const variants = Object.entries(endings).map(([id, entry]) => {
        if (id === "witness" && !hasWitnessRoute()) return '<p class="cairn-note">Sealed report requires two witness choices, two evidence choices, and two side jobs.</p>';
        return `<button class="choice" type="button" data-ending="${id}"><strong>${entry.action}</strong><span>${entry.cost}</span></button>`;
      }).join("");
      return `<section class="cairn-decision">${title("Final dispatch")}<p>${region.reveal}</p>${variants}
        ${state.ending ? '<a class="button quiet" href="#ending">Read your last ending ↗</a>' : ""}</section>`;
    }
    if (decided(region)) {
      const choice = region.options[state.choices[region.id]];
      return `<section class="cairn-decision">${title("Decision recorded")}<p>${choice.outcome}</p><a class="button action" href="${worldLink(districts[region.index + 1])}">Travel to ${districts[region.index + 1].name} →</a></section>`;
    }
    return `<section class="cairn-decision">${title("Choose how to leave")}<p>${region.reveal}</p><p>${region.choice}</p>
      ${region.options.map((choice, i) => `<button class="choice" type="button" data-choice="${i}"><strong>${choice.name}</strong><span>${choice.kind === "trust" ? "Build witness trust" : "Keep evidence"}</span></button>`).join("")}</section>`;
  }

  function heading(tag, title, note) {
    return `<p class="eyebrow world-tag">${tag}</p><h1 id="page-title" tabindex="-1">${title}</h1><p class="world-sub">${note}</p>`;
  }

  function inventory() {
    return `<section class="cairn-panel" aria-labelledby="kit-title"><p class="eyebrow">Loadout · ${state.kit.length}/2 clips</p><h2 id="kit-title">Field kit</h2>
      <p class="cairn-note">Choose two tools. Your loadout and fresh tool charges take effect at the start of your next job.</p>
      <div class="kit-list">${Object.entries(gear).map(([id, item]) => {
        const equipped = state.kit.includes(id);
        const available = owned(id);
        const source = districts.find(region => region.reward === id);
        return `<div class="kit-item"><span class="tool-mark" aria-hidden="true">${item.mark}</span><div><strong>${item.name}</strong><p>${item.text}</p>${!available ? `<small>Recover in ${source.name}</small>` : ""}</div>
          <button type="button" class="button" data-equip="${id}" aria-pressed="${equipped}"${available ? "" : " disabled"}>${available ? equipped ? "Unclip" : "Equip" : "Locked"}</button></div>`;
      }).join("")}</div></section>`;
  }

  function ledger() {
    const recorded = districts.filter(region => decided(region) || region.jobs.some(job => complete(job.id)));
    const stats = standing();
    const echoIds = Object.keys(echoes);
    const found = echoIds.filter(complete);
    const nextEcho = echoIds.find(id => !complete(id));
    const filed = districts.filter(region => chronicle.progress(region.id) >= 3).length;
    return `<section class="cairn-panel book-card">
      <p class="eyebrow">${found.length} of ${echoIds.length} fragments recovered</p><h3>What the city kept</h3>
      ${found.map(id => fragment(id)).join("")}
      ${nextEcho ? `<p class="cairn-note">Next fragment · ${byJob.get(nextEcho).name}</p>` : ""}
    </section>${tutorialDone() ? `<section class="cairn-panel book-card"><p class="eyebrow">${filed}/${districts.length} filed</p><h3>Counterfiles</h3>
      <ul class="job-list">${districts.map(region => {
        const title = window.cairnFiles[region.id].title;
        const progress = chronicle.progress(region.id);
        const label = `<span>${fileOpen(region) ? title : region.name}</span><small>${progress === 4 ? "Reconstructed" : progress >= 3 ? "Filed" : fileOpen(region) ? "Open" : "Sealed"}</small>`;
        return `<li>${fileOpen(region) ? `<a href="${fileLink(region)}">${label}</a>` : `<span>${label}</span>`}</li>`;
      }).join("")}</ul></section>` : ""}<section class="cairn-panel book-card"><p class="eyebrow">Signal log</p><h3>Recovered records</h3>
      <p class="cairn-note">${stats.trust} witness choices · ${stats.proof} evidence choices · ${stats.side} side jobs</p>
      ${recorded.length ? recorded.map(region => `<details class="cairn-log"><summary>${region.name}</summary>${decided(region) ? `<p>${region.options[state.choices[region.id]].outcome}</p>` : ""}
        ${region.jobs.filter(job => complete(job.id)).map(job => `<p><strong>${job.title}</strong> ${dispatch(job.id).receipt} ${job.result}</p>`).join("")}</details>`).join("") : '<p class="cairn-note">The first records come in from Brine Gate.</p>'}
      ${state.seen.length ? `<p class="cairn-note">Endings seen: ${state.seen.map(id => endings[id].name).join(" · ")}</p><a href="#ending" class="button">Read last ending</a> <a href="#winter" class="button">Winter Ledger · Act II</a>` : ""}</section>`;
  }

  function desk(slot, pane, locationId) {
    if (pane === "map") {
      const region = byRegion.get(locationId) ?? firstOpen();
      slot.innerHTML = `<section class="map-wrap cairn-panel book-map">${mapView(region)}${routeList(region)}</section>`;
      return;
    }
    if (pane === "log") {
      slot.innerHTML = ledger();
      return;
    }
    const draw = (message = "", equip = "") => {
      slot.innerHTML = `<div><p class="cairn-flash" role="status"${message ? "" : " hidden"}>${message}</p>${inventory()}</div>`;
      slot.firstElementChild.addEventListener("click", event => {
        const button = event.target.closest("[data-equip]");
        if (button) draw(kitToggle(button.dataset.equip), button.dataset.equip);
      });
      if (equip) slot.querySelector(`[data-equip="${equip}"]`)?.focus({ preventScroll: true });
    };
    draw();
  }

  function portrait(region) {
    const [top, coat] = [["#bb9472","#574457"],["#d0b38b","#78554a"],["#a99189","#4c526f"],["#c1a595","#49536e"],["#c8ad90","#695662"],["#8ab5c0","#3e637b"],["#bb9472","#574457"]][region.index];
    return `<svg class="speaker-portrait" viewBox="0 0 54 64" aria-hidden="true">
      <rect width="54" height="64" fill="#1a263a"/>
      <path d="M4 60 11 43l14-7 16 5 11 19" fill="${coat}"/>
      <path d="m25 43 2-12 11-5 1 16-6 7Z" fill="${top}" opacity=".8"/>
      <path d="M17 18l9-10 14 6 3 15-9 12-12-7Z" fill="${top}"/>
      <path d="m15 25-2-11 10-10 17 4 5 14-8-3-5-7-5 11-6 9Z" fill="#282a3b"/>
      <path d="M28 25h4m6 0h3" stroke="#342d39" stroke-linecap="round"/>
      <path d="M4 59h46M7 8v8m0-8h8" stroke="#bcaa94" stroke-opacity=".55"/>
    </svg>`;
  }

  function phase(region) {
    if (region === last && state.ending) return "aftermath";
    if (decided(region)) return "departure";
    if (finished(region)) return "decision";
    return region.jobs.some(job => complete(job.id)) ? "trail" : "arrival";
  }

  function world(region, beat) {
    const open = allowed(region);
    const next = nextJob(region);
    const main = region.quests.map(id => region.jobs.find(job => job.id === id));
    const extras = region.jobs.filter(job => !region.quests.includes(job.id));
    const stats = standing();
    const status = { arrival: "Arrival", trail: "On the trail", decision: "Decision ahead", departure: "Route open", aftermath: "After the dispatch" }[beat];
    return `<div class="chapter-banner">${scenes.render(region.id, "chapter-art", beat !== "arrival")}
      <div class="chapter-copy">${heading(`Cairnrelay · ${pad(region.index + 1)} / ${pad(districts.length)}`, region.name, region.signal)}
      ${open ? `<span class="chapter-phase">${status}</span>` : ""}</div>
      <div class="cairn-nav">${open && next ? `<a class="button action quick-job" href="${jobLink(next)}">Next job →</a>` : ""}${open ? '<a class="button" href="#night-calls">Night Calls</a>' : ""}<button type="button" class="button" data-book="kit">Field kit</button></div></div>
      <div class="cairn-grid">
        <section class="map-wrap cairn-panel">
          ${mapView(region)}
          ${routeList(region)}
          <div class="cairn-stats" aria-label="Operator status"><span>Rank <b>${stats.rank}</b></span><span><b>${stats.xp}</b> XP</span><span>Witness <b>${stats.trust}</b></span><span>Evidence <b>${stats.proof}</b></span></div>
        </section>
        <section class="cairn-panel district-panel" aria-labelledby="district-title">
          <p class="eyebrow">District ${pad(region.index + 1)}</p>
          <h2 id="district-title">${open ? "The dispatch" : "Incoming route"}</h2>
          ${open ? `<p class="district-scene">${region.scene}</p><blockquote class="district-dialogue">${portrait(region)}<div><footer>${region.speaker} <span>· ${region.role}</span></footer><p>${region.line}</p></div></blockquote>
          <p class="cairn-note">${region.orders}</p>
          ${next ? `<a class="button action" href="${jobLink(next)}">Open next job →</a>` : ""}
          <details class="cairn-log" open><summary>Route jobs · ${region.quests.filter(complete).length}/${region.quests.length}</summary>${jobList(main)}</details>
          ${extras.length ? `<details class="cairn-log"><summary>Side jobs · ${extras.filter(job => complete(job.id)).length}/${extras.length}</summary>${jobList(extras)}</details>` : ""}
          ${fileOpen(region) ? `<aside class="counterfile-invite"><p class="eyebrow">${chronicle.progress(region.id) >= 3 ? "Filed · Counterfile" : "New · Counterfile"}</p><a href="${fileLink(region)}">${window.cairnFiles[region.id].title} →</a><p>Hear two accounts, test the record, and decide what the evidence can show.</p></aside>` : ""}
          ${decisionView(region)}`
          : '<p class="district-scene">Veybit is still picking up the distress call. Finish Blackout and Ghost Relay to reach the city.</p><a class="button action" href="#play">Continue prologue →</a>'}
        </section>
      </div>`;
  }

  function mount(screen, hash, onScene = () => {}) {
    const requested = byRegion.get(hash.split("/")[1]);
    const region = requested && allowed(requested) ? requested : firstOpen();
    if (hash.startsWith("counterfile/") && requested && fileOpen(requested)) {
      chronicle.mount(screen, requested, onScene);
      return;
    }
    if (hash === "afterlight" && state.ending) {
      onScene("Afterlight", last.id, state.ending, "aftermath");
      chronicle.afterlight(screen, state.ending);
      return;
    }
    if ((hash === "winter" || hash.startsWith("winter/")) && state.ending) {
      window.cairnWinter.mount(screen, hash.split("/")[1], state.ending, onScene);
      return;
    }
    function draw(message = "") {
      const ending = hash === "ending" ? endings[state.ending] : null;
      const beat = ending ? "ending" : phase(region);
      onScene(ending ? "Dawn" : region.name, ending ? last.id : region.id, ending ? state.ending : region.id, beat);
      const content = ending
        ? `<div class="cairn-ending cairn-panel">${scenes.render(state.ending, "ending-art", true)}<div class="dawn-story">${heading("Dawn · Cairnrelay", ending.name, ending.text)}
            <p>${ending.after}</p><p>${ending.coda.lines[state.choices[ending.coda.district]] ?? ""}</p>
            <a class="button action" href="#afterlight">Six weeks later →</a> <button type="button" class="button" data-book="log">Open journal</button> <a class="button" href="#world/root">Revisit final dispatch</a></div></div>`
        : world(region, beat);
      screen.innerHTML = `<div class="cairn-shell"><p class="cairn-flash" role="status"${message ? "" : " hidden"}>${message}</p>${content}</div>`;
      const root = screen.firstElementChild;
      root.addEventListener("click", event => {
        const button = event.target.closest("button");
        if (!button) return;
        if (button.hasAttribute("data-choice") && pick(region, Number(button.dataset.choice))) {
          draw(region.reward ? `${gear[region.reward].name} recovered. Equip it in the Fieldbook.` : "Decision recorded.");
          screen.querySelector(".cairn-decision a")?.focus();
        } else if (button.dataset.ending && finish(button.dataset.ending)) location.hash = "ending";
      });
    }
    draw();
  }

  window.cairn = {
    mount, desk, resume, dispatch, fragment, gate, begin, encounter, mistake, repair, use, clear, nextAction,
    jammed: () => Boolean(fight && fight.trace >= fight.max && !fight.cleared)
  };
})();
