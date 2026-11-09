(() => {
  const mod = (n, p = 17) => (n % p + p) % p;
  const range = n => Array.from({ length: n }, (_, i) => i);
  const inverse = n => range(17).find(i => mod(i * n) === 1);
  const polynomial = (secret, a, b, x) => mod(secret + a * x + b * x * x);
  const interpolate = points => mod(points.reduce((sum, [x, y]) =>
    sum + y * points.reduce((product, [other]) => other === x ? product : mod(product * -other * inverse(x - other)), 1), 0));
  const bin = n => n.toString(2).padStart(4, "0");
  const padHash = n => n.toString(16).toUpperCase().padStart(4, "0");
  const mix = (...bytes) => bytes.reduce((n, byte) => (n * 251 + byte * 37 + 13) % 65521, 7);
  const leaf = value => mix(0, value);
  const node = (left, right) => mix(1, left, right);
  const rootFor = rows => node(node(leaf(rows[0]), leaf(rows[1])), node(leaf(rows[2]), leaf(rows[3])));
  const bench = (output, pass) => ({ output, pass });
  const ref = {
    book: ["Boneh & Shoup · A Graduate Course in Applied Cryptography", "https://crypto.stanford.edu/~dabo/cryptobook/"],
    merkle: ["RFC 9162 · Merkle inclusion and consistency proofs", "https://www.rfc-editor.org/rfc/rfc9162.html#section-2.1"],
    shamir: ["Adi Shamir · How to Share a Secret", "https://hdl.handle.net/1721.1/148961"],
    privacy: ["Dwork & Roth · The Algorithmic Foundations of Differential Privacy", "https://www.microsoft.com/en-us/research/publication/algorithmic-foundations-differential-privacy/"]
  };

  window.winterCases = [
    {
      id: "retry", title: "The second envelope", place: "Mothworks", art: "moth",
      opening: "Dessa comes back to the old ward for the short shelf she promised the carpenter. On the step sits an envelope addressed to a family who slept here for three nights. The return address is the same one the family was given when they left. Only the porter’s dispatch service should know it.",
      line: "I filed a test shipment so I could see what the porter saw. After I pulled the plug and started it again, the machine gave both envelopes the same number.",
      concept: "Nonce reuse and chosen plaintext", read: ref.book,
      attack: {
        lead: "Ask for a known packet, then make the porter retry after a restart. Check whether the old mask decodes the private packet.",
        controls: [["Known packet", ["0000", "0011", "1100"]], ["Delivery", ["Fresh session", "Retry after restart"]]],
        go([known, retry]) {
          const plain = [0, 3, 12][known], firstMask = 9, nextMask = retry ? firstMask : 6;
          const publicCipher = plain ^ firstMask, privateCipher = 12 ^ nextMask;
          const recovered = publicCipher ^ plain ^ privateCipher;
          return bench([
            "Chosen plaintext  " + bin(plain),
            "First ciphertext  " + bin(publicCipher),
            "Second ciphertext " + bin(privateCipher),
            "Known mask        " + bin(publicCipher ^ plain),
            "Recovered under reuse hypothesis  " + bin(recovered),
            retry ? "Same nonce observed. The recovered code matches the route." : "Different nonces. The recovered code does not match the route."
          ], retry === 1);
        }
      },
      repair: {
        lead: "The service may crash between saving and sending. Try both delivery attempts after a forced restart. The receiver must reject a modified packet too.",
        controls: [["Nonce allocator", ["Reset counter on boot", "Reserve a fresh nonce before each encryption"]], ["Packet check", ["Checksum", "Authenticated tag"]]],
        go([reserve, auth]) {
          const nonces = [41, reserve ? 42 : 41];
          const unique = new Set(nonces).size === nonces.length;
          return bench([
            "Nonces after simulated crash  " + nonces.join(" → "),
            unique ? "Fresh nonce after restart." : "Nonce reused after restart.",
            auth ? "Receiver policy: verify authentication before opening." : "Receiver policy: public checksum can be recomputed after tampering."
          ], unique && auth === 1);
        }
      },
      transfer: ["A known plaintext is 5 and its ciphertext is 15. A second ciphertext uses the same XOR mask and equals 3. Recover the second plaintext as a decimal integer.", 9, "The mask is 5 XOR 15 = 10. The second plaintext is 3 XOR 10 = 9."],
      theory: "An adversary who can choose one message and observe its encryption learns the reused part of a stream mask. In a two-message left-or-right experiment, choose pairs with distinct XORs and compare the ciphertext XOR. This distinguishes the pairs perfectly when the same mask is reused. The repair models a single sender allocating nonces durably per key. A real deployment also needs to coordinate senders, bound nonce exhaustion, and verify AEAD tags. The bench uses a four-bit XOR model and simulates receiver policy.",
      close: "Dessa walks the envelope back to the porter herself. She waits while he changes the second address label. Before she leaves, she asks him to try the restart again."
    },
    {
      id: "rootprint", title: "A record that fits in a coat", place: "Brine Gate", art: "brine",
      opening: "The winter ledger hangs in the ticket office where the draught dries the ink. Maela arrives to check a crossing record and finds a different entry under the same date. Both copies come with a stamp and a little row of numbers. Her old tram tag fits over the stamp almost exactly.",
      line: "I can carry a receipt in my coat. I can’t carry the whole station wall. Which part do I have to get from someone I trust?",
      concept: "Authenticated Merkle inclusion", read: ref.merkle,
      attack: {
        lead: "Both bundles claim the same place in the ledger. Test how a changed entry and its recomputed proof behave when the sender supplies the expected root.",
        controls: [["Entry bundle", ["Original entry", "Edited entry and matching proof"]], ["Expected root", ["From this bundle", "From the independent noticeboard"]]],
        go([edit, pin]) {
          const rows = [12, edit ? 99 : 24, 31, 46];
          const candidate = rootFor(rows), expected = pin ? rootFor([12, 24, 31, 46]) : candidate;
          return bench([
            "Reconstructed root  " + padHash(candidate),
            "Expected root       " + padHash(expected),
            candidate === expected ? "ACCEPT · roots agree" : "REJECT · roots disagree"
          ], edit === 1 && pin === 0 && candidate === expected);
        }
      },
      repair: {
        lead: "Prove the original second entry belongs to the posted snapshot. At each level, place the sibling on the correct side. The expected root is pinned to the independent noticeboard.",
        controls: [["Sibling at the leaf", ["On the right", "On the left"]], ["Sibling at the parent", ["On the right", "On the left"]]],
        go([left, right]) {
          const [a, b, c, d] = [12, 24, 31, 46].map(leaf);
          const parent = left ? node(a, b) : node(b, a), sibling = node(c, d);
          const candidate = right ? node(sibling, parent) : node(parent, sibling);
          const expected = rootFor([12, 24, 31, 46]);
          return bench([
            "Candidate parent    " + padHash(parent),
            "Candidate root      " + padHash(candidate),
            "Independent root    " + padHash(expected),
            candidate === expected ? "ACCEPT · this entry matches the posted root." : "REJECT · compare the entry’s position with its siblings."
          ], candidate === expected);
        }
      },
      transfer: ["A complete binary Merkle tree has 32 leaves. How many sibling hashes does a single ordinary inclusion path carry, excluding the leaf and the published root?", 5, "There are five levels between the leaf and the root. Each step uses one sibling hash."],
      theory: "A verifier starts with the leaf hash, combines it with the ordered siblings, and compares the result with an authenticated root for the right snapshot. Changing a leaf while keeping the same root requires a collision in the relevant hash inputs. A leaf prefix and a node prefix keep the two input types apart. An inclusion proof by itself does not prove an append-only history or that everyone saw the same snapshot. The bench uses small arithmetic fingerprints to make the tree readable. Production proofs require a collision-resistant hash and a trusted checkpoint.",
      close: "Maela takes the receipt and leaves the ledger open. On the way out she checks the root against the copy posted at the bakery. The baker has put his half-eaten lunch on top of it to keep it from blowing away."
    },
    {
      id: "shares", title: "Three chairs", place: "Glass Tribunal", art: "glass",
      opening: "Sere takes Ilex into the old hearing room. Three chairs stand under the high windows. One used to belong to a clerk who took the winter key home every night. When he failed to come in, the next clerk spent an afternoon going through his coat.",
      line: "I want enough people to open the sealed records after a fire. I want someone to have company when they have to decide to open them.",
      concept: "Threshold secrecy and corrupted shares", read: ref.shamir,
      attack: {
        lead: "The three-of-five drill uses field 17 and f(x) = 8 + 3x + 2x². With only two custodians present, count how many secret values remain possible. Compare with three.",
        controls: [["Shares available", ["Three", "Two"]]],
        go([two]) {
          const points = range(two ? 2 : 3).map(i => [i + 1, polynomial(8, 3, 2, i + 1)]);
          const secrets = range(17).filter(secret => range(17).some(a => range(17).some(b => points.every(([x, y]) => polynomial(secret, a, b, x) === y))));
          return bench([
            "Shares  " + points.map(p => "(" + p.join(", ") + ")").join("  "),
            "Possible secret values  " + secrets.length,
            two ? "Every field element can fit the two shares." : "Three distinct points fix the polynomial."
          ], two === 1 && secrets.length === 17);
        }
      },
      repair: {
        lead: "One of the five slips was changed. Interpolate from three different custodians. Accept a quadratic only if it agrees with at least four of the five slips.",
        controls: [["First custodian", ["1", "3"]], ["Second custodian", ["2", "4"]], ["Third custodian", ["3", "5"]]],
        go(indices) {
          const ids = indices.map((option, i) => i + 1 + 2 * option);
          const slips = range(5).map(i => [i + 1, mod(polynomial(8, 3, 2, i + 1) + (i === 2 ? 1 : 0))]);
          const points = ids.map(id => slips[id - 1]);
          const at = t => interpolate(points.map(([x, y]) => [x - t, y]));
          const distinct = new Set(ids).size === 3;
          const support = distinct ? slips.filter(([x, y]) => at(x) === y).length : 0;
          return bench([
            "Slips  " + slips.map(p => "(" + p.join(", ") + ")").join("  "),
            "Selected custodians  " + ids.join(", "),
            distinct ? "Recovered candidate  " + at(0) : "Choose three distinct custodians.",
            "Support across all five slips  " + support + "/5"
          ], support >= 4);
        }
      },
      transfer: ["A new two-of-three scheme over field 17 uses a line f(x)=s+ax. Shares (1,9) and (2,13) survive. Recover s.", 5, "The slope is 13 − 9 = 4. At x = 0 the line is 9 − 4 = 5."],
      theory: "A Shamir threshold-t share is an evaluation of a degree-at-most-(t−1) polynomial with secret constant term and independently uniform remaining coefficients. Any t distinct shares interpolate it. For fewer shares, every secret has equally many compatible coefficient vectors. In the five-slip drill two distinct quadratics agree at at most two points. Two candidates agreeing with four slips apiece would overlap on at least three, so at most one can pass. This repair assumes at most one altered slip and the authentic custodian indices.",
      close: "Sere numbers the keys on the back of each label. Maela puts a fourth chair outside the room. It has nothing to do with the threshold. The waiting bench fills up early on hearing days."
    },
    {
      id: "budget", title: "How many are waiting", place: "Ash Registry", art: "ash",
      opening: "The city asks for a count of households waiting for a winter return. A woman at the window asks whether her answer can get her brother’s landlord called. Ilex tells her he needs to know exactly what questions the office is allowed to ask. He is late closing the window that evening.",
      line: "Last time I wrote the search first and let somebody else decide what counted as a question. Bring me the form the council wants to use.",
      concept: "Differential privacy and composition", read: ref.privacy,
      attack: {
        lead: "The exact reports are drawn from the same snapshot. See what a requester learns when they can ask for the full count and a count excluding one household.",
        controls: [["Second report", ["Same group", "Exclude household H"]]],
        go([exclude]) {
          const full = 18, second = full - exclude;
          return bench(["Full count  " + full, "Second count  " + second, exclude ? "Difference reveals H’s private bit: " + (full - second) : "No household was isolated."], exclude === 1);
        }
      },
      repair: {
        lead: "The next drill reports an individual yes/no bit with randomized response. For n independent releases of the same bit, the worst-case likelihood ratio is (p/(1−p))ⁿ. Keep the ratio at most 9 and make as many reports as possible. Pick one of the two offered truthful rates.",
        controls: [["Truthful rate p", ["3/4", "4/5"]], ["Independent releases", ["1", "2", "3"]]],
        go([strong, n]) {
          const ratio = (strong ? 4 : 3) ** (n + 1);
          return bench([
            "Likelihood ratio for all matching responses  " + ratio,
            "Privacy cost  ε = ln(" + ratio + ")",
            ratio <= 9 ? "Within the budget." : "Exceeds the budget.",
            ratio <= 9 && n === 0 ? "Try to fit another release." : ""
          ].filter(Boolean), ratio <= 9 && n === 1);
        }
      },
      transfer: ["In a fresh drill, the truthful rate is 2/3. If the allowed likelihood ratio is at most 16, what is the largest number of independent releases of the same bit?", 4, "Each release costs a worst-case factor of 2. Four releases cost 16 and five cost 32."],
      theory: "With truthful rate p ≥ 1/2, the two input bits give likelihood ratios bounded by p/(1−p) for either output. This is a pure local differential-privacy guarantee with ε = ln(p/(1−p)). With independent rerandomizations of the same bit, probabilities multiply and the all-matching transcript attains the product. More general sequential composition accounts for adaptive queries by bounding each conditional release. This is an individual-bit drill. An aggregate reporting service needs its own adjacency relation, mechanism, and budget.",
      close: "Ilex gives the woman a copy of the release policy before she answers. She folds it into the pocket where she keeps her brother’s address. When the next person comes up to the window, she moves over and shows them where to read first."
    }
  ];
})();
