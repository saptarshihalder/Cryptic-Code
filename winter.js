(() => {
  const cases = window.winterCases;
  const key = "cryptic-code-winter-v1";
  const stages = ["Stress test", "Test the repair", "Fresh evidence", "Filed"];
  const arrival = {
    broadcast: "There are still names on the station wall. Some people correct theirs every Wednesday. Others paint over the lines that lead to their doors. Maela is at the ticket window when the first returned envelope arrives.",
    silence: "The red lamp stays lit outside operating hours. People still leave coins for it. A porter arrives with an envelope for a family whose entry vanished with the register. Maela asks him where he got the address.",
    witness: "The sealed files are still at the Tribunal. On Thursday someone slides an envelope under the hearing-room door. It carries the new address of a household whose old one never appeared in the public report."
  };

  function read() {
    try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
  }

  const progress = {};
  function merge(saved) {
    for (const { id } of cases) {
      const step = saved?.[id];
      progress[id] = Math.max(progress[id] ?? 0, Number.isInteger(step) && step >= 0 && step <= 3 ? step : 0);
    }
    progress.release = progress.release === true || saved?.release === true;
  }
  merge(read());

  function save(id, value) {
    progress[id] = value;
    merge(read());
    try { localStorage.setItem(key, JSON.stringify(progress)); } catch {}
  }

  const finished = () => cases.filter(({ id }) => progress[id] === 3).length;

  function title(tag, heading, note, art) {
    return `<header class="chapter-banner chronicle-banner">${window.cairnScenes.render(art, "chapter-art", true)}
      <div class="chapter-copy"><p class="eyebrow">${tag}</p><h1 id="page-title" tabindex="-1">${heading}</h1><p class="world-sub">${note}</p></div></header>`;
  }

  function controls(fields) {
    return `<div class="winter-controls">${fields.map(([label, options], i) => `<label for="winter-${i}"><span>${label}</span>
      <select id="winter-${i}" name="choice">${options.map((option, j) => `<option value="${j}">${option}</option>`).join("")}</select></label>`).join("")}</div>`;
  }

  function mount(screen, route, ending, onScene) {
    merge(read());
    const index = cases.findIndex(item => item.id === route);
    const item = index >= 0 && (index === 0 || progress[cases[index - 1].id] === 3) ? cases[index] : null;
    if (item) {
      onScene(item.place, item.art, item.art, "counterfile");
      openCase(screen, item, index);
      return;
    }
    if (route === "release" && finished() === cases.length) {
      onScene("Winter Ledger", "root", ending, "aftermath");
      release(screen);
      return;
    }
    onScene("Winter Ledger", "root", ending, "aftermath");
    screen.innerHTML = `<article class="cairn-shell chronicle">${title("Cairnrelay · Act II", "The Winter Ledger", "Six weeks after the dispatch", ending)}
      <section class="cairn-panel chronicle-card"><p class="chronicle-line">${arrival[ending]}</p>
      <p class="chronicle-line">The first cold week is coming. The city needs a way to deliver blankets and reopen claims without rebuilding the same machinery that found people the last time. Four districts agree to test a replacement. Dessa asks Maela to bring the envelope.</p>
      <p class="eyebrow">${finished()}/${cases.length} cases filed</p>
      <ol class="job-list winter-list">${cases.map(({ id, title: name, place }, i) => {
        const label = `<span>${name}<small>${place}</small></span><strong>${progress[id] === 3 ? "Filed" : i === 0 || progress[cases[i - 1].id] === 3 ? "Open" : "Sealed"}</strong>`;
        return `<li>${i === 0 || progress[cases[i - 1].id] === 3 ? `<a href="#winter/${id}">${label}</a>` : `<span>${label}</span>`}</li>`;
      }).join("")}</ol>
      ${finished() === cases.length ? `<a class="button action" href="#winter/release">${progress.release ? "Revisit the release review" : "Open the release review →"}</a>` : ""}
      <a class="button quiet" href="#afterlight">← Afterlight</a></section></article>`;
  }

  function openCase(screen, item, index) {
    let step = progress[item.id];
    screen.innerHTML = `<article class="cairn-shell chronicle">${title(`Winter Ledger · ${index + 1}/${cases.length}`, item.title, item.place + " · " + item.concept, item.art)}
      <nav class="chronicle-nav" aria-label="Case steps">${stages.map((stage, i) => `<button type="button" class="button" data-winter-step="${i}">${stage}</button>`).join("")}</nav>
      <section class="cairn-panel chronicle-card" id="winter-stage"></section>
      <a class="button quiet chronicle-back" href="#winter">← Winter Ledger</a></article>`;
    const root = screen.firstElementChild;
    const stage = root.querySelector("#winter-stage");
    const [prompt, answer, explain] = item.transfer;
    const next = cases[index + 1]?.id ?? "release";

    function draw(focus = false) {
      root.dataset.stage = step;
      root.querySelectorAll("[data-winter-step]").forEach((button, i) => {
        button.disabled = i > progress[item.id];
        if (i === step) button.setAttribute("aria-current", "step");
        else button.removeAttribute("aria-current");
      });
      if (step < 2) {
        const trial = step ? item.repair : item.attack;
        stage.innerHTML = `<h2 tabindex="-1">${stages[step]}</h2>${step === 0 ? `<p class="chronicle-line">${item.opening}</p><blockquote class="winter-dialogue">${item.line}</blockquote>` : ""}
          <p class="chronicle-setup">${trial.lead}</p><form class="winter-form">${controls(trial.controls)}
          <button class="button action" type="submit">Run the bench</button></form>
          <pre class="winter-output" aria-label="Bench transcript" role="status"></pre>
          <button type="button" class="button action" data-winter-next hidden>${step ? "Open fresh evidence →" : "Test a repair →"}</button>`;
      } else if (step === 2) {
        stage.innerHTML = `<h2 tabindex="-1">Fresh evidence</h2><p class="chronicle-line">Veybit asks you to check a different example before the district signs off.</p>
          <form class="chronicle-form"><label for="winter-answer">${prompt}</label><div><input id="winter-answer" name="number" type="text" inputmode="numeric" autocomplete="off" required>
          <button class="button action" type="submit">Check the result</button></div></form>
          <p role="status" class="chronicle-response"></p>
          <details class="chronicle-proof"><summary>Review the argument</summary><p>${item.theory}</p></details>`;
      } else {
        stage.innerHTML = `<p class="eyebrow">✓ Case filed</p><h2 tabindex="-1">Signed by the district</h2>
          <p class="chronicle-line">${item.close}</p><a class="button action" href="#winter/${next}">${next === "release" ? "Review the whole system →" : "Follow the next case →"}</a>
          <details class="chronicle-proof"><summary>Read the argument and solution</summary><p>${item.theory}</p><p>${explain}</p>
          <p><a href="${item.read[1]}" target="_blank" rel="noopener noreferrer">${item.read[0]} ↗</a></p></details>`;
      }
      if (focus) stage.querySelector("h2").focus();
    }

    root.addEventListener("click", event => {
      const button = event.target.closest("button");
      if (!button) return;
      if (button.hasAttribute("data-winter-step")) step = Number(button.dataset.winterStep);
      else if (button.hasAttribute("data-winter-next") && !button.hidden) {
        step++;
        if (step > progress[item.id]) save(item.id, step);
      }
      else return;
      draw(true);
    });

    root.addEventListener("submit", event => {
      event.preventDefault();
      const data = new FormData(event.target);
      if (step < 2) {
        const result = (step ? item.repair : item.attack).go(data.getAll("choice").map(Number));
        const lastLine = result.pass ? (step ? "✓ Repair passed this drill." : "✓ Finding recorded.") : "Keep testing. The case is still open.";
        stage.querySelector(".winter-output").textContent = [...result.output, "", lastLine].join("\n");
        stage.querySelector("[data-winter-next]").hidden = !result.pass;
      } else if (step === 2) {
        const value = data.get("number").trim();
        if (!/^\d+$/.test(value) || Number(value) !== answer) {
          stage.querySelector(".chronicle-response").textContent = "That result would fail the check. Open the argument below, or revisit the bench above.";
          return;
        }
        step++;
        save(item.id, step);
        draw(true);
      }
    });
    draw();
  }

  const releasePlan = [
    ["Two senders share a key and can both restart", ["Durable disjoint nonce spaces", "Both start at the same counter"], "Two durable counters can still collide. Each sender needs a distinct nonce space under the key."],
    ["A receipt includes its own expected root", ["Trust the root in the receipt", "Pin an independently authenticated snapshot root"], "The altered receipt can carry a matching root. Compare it with a root obtained independently."],
    ["Only four of five custodians arrive. One slip may be corrupt.", ["Open using any three slips", "Wait for a fifth slip or verify share authenticity"], "With four points and one possible error, two different quadratics can each fit three points. Recovery needs another trusted check."],
    ["Three independent reports at truthful rate 3/4. Ratio limit 9.", ["Allow all three", "Allow only two"], "Three releases cost 3³ = 27. Two releases cost 3² = 9."]
  ];

  function release(screen) {
    screen.innerHTML = `<article class="cairn-shell chronicle">${title("Winter Ledger · Final review", "The first cold night", "Every district has signed its own test", "root")}
      <section class="cairn-panel chronicle-card" id="winter-release"></section><a class="button quiet chronicle-back" href="#winter">← Winter Ledger</a></article>`;
    const panel = screen.querySelector("#winter-release");
    function draw(focus = false) {
      panel.innerHTML = progress.release
        ? `<p class="eyebrow">✓ Release reviewed</p><h2 tabindex="-1">The door opens inward</h2>
          <p class="chronicle-line">The woman from the queue comes back for blankets. She carries them to the tram with her brother. Veybit starts a log entry and asks what to put in the address field. Maela asks the woman if she wants it entered. The woman says she can remember where she lives.</p>
          <p class="chronicle-line">There’s a gap in the queue after them. Ilex can see the door from his desk. Maela puts two fingers on the glass, then lets her knuckle make the third sound. When Ilex looks up, she opens the door herself.</p>
          <a class="button action" href="#winter">Return to the Winter Ledger</a>`
        : `<h2 tabindex="-1">Review the release</h2><p class="chronicle-line">The city wants all four systems running before the first frost. Each one passed a small test on its own. Check what changes when the service goes live.</p>
          <form class="winter-form">${controls(releasePlan)}<button class="button action" type="submit">Check the release →</button></form>
          <ul class="winter-errors" role="status"></ul>`;
      if (focus) panel.querySelector("h2").focus();
    }
    panel.addEventListener("submit", event => {
      event.preventDefault();
      const choices = new FormData(event.target).getAll("choice").map(Number);
      const errors = releasePlan.filter((_, i) => choices[i] !== (i === 0 ? 0 : 1));
      if (errors.length) {
        panel.querySelector(".winter-errors").innerHTML = errors.map(([_, __, message]) => `<li>${message}</li>`).join("");
        return;
      }
      save("release", true);
      draw(true);
    });
    draw();
  }

  window.cairnWinter = { mount };
})();
