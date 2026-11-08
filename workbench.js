(() => {
  const mod = (n, m) => (n % m + m) % m;
  const bin = (n, width = 4) => n.toString(2).padStart(width, "0");
  const pow = (base, exponent, modulus) => {
    let value = 1;
    for (; exponent > 0; exponent = Math.floor(exponent / 2)) {
      if (exponent % 2) value = value * base % modulus;
      base = base * base % modulus;
    }
    return value;
  };

  const range = (label, min, max, value, step = 1) => ({ label, min, max, value, step });
  const options = (label, ...items) => ({ label, items });
  const selector = field => field.items
    ? `<select>${field.items.map(value => `<option>${value}</option>`).join("")}</select>`
    : `<input type="range" min="${field.min}" max="${field.max}" value="${field.value}" step="${field.step}">`;
  const controls = (host, intro, fields, calculate) => {
    host.innerHTML = `<p>${intro}</p><div class="lab-controls">${fields.map(field =>
      `<label><span>${field.label}${field.items ? "" : " <b></b>"}</span>${selector(field)}</label>`).join("")}</div><output></output>`;
    const inputs = [...host.querySelectorAll("input, select")];
    const output = host.querySelector("output");
    function draw() {
      const values = inputs.map(input => {
        if (input.matches("select")) return input.value;
        input.parentElement.querySelector("b").textContent = input.value;
        return input.valueAsNumber;
      });
      output.value = calculate(...values);
    }
    host.addEventListener("input", draw);
    draw();
  };
  const experiment = (intro, fields, calculate) => host => controls(host, intro, fields, calculate);
  const lab = {
    shift: experiment("Slide the dial to try all 26 backwards shifts.", [range("Shift", 0, 25, 0)],
      n => [..."VHFXUH"].map(c => String.fromCharCode(65 + mod(c.charCodeAt(0) - 65 - n, 26))).join(" ")),
    bits: experiment("Change the byte. Watch how its binary, hex, and decimal forms stay in sync.", [range("Byte", 0, 255, 64)],
      n => `${bin(n, 8)}₂  =  ${n.toString(16).toUpperCase().padStart(2, "0")}₁₆  =  ${n}₁₀${n >= 32 && n < 127 ? `\nASCII: ${String.fromCharCode(n)}` : ""}`),
    xor: experiment("Change either four-bit input. Try the same mask twice.", [range("Input", 0, 15, 11), range("Mask", 0, 15, 0)],
      (a, b) => `${bin(a)} ⊕ ${bin(b)} = ${bin(a ^ b)}\n${bin(a ^ b)} ⊕ ${bin(b)} = ${bin(a)}`),
    dial: experiment("The dial has twelve positions, numbered 0 to 11.", [range("Start", 0, 11, 11), range("Advance", 0, 24, 0)],
      (a, b) => `${a} + ${b} = ${a + b} = 12 × ${Math.floor((a + b) / 12)} + ${(a + b) % 12}`),
    frequency: experiment("Rotate the letters. The ciphertext counts stay attached to the same letters.", [range("Shift back", 0, 25, 0)],
      n => [["X", 31], ["Q", 12], ["R", 9]].map(([c, count]) => `${c} → ${String.fromCharCode(65 + mod(c.charCodeAt(0) - 65 - n, 26))}  ${"▰".repeat(Math.ceil(count / 4))} ${count}`).join("\n")),
    cost: experiment("Compare several growth rates on one input size.", [range("Input size", 1, 30, 8)],
      n => `linear: ${n.toLocaleString()}    square: ${(n ** 2).toLocaleString()}\nexponential: ${(2 ** n).toLocaleString()}`),
    reuse: experiment("Set the first mask to the suspected key. See what the second packet says if the same mask was reused.", [range("Suspected key", 0, 15, 0)],
      k => `First packet  1010 → ${bin(10 ^ k)}\nSecond packet 0110 → ${bin(6 ^ k)}`),
    mix: experiment("This toy model spreads which cells a change can reach. Compare row movement and column mixing. Real AES mixes byte values over a finite field.", [range("Changed position", 0, 15, 0), options("Round step", "Input", "Shift rows", "Mix columns", "Second mix")],
      (index, step) => {
        const row = Math.floor(index / 4);
        const column = index % 4;
        const moved = mod(column - row, 4);
        return Array.from({ length: 4 }, (_, i) => Array.from({ length: 4 }, (_, j) => {
          const marked = step === "Second mix" || (step === "Mix columns" ? j === moved
            : i === row && j === (step === "Shift rows" ? moved : column));
          return marked ? "●" : "·";
        }).join("  ")).join("\n");
      }),
    ecb: experiment("Compare repeated blocks using a toy codebook. Each letter always maps to the same ciphertext under this key.", [options("Plaintext blocks", "A B A C A", "A A B B C", "A B C D E", "C C C C C")],
      text => text.split(" ").map(letter => ({ A: "8F", B: "C2", C: "19", D: "53", E: "B6" })[letter]).join("  ·  ")),
    zk: experiment("Choose the challenge first. The simulator relabels the chosen graph and emits the public transcript. Both source graphs are paths.", [options("Challenge bit", "0", "1"), options("Relabeling of vertices 1, 2, 3", "A B C", "A C B", "B A C", "B C A", "C A B", "C B A")],
      (choice, permutation) => {
        const labels = permutation.split(" ");
        const edges = choice === "0" ? [[0, 1], [1, 2]] : [[0, 2], [1, 2]];
        const relabeled = edges.map(([a, b]) => [labels[a], labels[b]].sort().join("—")).sort().join(", ");
        return `Copy: ${relabeled}   Challenge: ${choice}\nMapping: ${labels.map((label, i) => `${i + 1}→${label}`).join(", ")}`;
      }),
    rsa: experiment("Pick two different tiny primes. The public exponent is fixed at 3. Try a message below n.", [
      options("p", "5", "7", "11", "17"), options("q", "11", "5", "17", "23"), range("Message", 0, 45, 7)
    ], (a, b, message) => {
      const p = Number(a), q = Number(b);
      if (p === q) return "Choose two distinct primes.";
      const n = p * q, phi = (p - 1) * (q - 1);
      if (phi % 3 === 0) return `φ = ${phi}. The public exponent 3 has no inverse for these primes.`;
      const d = Array.from({ length: phi }, (_, i) => i).find(i => 3 * i % phi === 1);
      const ciphertext = pow(message, 3, n);
      return `n = ${n}   φ = ${phi}   d = ${d}\n${message} → encrypt → ${ciphertext} → decrypt → ${pow(ciphertext, d, n)}`;
    }),
    dh: experiment("Move either private exponent. The two independently computed shared values always agree.", [range("Alice’s a", 1, 10, 3), range("Bob’s b", 1, 10, 4)],
      (a, b) => {
        const A = pow(5, a, 23), B = pow(5, b, 23);
        return `Public: A = ${A}, B = ${B}\nAlice computes ${pow(B, a, 23)}; Bob computes ${pow(A, b, 23)}.`;
      }),
    noise: experiment("Try a secret and a small error. Notice how removing the error makes a clean equation.", [range("Secret", 0, 6, 1), range("Error", -1, 1, 0)],
      (s, error) => `a = 4   b = (4 × ${s} + (${error})) mod 17 = ${mod(4 * s + error, 17)}`),
    birthday: experiment("Imagine uniform independent hash outputs. Move the sample size to see the chance of at least one repeated output.", [range("Output bits", 3, 12, 8), range("Draws", 2, 150, 19)],
      (bits, count) => {
        const size = 2 ** bits;
        let unique = 1;
        for (let i = 1; i < Math.min(count, size + 1); i++) unique *= (size - i) / size;
        return `${count} draws into ${size} possible outputs\nChance of a repeat: ${((1 - unique) * 100).toFixed(1)}%`;
      }),
    soundness: experiment("The cheating strategy can answer only one of two fresh challenges per round.", [range("Independent rounds", 1, 12, 1)],
      n => `Chance of passing all checks ≤ 1/${2 ** n} = ${(100 / 2 ** n).toFixed(3)}%`),
    sum: experiment("Both polynomials pass the first endpoint-sum check. Test random field points to see when the lie survives.", [range("Field challenge", 0, 10, 0)],
      x => `Honest g(x) = 1 + 3x → ${mod(1 + 3 * x, 11)}\nFalse g′(x) = 2 + x → ${mod(2 + x, 11)}\n${mod(1 + 3 * x, 11) === mod(2 + x, 11) ? "Same value: lie survives this round." : "Different values: the false claim diverges."}`),
    extract: experiment("Change the witness, nonce, or challenge. The extractor uses the difference between responses.", [range("Witness x", 0, 10, 4), range("Nonce r", 0, 10, 3), range("Second challenge", 0, 10, 5)],
      (x, r, c) => {
        const first = mod(r + 2 * x, 11), second = mod(r + c * x, 11);
        const guess = Array.from({ length: 11 }, (_, i) => i).find(i => mod((c - 2) * i, 11) === mod(second - first, 11));
        return `s₁ = ${first}  s₂ = ${second}\n${c === 2 ? "The challenges are equal. The difference reveals nothing." : `Extracted witness: ${guess}`}`;
      }),
    entropy: experiment("A takes the chosen probability. Three other symbols evenly split what remains. Compare min-entropy and order-2 Rényi entropy.", [range("Probability of A", 0.25, 1, 0.5, 0.01)],
      p => `Best guess: A at ${Math.round(p * 100)}%\nH∞ = ${(-Math.log2(p)).toFixed(3)} bits   H₂ = ${(-Math.log2(p * p + (1 - p) ** 2 / 3)).toFixed(3)} bits`),
    leftover: experiment("Keep more bits and the bound weakens. Try lowering the output length without changing the source.", [range("Source min-entropy", 4, 40, 20), range("Output length", 1, 40, 12)],
      (k, length) => `Total variation bound ≤ ${Math.min(1, 0.5 * 2 ** ((length - k) / 2)).toPrecision(4)}`),
    wiretap: experiment("Compare the erasure probabilities. This degraded erasure model has a positive secrecy rate only if Bob has the better channel.", [range("Bob erasures %", 0, 100, 10), range("Eve erasures %", 0, 100, 40)],
      (bob, eve) => `Bob capacity: ${((100 - bob) / 100).toFixed(2)}   Eve capacity: ${((100 - eve) / 100).toFixed(2)}\nSecrecy capacity: ${(Math.max(0, eve - bob) / 100).toFixed(2)} bits per use`),
    qubit: experiment("Prepare a fresh state and choose a basis. The display gives exact probabilities, not estimates.", [options("State", "|+⟩", "|−⟩", "|0⟩", "|1⟩"), options("Basis", "Z", "X")],
      (state, basis) => {
        const labels = basis === "Z" ? ["0", "1"] : ["+", "−"];
        const first = state.includes(labels[0]) ? 1 : state.includes(labels[1]) ? 0 : 0.5;
        return `Pr[${labels[0]}] = ${first}   Pr[${labels[1]}] = ${1 - first}`;
      })
  };

  lab.query = host => {
    host.innerHTML = '<p>Probe one position at a time. How soon can you prove that this box contains a 1?</p><div class="chips lab-controls"></div><button class="button" type="button">New box</button><output></output>';
    const chips = host.querySelector(".chips");
    const reset = host.querySelector("button");
    const output = host.querySelector("output");
    let probes, position;
    function fill() {
      probes = 0;
      position = Math.floor(Math.random() * 9) - 1;
      chips.innerHTML = Array.from({ length: 8 }, (_, i) => `<button class="button" type="button" data-probe="${i}" aria-label="Probe position ${i + 1}" aria-pressed="false">?</button>`).join("");
      output.value = "0 queries";
    }
    chips.addEventListener("click", event => {
      const button = event.target.closest("[data-probe]");
      if (!button || button.getAttribute("aria-pressed") === "true") return;
      const value = Number(button.dataset.probe) === position ? 1 : 0;
      button.textContent = value;
      button.setAttribute("aria-label", `Position ${Number(button.dataset.probe) + 1}: ${value}`);
      button.setAttribute("aria-pressed", "true");
      probes++;
      const revealedOne = chips.querySelector('[aria-pressed=true]:not([aria-label$=": 0"])');
      output.value = `${probes} ${probes === 1 ? "query" : "queries"} · ${revealedOne ? "Found a 1" : probes === 8 ? "All zeros" : "A hidden 1 is still possible"}`;
    });
    reset.addEventListener("click", fill);
    fill();
  };

  lab.bb84 = host => {
    host.innerHTML = '<p>Send 64 simulated signals per trial. The channel is otherwise noiseless. Compare the kept-bit error rates with Eve off and on.</p><div class="lab-controls"><label><span><input type="checkbox"> Eve measures and resends</span></label><button class="button" type="button">Send batch</button></div><output>Ready to send.</output>';
    const spy = host.querySelector("input");
    const coin = () => Math.random() < .5;
    host.querySelector("button").addEventListener("click", () => {
      let kept = 0, errors = 0;
      for (let i = 0; i < 64; i++) {
        if (!coin()) continue;
        kept++;
        if (spy.checked && coin() && coin()) errors++;
      }
      host.querySelector("output").value = kept
        ? `Kept ${kept} of 64   Errors: ${errors} (${(100 * errors / kept).toFixed(1)}%)`
        : "This batch had no matching bases. Send again.";
    });
  };

  window.workbenches = lab;
})();
