(() => {
  const storage = "cryptic-code-field-v1";
  const rooms = [
    {
      type: "shift", name: "Find the signal", title: "Someone’s on the other side.",
      story: "The lights go out one platform at a time. Two short taps and a long one come through the receiver. Veybit needs the dial to read HELP.",
      target: "HELP", key: 3, device: "Signal receiver", icon: "wave",
      hint: "Tap Back three times. K walks back through J and I to H.",
      win: "A voice comes through. “I’m under the platform. Can you leave a light on up there?”",
      skill: "Moving every letter by the same amount is a Caesar shift.", lesson: "shift"
    },
    {
      type: "power", name: "Restore power", title: "The lights are out.",
      story: "The red lamp above the stairs is dark. Send exactly nine units of power to light it and open the service door.",
      goal: 9, device: "Power bank", icon: "power",
      hint: "The switches add up. Turn on 8 and 1.",
      win: "The lamp lights a dry patch on the stairs. Someone down below says, “There you are.”",
      skill: "A number built from on/off switches is written in binary.", lesson: "binary"
    },
    {
      type: "xor", name: "Bypass the scanner", title: "Make the lights match.",
      story: "Each switch flips the number directly above it. Make the two rows match.",
      input: 12, goal: 6, device: "Light scanner", icon: "grid",
      hint: "Flip only the positions where the two patterns differ. Leave matching lights alone.",
      win: "The scanner opens. Under its glass, somebody has left two paper tram timetables folded into little boats.",
      skill: "XOR flips a bit when the matching mask bit is 1.", lesson: "xor"
    },
    {
      type: "dial", name: "Cross the loop", title: "The walkway goes in circles.",
      story: "The lift is at 9. Take five steps around the dial. Watch what comes after 11.",
      start: 9, distance: 5, device: "Lift controller", icon: "dial",
      hint: "One press moves one stop clockwise. After 11, the next stop is 0.",
      win: "The lift comes around. Through its wire floor you can see the lamp you left on.",
      skill: "Counting on a loop uses modular arithmetic.", lesson: "mod"
    },
    {
      type: "combo", name: "Open the hatch", title: "One last door.",
      story: "Give the decoder six units of power. Then roll its letters back until it says OPEN.",
      goal: 6, target: "OPEN", key: 4, device: "Rescue hatch", icon: "hatch",
      hint: "Power up with 4 + 2, then roll back four places.",
      win: "Maela comes through the hatch with two tags in her fist. She puts one away before she tells you her name.",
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
  const onward = ["Light the stairs", "Bypass the scanner", "Call the lift", "Open the hatch", "Meet the caller", "Intercept the command", "Secure the route", "Finish the prologue"];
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

  function tones(notes) {
    try {
      audio ??= new AudioContext();
      if (audio.state === "suspended") audio.resume().catch(() => {});
      const start = audio.currentTime;
      for (const [frequency, offset, duration] of notes) {
        const tone = audio.createOscillator(), volume = audio.createGain();
        const when = start + offset;
        tone.frequency.value = frequency;
        volume.gain.setValueAtTime(.055, when);
        volume.gain.exponentialRampToValueAtTime(.001, when + duration);
        tone.connect(volume).connect(audio.destination);
        tone.start(when);
        tone.stop(when + duration + .01);
      }
    } catch {}
  }

  function knock() {
    tones([[240, 0, .08], [240, .17, .08], [188, .38, .35]]);
  }

  function playTone(success = false) {
    if (state.sound) tones(success ? [[440, 0, .13], [554, .075, .13], [660, .15, .13]] : [[260, 0, .13]]);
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
    return `<svg class="field-art" viewBox="0 0 600 470" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="pip-light" cx=".67" cy=".6" r=".55">
          <stop stop-color="#697c9c" stop-opacity=".78"/><stop offset=".65" stop-color="#394a70" stop-opacity=".44"/><stop offset="1" stop-color="#182337" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="pip-shell" x1="0" y1="0" x2=".92" y2="1">
          <stop stop-color="#efe4ce"/><stop offset=".36" stop-color="#bfc2c4"/><stop offset=".77" stop-color="#7188a5"/><stop offset="1" stop-color="#435777"/>
        </linearGradient>
        <linearGradient id="pip-visor" x1="0" y1=".12" x2=".9" y2="1">
          <stop stop-color="#1b2944"/><stop offset=".61" stop-color="#253653"/><stop offset="1" stop-color="#3c5474"/>
        </linearGradient>
        <linearGradient id="pip-rail" x2="0" y2="1">
          <stop stop-color="#7786aa" stop-opacity="0"/><stop offset=".58" stop-color="#a69bba" stop-opacity=".62"/><stop offset="1" stop-color="#a3d0d7" stop-opacity=".1"/>
        </linearGradient>
        <linearGradient id="pip-orbit" x1="0" y1="0" x2="1" y2=".38">
          <stop stop-color="#b9a581" stop-opacity=".08"/><stop offset=".5" stop-color="#dbc39e"/><stop offset="1" stop-color="#a7d1d7" stop-opacity=".12"/>
        </linearGradient>
      </defs>
      <rect width="600" height="470" fill="url(#pip-light)"/>
      <g fill="none" stroke="url(#pip-rail)">
        <path d="M67 0v347L0 411m101-411v354L0 451m145-451v369L38 470m171-470v389l-58 81m309-470v389l57 81m20-470v370l63 49m-39-419v356l39 29"/>
        <path d="M145 369h392m-436-15h460M67 347h492M16 405h570m-586 39h600"/>
      </g>
      <path d="M54 317c84-37 175-18 212-6 40 13 146 33 242-10 27-12 45-29 42-40-4-16-43-24-90-24" fill="none" stroke="url(#pip-orbit)" stroke-width="1.4" opacity=".8"/>
      <g fill="#a6b3c9" opacity=".52">
        <circle cx="303" cy="104" r="2"/><circle cx="524" cy="147" r="2"/><circle cx="239" cy="363" r="1.7"/><circle cx="149" cy="296" r="1.7"/><circle cx="556" cy="222" r="2"/>
        <path d="M493 109h12m-6-6v12m-275 58h8m-4-4v8" fill="none" stroke="#dfc9aa"/>
      </g>
      <g class="pip" transform="translate(439 288) scale(.9) rotate(9)">
        <ellipse cx="-7" cy="136" rx="99" ry="8" fill="#1c2b46" opacity=".6"/>
        <path d="M-27 37c-26 7-67 32-83 58-4 8 1 14 11 11 27-8 51-24 70-42m57-25c22 4 58 22 77 42 7 7 3 14-7 13-25-3-52-15-75-29" fill="url(#pip-shell)" stroke="#9cabc1" stroke-width="1.5"/>
        <path d="M-62 46q62-24 122 0l-15 53-45 27-45-27Z" fill="url(#pip-shell)" stroke="#d9d3c8" stroke-width="1.5"/>
        <path d="M-62 46q62-22 122 0-59 23-122 0Z" fill="#4e6483" stroke="#c4c9d0" stroke-width="1.5"/>
        <path d="M-12 68h24l6 8-18 14-18-14Z" fill="#4a5f7d" stroke="#adb9ca"/>
        <g transform="translate(0 77) scale(.23)" fill="none" stroke="#aed9da" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${icons[icon]}</g>
        <path d="M-77-80l-13-29" fill="none" stroke="#b5bfd1" stroke-width="4" stroke-linecap="round"/>
        <circle cx="-93" cy="-115" r="13" fill="#d1aa71" opacity=".24"/><circle cx="-93" cy="-115" r="6" fill="#efc780"/>
        <path d="M-106-69q10-24 39-26l144 3q25 2 31 26l-6 38C94 14 58 36 2 36c-56 0-97-22-104-63Z" fill="url(#pip-shell)" stroke="#e4d8c4" stroke-width="2"/>
        <path d="M-91-66q6-10 22-12l144 1q15 1 21 12l-5 31C85-4 54 18 3 18-49 18-82-2-88-33Z" fill="url(#pip-visor)" stroke="#2a3b57" stroke-width="2"/>
        <path d="M-80-67q45-11 139-6" fill="none" stroke="#e9dfcc" stroke-opacity=".47" stroke-width="3" stroke-linecap="round"/>
        <g class="pip-eyes" fill="none" stroke="#b3e4e3" stroke-width="3.5" stroke-linecap="round">
          <ellipse cx="-35" cy="-29" rx="14" ry="19"/><ellipse cx="38" cy="-29" rx="14" ry="19"/>
          <path d="M-6-14q9 10 18 0" stroke-width="2.4"/>
        </g>
        <path d="M-91-49-85-28m175-25-4 24" stroke="#c1dce0" stroke-opacity=".64" stroke-width="2.5" stroke-linecap="round"/>
      </g>
      <path d="M216 381c66 21 161 22 231 1" fill="none" stroke="url(#pip-orbit)" stroke-width="1.3"/>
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

  function mount(screen, mode, onScene = () => {}) {
    const quick = mode === "run";
    const relay = mode === "relay";
    const replay = mode === "replay" || relay;
    const queue = quick ? shuffle() : relay ? rooms.slice(split) : replay ? rooms.slice(0, split) : rooms;
    let index = quick || replay ? 0 : state.cleared;
    let root, room, value, tune, steps, won, hinted, message;

    function ending(chapter) {
      const visual = quick ? "ghost" : chapter ? "service" : "brine";
      onScene(quick ? "Signal run" : chapter ? "Blackout" : "Cairnrelay approaches", "", visual, "clear");
      const title = quick ? "Signal run complete." : chapter ? "You got them out." : "The relay is secure.";
      const text = quick ? "Three fresh packets, cleared in one run." : chapter
        ? "Maela stays by the light while you listen to the second signal. When you ask if the other tag is hers, she says, “No. I just got used to carrying it.”"
        : "Veybit catches Maela on the repaired relay. “Meet me at Brine Gate. I need someone else to read the tags. I’ve read them so many times I don’t know what they say anymore.”";
      const forward = chapter && !replay ? '<button type="button" class="button action" data-act="second">Follow the second signal →</button>'
        : chapter ? '<a class="button action" href="#play">Return to story →</a>'
        : quick ? '<button type="button" class="button action" data-act="new-run">Run again →</button>'
        : '<a class="button action" href="#world">Enter Cairnrelay →</a>';
      screen.innerHTML = `<section class="field-finale panel">${window.cairnScenes.render(visual, "field-place", true)}<p class="eyebrow">${quick ? "Signal run" : chapter ? "Episode 01 cleared" : "Prologue cleared"}</p>
        <h1 id="page-title" tabindex="-1">${title}</h1><p>${text}</p>
        <div class="field-actions">${forward}
          ${quick ? '<a class="button" href="#play">Story</a>' : state.cleared >= split ? '<a class="button" href="#night-calls">Answer a Night Call</a>' : ""}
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
      const visual = quick || second ? "ghost" : index ? "service" : "blackout";
      onScene(quick ? "Signal run" : second ? "Ghost Relay" : "Blackout", "", visual, "prologue");
      const tag = quick ? "Signal run" : second ? "Prologue · Ghost Relay" : "Prologue · Blackout";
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
            ${window.cairnScenes.render(visual, "field-place")}
            ${illustration(room.icon)}
            <div class="scene-copy"><p class="eyebrow">${room.name}</p><h1 id="page-title" tabindex="-1">${room.title}</h1><p>${room.story}</p></div>
            <p class="scene-status"><i></i><span id="device-status">Veybit on comms</span><span class="scene-code">RX · ${String(index + 1).padStart(2, "0")}</span></p>
          </section>
          <section class="field-console panel" aria-labelledby="device-title">
            <div class="console-head"><h2 id="device-title">${room.device}</h2><span class="mono">${String(index - offset + 1).padStart(2, "0")} / ${String(length).padStart(2, "0")}</span></div>
            <p class="coach" id="field-coach" hidden></p>
            <div id="field-device"></div>
            <div id="field-footer"></div>
            <p class="sr-only" role="status" id="field-announcement"></p>
          </section>
        </div>
        <div class="field-links"><button type="button" class="button quiet" data-book="signals">Signal catalog</button>${quick ? '<a href="#play" data-journey>Back to journey ↗</a>' : '<a href="#signal-run">Signal run ↗</a>'}</div>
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
          <div class="field-actions"><button type="button" class="button action" data-act="next">${quick ? "Continue" : onward[rooms.indexOf(room)]} →</button>
          ${room.lesson ? `<details class="field-related"><summary>Practice this move</summary><a class="button quiet" href="#mission/${room.lesson}">Try a related puzzle ↗</a></details>` : ""}</div>`;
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
        mount(screen, mode, onScene);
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
      if (won && room === rooms[0] && state.sound) knock();
      else playTone(won);
      paint(action);
    }

    start();
  }

  window.fieldOps = { mount, knock, record: () => ({ cleared: state.cleared, total: rooms.length, runs: state.runs, blackout: state.cleared >= split }) };
})();
