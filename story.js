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
