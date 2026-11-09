(() => {
  window.cairnStory = [
    {
      id: "brine", name: "Brine Gate", point: [113, 334], signal: "Two fares. One passenger.",
      speaker: "Maela Sorn", role: "Gate runner",
      scene: "Rain runs down the blue tiles inside Brine Gate. A tea seller has turned the burner off but left the little red lamp burning. Maela is under it, holding two tram tags in a hand that won’t quite close.",
      line: "The first one’s mine. The other was my mother’s. They say we got on the same tram six years ago. I was twelve. I remember what I ate that night. I remember never getting on.",
      orders: "Read both tags, open the clerk’s cache, and find out where the forged entry came from.",
      quests: ["hex", "vigenere", "frequency"],
      operations: ["First contact", "Cipher room"],
      reward: "plate",
      reveal: "Maela’s tag is valid. Both departures were written into the register before a tram reached the platform. The cache points to a maintenance delivery at Mothworks.",
      choice: "A patrol is one platform away. Maela can cross the blind gate with you, or you can hold the reader open long enough to copy the original timestamps.",
      options: [
        { name: "Walk Maela through the blind gate", kind: "trust", outcome: "On the far side, Maela taps twice on the railing and lets the last tap ring. Someone below answers. She says she’ll speak when you have something to show them." },
        { name: "Lift a copy of the forged register", kind: "proof", outcome: "The timestamps come through. When you turn around, Maela has gone under the platform. She leaves the lamp lit so you can see the stairs." }
      ]
    },
    {
      id: "moth", name: "Mothworks", point: [205, 245], signal: "The warehouse that keeps a ward alive.",
      speaker: "Dessa Kreel", role: "Night mechanic",
      scene: "Mothworks smells of hot copper and orange peel. The warehouse workers hang their wet coats over the transmitters. Through the floor you can hear somebody teaching a child the stops on a tram line the city closed years ago.",
      line: "The manifest calls the Lantern Floor empty. There are seventeen beds down there. If you want, I can take you down and you can count them yourself.",
      orders: "Use the repeated mask to read the delivery, then catch the altered and replayed orders.",
      quests: ["otp", "reuse", "aes", "aead", "mac", "replay"],
      operations: ["Secret keys", "Tamper lab"],
      reward: "bench",
      reveal: "The Lantern Floor was entered as empty before a removal order was sent. Dessa lays the forged manifest beside the medicine count. Both documents use the same address.",
      choice: "Dessa needs the coil to run the ward lights. It can also keep your receiver on long enough to catch the dispatch that links the manifest to the order.",
      options: [
        { name: "Give Dessa the coil to keep the ward powered", kind: "trust", outcome: "Light comes back through the floor grates. Dessa gives you the night shift’s evacuation route and asks you to fold it small enough to fit behind a tram tag." },
        { name: "Record the next delivery", kind: "proof", outcome: "The receiver catches the original dispatch. Below, a lantern passes from bed to bed so the children can finish their drawings." }
      ]
    },
    {
      id: "cinder", name: "Cinder Court", point: [320, 310], signal: "The name under the seal.",
      speaker: "Orven Thaal", role: "Civic auditor",
      scene: "Fallen blossoms have collected in the dry fountain at Cinder Court. Orven sits on the rim with a paper cup between his knees. From there he can watch both stairways.",
      line: "The signature is valid. I used to say that and go home. Now I have a list of everyone who could get into that terminal, and I can still hear the way I used to say it.",
      orders: "Reconstruct the toy key, check the exchange, and identify which key system left the enrollment record.",
      quests: ["rsa", "dh", "curve", "lwe"],
      operations: ["Public keys"],
      reward: "clamp",
      reveal: "The first removal order verifies under a court key registered to Ilex Ruun. The key was shared. The record gives you a name to investigate, and a reason to keep investigating.",
      choice: "Orven wants a place on the last tram. His custody record might tell you who had the key on the night Maela’s mother disappeared.",
      options: [
        { name: "Promise Orven a place on the last tram", kind: "trust", outcome: "Orven agrees to tell the witnesses what he checked and what he let pass. Maela makes him say it again, slowly enough for Veybit to record." },
        { name: "Copy the key custody record", kind: "proof", outcome: "You keep the list of who could use the key. Orven goes back up the stairs with his paper cup. The blossoms have already filled in where he sat." }
      ]
    },
    {
      id: "ash", name: "Ash Registry", point: [417, 230], signal: "Your own voice comes back.",
      speaker: "Ilex Ruun", role: "Recorded operator",
      scene: "Ash Registry still has your chipped cup beside the console. Veybit finds a recording beneath the old search manual. You know it is you before the speaker gets to your name. There is a spoon against a cup in the background.",
      line: "People were waiting all day to find out which station to look in. I made the search faster. When the auditors asked for a list of every invalid tag, I knew what the machine would give them. I said the machine didn’t ask why.",
      orders: "Follow the query through the scan, the verifier, and the vendor’s security claims.",
      quests: ["cost", "random", "classes", "bpp", "reduction", "one-way", "indist"],
      operations: ["Machine room", "Hard problems"],
      reward: "quiet",
      reveal: "The custody record still cannot prove who signed the order. The query log shows what your clearance allowed. The city called the policy Empty Return. A closed departure canceled a person’s claim to a bed and a return fare. You recognize your approval on the change that let the auditors find people whose departures had been closed.",
      choice: "The Registry will write one more entry before it closes its window. You can put your own name in the witness record or preserve the original query log.",
      options: [
        { name: "Put your name in the witness record", kind: "trust", outcome: "You record your name, then what you approved. Veybit waits through the long pause in the middle and keeps that part too." },
        { name: "Save the original query log", kind: "proof", outcome: "You copy the audit trail with your clearance still attached. You leave the cup where it is." }
      ]
    },
    {
      id: "glass", name: "Glass Tribunal", point: [500, 321], signal: "What a witness can keep.",
      speaker: "Sere Malk", role: "Clerk in hiding",
      scene: "Sere holds court in the basement of the Glass Tribunal. The lamp points up so a person on the stairs can hear a voice without seeing a face. Someone has put a sprig of mint in the water jug.",
      line: "A woman came in to say her son had been removed from the register. She asked if we could prove it without giving them his sister. I told her to come back the next day. She came. I still didn’t have an answer.",
      orders: "Test what a verifier can learn from the transcript, and what the witness can keep private.",
      quests: ["interactive", "sumcheck", "pcp", "zk", "extract", "query", "blackbox"],
      operations: ["Proof chamber", "Limits lab"],
      reveal: "A public proof can establish that a sealed entry was changed. Someone still has to verify where the entry came from, and the witness gets to decide whether to speak.",
      choice: "The maintenance stairs are starting to flood. You have time to walk Sere out or seal a copy of the transcript so an independent receiver can check it.",
      options: [
        { name: "Walk Sere out through the maintenance stairs", kind: "trust", outcome: "Sere carries the lamp and you carry the water jug. At the top of the stairs, Sere asks if the woman can come back one more time." },
        { name: "Keep a sealed copy of the verification transcript", kind: "proof", outcome: "You take the sealed transcript. Sere leaves the lamp pointing up. As you climb, you can still see the light on the ceiling." }
      ]
    },
    {
      id: "rain", name: "Rainwell", point: [575, 169], signal: "A line quiet enough to hear her.",
      speaker: "Veybit", role: "Field receiver",
      scene: "At Rainwell the wind pushes the rain sideways through the dish. The last tram looks no bigger than a matchbox. Veybit picks up three little sounds between transmissions and plays them back at half speed.",
      line: "I thought it was interference. Two short taps, then one long. Maela says it’s how her mother asked to be let in.",
      orders: "Measure the uncertainty, make a usable key, and check whether the quiet channel has been heard.",
      quests: ["min", "smooth", "renyi", "extractor", "wiretap", "qubit", "bb84"],
      operations: ["Entropy frontier"],
      reveal: "A private route to the Root Relay is available. Veybit also recovers the source of the knock. It belongs to an old call that was recorded before the departure entries went in.",
      choice: "The clean channel can carry the tram crew’s manifest or the chain of custody tonight. The other can still travel offline, with fewer people able to check it in time.",
      options: [
        { name: "Give the channel to the tram crew", kind: "trust", outcome: "The crew leaves the platform lights on until the last passenger arrives. You carry the only offline copy of the evidence up the relay stairs." },
        { name: "Move the custody record to the independent receivers", kind: "proof", outcome: "The receivers acknowledge the copy one by one. Below, the conductor unfolds a paper map across the control desk and asks someone to hold down the corners." }
      ]
    },
    {
      id: "root", name: "Root Relay", point: [679, 221], signal: "The last light above the station.",
      speaker: "Maela Sorn", role: "Last call",
      scene: "From the Root Relay, the wet roofs are starting to turn pink. Maela has climbed up with both tags. She lays her mother’s beside her own on the console so the wind can’t take it.",
      line: "I wanted to find out whether she left me. Now I know she was still trying to get people through the gate. I wish she’d said she was coming home. I’m glad I got to hear what she actually said.",
      orders: "Recover the mask, alter a test command, and fix the path before you send anything real.",
      quests: ["relay-key", "relay-open", "relay-tamper", "relay-repair"],
      operations: ["Final relay"],
      reveal: "The path is ready. The full register can show who was removed, but it can also tell the city where surviving people went. Below, the last tram is still waiting with its doors open."
    }
  ];

  window.cairnEchoes = {
    hex: { title: "Two tram tags", text: "The older tag has a little dent at the corner. Maela says she made it with her teeth on the morning her mother first let her take the tram alone. The dent is still there. So is the record saying she left." },
    reuse: { title: "A place set for seventeen", text: "In the decoded dispatch, the Lantern Floor is empty. In Dessa’s notebook there are seventeen bowls to wash. The last line says to leave the smaller one by the radiator because it cracks if it cools too fast." },
    lwe: { title: "The enrollment receipt", text: "Orven circles your name on the receipt, then circles the court terminal that could use the key. He draws no line between the circles. You take the paper anyway." },
    indist: { title: "The pause in your recording", text: "Veybit offers to cut the silence out of your old recording. You ask it to play the whole thing again. Just before you approve the new query, someone in the room asks if it will still work for people who have no address. Your recorded voice says yes." },
    zk: { title: "A sentence Sere can say aloud", text: "Sere reads the claim once with the lamp on and once with it off. In both readings, a verifier can check that the entry was changed. The name stays with the person who trusted Sere with it." },
    bb84: { title: "Eleven seconds before the register closed", text: "Two taps and a third that rings against glass. Then a woman says, “Keep the platform lights on. There are people coming back.” The call stops in the middle of a breath. Maela listens once and asks you to save exactly what is there." },
    "relay-repair": { title: "The blank line", text: "On the dispatch screen there is a line for the sender. Maela pushes her tag toward you so you can spell Sorn correctly if she agrees to speak. Then she asks whose name will go first." }
  };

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
    hex: ["Maela slides both tags under the reader. Its diagnostic flashes two hex digits. Read the number so the reader will open the record.", "The gate accepts the tag. On the far side of the glass, the display still says Maela left."],
    vigenere: ["A clerk put a three-letter marker on a note in the gate cache. Its key repeats every two letters.", "The marker reads CAT. Maela remembers the gate cat sleeping on the only reader the night patrol never bothered to switch off."],
    frequency: ["The long strip in the register has no key. Start with what the disguise leaves behind.", "The strip points to the last maintenance shipment at Mothworks. Maela asks if she can take the lamp with her."],
    otp: ["Dessa marks the known part of a delivery on the bench. Find the four flips that could have hidden it.", "The known delivery gives you a piece of the mask."],
    reuse: ["A second dispatch used the same mask. The first delivery is your crib.", "The second dispatch names the Lantern Floor. Dessa stops winding the spool."],
    aes: ["The service diagram shows three round steps. Identify the one that takes material from the key.", "Dessa marks the key injection point on the diagram."],
    aead: ["The new delivery has a clear header and a sealed payload. Decide how to catch an edit to either one.", "The receiver can now check the header along with the sealed payload."],
    mac: ["The courier can recompute a public fingerprint. Find something the courier can’t forge without the shared secret.", "The shared tag distinguishes a fresh edit from an authorized packet."],
    replay: ["An old departure order still passes its signature check. Decide what else the terminal must ask for.", "The repaired receiver asks for a fresh challenge before acting on an order."],
    rsa: ["Orven slides a toy key across the table. Recover its private exponent to see what the public pair leaves out.", "The key test confirms why the public enrollment record is only half the story."],
    dh: ["Two terminals agree to exchange a value in public. Work out what one side can compute in private.", "Both terminals reach the same shared value. Their identities still need checking."],
    curve: ["The fountain terminal traces a tangent on its tiny curve. Follow the point into the next step.", "You can reproduce the test point without mistaking it for a real security parameter."],
    lwe: ["The newer register leaves a little noise in every sample. Find a candidate that fits inside the error.", "You can separate the old enrollment record from the newer traffic. Orven puts a fingernail under the name registered to the old key."],
    cost: ["The Registry log doubles in size overnight. Find which resource in its scan grows with it.", "The scan needs more visits while keeping the same auxiliary space."],
    random: ["One reader takes longer when it gets unlucky. Its answer is still reliable. Name the bargain it makes.", "The delay log records a change in runtime, not a wrong result."],
    classes: ["Ilex’s recording includes a witness for a route-coloring claim. Decide what a fast check actually establishes.", "A valid witness settles this instance. It says less about how the witness was found."],
    bpp: ["The verifier offers three independent readings. Work out what a majority buys you.", "The vote improves reliability when the trials are independent."],
    reduction: ["The audit team can solve one case by converting it into another. Put the handoff in the right order.", "The conversion preserves yes and no answers in the direction you need."],
    "one-way": ["The Registry’s vendor points to a few hard samples. Ask what happens on the samples it normally produces.", "A few hard cases cannot support the vendor’s one-way claim."],
    indist: ["Two receivers return different-looking traces. Measure the advantage of this particular test.", "The two traces are distinguishable. Veybit finds the rest of your approval recording behind the substituted traffic."],
    interactive: ["Sere lets a verifier issue independent challenges. Count how often a dishonest witness can pass all of them.", "The trial has a soundness bound that improves with repetition."],
    sumcheck: ["The clerk has one more partial claim to check. Evaluate it at the verifier’s challenge point.", "A wrong partial claim has fewer places to hide after the random check."],
    pcp: ["A huge audit record sits on the reader. The verifier can inspect a few positions at a time.", "The fast checker uses random access to a specially encoded proof."],
    zk: ["Sere asks you to recreate what the verifier sees without opening the sealed witness record.", "You can reproduce the verifier’s view without the witness. Sere asks you to keep the real testimony sealed."],
    extract: ["Two transcripts reuse the same hidden commitment with different challenges. Compare the responses.", "The repeated commitment leaked the witness. Keep the two transcripts apart from the public file."],
    query: ["The Tribunal lets you ask the register about one position at a time. Find the worst case for locating a single mark.", "A no-answer scan can force you to read every position."],
    blackbox: ["The last clerk makes a claim about a proof method. Decide what a counterexample inside an oracle world can rule out.", "The limitation applies to the proof method, not to every possible construction."],
    min: ["Veybit has a four-symbol receiver. Start with the symbol an eavesdropper would guess first.", "The most likely symbol sets the source’s single-guess uncertainty."],
    smooth: ["One distribution is slightly different from the receiver’s raw output. Check how much uncertainty is left under that allowance.", "The smoothing radius controls how far the substitute distribution can move."],
    renyi: ["Two draws sometimes match. Use the observed distribution to work out how often they collide.", "The collision rate describes a different aspect of uncertainty from the best guess."],
    extractor: ["The tram needs a short key. Decide what the leftover hash guarantee says about the bits you keep.", "The output budget has to leave room for the error bound."],
    wiretap: ["Two towers lose different fractions of the traffic. Work out the secrecy rate for this erasure model.", "The advantage comes from the difference between the two channels."],
    qubit: ["The dish reads the same prepared qubit in different bases. Predict what this basis will show.", "The outcome distribution depends on how the receiver measures the state."],
    bb84: ["An old voice sits just under the noise. Before Veybit routes it onward, check the intercept-and-resend model for the quiet link.", "You have an error pattern to test for. Veybit saves the old voice locally instead of broadcasting it on a link you haven’t verified."],
    "relay-key": ["The Root Relay has the same weakness as the ghost receiver. Start with the packet whose contents you know.", "The known packet yields the repeated mask."],
    "relay-open": ["You have the mask. Read the packet that used it a second time.", "The repeated mask exposes the old instruction."],
    "relay-tamper": ["Before trusting the path, change a test command in transit and watch what the receiver sees.", "The test command shows why encrypting alone leaves a way to tamper."],
    "relay-repair": ["Put the protections back before touching the real register. Each one needs a job of its own.", "The outbound light changes color. Maela pulls a second chair up to the console."]
  };

  window.cairnEndings = {
    broadcast: {
      name: "The names on the wall",
      action: "Release the whole register",
      cost: "Publish the evidence with the private entries still attached.",
      text: "By dawn the station wall is covered with names. Maela finds her mother’s and goes back to the beginning so she can read every line above it. A woman beside her has brought a brush and is correcting the spelling of her brother’s name.",
      after: "By noon, people are copying the addresses of the survivors too. The Lantern Floor empties for real. As the last bed is carried up the stairs, Dessa sends someone back for the small bowl.",
      coda: { district: "brine", lines: [
        "Maela leaves her tag beside the red lamp at Brine Gate. She knocks on the railing before she goes. This time, you’re the one who answers.",
        "Someone has pinned the timestamps you saved to the bottom of the wall. Maela leaves her tag there so nobody can say which of the two fares was hers."
      ] }
    },
    silence: {
      name: "The city without a record",
      action: "Cut the uplink and destroy the register",
      cost: "Protect the survivors’ private entries and give up the only complete record.",
      text: "The last tram goes out with the lights off. You wait until it clears the curve before cutting the uplink. Down at the station, the first people arrive with pictures of their missing. They bring them to the window where you used to work.",
      after: "Maela asks Veybit for the eleven seconds you saved. When her mother asks them to leave the lights on, Maela says, “I will.” She waits until the recording ends, then goes down to the platform and turns on the red lamp.",
      coda: { district: "rain", lines: [
        "The crew calls from the far side to say every passenger made it. You give them a moment before you ask them to say it again.",
        "The independent receivers still have the custody record. They can show that the files existed. When people ask where to look for their families, the receivers send them to you."
      ] }
    },
    witness: {
      name: "A narrower light",
      action: "Publish a sealed witness report",
      cost: "Use the independent evidence and the witnesses who agreed to speak. Keep personal entries sealed.",
      text: "The first hearing is held in the morning, in a room that still smells of mint. The public report shows how the register was altered and leaves the survivors’ addresses sealed. There are families it still cannot help. Some come anyway and wait in the hallway.",
      after: "Maela plays the eleven seconds. The clerk asks what time her mother left. Maela says, “I don’t know.” The clerk waits, then leaves the box empty. Maela has carried both tags for six years. She puts the one with the tooth mark on the table so everyone can see it.",
      coda: { district: "ash", lines: [
        "They play the statement you recorded at the Registry, all the way through the pause. When you take the chair, Maela is already in the corridor. You hear two short knocks and a long one. She waits until you knock back.",
        "They set your copy of the query log in front of the empty witness chair. You sit down and give your name. You have to say it twice. The second time, from the corridor, Maela knocks so you know she heard."
      ] }
    }
  };
})();
