globalThis.Checks = (() => {
  const theory = {
    frequency: [
      ['Q overtakes X in another sample. How should you test your guess for E?', 'Compare likely words across both samples', 'Accept the first guess as a proof', 'Conclude that the two alphabets must differ', 'Frequency depends on the text. Test a proposed mapping against more evidence.'],
      ['A substitution replaces every A with P and every B with M. What survives unchanged?', 'The sorted list of letter counts', 'The alphabetic order of the letters', 'The first letter of every word', 'A one-to-one substitution relabels the counts without changing their sizes.']
    ],
    aes: [
      ['Which operation moves bytes between columns by rotating the rows?', 'ShiftRows', 'SubBytes', 'AddRoundKey', 'ShiftRows changes positions. SubBytes changes values. AddRoundKey combines the state with a round key.'],
      ['Which operation spreads a change within an AES column?', 'MixColumns', 'SubBytes', 'AddRoundKey', 'MixColumns combines all four bytes of a column. The other steps here operate byte by byte.']
    ],
    ecb: [
      ['Two distinct blocks go through ECB under the same key. Can their ciphertext blocks be identical?', 'No, the block cipher is a permutation', 'Yes, every pair of blocks collides', 'Yes, if the blocks share one byte', 'A fixed-key block cipher is invertible. Distinct input blocks have distinct outputs.'],
      ['The same block occurs at two offsets. Why can an observer see this in ECB?', 'Each block uses the same deterministic mapping', 'The observer must already know the key', 'The sender signs each plaintext block', 'ECB gives equal ciphertext blocks for equal input blocks under one key, regardless of position.']
    ],
    aead: [
      ['A public routing header must stay readable. How can the receiver also check it for changes?', 'Bind it as associated data', 'Leave it outside the authenticated input', 'Send it twice in cleartext', 'Associated data is authenticated without being encrypted. Both sides must bind the same header.'],
      ['A message fails AEAD tag verification. How should an app handle its contents?', 'Reject it before using the plaintext', 'Use only the first half', 'Accept it if the header looks familiar', 'An invalid tag leaves no assurance of authenticity. Only use a verified message.']
    ],
    mac: [
      ['A public hash matches a file that came with it. Why is the sender still uncertain?', 'Anyone could recompute both', 'Hashes require private keys', 'Matching hashes reveal the MAC key', 'A public digest alone cannot establish who sent the file. A MAC depends on a shared secret.'],
      ['Alice and Bob share a MAC key. Can an outsider tell who made this tag?', 'No, either key holder could make it', 'Yes, only the recipient can make tags', 'Yes, tags always identify one author', 'A shared key authenticates to another key holder but cannot distinguish two holders of that key.']
    ],
    signature: [
      ['A publisher wants anyone to check releases without giving readers signing power. What should readers get?', 'An authentic copy of the public verification key', 'The private key', 'The shared signing secret', 'Verification uses a public key tied to the publisher. The signing key stays private.'],
      ['A signature verifies under an unknown public key. What is still missing?', 'A trusted link between key and signer', 'The private key for verification', 'Encryption of the signature', 'Verification alone does not establish who owns the key.']
    ],
    replay: [
      ['A valid signed ticket arrives twice with the same serial number. What can a gate check?', 'Whether that signed serial was already used', 'Whether the signature is longer this time', 'Whether the serial is even', 'Signatures continue to verify on old tickets. A spent-ticket record prevents duplicate acceptance.'],
      ['Why bind a receiver’s fresh random challenge to the signed response?', 'To distinguish this exchange from earlier ones', 'To compress the signature', 'To let the sender reuse an old response', 'The receiver checks its current challenge and retires it. Old responses carry a different challenge.']
    ],
    cost: [
      ['Store one extra flag for each record. How does extra space grow?', 'Linearly', 'It stays constant', 'Exponentially', 'Each record needs a flag, so doubling the records doubles the extra storage.'],
      ['Two nested loops run n times each. Double n. How does total work change?', 'It quadruples', 'It doubles', 'It stays fixed', 'The loops make n² visits. Replacing n by 2n gives 4n².']
    ],
    poly: [
      ['Add three bits to a key. By what factor does the search space grow?', '8', '3', '6', 'Every new bit doubles the count. Three doublings multiply it by eight.'],
      ['Which bound is polynomial in a message length of n bits?', 'n³', '3ⁿ', '2ⁿ', 'A fixed power of n is polynomial. Raising a fixed base above one to n gives exponential growth.']
    ],
    random: [
      ['A fixed-time sampling method can return a wrong answer. Which family fits?', 'Monte Carlo', 'Las Vegas', 'Deterministic exact', 'Monte Carlo procedures permit a small probability of error. Las Vegas procedures always return a correct answer when they stop.'],
      ['A randomized solver retries until it verifies a correct answer. What varies?', 'The running time', 'The correctness of a returned answer', 'The definition of a correct answer', 'This is a Las Vegas guarantee. Time varies but returned answers are correct.']
    ],
    classes: [
      ['A route visiting every city exactly once is easy to verify. What follows about deciding existence?', 'It is in NP', 'It is outside P', 'It is necessarily NP-complete', 'A polynomial-size witness with efficient verification establishes NP membership. Hardness needs a separate argument.'],
      ['A decision problem has a deterministic polynomial-time solver. Where must it lie?', 'In both NP and coNP', 'Outside NP', 'In NP but outside coNP', 'Use the solver as the verifier and flip the answer for the complement.']
    ],
    conp: [
      ['A problem has short, efficiently checkable certificates for every no-instance. What follows?', 'It is in coNP', 'It has no yes-instances', 'It is outside P', 'These are certificates for yes-instances of the complement.'],
      ['The complement of language L is in coNP. Which class must contain L?', 'NP', 'Only P', 'No polynomial verifier class', 'Taking the complement twice gives L. By definition, L is in NP.']
    ],
    reduction: [
      ['A reduces efficiently to B. Which solver does the reduction use?', 'A solver for B', 'A solver for the complement of A is required', 'Any solver for an unrelated C', 'Map an A instance into B, run the B solver, then return its decision.'],
      ['You want to prove T is hard using SAT. Which efficient transformation do you need?', 'SAT instances into T instances', 'T instances into SAT instances only', 'T instances into smaller T instances only', 'An easy solver for T must imply an easy solver for SAT.']
    ],
    complete: [
      ['Every NP language reduces to H. No verifier is known for H. What have you proved?', 'H is NP-hard', 'H is NP-complete', 'H is in P', 'NP-completeness needs both NP-hardness and membership in NP.'],
      ['A polynomial-time solver exists for an NP-complete problem. What would follow?', 'P = NP', 'P is strictly smaller than NP', 'No relation to P', 'Every NP decision problem could be transformed to that problem and solved efficiently.']
    ],
    'one-way': [
      ['A function is easily inverted on half of uniformly sampled inputs. Is it one-way?', 'No, that success is non-negligible', 'Yes, some inputs remain hard', 'Yes, provided evaluation is fast', 'The definition requires negligible inversion success for every efficient adversary on sampled images.'],
      ['Two inputs give the same image. What must an inverter return to succeed?', 'Any input with that image', 'Only the exact original input', 'Both inputs and a proof of uniqueness', 'An inverse image suffices. One-way functions need not be injective.']
    ],
    circuits: [
      ['Must a nonuniform polynomial-size circuit family have an efficient generator?', 'No, different sizes may use different advice', 'Yes, by definition', 'Only when input size is odd', 'Nonuniformity allows one circuit per input length without requiring an algorithm that constructs the family.'],
      ['For a circuit family indexed by input length, which inputs use the same circuit?', 'All inputs of a given length', 'Only identical input values', 'All lengths share a single fixed circuit', 'The index is the input size rather than the individual input.']
    ],
    ip: [
      ['Which resource does PSPACE bound for a deterministic decider?', 'Working memory by a polynomial', 'Time by a constant', 'Random bits by exactly one', 'PSPACE bounds space. IP characterizes that class using interaction with a polynomial-time verifier.'],
      ['Does IP = PSPACE require the prover to run in polynomial time?', 'No, the verifier must be efficient', 'Yes, both parties must be efficient', 'No, the verifier may also be unbounded', 'The verifier is probabilistic polynomial time. The prover can be computationally unbounded.']
    ],
    pcp: [
      ['What lets a PCP verifier inspect very few proof bits?', 'A special proof encoding plus randomized spot checks', 'Trusting the first bit of any proof', 'Asking for a different proof after choosing queries', 'The encoding spreads inconsistencies so a randomized local test can detect them with a probability gap.'],
      ['If input length doubles, how does a constant-query PCP verifier’s proof access scale?', 'It stays bounded by a fixed constant', 'It must double', 'It must read the entire proof', 'The query bound is constant in the input size. The randomness bound can grow logarithmically.']
    ],
    zk: [
      ['A simulator makes convincing transcripts from the public statement alone. What does this support?', 'Zero knowledge for the modeled verifier', 'The witness is unique', 'The witness is public', 'A simulated view explains what the verifier could have produced without a secret witness.'],
      ['Why can the honest-verifier graph simulator choose the challenge first?', 'It is simulating the verifier’s random choice', 'The verifier reveals the secret mapping', 'It can prove any false statement', 'The fair challenge is independent. The simulator can sample it first and output the transcript in protocol order.']
    ],
    comm: [
      ['How many distinct accepting transcripts are needed for deterministic exact equality on two-bit strings?', '4', '2', '1', 'Four equal pairs must be distinguished. Sharing a transcript would also accept a crossed unequal pair.'],
      ['Why are the inputs yielding a fixed deterministic two-party transcript a rectangle?', 'Each message restricts one side given the earlier messages', 'Both inputs must always be equal', 'The transcript contains no messages', 'A fixed transcript imposes separate constraints on Alice and Bob, so all crossed combinations are possible.']
    ],
    blackbox: [
      ['An argument claims to work with every oracle. One oracle contradicts it. What fails?', 'That argument', 'All possible proofs', 'The existence of every primitive', 'One counterexample refutes the universal oracle claim. Other techniques may use additional structure.'],
      ['Does an oracle separation alone settle the corresponding question without an oracle?', 'No, a nonrelativizing proof could still work', 'Yes, it settles every version', 'Yes, it supplies a real-world algorithm', 'An oracle separation constrains a class of proof techniques.']
    ],
    qubit: [
      ['Measure |+⟩ in the X basis. What is the chance of +?', '1', '1/2', '0', 'The state is already the + vector of this basis.'],
      ['The amplitude of outcome 0 is 1/2. What is its probability?', '1/4', '1/2', '1/√2', 'The squared magnitude is (1/2)² = 1/4.']
    ],
    'relay-repair': [
      ['Your toy receiver already checks AEAD tags and uses unique nonces. What else prevents repeats?', 'Track accepted authenticated sequence numbers', 'Make the plaintext longer', 'Send a second identical copy', 'A valid old packet can still verify. Freshness needs receiver state or an authenticated current challenge.'],
      ['The session ID stays visible. How can the receiver detect edits?', 'Bind the session identifier as AEAD associated data', 'Exclude the header from authentication', 'Use a public checksum of the header alone', 'Authentication can bind the visible header to the message and its context.']
    ]
  }

  const mod = (n, m) => (n % m + m) % m
  const bits = n => n.toString(2).padStart(4, '0')
  const encrypt = (word, steps) => Array.from(word, (c, i) => String.fromCharCode(
    65 + mod(c.charCodeAt(0) - 65 + steps[i % steps.length], 26))).join('')
  const input = (signal, prompt, answer, result) => ({ signal, prompt, answer: String(answer), result })
  function pick(signal, prompt, choices, result) {
    return { signal, prompt, answer: { type: 'pick', correct: 0, choices: choices.map(String) }, result }
  }

  function make(id, n) {
    const at = values => values[n % values.length]
    const a = 1 + n % 7, b = 2 + n % 5
    const x = 1 + n % 14, y = x % 15 + 1
    if (theory[id]) {
      const [prompt, answer, alt, other, result] = at(theory[id])
      return pick('', prompt, [answer, alt, other], result)
    }
    switch (id) {
      case 'known-text':
      case 'shift':
      case 'vigenere': {
        const word = at(['TRAM', 'WEST', 'LOFT', 'DOOR', 'RAIN', 'FARE', 'STOP', 'MOON', 'LINE', 'STAR', 'COVE'])
        const key = id === 'vigenere' ? [b, b - 1] : [a]
        const signal = encrypt(word, key)
        const clue = id === 'vigenere' ? 'Repeating key ' + encrypt('AA', key) + ' (A = 0)'
          : id === 'shift' ? 'Caesar shift +' + a : 'Caesar cipher. You know ' + word[0] + ' became ' + signal[0]
        return input(signal, clue + '. What was the original word?', word,
          'Subtract ' + key.join(', ') + (key.length > 1 ? ' in turn' : ' at each position') + '. ' + signal + ' becomes ' + word + '.')
      }
      case 'period': {
        const p = at([3, 5, 7, 11])
        return input('Gaps of ' + 2 * p + ' and ' + 3 * p, 'What is the largest key period that divides both repeat distances?', p,
          'Both gaps are multiples of ' + p + '. Their greatest common divisor is a candidate period, not proof.')
      }
      case 'binary': {
        const num = 70 + 3 * (n % 53)
        return input(num.toString(2).padStart(8, '0'), 'Read this unsigned byte in decimal.', num,
          [128,64,32,16,8,4,2,1].filter(v => v & num).join(' + ') + ' = ' + num + '.')
      }
      case 'hex': {
        const low = 10 + n % 6
        const num = b * 16 + low
        return input(num.toString(16).toUpperCase(), 'Convert the hexadecimal byte to decimal.', num,
          b + ' × 16 + ' + low + ' = ' + num + '.')
      }
      case 'mod': {
        const base = b + 6, end = base - 1 + a + 2
        return input((base - 1) + ' + ' + (a + 2) + ' (mod ' + base + ')', 'Where does the dial land?', end % base,
          'Remove full laps of ' + base + ' from ' + end + '. The remainder is ' + end % base + '.')
      }
      case 'xor':
      case 'otp':
      case 'relay-key':
      case 'relay-open':
      case 'relay-tamper': {
        const [left, right, prompt] = {
          xor: ['', '', 'Compute the XOR.'],
          otp: ['Plaintext ', 'Ciphertext ', 'Find the one-time XOR key.'],
          'relay-key': ['Test word ', 'Encoded ', 'Which mask did this four-bit toy use?'],
          'relay-open': ['Code ', 'Mask ', 'Recover the original four-bit word.'],
          'relay-tamper': ['Original ', 'Difference ', 'Which toy input would the receiver see after applying this difference?']
        }[id]
        const other = id === 'relay-tamper' ? 1 << (n % 4) : (x ^ (1 + (n * 7 + 3) % 15))
        return input(left + bits(x) + (id === 'xor' ? ' ⊕ ' : ' / ') + right + bits(other), prompt, bits(x ^ other),
          bits(x) + ' ⊕ ' + bits(other) + ' = ' + bits(x ^ other) + '. Matching columns give 0, differing columns give 1.')
      }
      case 'reuse': {
        const mask = x ^ y
        const code = (x + 6) % 16
        return input(bits(x) + ' → ' + bits(y) + ' / ???? → ' + bits(code), 'The same mask was used twice. Find the second word.', bits(code ^ mask),
          'The first pair gives mask ' + bits(mask) + '. XOR it with ' + bits(code) + ' to get ' + bits(code ^ mask) + '.')
      }
      case 'rsa': {
        const [phi, e, inverse] = at([[10,3,7],[20,3,7],[24,5,5],[40,7,23],[16,3,11],[12,7,7]])
        return input(e + 'd ≡ 1 (mod ' + phi + ')', 'What is the smallest positive inverse d?', inverse,
          e + ' × ' + inverse + ' = ' + (e * inverse) + ', which leaves remainder 1 modulo ' + phi + '.')
      }
      case 'factor': {
        const p = at([3,5,7,11]), q = at([13,17,19,23,29])
        return input('n = ' + p * q + ' / p = ' + p, 'Find the other prime q.', q, p * q + ' ÷ ' + p + ' = ' + q + '.')
      }
      case 'dh': {
        const exponent = n % 2 + 2, value = (b + 1) ** exponent
        return input('B = ' + (b + 1) + ' / a = ' + exponent + ' / p = 23', 'Find the toy shared value Bᵃ mod p.', value % 23, value + ' mod 23 = ' + value % 23 + '.')
      }
      case 'curve': {
        const [px, slope] = at([[6,7],[10,11],[3,6],[16,13],[0,7]])
        const value = slope ** 2 - 2 * px
        return input('x = ' + px + ' / slope = ' + slope + ' / p = 17', 'Find the doubling coordinate (slope² − 2x) mod p.', value % 17,
          slope + '² − ' + 2 * px + ' = ' + value + '. Reduce modulo 17 to get ' + value % 17 + '.')
      }
      case 'lwe': {
        const secret = n % 4 + 1, error = [1, -1][n % 2]
        return pick('4s + e ≡ ' + (secret * 4 + error) + ' (mod 17)', 'Which candidate fits an error of at most 1 in either direction?',
          [secret, ...[1,2,3,4].filter(v => v !== secret)], '4 × ' + secret + ' + (' + error + ') matches the sample.')
      }
      case 'hash': {
        const num = (a + 1) * 10 + b
        const match = num - 9
        return pick('h(' + num + ')', 'The hash is the digit sum modulo 10. Which other input collides?', [match, match + 1, match - 1],
          num + ' and ' + match + ' have the same digit sum, ' + (a + 1 + b) + '.')
      }
      case 'search': {
        const series = Array.from({ length: 7 }, (_, i) => a + i * b)
        const next = series[n % 2 ? 1 : 5]
        return input(series.join('  '), 'Search for ' + series[n % 2 ? 0 : 6] + ' by binary search. You just checked ' + series[3] + '. What value comes next?', next,
          'Discard the middle and the wrong half. The three remaining candidates have midpoint ' + next + '.')
      }
      case 'average':
        return input((2 * a + 3) + ' tickets', 'One match, all positions equally likely. How many checks on average in a linear scan?', a + 2,
          'Average the first and last position. (1 + ' + (a * 2 + 3) + ')/2 = ' + (a + 2) + '.')
      case 'bpp': {
        const [p, q] = at([[3,4],[4,5],[5,6],[7,10]])
        const two = 3 * p * p * (q - p)
        return input('p = ' + p + '/' + q + ' / 3 independent votes', 'Write the majority success probability as a fraction over ' + q ** 3 + '. Enter the numerator.', two + p ** 3,
          'Exactly two correct contributes ' + two + '/' + q ** 3 + '. Add ' + p ** 3 + '/' + q ** 3 + ' for all three.')
      }
      case 'indist':
        return input('A accepts ' + (a * 10 + 20) + '% / B accepts 20%', 'Find the absolute difference in percentage points.', a * 10,
          'The distinguishing gap is ' + (a * 10 + 20) + ' − 20 = ' + a * 10 + ' percentage points.')
      case 'interactive':
        return input(b + ' independent checks', 'Each check passes with probability ½. The chance all pass is 1 divided by what?', 2 ** b,
          'Multiply 1/2 by itself ' + b + ' times to get 1/' + 2 ** b + '.')
      case 'sumcheck':
        return input('g(x) = ' + a + ' + 2x / r = ' + b, 'Evaluate g(r) modulo 11.', (a + 2 * b) % 11,
          a + ' + 2 × ' + b + ' = ' + (a + 2 * b) + '. Its remainder modulo 11 is ' + (a + 2 * b) % 11 + '.')
      case 'extract': {
        const first = (a + 2) % 11, second = (3 * a + 2) % 11
        return input('c₁ = 1, s₁ = ' + first + ' / c₂ = 3, s₂ = ' + second, 'Same r in s = r + cx mod 11. Find x from 0 to 10.', a,
          'Subtract the equations. 2x ≡ ' + mod(second - first, 11) + ' mod 11. The solution is ' + a + '.')
      }
      case 'query':
        return input((a + 7) + ' bits / ' + b + ' checked zeros', 'How many more positions might you have to check to decide OR exactly?', a + 7 - b,
          'Any unseen bit could be the only 1. All ' + (a + 7 - b) + ' remaining bits may need checking.')
      case 'fine': {
        const exp = at(['1.3','1.6','1.9'])
        return pick('O(n log n) + O(n^' + exp + ')', 'Which is the tightest time bound implied by this sum?',
          ['O(n^' + exp + ')','O(n log n)','O(n³)'], 'The larger term dominates a sum. The exponent stays ' + exp + '.')
      }
      case 'min':
        return input('pmax = 1/' + 2 ** a, 'How many bits of min-entropy?', a, '−log₂(1/' + 2 ** a + ') = ' + a + '.')
      case 'smooth':
        return input('Uniform on ' + 2 ** b + ' symbols', 'Smoothing gives this uniform distribution. How many bits of min-entropy does it have?', b,
          'The largest probability is 1/' + 2 ** b + ', so min-entropy is ' + b + ' bits.')
      case 'renyi': {
        const weights = at([[2,3,5],[1,3,6],[2,4,4],[1,4,5]])
        const total = weights.reduce((v,w) => v + w * w, 0)
        return input(weights.map(w => w * 10 + '%').join(' / '), 'Two independent draws. Enter the chance they match as a whole percentage.', total,
          'Sum squared probabilities. ' + weights.map(w => w * w).join(' + ') + ' = ' + total + ' hundredths.')
      }
      case 'extractor':
        return input('k = 24 / ℓ = ' + (24 - b * 2), 'The bound ½ × 2^((ℓ − k)/2) equals 1 divided by what?', 2 ** (b + 1),
          'The exponent is −' + b + '. The extra half makes the denominator ' + 2 ** (b + 1) + '.')
      case 'wiretap':
        return input('Erasure rates / Bob 10% / Eve ' + (10 + a * 10) + '%', 'Enter the degraded erasure model’s secrecy rate in bits per use.', a / 10,
          'Bob’s capacity minus Eve’s is the difference in erasure rates, ' + a / 10 + '.')
      case 'bb84': {
        const portion = at([20,40,60,80])
        return input(portion + '% of qubits intercepted', 'Random-basis intercept and resend in ideal BB84. Expected error percentage among sifted bits?', portion / 4,
          'On intercepted rounds, wrong basis and then wrong bit each have chance ½. ' + portion + '% × ¼ = ' + portion / 4 + '%.')
      }
      default: throw new Error('Unknown lesson ' + id)
    }
  }
  return { make, hasDrill: id => !theory[id] }
})()
