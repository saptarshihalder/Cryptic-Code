(() => {
  window.cairnFiles = {
    brine: {
      title: "The hour the clocks lost",
      time: "Six years ago · Brine Gate",
      claim: "Both passengers departed on schedule.",
      record: "The gate clock advanced five marks from 11. Its twelve-mark dial starts at 0. The stamped departure and the local gate log disagree.",
      scenes: [
        ["Maela · The kitchen", "My mother’s name was Tavia Sorn. She mended the canvas curtains between tram cars. She used orange thread even when the cloth was gray. She said the next person fixing it ought to be able to find her stitches.", "The night she disappeared we had rice stuck to the bottom of the pot. I told her I hated the burnt part. She scraped it into her bowl. I learned to cook it wrong on purpose, after."],
        ["Brine Gate · The old reader", "During the Sill Flood, conductors handed out brass tags so people who had lost their papers could ride. A tag meant the conductor owed you a seat. When the water went down, Cairnrelay made a valid tag a condition of keeping your address.", "Maela found Tavia’s tag in the sewing tin the following morning. For six years she has taken it to the window on the anniversary. The clerks hand it back with both thumbs over the dent."]
      ],
      lab: "dial",
      setup: "Set Start to 11 and Advance to 5. Find where the needle lands after crossing 0.",
      question: "Which mark belongs in the local gate log?",
      answers: [["16", "That counts the movement on a straight line. The dial has twelve positions."], ["4", ""], ["5", "Five is how far the needle moved. Begin at 11 before you count."]],
      consequence: "Ilex slips the timing slip into a separate sleeve from the tags. Maela asks him to write Tavia’s name on the sleeve, in pencil. She wants the clerk to be able to correct the hour without crossing her mother out.",
      theory: "Clock readings are residues. A + k·12 produces the same reading for any integer k, so a reading alone loses the number of complete cycles. The inference about departure order also needs an independently anchored clock or a trustworthy upper bound on elapsed time.",
      exercise: ["Two logs show marks 11 and 4. If the second event happened later, what are the first three possible elapsed counts?", "5, 17, and 29. The difference is 4 − 11 ≡ 5 mod 12. Each additional full cycle adds 12."]
    },
    moth: {
      title: "The bowl that would crack",
      time: "The winter after the flood · Lantern Floor",
      claim: "The Lantern Floor had no occupants.",
      record: "An old clinic packet 1010 meant 0011. A second packet, 0110, used the same mask. Dessa can identify the delivery only after you recover its code.",
      scenes: [
        ["Dessa · Below the grates", "I used to repair ticket punches. My brother Edrin had lungs that wheezed whenever the furnaces caught. When the clinic shut, I took his bed down here. I thought we’d be three nights. On the fourth, someone left a second bed at the hatch.", "Edrin died in spring. We kept getting requests for his spare bowl, so I kept putting it out. Years later, Tavia used her good curtain canvas to make the screens between the beds. There’s orange thread around the hem if you go and look."],
        ["Lantern Floor · Inventory", "The ward used an old delivery receiver because the city counted who bought medicine. Dessa and Tavia paid for the first two shipments in tram screws weighed on a kitchen scale. The dispatch log recorded the weight to three decimal places. The city’s manifest recorded zero people.", "A child has taken the empty bed nearest the radiator tonight. She has drawn a tram with seventeen windows. Dessa is trying to persuade her it needs a door."]
      ],
      lab: "reuse",
      setup: "Move the suspected mask until the first packet reads 0011. Then read the second output.",
      question: "What delivery code did the second packet carry?",
      answers: [["1111", ""], ["1001", "That is the recovered mask. Apply it to the second packet."], ["0110", "That’s the intercepted ciphertext. Read the output after setting the mask."]],
      consequence: "The old dispatch names a medicine crate Tavia received personally. Dessa remembers her asking for the empty crate back. She wanted to bring home a kitchen stool Maela could stand on. Dessa still uses it to reach the fuse box.",
      theory: "For C₁ = M₁ ⊕ K and C₂ = M₂ ⊕ K, we get C₁ ⊕ C₂ = M₁ ⊕ M₂. If one message is known, the other is recovered with certainty on the shared portion. In a two-message indistinguishability game, an adversary can submit message pairs with different XORs and identify the encrypted pair by comparing the ciphertext XOR to those two values.",
      exercise: ["If neither plaintext is known, what exact relationship does the attacker still learn?", "The XOR of the plaintexts, position by position. For each bit this reveals whether the two messages agree. Guessing a likely word in one message constrains the other."]
    },
    cinder: {
      title: "Three people, one key",
      time: "Removal night · Court duty desk",
      claim: "A valid cryptographic exchange establishes who used the desk.",
      record: "The training group uses base 5 and modulus 23. Two sides choose private exponents 3 and 4. The enrollment ledger records a court terminal shared across shifts.",
      scenes: [
        ["Orven · The bench by the door", "My father polished the brass on the court doors. I used to wait on the bench until he was done. I thought passing the clerk’s exam meant I would never have to sit there again. The first woman I sent away was sitting exactly where I used to sit.", "At night the desk served three shifts and nobody wanted to wait for a new credential. I signed the exception. On removal night one clerk traded shifts so she could see her son sing. The paper roster gives you three names. It can’t tell you whose coat was on the hook."],
        ["Cinder Court · The returned box", "Orven has been leaving the court through the fountain stair for years. At home he keeps a box of personal effects the office never returned. Tavia’s thimble was in it for two weeks. He gave it to Maela through the wicket and told her it had been found on a tram. He had no idea where it came from.", "Maela takes the thimble from a chain under her collar. The inside has gone green. She asks him to start with the part he knows for sure."]
      ],
      lab: "dh",
      setup: "Set the private exponents to 3 and 4. Check what both terminals compute, then compare that result with what the shared desk can prove.",
      question: "What did the test establish?",
      answers: [["They share 18, so the clerk’s identity is proven.", "Both terminals agree on 18. Who controls either terminal still needs independent authentication."], ["They share 12 because their exponents multiply.", "Twelve is the exponent. Compute 5¹² mod 23, or read the simulator."], ["They share 18. The exchange alone does not identify the operator.", ""]],
      consequence: "Orven signs a correction for the thimble receipt. Under place found he writes unknown. Under returned to he writes Maela Sorn, then asks her to check the spelling.",
      theory: "Unauthenticated Diffie–Hellman establishes gᵃᵇ on an honest exchange. An active intermediary can replace both public shares and establish a separate secret with each peer. Authentication has to bind identities and the session transcript. A signature from a shared credential can link an action to that credential without distinguishing the people who controlled it.",
      exercise: ["Suppose you sign only the sender’s share. Which other values would you want bound into a session transcript?", "Bind both shares, participant identities and roles, negotiated parameters, and fresh session context. Verify the binding and identity under the protocol’s credential rules. A complete security argument needs a defined authenticated key exchange model."]
    },
    ash: {
      title: "The window with two queues",
      time: "Before the search · Ash Registry",
      claim: "The change kept the same purpose. It just made the queue move faster.",
      record: "The audit compares a toy routine costing n operations with one costing n². The query log contains a new selector for invalid tags. Inspect the cost, then decide what the change exposed.",
      scenes: [
        ["Ilex · Before his desk had a drawer", "My father drove freight when the Sill Flood came through. For three weeks my sister and I stood in one line to ask whether he was alive and another to ask whether we were allowed to stop looking. I built the station search years later so a parent could get both answers at one window. For a while I was proud of it.", "The woman who brought me my first cup had waited six hours. When the faster search found her brother, she brought a cake the next day. The auditors came while there was still some left."],
        ["Ash Registry · The change request", "Cairnrelay’s office had started marking doubtful departures as settled to close claims for housing and return fares. The policy was called Empty Return. There was a second problem for the office. If a removed person came to a public window, the clerk had to reopen their claim.", "Ilex’s change gave the office a way to look for all of them at once. He kept the old user guide because its examples were kinder. He found the right words for the new approval in time to go home for dinner."]
      ],
      lab: "cost",
      setup: "Set the input size to 16. Compare the linear and quadratic costs. Read the new selector on the change request again.",
      question: "Which conclusion belongs in Ilex’s statement?",
      answers: [["16² is 256, so the old access policy was preserved.", "The cost calculation is right. It says nothing about which records the new selector makes visible."], ["16² is 256. The faster routine and the expanded search permission are separate changes.", ""], ["Any search slower than 256 operations would have protected the records.", "A slower unauthorized query still reveals the same records. Look for a change in permissions or output."]],
      consequence: "Veybit asks whether the old cup should go in the evidence bag. Ilex rinses it first. He says to put it back in the window, where the next person on shift can find it.",
      theory: "An algorithm can preserve a specification while changing resource use. Adding a new query changes the interface and can change the information available to an adversary. In a query-security argument, specify authorized inputs, what the adversary observes, and which data the adversary should be unable to distinguish. Polynomial runtime alone gives no privacy guarantee.",
      exercise: ["Two datasets differ only in whether one person has an invalid tag. How would you test a query that returns the count of invalid tags?", "Query both datasets at the same scope. If the outputs differ by one, an adversary who knows both candidate datasets can tell which one produced the result. Restricting query scope, changing outputs, or adding a formal privacy mechanism changes the experiment."]
    },
    glass: {
      title: "The name inside the sleeve",
      time: "The first winter hearing · Glass Tribunal",
      claim: "A matching check is enough reason to unseal the witness’s name.",
      record: "The honest polynomial is 1 + 3x. The false one is 2 + x. The simulator compares their values in the field of 11 residues.",
      scenes: [
        ["Sere · Water for the witnesses", "My mother grew mint in a basin with a cracked handle. At the Tribunal we were supposed to serve water after a witness said their name. I gave the first woman a glass before I asked. She put it down full and walked out when I showed her the public register.", "She came back because her son had left a pair of boots beside the door. Her daughter still lived upstairs. She wanted a record that would let her son come home without telling the patrol where to find her daughter."],
        ["Glass Tribunal · Inside cover", "When Sere was apprenticed to the records office, Tavia stitched privacy curtains for the hearing booths. A clerk could pull a cord to drop them. Tavia put the cord on the witness’s side. The supervisor filed a repair request. Every replacement curtain came back the same way.", "Sere copied that arrangement for the sealed testimony. It stays in its sleeve until the witness chooses to open it. Ilex has to check the claim while it is still inside."]
      ],
      lab: "sum",
      setup: "Find the one challenge point where the two answers agree. Check a point beside it. Assume the verifier draws uniformly after the two polynomials are fixed.",
      question: "How often can this specific false polynomial match the honest one at a single challenge?",
      answers: [["1 in 11", ""], ["1 in 2", "There are eleven equally likely challenge points, even though each check has two possible outcomes."], ["0", "Try x = 6. A false polynomial can coincide with the honest one at a point."]],
      consequence: "Sere leaves two spaces in the form. One for what was checked and one for what the witness agreed to disclose. The woman comes back the next morning. This time she finishes her glass of water.",
      theory: "The difference 2x − 1 is a nonzero degree-one polynomial and has exactly one root in this field. In general, a nonzero univariate polynomial of degree d has at most d roots, giving a collision bound of min(1, d/|F|) for a fresh uniform challenge. Sum-check combines such tests across rounds. This is a soundness argument. A separate simulation argument is needed to establish zero knowledge.",
      exercise: ["If a fixed lie has exactly one agreeing point, what is its chance of surviving three independent draws with replacement?", "1/11³ = 1/1331. If the prover can choose the polynomial after seeing each draw, this argument no longer applies."]
    },
    rain: {
      title: "The things Veybit was told to discard",
      time: "Receiver maintenance · Rainwell",
      claim: "The long key is better. Keep every bit the receiver can give us.",
      record: "The independent seed is public. The source has a toy bound of 20 bits of min-entropy. Keep the largest output whose displayed distance bound is at most 1/16.",
      scenes: [
        ["Veybit · Maintenance tag", "I was made to locate broken wires. Tavia taught me to stop at the solder shop so she could buy buns for the afternoon shift. On the map I marked that as a fault because she stopped there every day. She asked me to keep the mark. She said somebody might need to find the shop later.", "I had an instruction to discard silence. A woman called from a broken booth and left three taps. I saved the whole packet under Wire Fault. I could tell it was the same booth. It took me six years to tell it was the same woman."],
        ["Maela · Before playback", "She used to knock like that even when she had her key in her hand. It gave me time to get to the door before she opened it. I always ran. Even when I was angry I ran.", "Veybit asks whether to clean the noise around the knock. Maela asks to hear where the noise is first. Behind the taps is the sound of Tavia trying the door with the palm of her hand."]
      ],
      lab: "leftover",
      setup: "Set source min-entropy to 20. Reduce the output length until the bound is at most 0.0625. Try one bit more to check.",
      question: "What is the longest output this bound certifies?",
      answers: [["16 bits", "The bound at 16 bits is 0.125. You need at most 0.0625."], ["14 bits", ""], ["20 bits", "The full entropy budget gives a bound of 0.5. Leave room for the distance guarantee."]],
      consequence: "Veybit makes two entries. One for the route check. One for Maela’s copy. It asks her which name to use on the second. She says to call it The Door, because she would like to be the one who opens it.",
      theory: "For suitable two-universal hashing with an independent uniform seed, the classical leftover hash lemma gives distance at most ½·2^((ℓ−k)/2) from uniform joint with the seed, given min-entropy k. A claim with an eavesdropper needs an entropy bound conditioned on their side information and the matching version of the lemma. Smoothing and quantum side information require their own definitions and bounds.",
      exercise: ["How many output bits must you give up to improve this particular bound by a factor of 2?", "Two bits. Replacing ℓ by ℓ−2 multiplies the bound by 2⁻¹. That calculation controls this upper bound, rather than determining the true distance."]
    },
    root: {
      title: "The sender goes first",
      time: "First light · Root Relay",
      claim: "Each response passed verification. Publishing both can’t expose the witness.",
      record: "Over the field of 11 residues, responses have the form s = r + c·x. The first challenge is 2, the second is 5, and the device reused one r. The responses are 0 and 1.",
      scenes: [
        ["Tavia · Work order in the relay cabinet", "Before Tavia mended curtains, she worked the evening crossing. The first winter the city stopped honoring return fares, she added an instruction to the lamp circuit by hand. The lamp was to stay lit until someone walked the platform. The office called it a waste of power. There are six signatures beneath hers on the work order.", "The night of the calls, the crossing attendant saw Tavia lend her coat to someone whose child was cold. The attendant recorded the coat as found property. Under owner, she wrote the child’s name, because the child was wearing it. That is the last independently dated entry they have."],
        ["Ilex and Maela · At the console", "Maela has spent the climb rehearsing how to ask Ilex whether he knew. She asks what the cup looked like instead. He tells her it was yellow before the handle broke. She asks if he remembers what he did after the meeting. He says he went home and made soup.", "Maela sits a little apart from him. When Veybit asks how to label the final recording, she says to write down both their names. She wants the hearing to know who was in the room."]
      ],
      lab: "extract",
      setup: "Leave the first challenge at 2 and set the second to 5. Compare the responses 0 and 1. Their difference removes the repeated nonce, so solve 3·x = 1 modulo 11.",
      question: "What secret do the two transcripts expose together?",
      answers: [["1", "That’s the difference of responses. Divide by the difference of the challenges in the field."], ["3", "Three is the challenge difference. Find the value that gives 1 when multiplied by 3 modulo 11."], ["4", ""]],
      consequence: "Ilex checks both copies and seals the transcript pair. The transmit light goes green. Maela slides the older tag toward him and asks him to spell Tavia’s name back to her once, out loud.",
      theory: "Two accepting responses for the same commitment and distinct challenges can yield the witness in a Schnorr-style protocol. Subtraction gives x = (s₂−s₁)/(c₂−c₁) in the scalar field. This illustrates special soundness, which an extractor can use in a proof-of-knowledge argument. In real executions with reused prover randomness, the same algebra becomes a privacy failure.",
      exercise: ["What can this extractor learn if the challenges are equal?", "The denominator vanishes. Honest responses to identical challenges with the same nonce are identical and the difference equation reduces to 0 = 0. The special-soundness extraction needs distinct challenges."]
    }
  };

  window.cairnAfterlight = {
    broadcast: {
      title: "Corrections in blue",
      scenes: [
        ["Six weeks later · Brine Gate", "The station wall is washed every Tuesday. On Wednesday the names come back in smaller handwriting. Maela brings a pot of blue paint for corrections. People have started adding the names they use at home, the ones the register never had a place for."],
        ["Mothworks · Forwarding address", "A porter brings Dessa a letter with no return address. It says the new ward’s radiator is too far from the sink. Dessa sends back a drawing of a short shelf. She draws the little bowl sitting on top so the carpenter can judge the size."]
      ]
    },
    silence: {
      title: "A light somebody pays for",
      scenes: [
        ["Six weeks later · The red lamp", "The city sends Maela an invoice for leaving a lamp on outside operating hours. By the following evening there are eleven envelopes pushed beneath the ticket window. The smallest contains two coins and a drawing of a tram door."],
        ["Ilex · Window two", "Ilex comes back to the station on Thursdays. He keeps paper there for people who want to write down who they’re looking for. One afternoon Maela brings the yellow cup and sets it beside him. She keeps one hand on it until he looks up."]
      ]
    },
    witness: {
      title: "The space beside the door",
      scenes: [
        ["Six weeks later · Glass Tribunal", "The waiting bench fills every Thursday. The woman whose son was removed comes with her daughter. Sere pours three glasses of water. After the hearing, the daughter helps put the chairs back in rows. She asks whether there can be a chair outside for people who need a minute."],
        ["Brine Gate · Home time", "Maela borrows a needle from the curtain shop and sews a new loop onto her coat for her own tag. The older one is in a sleeve at the Tribunal. Walking home, she passes a child knocking on a tram window. At her door she reaches for her key and pauses. Then she puts it in the lock."]
      ]
    }
  };
})();
