(() => {
  const mod = (n, p) => (n % p + p) % p;
  const bits = n => n.toString(2).padStart(4, "0");
  const shift = (text, n) => [...text].map(c => String.fromCharCode(65 + mod(c.charCodeAt(0) - 65 + n, 26))).join("");
  const calls = [
    {
      id: "lamp", art: "brine", place: "Brine Gate", title: "Last light at the gate", voice: "Maela",
      opening: "The tea seller has gone home. A girl waits under the red lamp with her father’s ticket. The staff gate can answer her, but the old receiver has spun its dial again.",
      clue: "Match the first letter to its mark on the dial. The rest of the word moves with it.",
      open: "The gate answers. The girl is close enough to touch the brass. She asks whether the light can stay on until her father comes up the stairs.",
      keepsake: "hex",
      choices: [
        ["Keep the red lamp on", "The girl lays the ticket on the sill and stands where her father can see her. When he comes up, he’s still wearing the gloves he wears to count change."],
        ["Send a porter to the stairs", "The porter comes back with her father and a parcel of cold bread. The girl takes the parcel first. Her father lets her carry it the whole way home."]
      ],
      puzzle(run) {
        const word = ["OPEN", "LAMP", "RING", "WAIT"][run % 4];
        const turns = 2 + (run % 5);
        const answer = shift(word, turns);
        return {
          signal: answer, prompt: `The first decoded letter should be ${word[0]}. Which dial setting gives it?`,
          options: [turns - 1, turns, turns + 1].map(n => [`Back ${n}`, shift(answer, -n)]),
          correct: 1, why: `Moving every letter back ${turns} places gives ${word}.`
        };
      }
    },
    {
      id: "blanket", art: "moth", place: "Mothworks", title: "One blanket short", voice: "Dessa",
      opening: "A porter counted the beds from the doorway and missed the cot behind the curtain. Dessa wants the heater on before the next delivery comes.",
      clue: "Use 1 for a switch that needs flipping. Use 0 where the two rows already match.",
      open: "The heater catches. Someone in the ward asks if there’s enough power left to warm the kettle. Dessa turns the question over to you.",
      keepsake: "reuse",
      choices: [
        ["Warm the kettle", "The first cup goes to the porter. He holds it in both hands while Dessa brings him behind the curtain to count the cot."],
        ["Run the spare radiator", "Dessa takes the smallest bowl off the cold sill and puts it back by the radiator. She tells the child in the cot to choose where it ought to go in the morning."]
      ],
      puzzle(run) {
        const have = [12, 9, 5, 10][run % 4], want = [6, 3, 8, 7][run % 4];
        const mask = have ^ want, options = [mask ^ 8, mask ^ 1, mask];
        return {
          signal: `${bits(have)} → ${bits(want)}`, prompt: "Which switch mask turns the left row into the right one?",
          options: options.map(n => [bits(n), "Output " + bits(have ^ n)]), correct: 2,
          why: `${bits(have)} XOR ${bits(mask)} = ${bits(want)}. Only the differing positions flipped.`
        };
      }
    },
    {
      id: "porter", art: "cinder", place: "Cinder Court", title: "Two orders for the same tram", voice: "Orven",
      opening: "Orven finds three instructions pinned to the court door. One is an old order someone has brought back. One has been altered. The third tells the porter where to meet the last tram.",
      clue: "Look for a valid tag and the next sequence number together. An old order can still carry a valid tag.",
      open: "The new order is real. It sends the porter to the far platform, where there’s enough room to load a wheelchair. Orven asks what to do with the other two orders.",
      keepsake: "lwe",
      choices: [
        ["Keep the old order as evidence", "Orven puts it in a dry sleeve. Under the reason for refusal, he writes ‘already acted on’ in letters large enough for the next clerk to read."],
        ["Warn the other porters first", "The porter copies the two sequence numbers onto his cuff. At the far platform he reads them aloud before he asks anyone to lift."]
      ],
      puzzle(run) {
        const last = 37 + run % 28, correct = run % 3;
        const options = [[`Order ${last + 1}`, "Tag valid"], [`Order ${last}`, "Tag valid"], [`Order ${last + 1}`, "Tag invalid"]];
        return {
          signal: `LAST ACCEPTED · ${last}`, prompt: "Accept the next order only if its tag verifies. Which one gets through?",
          options: options.map((_, i) => options[mod(i - correct, 3)]), correct,
          why: `Order ${last + 1} has a valid tag and is the next in sequence. Checking both blocks altered packets and old replays.`
        };
      }
    },
    {
      id: "drawer", art: "glass", place: "Glass Tribunal", title: "The drawer with two keys", voice: "Sere",
      opening: "A witness has agreed to let Sere read one entry. The second custodian has just come in from the rain. They each put a slip on the table. The witness waits by the door.",
      clue: "Moving from position 1 to 2 adds the slope once. Subtract that same amount to move from position 1 back to 0.",
      open: "The drawer opens. Sere reads the correction aloud. The witness asks where her old slip will go.",
      keepsake: "zk",
      choices: [
        ["Hand the slip back", "She folds it once and puts it in her purse. Before she leaves, she asks Sere for the little pencil that was on the table. She wants to write her new address herself."],
        ["Seal it in the sleeve she chose", "Sere writes the date on the sleeve. The witness turns it over, checks that there’s room for her signature, and signs with the sleeve still in her lap."]
      ],
      puzzle(run) {
        const secret = 3 + run % 7, slope = 2 + run % 5;
        const first = mod(secret + slope, 17), second = mod(secret + 2 * slope, 17);
        return {
          signal: `f(1) = ${first}   ·   f(2) = ${second}`, prompt: "The slips lie on a line. In arithmetic that wraps at 17, what is the value at position 0?",
          options: [secret, first, mod(first + 1, 17)].map(n => [String(n), "Candidate drawer code"]), correct: 0,
          why: `The slope is ${slope}. Move one step back from ${first} to get ${secret}. Two distinct points determine the line.`
        };
      }
    }
  ];
  const key = "cryptic-code-night-calls-v1";

  function read(saved) {
    return Object.fromEntries(calls.map(({ id }) => {
      const prior = saved?.[id];
      const run = Number.isInteger(prior?.run) && prior.run >= 0 && prior.run < 1000000 ? prior.run : 0;
      const choice = prior?.choice === 0 || prior?.choice === 1 ? prior.choice : null;
      const seen = (Number.isInteger(prior?.seen) ? prior.seen & 3 : 0) | (choice === null ? 0 : 1 << choice);
      return [id, { run, choice, seen, opened: prior?.opened === true || choice !== null }];
    }));
  }

  function stored() {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved) return read(saved);
    } catch {}
    return null;
  }

  let progress = stored() ?? read();
  function save(id, patch) {
    const latest = stored() ?? progress;
    const entry = { ...progress[id], ...patch };
    entry.seen |= latest[id].seen;
    progress = { ...latest, [id]: entry };
    try { localStorage.setItem(key, JSON.stringify(progress)); } catch {}
  }

  const link = id => `#night-calls/${id}`;
  const available = index => index === 0 || Boolean(progress[calls[index - 1].id].seen);
  function banner(art, tag, title, note, lit = false) {
    return `<header class="chapter-banner chronicle-banner">${window.cairnScenes.render(art, "chapter-art", lit)}
      <div class="chapter-copy"><p class="eyebrow">${tag}</p><h1 id="page-title" tabindex="-1">${title}</h1><p class="world-sub">${note}</p></div></header>`;
  }

  function board(screen, onScene) {
    onScene("Night Calls", "", "ghost", "arrival");
    const filed = calls.filter(({ id }) => progress[id].seen).length;
    const next = calls.find(({ id }, index) => !progress[id].seen && available(index));
    screen.innerHTML = `<article class="cairn-shell chronicle night-calls">${banner("ghost", "Veybit · Unassigned signals", "Night Calls", "Short calls from people still out after dark.", filed > 0)}
      <section class="cairn-panel chronicle-card"><p class="eyebrow">${filed}/${calls.length} callers answered</p>
      <h2>The calls on the board</h2><p class="chronicle-line">Pick up a signal, open the channel, then decide how to help. Each call is a small story you can finish on its own.</p>
      ${next ? `<a class="button action" href="${link(next.id)}">Answer next call →</a>` : ""}
      <ol class="job-list winter-list call-list">${calls.map(({ id, title, place }, index) => {
        const { seen, opened } = progress[id];
        const status = seen ? "Answered" : opened ? "In progress" : available(index) ? "Incoming" : "Stand by";
        const label = `<span>${title}<small>${place}</small></span><strong>${status}</strong>`;
        return `<li>${available(index) ? `<a href="${link(id)}">${label}</a>` : `<span>${label}</span>`}</li>`;
      }).join("")}</ol><a class="button quiet" href="#play" data-journey>← Return to the story</a></section></article>`;
  }

  function mount(screen, id, onScene) {
    progress = stored() ?? progress;
    const index = calls.findIndex(item => item.id === id);
    if (index < 0 || !available(index)) {
      board(screen, onScene);
      return;
    }
    const call = calls[index];
    const next = calls[index + 1];
    const stageNames = ["Open the channel", "Make the call", "Hear back"];

    function draw(focus = false) {
      const entry = progress[id], puzzle = call.puzzle(entry.run);
      const offset = entry.run % puzzle.options.length;
      const settings = puzzle.options.slice(offset).concat(puzzle.options.slice(0, offset));
      const step = entry.choice !== null ? 2 : entry.opened ? 1 : 0;
      onScene(call.place, call.art, call.art, step === 2 ? "discovery" : "intercept");
      const content = [
        () => `<p class="chronicle-line">${call.opening}</p><samp class="call-signal">${puzzle.signal}</samp>
          <p class="chronicle-setup">${puzzle.prompt}</p><div class="call-options" role="group" aria-label="Receiver settings">${settings.map(([label, reading], i) =>
            `<button class="choice" type="button" data-tune="${(i + offset) % settings.length}"><strong>${label}</strong><span>${reading}</span></button>`).join("")}</div>
          <p class="chronicle-response" role="status"></p><details class="chronicle-proof"><summary>Ask Veybit for a hint</summary><p>${call.clue}</p></details>`,
        () => `<p class="call-confirm">✓ ${puzzle.why}</p><p class="chronicle-line">${call.open}</p>
          <div class="call-options" role="group" aria-label="Choose a response">${call.choices.map(([label], i) => `<button type="button" class="choice" data-respond="${i}">${label} →</button>`).join("")}</div>`,
        () => `<div class="chronicle-recovered">${window.cairnScenes.relic(call.keepsake)}<p class="chronicle-line">${call.choices[entry.choice][1]}</p></div>
          <div class="chronicle-actions">${next ? `<a class="button action" href="${link(next.id)}">${progress[next.id].seen ? "Revisit" : "Answer"} ${next.title} →</a>` : '<a class="button action" href="#night-calls">See the dispatch board →</a>'}
          <button class="button" type="button" data-retry>Replay with a new signal</button></div>`
      ][step]();
      screen.innerHTML = `<article class="cairn-shell chronicle night-calls">${banner(call.art, `Night Call ${index + 1}/${calls.length} · ${call.voice}`, call.title, call.place, step > 0)}
        <ol class="call-stages" aria-label="Call progress">${stageNames.map((label, i) =>
          `<li${i === step ? ' aria-current="step"' : ""}${i < step ? ' class="passed"' : ""}>${i < step ? "✓ " : ""}${label}</li>`).join("")}</ol>
        <section class="cairn-panel chronicle-card"><h2 tabindex="-1">${step === 2 ? "Caller answered" : stageNames[step]}</h2>${content}</section>
        <div class="chronicle-actions call-back"><a class="button quiet" href="#night-calls">← Dispatch board</a><a class="button quiet" href="#play" data-journey>Return to the story</a></div></article>`;
      const root = screen.firstElementChild;
      root.addEventListener("click", event => {
        const button = event.target.closest("button");
        if (!button) return;
        if (button.hasAttribute("data-tune")) {
          if (Number(button.dataset.tune) !== puzzle.correct) {
            root.querySelector(".chronicle-response").textContent = call.clue;
            return;
          }
          save(id, { opened: true });
        } else if (button.hasAttribute("data-respond")) {
          const choice = Number(button.dataset.respond);
          save(id, { choice, seen: entry.seen | (1 << choice) });
        } else if (button.hasAttribute("data-retry")) {
          save(id, { run: (entry.run + 1) % 1000000, opened: false, choice: null });
        } else return;
        draw(true);
      });
      if (focus) root.querySelector("h2").focus({ preventScroll: true });
    }
    draw();
  }

  window.cairnNightCalls = { mount };
})();
