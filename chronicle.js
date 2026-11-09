(() => {
  const files = window.cairnFiles;
  const key = "cryptic-code-counterfiles-v1";
  let saved;
  try { saved = JSON.parse(localStorage.getItem(key)); } catch {}
  const progress = Object.fromEntries(Object.keys(files).map(id => {
    const value = saved?.[id];
    return [id, Number.isInteger(value) && value >= 0 && value <= 4 ? value : 0];
  }));

  const proofs = {
    brine: ["Two logs show marks 11 and 4. If the second event happened later, enter the sixth smallest possible elapsed count.", 65, "The first possible count is 5. Add five complete cycles of 12 to reach 65."],
    moth: ["Treat the XOR of two unknown four-bit messages as the only observation. How many ordered plaintext pairs are consistent with that observation?", 16, "Each of 16 possible first messages determines exactly one second message. The attacker still learns their XOR."],
    cinder: ["Keep base 5 and modulus 23. If the sender uses exponent 3 and an intermediary substitutes their own share using exponent 2, what shared value does the sender obtain?", 8, "The substituted share is 5² ≡ 2 mod 23. The sender computes 2³ ≡ 8. This is a key shared with the intermediary."],
    ash: ["An exact count on all records is 38. On the same snapshot with Maela’s record excluded, it is 37. Enter 1 if her tag satisfied the query, 0 otherwise.", 1, "The two authorized outputs differ by exactly her contribution. Their difference reveals her private bit. Query policy must account for combined observations."],
    glass: ["A fixed false degree-two polynomial has exactly two agreement points in a field of 11 elements. Draw three times uniformly with replacement. What is the numerator of its survival probability over denominator 1331?", 8, "The draws are independent. Each succeeds with probability 2/11, so the false claim survives with probability 8/1331."],
    rain: ["You need the distance bound to be at most 1/64, with min-entropy still 20. What is the largest integer output length this bound certifies?", 10, "The inequality ½·2^((ℓ−20)/2) ≤ 2⁻⁶ gives ℓ ≤ 10. A lower min-entropy estimate would reduce that budget further."],
    root: ["Two accepting responses with a reused commitment are s₁ = 8 for c₁ = 1 and s₂ = 1 for c₂ = 4. Recover the secret in the field of 11 residues.", 5, "The response difference is −7 ≡ 4. The challenge difference is 3, whose inverse is 4 modulo 11. Thus x ≡ 4·4 ≡ 5."]
  };
  const stops = ["First account", "Second account", "Test the record", "Filed"];
  const objects = ["hex", "reuse", "lwe", "indist", "zk", "bb84", "relay-repair"];

  function advance(id, step) {
    progress[id] = Math.max(progress[id], step);
    try {
      const latest = JSON.parse(localStorage.getItem(key)) ?? {};
      for (const name of Object.keys(files)) {
        const value = latest[name];
        if (Number.isInteger(value) && value >= 0 && value <= 4) progress[name] = Math.max(value, progress[name]);
      }
      localStorage.setItem(key, JSON.stringify(progress));
    } catch {}
  }

  function banner(tag, title, note, visual) {
    return `<div class="chapter-banner chronicle-banner">${window.cairnScenes.render(visual, "chapter-art", true)}
      <div class="chapter-copy"><p class="eyebrow">${tag}</p><h1 id="page-title" tabindex="-1">${title}</h1><p class="world-sub">${note}</p></div></div>`;
  }

  function account([speaker, ...lines], tag = "h2") {
    return `<${tag} class="chronicle-speaker" tabindex="-1">${speaker}</${tag}>${lines.map(line => `<p class="chronicle-line">${line}</p>`).join("")}`;
  }

  function mount(screen, region, onScene) {
    const { id, name } = region;
    const file = files[id];
    const [proof, answer, worked] = proofs[id];
    let step = Math.min(3, progress[id]);

    screen.innerHTML = `<article class="cairn-shell chronicle">${banner("Counterfile · " + name, file.title, file.time, id)}
      <nav class="chronicle-nav" aria-label="Counterfile steps">${stops.map((label, i) =>
        `<button class="button" type="button" data-stage="${i}"><span>0${i + 1}</span> ${label}</button>`).join("")}</nav>
      <section class="cairn-panel chronicle-card" id="counterfile-stage"></section>
      <a class="button quiet chronicle-back" href="#world/${id}">← Return to ${name}</a></article>`;
    const root = screen.firstElementChild;
    const stage = root.querySelector("#counterfile-stage");

    function draw(focus = false) {
      onScene(name, id, id, step === 3 ? "discovery" : "counterfile");
      root.dataset.stage = step;
      root.querySelectorAll("[data-stage]").forEach((button, i) => {
        button.disabled = i > Math.min(progress[id], 3);
        if (i === step) button.setAttribute("aria-current", "step");
        else button.removeAttribute("aria-current");
      });

      if (step < 2) {
        stage.innerHTML = `${account(file.scenes[step])}<button type="button" class="button action" data-next>${step ? "Test the record →" : "Hear the other account →"}</button>`;
      } else if (step === 2) {
        stage.innerHTML = `<h2 tabindex="-1">Check the city’s claim</h2><div class="chronicle-docs">
          <div><p class="eyebrow">Official account</p><p>${file.claim}</p></div><div><p class="eyebrow">Independent record</p><p>${file.record}</p></div></div>
          <p class="chronicle-setup">${file.setup}</p><div class="lab chronicle-lab"></div>
          <h3>${file.question}</h3><div class="chronicle-answers">${file.answers.map(([label], i) =>
            `<button class="choice" type="button" data-record="${i}">${label}</button>`).join("")}</div>
          <p class="chronicle-response" role="status"></p>`;
        window.workbenches[file.lab](stage.querySelector(".chronicle-lab"));
      } else {
        const cleared = progress[id] === 4;
        stage.innerHTML = `<p class="eyebrow">✓ Counterfile saved</p><h2 tabindex="-1">What goes in the sleeve</h2><div class="chronicle-recovered">${window.cairnScenes.relic(objects[region.index])}<p class="chronicle-line">${file.consequence}</p></div>
          <div class="chronicle-actions"><a class="button action" href="#world/${id}">Return to the dispatch →</a><button class="button quiet" type="button" data-book="log">Open Fieldbook</button></div>
          <details class="chronicle-proof"><summary>Go deeper · Reconstruct the argument${cleared ? " ✓" : ""}</summary>
          <p>${file.theory}</p><details><summary>${file.exercise[0]}</summary><p>${file.exercise[1]}</p></details>
          <form class="chronicle-form"><label for="proof-answer">${proof}</label>
          <div><input id="proof-answer" name="proof" type="text" inputmode="numeric" autocomplete="off" required>
          <button class="button" type="submit">Check</button></div>
          <p class="chronicle-response" role="status">${cleared ? "✓ Reconstruction saved." : ""}</p></form></details>`;
      }
      if (focus) stage.querySelector("h2").focus();
    }

    root.addEventListener("click", event => {
      const button = event.target.closest("button");
      if (!button) return;
      if (button.hasAttribute("data-stage")) step = Number(button.dataset.stage);
      else if (button.hasAttribute("data-next")) advance(id, ++step);
      else if (button.hasAttribute("data-record")) {
        const [, error] = file.answers[Number(button.dataset.record)];
        if (error) {
          stage.querySelector(".chronicle-response").textContent = error;
          return;
        }
        advance(id, ++step);
      } else return;
      draw(true);
    });

    root.addEventListener("submit", event => {
      event.preventDefault();
      const value = new FormData(event.target).get("proof").trim();
      const response = event.target.querySelector(".chronicle-response");
      if (!/^\d+$/.test(value) || Number(value) !== answer) {
        response.textContent = "The record still disagrees. Try the worked example above, then apply the same steps here.";
        return;
      }
      advance(id, 4);
      response.textContent = `✓ Reconstruction saved. ${worked ?? file.exercise[1]}`;
      root.querySelector(".chronicle-proof summary").textContent = "Go deeper · Reconstruct the argument ✓";
    });

    draw();
  }

  function afterlight(screen, ending) {
    const entry = window.cairnAfterlight[ending];
    screen.innerHTML = `<article class="cairn-shell chronicle">${banner("Afterlight · Cairnrelay", entry.title, "Six weeks after the dispatch", ending)}
      <section class="cairn-panel chronicle-card">${entry.scenes.map(scene => account(scene)).join("")}
        <div class="chronicle-actions"><a class="button action" href="#winter">Open the Winter Ledger →</a><a class="button" href="#ending">Return to dawn</a><button class="button quiet" type="button" data-book="log">Open Fieldbook</button></div>
      </section></article>`;
  }

  window.cairnChronicle = { mount, afterlight, progress: id => progress[id] ?? 0 };
})();
