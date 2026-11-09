(() => {
  window.cairnStory = [
    {
      id: "brine", name: "Brine Gate", point: [113, 334], signal: "A tag that should have stayed blank.",
      speaker: "Maela Sorn", role: "Gate runner",
      scene: "Beyond the rescue hatch, rain falls through an open tram shaft. Maela waits with two transit tags and a canvas bag full of dead batteries.",
      line: "That was my voice in the blackout. The gate says I left this city six years ago. I was twelve.",
      orders: "Read the tags, test the repeating shift, and trace the forged route.",
      quests: ["hex", "vigenere", "frequency"],
      operations: ["First contact", "Cipher room"],
      reward: "plate",
      reveal: "The stamp on Maela’s tag is real. The departure record was fabricated before she ever reached the gate.",
      choice: "A patrol is one platform away. You have time to do one thing.",
      options: [
        { name: "Walk Maela through the blind gate", kind: "trust", outcome: "Maela reaches the Lantern Floor and promises to return as a witness." },
        { name: "Lift a copy of the forged register", kind: "proof", outcome: "You keep the original timestamps. Maela slips away by a route she refuses to name." }
      ]
    },
    {
      id: "moth", name: "Mothworks", point: [205, 245], signal: "Two deliveries wear the same disguise.",
      speaker: "Dessa Kreel", role: "Night mechanic",
      scene: "The shutters rattle on a warehouse full of decommissioned transmitters. Dessa hands you a spool wrapped in the sleeve of an old work shirt.",
      line: "One shipment brings medicine. The other brings names. Tonight the same key covered both.",
      orders: "Follow the repeated mask, check a tampered delivery, and stop an old command from being replayed.",
      quests: ["otp", "reuse", "aes", "aead", "mac", "replay"],
      operations: ["Secret keys", "Tamper lab"],
      reward: "bench",
      reveal: "The Lantern Floor appears in a shipment manifest. The sender marked it as an empty storage level.",
      choice: "Dessa can take the coil or leave it plugged in long enough to record the next delivery.",
      options: [
        { name: "Give Dessa the coil to keep the ward powered", kind: "trust", outcome: "The ward stays lit. Dessa puts the night shift’s evacuation route in your hands." },
        { name: "Record the next delivery", kind: "proof", outcome: "You capture the dispatch that named the Lantern Floor. The ward has to fall back to lanterns." }
      ]
    },
    {
      id: "cinder", name: "Cinder Court", point: [320, 310], signal: "A public key and a private order.",
      speaker: "Orven Thaal", role: "Civic auditor",
      scene: "The court’s public terminal stands at the bottom of a dry fountain. Orven keeps his coat buttoned even indoors.",
      line: "The signatures are valid. That tells you which key was used. Does it tell you whose hand was on the terminal?",
      orders: "Build the toy key, check the exchange, and trace the noise around the newer key system.",
      quests: ["rsa", "dh", "curve", "lwe"],
      operations: ["Public keys"],
      reward: "clamp",
      reveal: "A court key signed the first removal order. Its enrollment record lists the operator as Ilex Ruun.",
      choice: "Orven offers a record of who had access if you’ll guarantee him a way out.",
      options: [
        { name: "Promise Orven a place on the last tram", kind: "trust", outcome: "He gives you his word in front of Maela. He may still have to answer for the order." },
        { name: "Copy the key custody record", kind: "proof", outcome: "You keep a record of every hand that could use the court key. Orven stays behind." }
      ]
    },
    {
      id: "ash", name: "Ash Registry", point: [417, 230], signal: "The archive can test faster than it can explain.",
      speaker: "Ilex Ruun", role: "Recorded operator",
      scene: "Veybit replays the last operator recording. The voice is yours. The archive kept the recording even after it stripped your access.",
      line: "I made the register cheap to query. I thought that would help people find their families. Then the auditors gave it another question.",
      orders: "Estimate the search, inspect the verifier, and test which hardness claim the registry actually needs.",
      quests: ["cost", "random", "classes", "bpp", "reduction", "one-way", "indist"],
      operations: ["Machine room", "Hard problems"],
      reward: "quiet",
      reveal: "Your old clearance made the purge possible. There is no record of who was in the room when you signed it.",
      choice: "The archive will accept one additional entry before the window closes.",
      options: [
        { name: "Put your name in the witness record", kind: "trust", outcome: "People will be able to ask you what you did. You agree to answer." },
        { name: "Save the original query log", kind: "proof", outcome: "You preserve what the auditors actually searched for, including the query that changed the system." }
      ]
    },
    {
      id: "glass", name: "Glass Tribunal", point: [500, 321], signal: "Prove the record exists without handing it over.",
      speaker: "Sere Malk", role: "Clerk in hiding",
      scene: "Sere holds court in the dark, using a lamp pointed at the ceiling so nobody can see who enters.",
      line: "I can convince them a resident record was removed. I cannot give them the resident’s name. They would use it twice.",
      orders: "Check the challenges, simulate a transcript, and see what a verifier can learn from repeated answers.",
      quests: ["interactive", "sumcheck", "pcp", "zk", "extract", "query", "blackbox"],
      operations: ["Proof chamber", "Limits lab"],
      reveal: "The Tribunal will accept proof about a withheld record if independent witnesses can verify where it came from.",
      choice: "You can escort the clerk to safety or carry the full verification material out alone.",
      options: [
        { name: "Walk Sere out through the maintenance stairs", kind: "trust", outcome: "Sere is alive to explain how the records were checked. You leave one document behind." },
        { name: "Keep a sealed copy of the verification transcript", kind: "proof", outcome: "The next auditor can repeat the checks. Sere goes back under the city." }
      ]
    },
    {
      id: "rain", name: "Rainwell", point: [575, 169], signal: "Find enough uncertainty to hide a route.",
      speaker: "Veybit", role: "Field receiver",
      scene: "You climb out onto Rainwell’s dish platform. Beyond it, the relay is the only building with every window lit.",
      line: "The last tram can go dark once. Give the passengers a clean channel and I’ll tell you which button to press.",
      orders: "Measure the source, extract usable bits, and check what the receiver’s errors can tell you.",
      quests: ["min", "smooth", "renyi", "extractor", "wiretap", "qubit", "bb84"],
      operations: ["Entropy frontier"],
      reveal: "You can reach the Root Relay without broadcasting the evacuation route. What gets published after that is still your call.",
      choice: "There is room on the clean channel for the tram manifest or the chain of custody, with the other kept offline.",
      options: [
        { name: "Give the channel to the tram crew", kind: "trust", outcome: "The crew gets a private route and leaves the evidence offline with you." },
        { name: "Move the custody record to the independent receivers", kind: "proof", outcome: "The witnesses can compare records. The crew has to navigate by its printed map." }
      ]
    },
    {
      id: "root", name: "Root Relay", point: [679, 221], signal: "The city is waiting for one packet.",
      speaker: "Maela Sorn", role: "Last call",
      scene: "At the top of the relay, the outbound light pulses against a sheet of black glass. Beneath you, the last tram is still at the platform.",
      line: "When this is done, I want there to be a city left to come back to. I also want somebody to remember we were here.",
      orders: "Recover the repeated mask, change a test command, and patch the path before sending anything.",
      quests: ["relay-key", "relay-open", "relay-tamper", "relay-repair"],
      operations: ["Final relay"],
      reveal: "The route is patched. The old register still holds the only record of thousands of missing residents. Its private entries can identify survivors."
    }
  ];

  window.cairnIntercepts = {
    shift: ["A backup gate receiver has an older letter wheel. Its offset is still scratched into the faceplate.", "The backup reader is live. You can recognize the same shift in a different packet."],
    binary: ["Maela finds an eight-switch tag with no decimal readout. Read the lit places.", "The old gate and the newer reader agree on the tag value."],
    xor: ["Veybit lights two rows of four bits. Decide which lights change when they are combined.", "The receiver log now includes a direct example of a reversible mask."],
    mod: ["A gate ticket counts past the last stop and starts again. Find where its number lands.", "The wraparound matches the counter stamped on the ticket."],
    period: ["A second note keeps repeating the same disguise. Use the repeated segment to narrow down the key length.", "The distances between repeated blocks constrain the key period."],
    "known-text": ["Maela remembers part of the message she sent. Compare it with the part the gate recorded.", "Knowing part of the original message helped recover the simple shift."],
    ecb: ["Two identical crates appear as two identical blocks in an old cargo image. Identify the weakness in its packing mode.", "The packing mode leaks repetition even though the blocks are encrypted."],
    hash: ["Dessa saved two different labels with the same toy fingerprint. Decide what property the labels demonstrate.", "A digest collision is a distinct problem from reversing a particular digest."],
    signature: ["A signed dispatch is visible to the whole warehouse. Decide what its public verification can establish.", "The signature can authenticate the dispatch without making it secret."],
    factor: ["Orven leaves a tiny modulus beside the key records. See why its factors matter.", "The toy modulus is small enough to break by factoring."],
    search: ["The Registry keeps its tags sorted. Find the faster way to decide which half could contain a missing name.", "The ordered register supports a search that halves the remaining interval."],
    poly: ["A vendor calls its lookup efficient. Compare its growth with the size of the registry.", "The audit distinguishes polynomial growth from a search over exponentially many possibilities."],
    average: ["The slowest case in the nightly report is real. Decide what it says about an average night.", "The observed average and the worst-case guarantee answer different questions."],
    conp: ["A clerk says the Registry has no valid route to check. Think about the certificate for the complement.", "The case separates verifying a positive witness from certifying that none exists."],
    complete: ["The Registry manager calls an audit problem complete. Check what the claim needs in addition to hardness.", "The completeness claim needs membership as well as a reduction from known hard problems."],
    circuits: ["The Registry can build a different circuit for each record length. Ask what the size bound leaves open.", "A circuit family can have a size bound without a uniform construction."],
    ip: ["Sere’s verifier talks back to the witness. Identify the class described by its randomized interaction.", "The interactive verifier has different powers from a single static certificate check."],
    comm: ["Two witnesses see different records and can only pass notes. Work out what the exchange is measuring.", "The limit concerns messages exchanged, even if local computation is free."],
    fine: ["An auditor improves an exponent by a small amount. Decide why that gain might break a time-bound assumption.", "The exact runtime exponent matters in a fine-grained reduction."],
    hex: ["Maela taps the last two marks on her tag. The old reader takes numbers in base sixteen.", "The reader accepted the tag. Maela’s status came from the register, not a damaged ticket."],
    vigenere: ["A clerk left a short note in the gate cache. The key repeats every two letters.", "The note came from someone who expected the gate cache to be checked."],
    frequency: ["The long strip in the register has no key. Start with what the disguise leaves behind.", "The strip leads to a maintenance shipment routed through Mothworks."],
    otp: ["Dessa marks the known part of a delivery on the bench. Find the four flips that could have hidden it.", "The known delivery gives you a piece of the mask."],
    reuse: ["A second dispatch used the same mask. The first delivery is your crib.", "The second dispatch names the Lantern Floor."],
    aes: ["The service diagram shows three round steps. Identify the one that takes material from the key.", "Dessa marks the key injection point on the diagram."],
    aead: ["The new delivery has a clear header and a sealed payload. Decide how to catch an edit to either one.", "The receiver can now check the header along with the sealed payload."],
    mac: ["The courier can recompute a public fingerprint. Find something the courier can’t forge without the shared secret.", "The shared tag distinguishes a fresh edit from an authorized packet."],
    replay: ["An old departure order still passes its signature check. Decide what else the terminal must ask for.", "The repaired receiver asks for a fresh challenge before acting on an order."],
    rsa: ["Orven slides a toy key across the table. Recover its private exponent to see what the public pair leaves out.", "The key test confirms why the public enrollment record is only half the story."],
    dh: ["Two terminals agree to exchange a value in public. Work out what one side can compute in private.", "Both terminals reach the same shared value. Their identities still need checking."],
    curve: ["The fountain terminal traces a tangent on its tiny curve. Follow the point into the next step.", "You can reproduce the test point without mistaking it for a real security parameter."],
    lwe: ["The newer register leaves a little noise in every sample. Find a candidate that fits inside the error.", "The older and newer key records have different fingerprints."],
    cost: ["The Registry log doubles in size overnight. Find which resource in its scan grows with it.", "The scan needs more visits while keeping the same auxiliary space."],
    random: ["One reader takes longer when it gets unlucky. Its answer is still reliable. Name the bargain it makes.", "The delay log records a change in runtime, not a wrong result."],
    classes: ["Ilex’s recording includes a witness for a route-coloring claim. Decide what a fast check actually establishes.", "A valid witness settles this instance. It says less about how the witness was found."],
    bpp: ["The verifier offers three independent readings. Work out what a majority buys you.", "The vote improves reliability when the trials are independent."],
    reduction: ["The audit team can solve one case by converting it into another. Put the handoff in the right order.", "The conversion preserves yes and no answers in the direction you need."],
    "one-way": ["The Registry’s vendor points to a few hard samples. Ask what happens on the samples it normally produces.", "A few hard cases cannot support the vendor’s one-way claim."],
    indist: ["Two receivers return different-looking traces. Measure the advantage of this particular test.", "This test separates the traces well enough to question the disguise."],
    interactive: ["Sere lets a verifier issue independent challenges. Count how often a dishonest witness can pass all of them.", "The trial has a soundness bound that improves with repetition."],
    sumcheck: ["The clerk has one more partial claim to check. Evaluate it at the verifier’s challenge point.", "A wrong partial claim has fewer places to hide after the random check."],
    pcp: ["A huge audit record sits on the reader. The verifier can inspect a few positions at a time.", "The fast checker uses random access to a specially encoded proof."],
    zk: ["Sere asks you to recreate what the verifier sees without opening the sealed witness record.", "You can reproduce the view without handling the secret witness."],
    extract: ["Two transcripts reuse the same hidden commitment with different challenges. Compare the responses.", "The repeated commitment leaked the witness. Keep the two transcripts apart from the public file."],
    query: ["The Tribunal lets you ask the register about one position at a time. Find the worst case for locating a single mark.", "A no-answer scan can force you to read every position."],
    blackbox: ["The last clerk makes a claim about a proof method. Decide what a counterexample inside an oracle world can rule out.", "The limitation applies to the proof method, not to every possible construction."],
    min: ["Veybit has a four-symbol receiver. Start with the symbol an eavesdropper would guess first.", "The most likely symbol sets the source’s single-guess uncertainty."],
    smooth: ["One distribution is slightly different from the receiver’s raw output. Check how much uncertainty is left under that allowance.", "The smoothing radius controls how far the substitute distribution can move."],
    renyi: ["Two draws sometimes match. Use the observed distribution to work out how often they collide.", "The collision rate describes a different aspect of uncertainty from the best guess."],
    extractor: ["The tram needs a short key. Decide what the leftover hash guarantee says about the bits you keep.", "The output budget has to leave room for the error bound."],
    wiretap: ["Two towers lose different fractions of the traffic. Work out the secrecy rate for this erasure model.", "The advantage comes from the difference between the two channels."],
    qubit: ["The dish reads the same prepared qubit in different bases. Predict what this basis will show.", "The outcome distribution depends on how the receiver measures the state."],
    bb84: ["Somebody may be listening to the quantum test link. Estimate the error pattern that this intercept-and-resend attack creates.", "The receiver has an error signature to test before using the link."],
    "relay-key": ["The Root Relay has the same weakness as the ghost receiver. Start with the packet whose contents you know.", "The known packet yields the repeated mask."],
    "relay-open": ["You have the mask. Read the packet that used it a second time.", "The repeated mask exposes the old instruction."],
    "relay-tamper": ["Before trusting the path, change a test command in transit and watch what the receiver sees.", "The test command shows why encrypting alone leaves a way to tamper."],
    "relay-repair": ["Put the protections back before touching the real register. Each one needs a job of its own.", "The final dispatch can be sent over the repaired path."]
  };

  window.cairnEndings = {
    broadcast: {
      name: "The names on the wall",
      action: "Release the whole register",
      cost: "Publish the evidence with the private entries still attached.",
      text: "By dawn, no office can deny the removals. The list is painted on the side of the station. People gather around the names they thought had been erased. By dusk, someone has underlined the addresses of the people who survived. Maela changes hers and leaves the key on your desk."
    },
    silence: {
      name: "The city without a record",
      action: "Cut the uplink and destroy the register",
      cost: "Protect the survivors’ private entries and give up the only complete record.",
      text: "The tram leaves in the dark. The auditors lose the trail. Weeks later, people come to you asking what happened to their missing relatives. You know where to start looking, but you have nothing to put in their hands. At the station, the departure board has stopped asking for names."
    },
    witness: {
      name: "A narrower light",
      action: "Publish a sealed witness report",
      cost: "Use the independent evidence and the witnesses who agreed to speak. Keep personal entries sealed.",
      text: "The public report proves enough to reopen the cases. It cannot tell every family where to look. Sere reads the first testimony in a half-empty hall. Maela stays until the lights come up. When your turn comes, you give your own name before anyone has to ask for it."
    }
  };
})();
