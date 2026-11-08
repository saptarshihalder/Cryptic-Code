(() => {
  const storage = "cryptic-code-field-v1";
  const rooms = [
    {
      type: "shift", name: "Find the signal", title: "Someone’s on the other side.",
      story: "A distress call came in scrambled. Move each letter back until the receiver reads HELP.",
      target: "HELP", key: 3, device: "Signal receiver", icon: "wave",
      hint: "Tap Back three times. K walks back through J and I to H.",
      win: "A voice comes through. “You found me. Now get the power back.”",
      skill: "Moving every letter by the same amount is a Caesar shift.", lesson: "shift"
    },
    {
      type: "power", name: "Restore power", title: "The lights are out.",
      story: "Bring the service door back online. Tap switches to send exactly nine units of power.",
      goal: 9, device: "Power bank", icon: "power",
      hint: "The switches add up. Turn on 8 and 1.",
      win: "The lights flicker on. The service door slides open.",
      skill: "A number built from on/off switches is written in binary.", lesson: "binary"
    },
    {
      type: "xor", name: "Bypass the scanner", title: "Make the lights match.",
      story: "Each switch flips the number directly above it. Make the two rows match.",
      input: 12, goal: 6, device: "Light scanner", icon: "grid",
      hint: "Flip only the positions where the two patterns differ. Leave matching lights alone.",
      win: "The scanner accepts the pattern. You’re through.",
      skill: "XOR flips a bit when the matching mask bit is 1.", lesson: "xor"
    },
    {
      type: "dial", name: "Cross the loop", title: "The walkway goes in circles.",
      story: "The lift is at 9. Take five steps around the dial. Watch what comes after 11.",
      start: 9, distance: 5, device: "Lift controller", icon: "dial",
      hint: "One press moves one stop clockwise. After 11, the next stop is 0.",
      win: "The lift meets you on the other side of the loop.",
      skill: "Counting on a loop uses modular arithmetic.", lesson: "mod"
    },
    {
      type: "combo", name: "Open the hatch", title: "One last door.",
      story: "Give the decoder six units of power. Then roll its letters back until it says OPEN.",
      goal: 6, target: "OPEN", key: 4, device: "Rescue hatch", icon: "hatch",
      hint: "Power up with 4 + 2, then roll back four places.",
      win: "The hatch opens. Your contact is out. A second transmission lights up the receiver.",
      skill: "You put binary and a Caesar shift together without a new rule."
    },
    {
      type: "relay", name: "Read the second packet", title: "Two packets. One key.",
      story: "One set of switches changes both packets. Make the first packet read 0011, then watch what happens to the second.",
      input: 10, other: 6, goal: 3, device: "Ghost relay", icon: "wave",
      hint: "Flip positions where 1010 and 0011 differ: the first and fourth.",
      win: "The second packet reads 1111. A reused mask gave away both messages.",
      skill: "Known plaintext exposes the overlapping part of a reused XOR mask.", lesson: "reuse"
    },
    {
      type: "tamper", name: "Change the command", title: "Flip one bit in transit.",
      story: "The relay reads this command as 0111. Change what it reads to 0110 by flipping bits in the intercepted packet.",
      input: 10, key: 13, goal: 6, device: "Packet interceptor", icon: "grid",
      hint: "The received command differs in only its last bit. Try flipping that bit in the packet.",
      win: "The relay reads 0110. It accepted your edit.",
      skill: "Unauthenticated XOR encryption is malleable. Changing a ciphertext bit changes the matching plaintext bit.", lesson: "relay-tamper"
    },
    {
      type: "seal", name: "Secure the route", title: "Close the hole you used.",
      story: "Three slots. Equip the relay to avoid reusing a mask, reject edits, and reject recorded repeats.",
      device: "Relay defenses", icon: "hatch",
      hint: "Use a fresh nonce, a secret tag, and a sequence check. Anyone can recompute a public checksum.",
      win: "Route sealed. The relay has a fresh mask, authenticated packets, and a way to reject repeats.",
      skill: "Authenticated encryption and replay protection cover different jobs.", lesson: "relay-repair"
    }
  ];

  const split = 5;
  const mod = (n, size) => (n % size + size) % size;
  const binary = n => n.toString(2).padStart(4, "0");
  const choose = items => items[Math.floor(Math.random() * items.length)];
  const shiftWord = (word, delta) => [...word].map(letter =>
    String.fromCharCode(65 + mod(letter.charCodeAt(0) - 65 + delta, 26))).join("");
  const bits = [8, 4, 2, 1];

  function read() {
    try {
      const saved = JSON.parse(localStorage.getItem(storage));
      return {
        cleared: Number.isInteger(saved?.cleared) ? Math.min(rooms.length, Math.max(0, saved.cleared)) : 0,
        runs: Number.isSafeInteger(saved?.runs) && saved.runs > 0 ? saved.runs : 0,
        sound: saved?.sound === true,
        guide: saved?.guide !== false
      };
    } catch {
      return { cleared: 0, runs: 0, sound: false, guide: true };
    }
  }

  const state = read();
  let audio;

  function save() {
    try { localStorage.setItem(storage, JSON.stringify(state)); } catch {}
  }

  function playTone(success = false) {
    if (!state.sound) return;
    try {
      audio ??= new AudioContext();
      if (audio.state === "suspended") audio.resume().catch(() => {});
      const start = audio.currentTime;
      (success ? [440, 554, 660] : [260]).forEach((frequency, i) => {
        const tone = audio.createOscillator(), volume = audio.createGain();
        const when = start + i * .075;
        tone.frequency.value = frequency;
        volume.gain.setValueAtTime(.055, when);
        volume.gain.exponentialRampToValueAtTime(.001, when + .13);
        tone.connect(volume).connect(audio.destination);
        tone.start(when);
        tone.stop(when + .14);
      });
    } catch {}
  }

  function shuffle() {
    const target = choose(["SAFE", "OPEN", "EXIT", "LIFT", "HOME", "SEND", "HOLD"]);
    const input = 1 + Math.floor(Math.random() * 14);
    const goal = mod(input + 1 + Math.floor(Math.random() * 15), 16);
    return [
      { ...rooms[0], title: "Tune the packet.", target, key: 1 + Math.floor(Math.random() * 8),
        story: `Roll the letters back until the receiver says ${target}.`, hint: "Roll back one letter at a time. Start by matching the first letter.", win: "Packet decoded." },
      { ...rooms[1], title: "Balance the power.", goal: 3 + Math.floor(Math.random() * 12),
        story: "Toggle the switches until the power matches the target.", hint: "Start with the largest switch you can use without going over.", win: "Power matched." },
      { ...rooms[2], title: "Match the pattern.", input, goal, win: "Pattern accepted." }
    ];
  }

  const icons = {
    wave: '<path d="M-51 0h17l9-18 13 41 11-52 13 47 10-18h29"/>',
    power: '<path d="M5-43-30 4h27l-5 38L29-7H2z"/>',
    grid: '<rect x="-41" y="-23" width="82" height="46" rx="5"/><path d="M-21-23v46M0-23v46m21-46v46M-41 0h82"/>',
    dial: '<circle r="32"/><path d="M0-32v8m0 48v8m-32-32h8m48 0h8M0 0l17-18"/>',
    hatch: '<path d="M-39 36v-63l12-12h54l12 12v63M-46 36h92M0-38v74"/><circle cx="-10" cy="0" r="2"/><circle cx="10" cy="0" r="2"/>'
  };

  function illustration(icon) {
    return `<svg class="field-art" viewBox="0 0 560 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="field-glow" cx=".57" cy=".55" r=".58"><stop stop-color="#7c3425" stop-opacity=".86"/><stop offset="1" stop-color="#171516" stop-opacity="0"/></radialGradient>
        <linearGradient id="field-metal" x2="1" y2="1"><stop stop-color="#3c3334"/><stop offset=".65" stop-color="#171719"/><stop offset="1" stop-color="#211a1b"/></linearGradient>
        <pattern id="field-grid" width="29" height="29" patternUnits="userSpaceOnUse"><path d="M29 0H0v29" fill="none" stroke="#e6c6b9" stroke-opacity=".13"/></pattern>
      </defs>
      <rect width="560" height="440" fill="url(#field-glow)"/>
      <path d="M48 270h465v155H48z" fill="url(#field-grid)" opacity=".55"/>
      <g fill="none" stroke="#8a6660" stroke-opacity=".55">
        <path d="M67 424V145l53-57h320l53 57v279M94 424V153l41-44h290l41 44v271M0 410l182-99m378 99-182-99M0 430h560"/>
        <path d="M155 400V170l33-35h184l33 35v230Z" fill="url(#field-metal)" stroke="#8c6961"/>
        <path d="M171 400V177l25-26h168l25 26v223M280 152v248M157 312h246M157 317h246"/>
        <path d="M195 212h170l15 14v48l-15 14H195l-15-14v-48Z" fill="#171516" stroke="#a66e60"/>
        <path d="M110 369h31m278 0h31M110 382h31m278 0h31"/>
      </g>
      <g class="art-status" fill="#fd8669"><circle cx="122" cy="193" r="3"/><circle cx="437" cy="193" r="3"/><path d="M123 312h22v3h-22zm292 0h22v3h-22z"/></g>
      <g class="device-glyph" transform="translate(280 250) scale(.63)" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${icons[icon]}</g>
    </svg>`;
  }

  const hand = '<span class="guide-hand" aria-hidden="true"><svg viewBox="0 0 42 47" width="34" height="38"><path d="M15 27V8a4 4 0 0 1 8 0v13l2-2a4 4 0 0 1 6 2 4 4 0 0 1 6 4v6c0 6-3 9-7 13H17c-5-4-7-8-10-12a4 4 0 0 1 5-5l3 3Z" fill="#fff2dc" stroke="#231815" stroke-width="2" stroke-linejoin="round"/></svg></span>';

  function coaching(room, value, tune, steps) {
    if (room.type === "shift") {
      if (tune === 0) return ["back", "Press Back once. Watch K become J."];
      if (tune === 1) return ["back", "All four letters moved one place. Press Back again."];
      if (tune === 2) return ["", "Your turn. Make the first letter match H."];
      return ["back", "Back moves one letter toward A. Match the first tile to H."];
    }
    if (room.type === "power") {
      if (value === 0) return ["bit-8", "Switch on 8. The meter adds the numbers you turn on."];
      if (value === 8) return ["", "You have 8. Which switch adds just enough to reach 9?"];
      return ["", value > room.goal ? "Too much power. Tap a lit switch to turn it off." : "Add the numbers on the lit switches. Aim for 9."];
    }
    if (room.type === "xor") {
      if (value === 0) return ["bit-8", "The first tile is 1 and its target is 0. Flip the switch below it."];
      return ["", "Find a tile that still differs from the target below it. Flip its switch."];
    }
    if (room.type === "combo") return ["", value === room.goal
      ? "The decoder is on. Use Back until its tiles spell OPEN."
      : "First, get the power to 6. The decoder will turn on when you reach it."];
    if (room.type === "dial") {
      if (steps === 0) return ["step", "Take one step. The highlighted stop moves from 9 to 10."];
      if (steps === 1) return ["step", "Take another step to 11. What comes next?"];
      return ["", "Keep stepping. The lift will wrap around to 0."];
    }
    return null;
  }

  const tiles = (value, target = "") => `<div class="field-tiles" role="img" aria-label="${value}">${[...value].map((item, i) =>
    `<span class="${target[i] === item ? "matched" : ""}" aria-hidden="true">${item}</span>`).join("")}</div>`;
  const switchBank = (mask, labels = bits) => `<div class="field-switches" role="group" aria-label="Switches">${bits.map((bit, i) =>
    `<button type="button" data-act="bit-${bit}" class="field-switch" aria-label="${labels[i]}" aria-pressed="${Boolean(mask & bit)}"><span class="toggle" aria-hidden="true"></span><b>${labels[i]}</b></button>`).join("")}</div>`;

  function wheel(room, tune, powered = true, guide = false) {
    const cipher = shiftWord(room.target, room.key);
    const current = shiftWord(cipher, -tune);
    const first = current.charCodeAt(0) - 65;
    const strip = Array.from({ length: 5 }, (_, i) => String.fromCharCode(65 + mod(first + i - 2, 26)));
    return `<div class="device-read"><span>Receiver</span><span>Target <b>${room.target}</b></span></div>
      ${tiles(current, room.target)}
      ${guide ? `<div class="alphabet" aria-hidden="true">${strip.map(letter => `<span${letter === current[0] ? ' class="current"' : ""}>${letter}</span>`).join("")}</div>` : ""}
      <div class="field-wheel" role="group" aria-label="Letter shift">
        <button type="button" data-act="back" class="field-control lead"${powered ? "" : " disabled"}>← Back</button>
        <span class="mono">${tune > 13 ? `${26 - tune} forward` : `${tune} back`}</span>
        <button type="button" data-act="forward" class="field-control"${powered ? "" : " disabled"}>Forward →</button>
      </div>`;
  }

  function power(room, mask) {
    return `<div class="device-read"><span>Power output <b>${mask}</b></span><span>Target <b>${room.goal}</b></span></div>
      <div class="charge"><span style="width:${100 * mask / 15}%"></span><i style="left:${100 * room.goal / 15}%"></i></div>
      ${switchBank(mask, ["8", "4", "2", "1"])}`;
  }

  const masks = ["Flip bit 1", "Flip bit 2", "Flip bit 3", "Flip bit 4"];
  function patterned(room, value) {
    if (room.type === "relay") {
      return `<div class="device-read"><span>Packet A · ${binary(room.input)}</span><span>Target <b>${binary(room.goal)}</b></span></div>
        ${tiles(binary(room.input ^ value), binary(room.goal))}
        <div class="device-read relay-second"><span>Packet B · ${binary(room.other)}</span><span>Decoded <b>${binary(room.other ^ value)}</b></span></div>${switchBank(value, masks)}`;
    }
    const output = room.type === "tamper" ? room.input ^ value ^ room.key : room.input ^ value;
    if (room.type === "xor") {
      return `<div class="device-read"><span>Output</span><span>Match each column</span></div>
        ${tiles(binary(output), binary(room.goal))}
        <p class="target-label">Target</p>${tiles(binary(room.goal))}
        ${switchBank(value, masks)}`;
    }
    return `<div class="device-read"><span>${room.type === "tamper" ? "Sending" : "Input"} <b>${binary(room.type === "tamper" ? room.input ^ value : room.input)}</b></span><span>Target <b>${binary(room.goal)}</b></span></div>
      ${tiles(binary(output), binary(room.goal))}${switchBank(value, masks)}`;
  }

  function dial(room, steps) {
    const position = mod(room.start + steps, 12);
    return `<div class="device-read"><span>Lift at <b>${position}</b></span><span>Steps <b>${steps}/${room.distance}</b></span></div>
      <div class="field-dial" role="img" aria-label="Circular dial at stop ${position}">
        <span class="dial-center mono">${position}</span>
        ${Array.from({ length: 12 }, (_, n) => {
          const theta = n * Math.PI / 6;
          return `<span class="dial-stop${n === position ? " active" : ""}" style="--x:${50 + 39 * Math.sin(theta)}%;--y:${50 - 39 * Math.cos(theta)}%" aria-hidden="true">${n}</span>`;
        }).join("")}</div>
      <button type="button" data-act="step" class="field-control lead dial-step">Step forward →</button>`;
  }

  function seal(value) {
    const guards = ["Fresh nonce", "Secret tag", "Sequence check", "Public checksum"];
    return `<div class="device-read"><span>Slots <b>${bits.filter(bit => value & bit).length}/3</b></span><span><b>${[8, 4, 2].filter(bit => value & bit).length}/3</b> goals covered</span></div>
      <div class="guard-grid" role="group" aria-label="Defenses">${bits.map((bit, i) =>
        `<button type="button" data-act="bit-${bit}" class="field-control" aria-pressed="${Boolean(value & bit)}">${guards[i]}</button>`).join("")}</div>`;
  }

  function device(room, value, tune, steps, guide) {
    switch (room.type) {
      case "shift": return wheel(room, tune, true, guide);
      case "power": return power(room, value);
      case "combo": return power(room, value) + `<div class="combo-wheel${value === room.goal ? "" : " unpowered"}">${wheel(room, tune, value === room.goal)}</div>`;
      case "dial": return dial(room, steps);
      case "seal": return seal(value);
      default: return patterned(room, value);
    }
  }

  function solved(room, value, tune, steps) {
    switch (room.type) {
      case "shift": return tune === room.key;
      case "power": return value === room.goal;
      case "combo": return value === room.goal && tune === room.key;
      case "dial": return steps === room.distance;
      case "seal": return value === 14;
      case "tamper": return (room.input ^ value ^ room.key) === room.goal;
      default: return (room.input ^ value) === room.goal;
    }
  }

  function mount(screen, mode) {
    const quick = mode === "run";
    const relay = mode === "relay";
    const replay = mode === "replay" || relay;
    const queue = quick ? shuffle() : relay ? rooms.slice(split) : replay ? rooms.slice(0, split) : rooms;
    let index = quick || replay ? 0 : state.cleared;
    let root, room, value, tune, steps, won, hinted, message;

    function ending(chapter) {
      const title = quick ? "Signal run complete." : chapter ? "You got them out." : "The relay is secure.";
      const text = quick ? "Three fresh packets, cleared in one run." : chapter
        ? "You decoded the call, restored power, and opened the rescue hatch. That second signal is waiting."
        : "You recovered a reused mask, changed a command, and patched the route.";
      const forward = chapter && !replay ? '<button type="button" class="button action" data-act="second">Follow the second signal →</button>'
        : chapter ? '<a class="button action" href="#play">Return to story →</a>'
        : quick ? '<button type="button" class="button action" data-act="new-run">Run again →</button>'
        : '<a class="button action" href="#course">Explore the labs →</a>';
      screen.innerHTML = `<section class="field-finale panel"><p class="eyebrow">${quick ? "Signal run" : chapter ? "Episode 01 cleared" : "Story cleared"}</p>
        <h1 id="page-title" tabindex="-1">${title}</h1><p>${text}</p>
        <div class="field-actions">${forward}
          ${quick ? '<a class="button" href="#play">Story</a>' : '<a class="button" href="#signal-run">Try a signal run</a>'}
          ${!quick && !chapter ? '<a class="button quiet" href="#play/replay">Replay Blackout</a> <a class="button quiet" href="#play/relay">Replay Ghost Relay</a>' : ""}
        </div>
      </section>`;
      root = screen.firstElementChild;
      root.addEventListener("click", handle);
      root.querySelector("h1").focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }

    function start() {
      if (index === queue.length) {
        ending(mode === "replay");
        return;
      }
      room = queue[index];
      value = tune = 0;
      steps = 0;
      won = hinted = false;
      message = "";
      const second = relay || (!quick && !replay && index >= split);
      const offset = second && !relay ? split : 0;
      const length = quick || replay ? queue.length : second ? rooms.length - split : split;
      const tag = quick ? "Signal run" : second ? "Episode 02 · Ghost Relay" : "Episode 01 · Blackout";
      screen.innerHTML = `<div class="field-shell">
        <div class="field-hud">
          <p class="eyebrow">${tag}</p>
          <div class="field-steps" role="img" aria-label="Room ${index - offset + 1} of ${length}">${Array.from({ length }, (_, i) =>
            `<span class="${i < index - offset ? "done" : i === index - offset ? "current" : ""}"></span>`).join("")}</div>
          <div class="field-options">${!quick && !relay ? `<button type="button" class="sound-toggle" data-act="guide" aria-pressed="${state.guide}">Guide <span>${state.guide ? "on" : "off"}</span></button>` : ""}
          <button type="button" class="sound-toggle" data-act="sound" aria-pressed="${state.sound}">Sound <span>${state.sound ? "on" : "off"}</span></button></div>
        </div>
        <div class="field-stage">
          <section class="field-scene">
            ${illustration(room.icon)}
            <div class="scene-copy"><p class="eyebrow">${room.name}</p><h1 id="page-title" tabindex="-1">${room.title}</h1><p>${room.story}</p></div>
            <p class="scene-status"><i></i><span id="device-status">Link active</span><span class="scene-code">RX · ${String(index + 1).padStart(2, "0")}</span></p>
          </section>
          <section class="field-console panel" aria-labelledby="device-title">
            <div class="console-head"><h2 id="device-title">${room.device}</h2><span class="mono">${String(index - offset + 1).padStart(2, "0")} / ${String(length).padStart(2, "0")}</span></div>
            <p class="coach" id="field-coach" hidden></p>
            <div id="field-device"></div>
            <div id="field-footer"></div>
            <p class="sr-only" role="status" id="field-announcement"></p>
          </section>
        </div>
        <div class="field-links"><a href="#course">Browse the full course ↗</a>${quick ? '<a href="#play">Back to story ↗</a>' : '<a href="#signal-run">Signal run ↗</a>'}</div>
      </div>`;
      root = screen.firstElementChild;
      root.addEventListener("click", handle);
      paint();
    }

    function paint(action) {
      const deviceHost = root.querySelector("#field-device");
      const coach = !quick && !relay && !won && state.guide ? coaching(room, value, tune, steps) : null;
      const note = root.querySelector("#field-coach");
      note.hidden = !coach;
      note.textContent = coach?.[1] ?? "";
      deviceHost.innerHTML = device(room, value, tune, steps, Boolean(coach));
      const cue = coach?.[0] && deviceHost.querySelector(`[data-act="${coach[0]}"]`);
      if (cue) {
        cue.classList.add("guided");
        cue.setAttribute("aria-describedby", "field-coach");
        cue.insertAdjacentHTML("beforeend", hand);
      }
      if (won) deviceHost.querySelectorAll("button").forEach(button => button.disabled = true);
      const footer = root.querySelector("#field-footer");
      if (won) {
        root.dataset.win = "true";
        root.querySelector(".field-steps .current")?.classList.add("done");
        root.querySelector("#device-status").textContent = "Access granted";
        footer.innerHTML = `<div class="field-win"><p class="eyebrow">✓ Access granted</p><p>${room.win}</p><p class="field-skill">${room.skill}</p></div>
          <div class="field-actions"><button type="button" class="button action" data-act="next">Continue →</button>
          ${room.lesson ? `<a class="button quiet" href="#mission/${room.lesson}">Explore the idea ↗</a>` : ""}</div>`;
        footer.querySelector("button").focus();
      } else {
        footer.innerHTML = `<div class="field-actions"><button type="button" class="button quiet" data-act="hint" aria-expanded="${hinted}" aria-controls="field-hint">Need a nudge?</button></div>
          <p class="field-nudge" id="field-hint"${hinted ? "" : " hidden"}>${room.hint}</p>${message ? `<p class="field-nudge">${message}</p>` : ""}`;
        if (action) root.querySelector(`[data-act="${action}"]`)?.focus({ preventScroll: true });
      }
      root.querySelector("#field-announcement").textContent = won ? `Access granted. ${room.win}`
        : message || [coach?.[1], (room.type === "power" || (room.type === "combo" && value !== room.goal) ? `Power ${value} of ${room.goal}`
          : room.type === "shift" || room.type === "combo" ? `Receiver: ${shiftWord(room.target, room.key - tune)}`
          : ["xor", "relay", "tamper"].includes(room.type) ? `Output: ${binary(room.input ^ value ^ (room.type === "tamper" ? room.key : 0))}`
          : room.type === "dial" ? `Lift at ${mod(room.start + steps, 12)}. ${steps} steps taken.` : "")].filter(Boolean).join(" ");
    }

    function handle(event) {
      const button = event.target.closest("button[data-act]");
      if (!button || button.disabled) return;
      const action = button.dataset.act;
      if (action === "sound") {
        state.sound = !state.sound;
        save();
        button.setAttribute("aria-pressed", String(state.sound));
        button.querySelector("span").textContent = state.sound ? "on" : "off";
        playTone();
        return;
      }
      if (action === "guide") {
        state.guide = !state.guide;
        save();
        button.setAttribute("aria-pressed", String(state.guide));
        button.querySelector("span").textContent = state.guide ? "on" : "off";
        if (!won) paint();
        return;
      }
      if (action === "new-run") {
        mount(screen, mode);
        return;
      }
      if (action === "second") {
        start();
        root.querySelector("h1").focus({ preventScroll: true });
        return;
      }
      if (action === "next" && won) {
        index++;
        if (!quick && index === split) ending(true);
        else {
          start();
          root.querySelector("h1").focus({ preventScroll: true });
          window.scrollTo(0, 0);
        }
        return;
      }
      if (won) return;
      if (action === "hint") {
        hinted = !hinted;
        paint(action);
        return;
      }

      message = "";
      if (action === "back" || action === "forward") tune = mod(tune + (action === "back" ? 1 : -1), 26);
      else if (action.startsWith("bit-")) {
        const bit = Number(action.slice(4));
        if (room.type === "seal" && !(value & bit) && bits.filter(slot => value & slot).length === 3) {
          message = "All three slots are full. Unplug one module first.";
        } else value ^= bit;
      }
      else if (action === "step") steps++;
      else return;

      won = solved(room, value, tune, steps);
      if (won) {
        if (!quick && !replay) state.cleared = Math.max(state.cleared, index + 1);
        if (quick && index + 1 === queue.length) state.runs++;
        save();
      }
      playTone(won);
      paint(action);
    }

    start();
  }

  window.fieldOps = { mount, record: () => ({ cleared: state.cleared, total: rooms.length, runs: state.runs }) };
})();
