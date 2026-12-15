globalThis.Trials = (() => {
  const mod = (a, p) => (a % p + p) % p
  function pow(a, b, m) {
    let v = 1
    for (; b > 0; b >>= 1) {
      if (b & 1) v = v * a % m
      a = a * a % m
    }
    return v
  }
  function inv(x, p) {
    for (let a = 1; a < p; a++) if (mod(x * a, p) === 1) return a
    throw new Error('Inverse does not exist')
  }
  const num = (signal, prompt, answer, result) => ({ signal, prompt, answer: String(answer), result })
  const choose = (signal, prompt, choices, result) => ({ signal, prompt, answer: { type: 'pick', choices, correct: 0 }, result })
  const order = (signal, choices, result) => ({ signal, prompt: 'Tap the proof steps in order.', answer: { type: 'order', choices, correct: choices.map((_,i) => i) }, result })
  const rules = [
    ['The brass dial', 'Bézout and modular inversion', n => {
      const p = [17,19,23,29][n%4], a = 3 + n%8, b = inv(a,p), y = 2 + n%10
      return [
        num(p+' = q × '+a+' + r', 'First Euclidean step. Find the nonnegative remainder r.', p%a, 'Divide until another subtraction would turn negative. That leaves '+p%a+'.'),
        num(a+'u ≡ 1 mod '+p, 'Find the smallest positive inverse u.', b, a+' × '+b+' = '+a*b+' = 1 + '+Math.floor(a*b/p)+' × '+p+'.'),
        num(a+'x ≡ '+y+' mod '+p, 'Use your inverse. Find x between 0 and '+(p-1)+'.', b*y%p, 'Multiply both sides by '+b+', then reduce '+b*y+' modulo '+p+'.'),
        order('Why does gcd(a,m) = 1 guarantee an inverse?', ['Write au + mv = 1 by Bézout', 'Reduce the identity modulo m', 'Conclude au ≡ 1, so u is an inverse'], 'Back-substitution in Euclid’s algorithm supplies the coefficients u and v.')
      ]
    }],
    ['Two clocks', 'Chinese remainder theorem', n => {
      const p = [3,5,7][n%3], q = [11,13][n%2], a = n%p, b = (n+2)%q, k = mod((b-a)*inv(p,q),q)
      return [
        num('x ≡ '+a+' mod '+p+' · x ≡ '+b+' mod '+q, 'What is the smallest positive period shared by these congruences?', p*q, 'Distinct primes are coprime. Their least common multiple is their product.'),
        num('x = '+a+' + '+p+'k ≡ '+b+' mod '+q, 'Find the smallest nonnegative k.', k, 'Multiply '+(b-a)+' by the inverse of '+p+' modulo '+q+', which is '+inv(p,q)+'. Reduce to get '+k+'.'),
        num('x = '+a+' + '+p+' × '+k, 'Enter the least nonnegative simultaneous solution.', a+p*k, 'This substitution satisfies both residues. All other solutions differ by multiples of '+p*q+'.'),
        order('Uniqueness modulo pq for distinct primes', ['Take two simultaneous solutions x and y', 'Both p and q divide x − y', 'Coprimality gives pq dividing x − y', 'Conclude x ≡ y modulo pq'], 'Coprimality is critical. For general moduli the period is the least common multiple.')
      ]
    }],
    ['The loaded coin', 'Bayes and perfect secrecy', n => {
      const a = 2+n%7
      return [
        num('P(M=1) = '+a+'/10 · independent fair K', 'C = M XOR K. Give P(C=1 | M=1) as a percentage.', 50, 'Given M=1, C=1 exactly when K=0. A fair key makes that probability ½.'),
        num('M and K independent · K fair', 'C = M XOR K. Give P(C=1) as a percentage.', 50, 'Both conditional probabilities equal ½. Weight by the two message probabilities and add.'),
        num('P(M=1) = '+a+'/10 · C = M XOR fair independent K', 'Apply Bayes. Give P(M=1 | C=1) as a percentage.', a*10, 'Multiply the prior by ½ then divide by ½. The prior survives unchanged.'),
        order('Prove secrecy for any fixed-length message and a fresh uniform pad.', ['Fix a message m and ciphertext c', 'Exactly one pad m XOR c maps m to c', 'That pad has probability 2⁻ⁿ independent of m', 'Every message gives the same ciphertext distribution'], 'Perfect secrecy holds for all priors when all message-conditioned ciphertext distributions agree.')
      ]
    }],
    ['The furnace', 'AES finite-field arithmetic', n => {
      const a = 128+n%117, b = (a<<1)&255, c = b^27
      return [
        num('AES byte a = '+a+' · decimal', 'Multiply by x before reduction. Keep only the low eight bits.', b, 'In polynomial form multiplication by x shifts left. The low byte is twice a minus 256.'),
        num('Low byte '+b+' · carry 1 · reduction byte 27', 'Enter the decimal value after XOR with the reduction byte.', c, b.toString(2).padStart(8,'0')+' XOR 00011011 = '+c.toString(2).padStart(8,'0')+' = '+c+'.'),
        num('02·a = '+c+' · a = '+a+' in AES', 'Find 03·a in decimal.', c^a, 'Distribute (x + 1)a. Polynomial addition is XOR, so combine '+c+' with '+a+'.'),
        choose('x⁸ + x⁴ + x³ + x + 1', 'Why does reduction by this polynomial give a field?', ['It is irreducible over GF(2)', 'Its degree is even', 'All coefficients are odd'], 'An irreducible polynomial generates a maximal ideal. Every nonzero residue then has a multiplicative inverse.')
      ]
    }],
    ['Lanterns in fog', 'CTR and IND-CPA', n => {
      const b=7+n%6,q=3+n%8,pairs=q*(q-1)/2
      return [
        num(q+' independent '+b+'-bit nonces', 'Count unordered pairs of messages.', pairs, 'There are q(q−1) ordered pairs. Divide by two to remove duplicates.'),
        num(pairs+' pairs · uniform independent '+b+'-bit nonces', 'Bound any nonce collision by a union bound. Numerator over '+2**b+'?', pairs, 'Each pair collides with probability 1/'+2**b+'. Add these probabilities for an upper bound.'),
        order('CTR with distinct nonce-counter inputs and a secure PRF', ['Replace the PRF by a random function', 'Distinct inputs now yield independent uniform pads', 'XOR hides either equal-length challenge message', 'Charge the real-to-random gap to PRF security'], 'Any efficient test for the replacement gives a PRF distinguisher by simulating encryption with its oracle.'),
        choose('One-time nonce · counter wraps in one message', 'Which proof step fails?', ['Inputs need no longer be distinct', 'XOR stops being invertible', 'A random function becomes a permutation'], 'Nonce uniqueness alone does not fix counter wrap. Every block needs its own input under that key.')
      ]
    }],
    ['The sealed crates', 'Universal hashing and MACs', n => {
      const a=2+n%8,b=n%10,c=(b+1+n%4)%17,t=(a*b+c)%17
      return [
        num('Hᵣ(x,y) = rx + y mod 17 · r = '+a, 'Compute the toy hash of ('+b+', '+c+').', t, 'Multiply '+a+' by '+b+', add '+c+' and reduce modulo 17.'),
        num('Hᵣ('+b+', '+c+') = Hᵣ('+(b+1)+', '+b+')', 'Find the unique collision key r from 0 to 16.', mod(c-b,17), 'Cancel the common term. The remaining equation is r ≡ '+c+' − '+b+' modulo 17.'),
        num('Exactly one collision key · r uniform in GF(17)', 'Give the denominator of the reduced collision probability.', 17, 'One bad choice among 17 equally probable choices has probability 1/17.'),
        choose('The sender publishes Hᵣ directly on every message.', 'Does pairwise collision control alone prove security under chosen messages?', ['No, the outputs may reveal r', 'Yes, each pair collides rarely', 'Yes, because r starts secret'], 'A universal hash needs a suitable MAC construction. A fresh unpredictable mask per tag can hide its linear structure.')
      ]
    }],
    ['Court of primes', 'RSA correctness and padding', n => {
      const [p,q,e]=[[5,11,3],[7,11,7],[11,13,7],[5,17,5]][n%4], phi=(p-1)*(q-1), d=inv(e,phi), m=2+n%9
      return [
        num('p = '+p+' · q = '+q, 'Find Euler’s totient of pq.', phi, 'Count residues excluding multiples of each prime. The answer is (p−1)(q−1).'),
        num('φ = '+phi+' · e = '+e, 'Find the least positive d satisfying ed ≡ 1 modulo φ.', d, e+' × '+d+' = '+(e*d)+' = 1 + '+Math.floor(e*d/phi)+'φ.'),
        num('c = '+pow(m,e,p*q)+' · d = '+d+' · N = '+p*q, 'Recover the toy message cᵈ mod N by repeated squaring.', m, 'Square and reduce at each power of two. Multiply the powers selected by the binary exponent '+d.toString(2)+'.'),
        choose('Two known messages · deterministic textbook RSA', 'Which property prevents IND-CPA security?', ['Public recomputation identifies the ciphertext', 'The modulus is public', 'The primes are secret'], 'The public algorithm always returns the same ciphertext for a given input. Real RSA encryption requires a vetted randomized scheme such as RSA-OAEP.')
      ]
    }],
    ['The meeting place', 'Discrete logarithms and key agreement', n => {
      const a=2+n%8,b=2+(n+2)%8,A=pow(2,a,23),B=pow(2,b,23)
      return [
        num('p = 23 · g = 2 · a = '+a, 'Send A = gᵃ mod p. What is A?', A, 'Repeatedly double from 1, subtracting 23 whenever necessary.'),
        num('A = '+A+' · B = '+B+' · a = '+a+' · p = 23', 'What shared group element does Alice derive?', pow(B,a,23), 'Compute Bᵃ mod p. This equals Aᵇ since the exponents commute.'),
        choose('Given g, gᵃ, gᵇ and T in a suitable group', 'Which assumption hides whether T is gᵃᵇ or uniformly random?', ['DDH', 'Collision resistance', 'One-wayness of a hash'], 'Decisional Diffie–Hellman concerns distinguishing. Computational Diffie–Hellman concerns producing the shared element.'),
        choose('Fresh ephemeral keys · no identity checks', 'What does the agreement still lack?', ['Authentication of the intended peer', 'Commutative exponent multiplication', 'A public modulus'], 'Bind identities and the transcript to authenticated credentials, then derive separate keys for each direction.')
      ]
    }],
    ['The glass curve', 'Elliptic curve group law', n => {
      const p=17,pts=[[5,1],[6,3],[10,6],[3,1],[9,16],[16,13],[0,6],[13,7],[7,6]]
      const [x,y]=pts[n%pts.length], s=mod((3*x*x+2)*inv(2*y,p),p), u=mod(s*s-2*x,p), v=mod(s*(x-u)-y,p)
      return [
        num('y² = x³ + 2x + 2 mod 17 · P = ('+x+', '+y+')', 'Double P. Find the tangent slope (3x² + 2)/(2y) modulo 17.', s, 'Field division multiplies by the inverse. Here (2y)⁻¹ = '+inv(2*y,17)+'.'),
        num('x = '+x+' · slope = '+s+' · p = 17', 'Find the x-coordinate of 2P.', u, 'Compute slope² − 2x and reduce modulo p.'),
        num('P = ('+x+', '+y+') · slope = '+s+' · new x = '+u, 'Compute the new y-coordinate modulo 17.', v, 'Reflect the tangent intersection. Use slope × (x − new x) − y.'),
        choose('P and −P have the same x and opposite y.', 'What is their sum in the elliptic curve group?', ['The point at infinity', 'The affine point (0,0)', 'The point P'], 'The vertical line through inverse points intersects at infinity, the group identity.')
      ]
    }],
    ['The missing hybrid', 'Hybrid arguments', n => {
      const q=2+n%7,d=2+n%5
      return [
        num(q+' adjacent hops · endpoints '+q*d+' percentage points apart', 'What is the guaranteed minimum gap of the largest hop, in percentage points?', d, 'By the triangle inequality the sum of absolute gaps covers the endpoint gap. Divide by the number of hops.'),
        num(q+' hops · each gap ≤ '+(d+1)+' percentage points', 'What upper bound follows for the endpoint gap in percentage points?', q*(d+1), 'Add all adjacent bounds to telescope the differences.'),
        order('Reduce an endpoint test to a single embedded challenge.', ['Sample a uniform hop index', 'Simulate earlier ideal and later real components', 'Insert the oracle component at that hop', 'Run the endpoint test and return its bit'], 'With consistent orientation the signed difference telescopes to the endpoint difference divided by the number of hops.'),
        choose('Each hop has negligible advantage in security parameter λ.', 'Which number of hops always preserves negligibility?', ['Polynomial in λ', 'Exponential in λ', 'An arbitrary finite function of λ'], 'For every polynomial target, choose a stronger inverse-polynomial bound that absorbs the polynomial number of hops.')
      ]
    }],
    ['Two oracles', 'PRP and PRF switching', n => {
      const q=4+n%9,b=8+n%5
      return [
        num('Random function · '+b+'-bit range · '+q+' distinct queries', 'How many choices exist for each fresh output?', 2**b, 'A random function independently chooses any of 2ᵇ output strings on a new input.'),
        num('Random permutation · '+b+' bits · '+q+' outputs already used', 'How many outputs remain for a fresh input?', 2**b-q, 'A permutation samples without replacement, excluding exactly the previous outputs.'),
        num(q+' distinct queries · '+b+' bits', 'Give the switching bound’s numerator over '+2**b+'.', q*(q-1)/2, 'The two experiments can agree until a repeated function output. Union-bound all q(q−1)/2 pairs.'),
        choose('The distinguisher repeats a previous input.', 'What must a lazy-sampled random function do?', ['Return its stored result', 'Draw a new independent result', 'Reject repeated inputs'], 'Lazy sampling records each first answer and reuses it. This produces a consistent function even under adaptive queries.')
      ]
    }],
    ['The birthday ledger', 'Collisions and reductions', n => {
      const b=8+2*(n%5),q=2**(b/2)
      return [
        num('Ideal hash with '+b+' output bits', 'How many inputs give the square-root scale for collisions?', q, 'Set q² approximately equal to the range size. This gives q = 2^(b/2).'),
        num(q+' distinct inputs · independent uniform digests', 'Count candidate collision pairs.', q*(q-1)/2, 'Choose two inputs without regard to order.'),
        order('Prove collision resistance implies second-preimage resistance on sampled inputs.', ['Sample an input as in the second-preimage game', 'Give that input to the second-preimage solver', 'Check for a distinct output with matching hash', 'Return the pair to the collision challenger'], 'The simulator gets the same success probability because it reproduces the input distribution.'),
        choose('H has a b-bit ideal output.', 'Which task typically costs about 2ᵇ generic evaluations for constant success?', ['Finding a preimage of a fixed digest', 'Finding any pair of colliding inputs', 'Computing one digest'], 'A fixed target has probability 2⁻ᵇ per fresh independent trial. Birthday speedup relies on freedom to choose both inputs.')
      ]
    }],
    ['The silent witness', 'Schnorr protocols and extraction', n => {
      const x=1+n%10,r=1+(n+4)%10,c=1+n%5,s=(r+c*x)%11,t=(r+(c+2)*x)%11
      return [
        num('Order 11 · r = '+r+' · c = '+c+' · x = '+x, 'Find the response s = r + cx mod 11.', s, 'Multiply the challenge by the witness, add the nonce, then reduce modulo the group order.'),
        num('Same commitment · s₁ = '+s+' · s₂ = '+t, 'Find s₂ − s₁ modulo 11.', mod(t-s,11), 'Subtract the responses in the field. Add 11 to a negative difference.'),
        num('Δs = '+mod(t-s,11)+' · Δc = 2 · order 11', 'Find the unique witness x.', x, 'Subtracting cancels r. Multiply Δs by 6, the inverse of 2 modulo 11.'),
        order('Simulate an honest verifier’s view for Y = gˣ.', ['Sample a uniform challenge and response', 'Set R = gˢY⁻ᶜ', 'Output the transcript (R,c,s)'], 'This reproduces the distribution because r = s − cx is uniform for each c. It proves honest-verifier simulation only.')
      ]
    }],
    ['The lying sum', 'Sum-check and soundness', n => {
      const a=1+n%6,b=1+n%7,c=1+n%8,r=2+n%7
      const g='g(t) = '+a+'t² + '+b+'t + '+c
      return [
        num(g+' mod 23', 'Find g(0) + g(1) modulo 23.', (a+b+2*c)%23, 'The constant occurs twice. Add the two other coefficients once each.'),
        num(g+' · r = '+r, 'Evaluate the next claim g(r) modulo 23.', (a*r*r+b*r+c)%23, 'The verifier substitutes a fresh random challenge after receiving the polynomial.'),
        num('Distinct polynomials · degree ≤ 2 · uniform r in GF(23)', 'Maximum agreement probability has denominator 23. What numerator follows from the root bound?', 2, 'Their nonzero difference has at most two roots. A degree check is essential.'),
        choose('The last round reports a value at a random point.', 'How does the verifier anchor the chain of claims?', ['Evaluate the original polynomial there', 'Trust the final claimed value', 'Reuse the first random point'], 'The verifier checks each degree and sum, then independently evaluates the original polynomial at the accumulated challenges.')
      ]
    }],
    ['The split register', 'Shamir secret sharing', n => {
      const a=1+n%10,s=2+n%12,u=(s+a)%17,v=(s+3*a)%17
      return [
        num('f(t) = s + at mod 17 · f(1) = '+u+' · f(3) = '+v, 'Find the slope a.', a, 'Subtract the values. Divide by 2 by multiplying by 9 modulo 17.'),
        num('f(1) = '+u+' · a = '+a+' · p = 17', 'Recover the secret f(0).', s, 'Subtract the slope once from f(1) and reduce.'),
        num('One share f(1) = '+u+' · a uniform over all GF(17)', 'How many possible field secrets remain consistent?', 17, 'Each of the 17 secrets determines exactly one slope with that share. A zero slope is allowed.'),
        order('Show one nonzero share hides the secret.', ['Fix a nonzero evaluation point t', 'Multiplication by t permutes uniform slopes', 'Adding any secret preserves uniformity', 'The share distribution is independent of the secret'], 'Any two distinct shares interpolate the line. One nonzero share leaves the entire prior unchanged.')
      ]
    }],
    ['The whisper', 'Conditional min-entropy', n => {
      const b=8+n%7,l=1+n%4
      return [
        num('X uniform on '+2**b+' possible strings', 'How many bits of min-entropy does X have?', b, 'The most likely string has probability 2⁻ᵇ. Take the negative binary logarithm.'),
        num(b+' uniform independent bits · '+l+' revealed', 'How many candidates remain after observing that prefix?', 2**(b-l), 'There are two choices for each unrevealed bit.'),
        num('Uniform '+b+'-bit X · prefix length '+l, 'How many conditional min-entropy bits remain?', b-l, 'Each fixed prefix leaves a uniform suffix. The optimal guessing probability is two to the negative suffix length.'),
        choose('The source is predictable once public data is known.', 'What entropy matters for secrecy?', ['Entropy conditioned on the observer’s information', 'Only the output length', 'Only the marginal entropy'], 'A public copy of a uniform input leaves its marginal distribution uniform while making its conditional guessing probability one.')
      ]
    }],
    ['The seed vault', 'Leftover hash lemma', n => {
      const k=32+2*(n%7),r=3+n%6,l=k-2*r
      return [
        num('k = '+k+' · ℓ = '+l+' · ε ≤ ½ × 2^((ℓ−k)/2)', 'How many bits are sacrificed?', k-l, 'Subtract the output length ℓ from the conditional min-entropy bound k.'),
        num('Entropy loss '+(2*r)+' · ε ≤ ½ × 2^(−loss/2)', 'Give the denominator of this bound as a unit fraction.', 2**(r+1), 'Half the loss is '+r+'. The leading half increases the denominator exponent by one.'),
        num('k = '+k+' · target ε = 1/'+2**(r+2), 'Largest whole output length certified by ½ × 2^((ℓ−k)/2) ≤ ε?', l-2, 'For ε = 2⁻ᵈ, solve ℓ ≤ k − 2(d−1). Halving ε costs two more output bits.'),
        choose('Strong seeded extraction with a two-universal family', 'What must hold for the seed?', ['Uniform and independent of the source', 'Identical to the source', 'Hidden forever after extraction'], 'A strong extractor permits revealing the independent seed alongside the result. A deterministic choice tied to the input lacks that guarantee.')
      ]
    }],
    ['The listening post', 'Quantum channels and sampling', n => {
      const m=4+n%5, k=4+n%9
      return [
        num((k*8)+' sent qubits · independent uniform BB84 bases', 'Expected number left after matching bases?', 4*k, 'Each pair of bases agrees with probability one half.'),
        num((4*k)+' sifted bits · full random-basis intercept-resend', 'Expected errors under ideal conditions?', k, 'For each sifted bit the wrong basis occurs half the time, then the wrong bit half the time.'),
        num(m+' independent tested bits · error probability ¼ per bit', 'Probability all pass has denominator '+4**m+'. What is the numerator?', 3**m, 'Each passes with probability 3/4. Multiply the independent probabilities.'),
        choose('The quantum channel passed a finite sample check.', 'What is still essential for secure key distribution?', ['Authenticated discussion, reconciliation and privacy amplification', 'Publishing every raw key bit', 'Assuming zero remaining information leakage'], 'Sampling only bounds errors with statistical confidence. The classical channel needs authentication and the key needs postprocessing.')
      ]
    }],
    ['The sealed envelope', 'KEM, DEM and chosen ciphertexts', n => {
      const b=6+n%7,q=3+n%5
      return [
        num('Uniform '+b+'-bit toy tags · '+q+' independent guesses', 'Union-bound success. What numerator over '+2**b+'?', q, 'Each event has probability 2⁻ᵇ. The union bound adds their probabilities. Real authentication tags are much longer.'),
        order('Construct an authenticated hybrid ciphertext for one recipient.', ['Encapsulate to the authenticated recipient key', 'Derive a payload key with a context label', 'AEAD-seal with a unique nonce and bound header', 'Send encapsulation, header, nonce and sealed payload'], 'A vetted KEM–DEM composition binds context and authenticates the payload. Sender identity requires a separate authentication mechanism.'),
        choose('IND-CCA2 challenge ciphertext c*', 'Which decryption query is explicitly forbidden after the challenge?', ['The exact challenge c*', 'Every ciphertext of the same length', 'All ciphertexts other than c*'], 'Adaptive chosen-ciphertext security permits other decryption queries even after the challenge.'),
        choose('A sealed payload fails authentication.', 'Which receiver behavior keeps the interface safe?', ['Return a uniform failure without releasing plaintext', 'Return the unverified first block', 'Treat failure as an empty valid message'], 'Use a vetted implementation with uniform failures. Keep tentative plaintext private until verification succeeds.')
      ]
    }],
    ['The witness seal', 'Signatures and identity', n => {
      const x=1+n%9,r=2+n%8,c=1+(n*3)%10,s=(r+c*x)%11,Y=pow(2,x,23),R=pow(2,r,23)
      return [
        num('Schnorr group mod 23 · g = 2 · Y = '+Y+' · s = '+s, 'Find the left verification value gˢ mod 23.', pow(2,s,23), 'Compute the power by repeated squaring. Reduce after each multiplication.'),
        num('R = '+R+' · Y = '+Y+' · challenge c = '+c, 'Compute RYᶜ mod 23 to check the signature equation.', R*pow(Y,c,23)%23, 'A valid response s = r + cx modulo the group order gives gˢ = RYᶜ. The challenge must bind the transcript and message.'),
        choose('EUF-CMA · access to a signing oracle', 'Which output wins the standard forgery game?', ['A valid signature on an unqueried message', 'The last signature returned by the oracle', 'A second signature on a queried message'], 'Strong unforgeability also covers a fresh valid signature on an old message. Ordinary existential unforgeability requires a new message.'),
        choose('Valid signature · key arrived with the message', 'What establishes the claimed identity?', ['An independently trusted binding to that key', 'A matching self-declared name', 'The key’s bit length'], 'Validate the identity and chain to a trusted anchor, or use a previously authenticated key.')
      ]
    }],
    ['The last dispatch', 'Protocol composition and forward secrecy', n => {
      const t=1+n%9,c=4+n%6
      return [
        num('Session '+t+' · '+c+' packets per direction · counters start at 0', 'First unused counter on each directional key?', c, 'Counters 0 through '+(c-1)+' have been used. Each direction has its own derived key.'),
        order('Build a mutually authenticated ephemeral session.', ['Exchange fresh ephemeral public keys and nonces', 'Verify trusted identities and signatures covering the exchange', 'Derive directional keys bound to the transcript and roles', 'Confirm keys and erase obsolete ephemeral secrets'], 'Authenticate the negotiated parameters as well as identities and keys. Follow a reviewed protocol with key confirmation.'),
        choose('Later exposure of a long-term signing key', 'What protects earlier recorded traffic under standard assumptions?', ['Deleted ephemeral secrets and fresh session agreement', 'Reusing one static shared key', 'A public transcript hash alone'], 'Forward secrecy depends on ephemeral agreement, sound randomness, erasure and uncompromised session secrets.'),
        choose('The receiver restarts after accepting a sealed dispatch.', 'Which design preserves replay protection across restarts?', ['Persist authenticated replay state or establish fresh session keys', 'Reset packet numbers under the same key', 'Keep only the last message length'], 'A replayed packet can still have a valid tag. Persist state atomically or start a securely separated fresh session.')
      ]
    }]
  ]
  const total = rules.length
  const names = rules.map(([title, subject]) => ({title, subject}))
  function build(i, n) {
    return rules[i][2](n)
  }
  const make = (record, index, step, extra=0) => build(index, record.seed + 17*index + record.attempt + extra)[step]
  return { total, names, build, make }
})()
