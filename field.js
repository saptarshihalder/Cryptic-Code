(() => {
  const storage = "cryptic-code-field-v1";
  const rooms = [
    {
      type: "shift", name: "Find the signal", title: "Someone’s on the other side.",
      story: "A distress call came in scrambled. Roll the letters back until the receiver says HELP.",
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
      story: "A switch flips the light above it. Make the output row match the scanner’s target.",
      input: 12, goal: 6, device: "Light scanner", icon: "grid",
      hint: "Flip only the positions where the two patterns differ. Leave matching lights alone.",
      win: "The scanner accepts the pattern. You’re through.",
      skill: "XOR flips a bit when the matching mask bit is 1.", lesson: "xor"
    },
    {
      type: "dial", name: "Cross the loop", title: "The walkway goes in circles.",
      story: "The lift is at 9. It moves five stops clockwise and keeps going past 11. Tap its landing spot.",
      start: 9, distance: 5, device: "Lift controller", icon: "dial",
      hint: "Count 10, 11, 0, 1, 2. Zero is a stop too.",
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
      story: "The first packet should read 0011. Tune its mask to recover it. The same mask also opens the second packet.",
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
        sound: saved?.sound === true
      };
    } catch {
      return { cleared: 0, runs: 0, sound: false };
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
    return `<svg class="field-art" viewBox="0 0 620 350" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="field-glow"><stop stop-color="#75b896" stop-opacity=".3"/><stop offset="1" stop-color="#75b896" stop-opacity="0"/></radialGradient>
        <linearGradient id="field-metal" x2="1" y2="1"><stop stop-color="#344a45"/><stop offset="1" stop-color="#142120"/></linearGradient>
        <pattern id="field-grid" width="27" height="27" patternUnits="userSpaceOnUse"><path d="M27 0H0v27" fill="none" stroke="#afdec7" stroke-opacity=".13"/></pattern>
      </defs>
      <rect width="620" height="350" fill="url(#field-grid)"/>
      <ellipse cx="310" cy="180" rx="290" ry="185" fill="url(#field-glow)"/>
      <g fill="none" stroke="#91bca8" stroke-opacity=".28">
        <path d="M0 112h85l61 61h34m-180 44h92l51-51h23M620 122h-91l-46 46h-47m184 66h-87l-66-66M142 0v47l58 58m279-105v54l-53 53M134 350v-49l51-51m305 100v-44l-55-55"/>
        <path d="M207 90h206l38 37v96l-38 37H207l-38-37v-96Z"/>
        <path d="M231 106h158l41 40v58l-41 40H231l-41-40v-58Z" fill="url(#field-metal)" stroke-opacity=".74"/>
        <circle cx="310" cy="175" r="76"/><circle cx="310" cy="175" r="63"/>
      </g>
      <g fill="#b4ead0"><circle cx="85" cy="112" r="3"/><circle cx="529" cy="122" r="3"/><circle cx="134" cy="301" r="3"/><circle cx="479" cy="54" r="3"/></g>
      <g class="device-glyph" transform="translate(310 175)" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${icons[icon]}</g>
    </svg>`;
  }

  const tiles = (value, target = "") => `<div class="field-tiles" role="img" aria-label="${value}">${[...value].map((item, i) =>
    `<span class="${target[i] === item ? "matched" : ""}" aria-hidden="true">${item}</span>`).join("")}</div>`;
  const switchBank = (mask, labels = bits) => `<div class="field-switches" role="group" aria-label="Switches">${bits.map((bit, i) =>
    `<button type="button" data-act="bit-${bit}" class="field-switch" aria-label="${labels[i]}" aria-pressed="${Boolean(mask & bit)}"><span class="toggle" aria-hidden="true"></span><b>${labels[i]}</b></button>`).join("")}</div>`;

  function wheel(room, tune, powered = true) {
    const cipher = shiftWord(room.target, room.key);
    const current = shiftWord(cipher, -tune);
    return `<div class="device-read"><span>Receiver</span><span>Target <b>${room.target}</b></span></div>
      ${tiles(current, room.target)}
      <div class="field-wheel" role="group" aria-label="Letter shift">
        <button type="button" data-act="back" class="field-control${tune === 0 && powered ? " lead" : ""}"${powered ? "" : " disabled"}>← Back</button>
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
    return `<div class="device-read"><span>${room.type === "tamper" ? "Sending" : "Input"} <b>${binary(room.type === "tamper" ? room.input ^ value : room.input)}</b></span><span>Target <b>${binary(room.goal)}</b></span></div>
      ${tiles(binary(output), binary(room.goal))}${switchBank(value, masks)}`;
  }

  function dial(room, selected) {
    return `<div class="device-read"><span>Start <b>${room.start}</b></span><span>Advance <b>+${room.distance}</b></span></div>
      <div class="field-dial" role="group" aria-label="Lift stops">
        <span class="dial-center mono">${room.start} + ${room.distance}</span>
        ${Array.from({ length: 12 }, (_, n) => {
          const theta = n * Math.PI / 6;
          return `<button type="button" data-act="dial-${n}" class="field-control${n === room.start ? " origin" : ""}" aria-pressed="${n === selected}" style="--x:${50 + 39 * Math.sin(theta)}%;--y:${50 - 39 * Math.cos(theta)}%">${n}</button>`;
        }).join("")}</div>`;
  }

  function seal(value) {
    const guards = ["Fresh nonce", "Secret tag", "Sequence check", "Public checksum"];
    return `<div class="device-read"><span>Slots <b>${bits.filter(bit => value & bit).length}/3</b></span><span><b>${[8, 4, 2].filter(bit => value & bit).length}/3</b> goals covered</span></div>
      <div class="guard-grid" role="group" aria-label="Defenses">${bits.map((bit, i) =>
        `<button type="button" data-act="bit-${bit}" class="field-control" aria-pressed="${Boolean(value & bit)}">${guards[i]}</button>`).join("")}</div>`;
  }

  function device(room, value, tune, selected) {
    switch (room.type) {
      case "shift": return wheel(room, tune);
      case "power": return power(room, value);
      case "combo": return power(room, value) + `<div class="combo-wheel${value === room.goal ? "" : " unpowered"}">${wheel(room, tune, value === room.goal)}</div>`;
      case "dial": return dial(room, selected);
      case "seal": return seal(value);
      default: return patterned(room, value);
    }
  }

  function solved(room, value, tune, selected) {
    switch (room.type) {
      case "shift": return tune === room.key;
      case "power": return value === room.goal;
      case "combo": return value === room.goal && tune === room.key;
      case "dial": return selected === mod(room.start + room.distance, 12);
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
    let root, room, value, tune, selected, won, hinted, message;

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
      selected = -1;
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
          <button type="button" class="sound-toggle" data-act="sound" aria-pressed="${state.sound}">Sound <span>${state.sound ? "on" : "off"}</span></button>
        </div>
        <div class="field-stage">
          <section class="field-scene">
            ${illustration(room.icon)}
            <div class="scene-copy"><p class="eyebrow">${room.name}</p><h1 id="page-title" tabindex="-1">${room.title}</h1><p>${room.story}</p></div>
            <p class="scene-status"><i></i><span id="device-status">Link active</span></p>
          </section>
          <section class="field-console panel" aria-labelledby="device-title">
            <div class="console-head"><h2 id="device-title">${room.device}</h2><span class="mono">${String(index - offset + 1).padStart(2, "0")} / ${String(length).padStart(2, "0")}</span></div>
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
      deviceHost.innerHTML = device(room, value, tune, selected);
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
        : message || (room.type === "power" || (room.type === "combo" && value !== room.goal) ? `Power ${value} of ${room.goal}`
          : room.type === "shift" || room.type === "combo" ? `Receiver: ${shiftWord(room.target, room.key - tune)}`
          : ["xor", "relay", "tamper"].includes(room.type) ? `Output: ${binary(room.input ^ value ^ (room.type === "tamper" ? room.key : 0))}` : "");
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
      else if (action.startsWith("dial-")) {
        selected = Number(action.slice(5));
        if (selected !== mod(room.start + room.distance, 12)) message = "Start at 9 and count five stops clockwise. Try again.";
      } else return;

      won = solved(room, value, tune, selected);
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
