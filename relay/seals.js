globalThis.Seals = (() => {
  const mod = (a,m=17) => (a%m+m)%m
  const curve = ([x,y]) => mod(y*y - x*x*x - 2*x - 2) === 0
  const points = [[5,1],[6,3],[10,6],[3,1],[9,16],[16,13],[0,6],[13,7],[7,6]]
  const titles = ['Twin tickets','The matching seals','A divided crest','The missing links','The two witnesses','A quieter signal','The last dispatch']
  const makers = [
    n => {
      const a = 2*(1+n%12), b = 1+n%24
      const stamp = x => mod(a*x+b,26)
      return {
        signal: 'Stamp(x) = '+a+'x + '+b+' mod 26',
        prompt: 'Give two different ticket numbers with one matching stamp. Use values from 0 to 25.',
        labels: ['Ticket X','Ticket Y','Stamp'], maximum:25,
        inspect: ([x,y,t]) => x===y ? 'The tickets must differ.' :
          stamp(x)!==t || stamp(y)!==t ? 'Apply the stamp formula separately to each ticket.' : '',
        why: 'What does a match prove?',
        choices: ['Unique decryption is impossible','The shift is reversible','Every stamp has exactly one source'],
        method: 'Try spacing the tickets by 26 divided by gcd(a,26). Multiplying their difference by a then gives a multiple of 26.',
        example: 'For 4x + 1 mod 26, tickets 2 and 15 both give 9. The two products differ by 52.',
        result: 'A collision disproves injectivity. An affine cipher modulo m is reversible exactly when its multiplier is coprime to m.'
      }
    },
    n => {
      const r=2+n%15,t=n%17
      return {
        signal: 'H(x,y) = '+r+'x + y mod 17 · tag '+t,
        prompt: 'Construct two distinct crates with this tag. Each coordinate ranges from 0 to 16.',
        labels:['First x','First y','Second x','Second y'], maximum:16,
        inspect: ([x,y,u,v]) => x===u && y===v ? 'These represent the same crate.' :
          mod(r*x+y)!==t || mod(r*u+v)!==t ? 'Both hashes must equal the target tag.' : '',
        why: 'What changed from the universal hashing experiment?',
        choices:['The multiplier was known before choosing the pair','Arithmetic stopped taking place in a field','The domain became smaller than the range'],
        method:'Choose x first. Solve y = tag − rx modulo 17. Now change x and compensate with y.',
        example:'For H = 3x + y and tag 7, use (1,4) and (4,12). Their sums are 7 and 24, equal modulo 17.',
        result:'Universality bounds the probability over a random key for a fixed pair. Choosing a pair after seeing the key changes the order of quantifiers.'
      }
    },
    n => {
      const [u,v]=points[n%points.length]
      return {
        signal:'y² ≡ x³ + 2x + 2 mod 17 · R = ('+u+', '+v+')',
        prompt:'Split R into points P + Q with different x coordinates. Use residues 0 through 16.',
        labels:['Pₓ','Pᵧ','Qₓ','Qᵧ'], maximum:16,
        inspect: ([x,y,h,k]) => {
          if (!curve([x,y]) || !curve([h,k])) return 'Check each point against the curve equation.'
          if (x===h) return 'The horizontal coordinates must differ.'
          const d=h-x, dy=k-y
          return mod(dy*dy-(x+h+u)*d*d) || mod(dy*(x-u)-(v+y)*d) ? 'The sum misses R. Check the reflection of the third point.' : ''
        },
        why:'Why require different x coordinates here?',
        choices:['The secant denominator must be invertible','The curve contains no points with equal x','The group operation is multiplication of x coordinates'],
        method:'Pick P from (5,1), (6,3) or (10,6). Compute Q = R + (−P). For A + B use m = (y₂−y₁)/(x₂−x₁), x₃ = m²−x₁−x₂, y₃ = m(x₁−x₃)−y₁, all modulo 17. Try another P if a denominator vanishes.',
        example:'For R = (6,14), take P = (5,1) and Q = (10,11). The slope 10/5 is 2. Then x = 4−15 ≡ 6 and y = 2(5−6)−1 ≡ 14.',
        result:'The secant through P and Q meets the curve at −R, whose reflection is R. Adding inverse points or doubling needs its own rule.'
      }
    },
    n => {
      const start=80+n%16,gap=7+n%9,end=start-3*gap,cap=gap+2
      return {
        signal: start+'% → A% → B% → '+end+'% · drops ≤ '+cap+' points',
        prompt:'Fill two intermediate probabilities. Name a hop dropping at least '+gap+' points, numbered 1 through 3.',
        labels:['A','B','Hop'], maximum:100,
        inspect: ([a,b,h]) => {
          const drops=[start-a,a-b,b-end]
          if (drops.some(d=>d<0 || d>cap)) return 'All three drops must be nonnegative and within the limit.'
          return h<1 || h>3 || drops[h-1]<gap ? 'Number the gaps from the left. Check the size of your chosen gap.' : ''
        },
        why:'Why must such a hop exist?',
        choices:['Signed gaps telescope to the endpoint difference','Pseudorandomness forces equal gaps','Every hop uses the same coins'],
        method:'The endpoint difference is the sum of the three drops. Divide by three for their average. At least one drop reaches the average.',
        example:'For 70 → 40 and a cap of 12, try 70 → 61 → 50 → 40. Hop 2 drops by 11, above the mean of 10.',
        result:'An endpoint distinguisher with gap ε across q hybrids implies an adjacent gap of at least ε/q. A uniform random hop also preserves the signed average.'
      }
    },
    n => {
      const Y=2**(1+n%10)%23,c=1+n%4,d=6+n%5
      return {
        signal:'g = 2 · Y = '+Y+' · mod 23 · c₁ = '+c+' · c₂ = '+d,
        prompt:'Build two accepting transcripts with one shared R. Use 1–22 for R and 0–10 for responses.',
        labels:['R','s₁','s₂'], maximum:22,
        inspect: ([R,s,t]) => {
          if (R<1 || s>10 || t>10) return 'Check the ranges of the commitment and responses.'
          if ((R*(Y**c%23))%23!==2**s%23) return 'Transcript 1 fails the group equation.'
          return (R*(Y**d%23))%23!==2**t%23 ? 'Transcript 2 must verify with the same commitment.' : ''
        },
        why:'What follows from the two accepting transcripts?',
        choices:['The witness is (s₂−s₁)/(c₂−c₁) mod 11','The commitment determines the challenge','One honest transcript also reveals the witness'],
        method:'Each response must satisfy 2ˢ = RYᶜ mod 23. In this tiny group, find x with 2ˣ = Y mod 23. Pick r, set R = 2ʳ mod 23, then set s = r + cx mod 11.',
        example:'With Y = 4, x = 2 and r = 3, the commitment is 8. For challenges 2 and 4 the responses are 7 and 0.',
        result:'Two transcripts with one commitment and distinct challenges imply knowledge of a witness by special soundness. This is compatible with honest-verifier zero knowledge for a single transcript.'
      }
    },
    n => {
      const u=5+n%7,N=3*u,limit=3*u*u
      return {
        signal:'Counts ('+[u,u,u,0].join(', ')+') · total '+N+' · peak '+u,
        prompt:'Keep the total and maximum. Lower the collision probability. Give the new numerator over '+N+'².',
        labels:['A','B','C','D','Σ x²'], maximum:limit,
        inspect: vals => {
          const [a,b,c,d,t]=vals, counts=[a,b,c,d], sum=counts.reduce((v,k)=>v+k*k,0)
          if (a+b+c+d!==N || Math.max(...counts)!==u) return 'Keep both the original total and the largest count.'
          if (sum!==t) return 'The numerator is the sum of the four squared counts.'
          return t>=limit ? 'That distribution has not lowered collision probability.' : ''
        },
        why:'Which entropy value stays fixed?',
        choices:['Min-entropy, which uses the peak probability','Rényi entropy of order two','Collision probability'],
        method:'For counts aᵢ totaling N, the most likely outcome has probability max(aᵢ)/N. Two independent draws match with probability Σaᵢ²/N².',
        example:'Start with (4,4,4,0). Switching to (4,4,3,1) changes the sum of squares from 48 to 42. The peak stays 4.',
        result:'The peak fixes min-entropy. Redistributing probability away from other large atoms can increase collision entropy while leaving min-entropy unchanged.'
      }
    },
    n => {
      const q=9+n%16, pairs=q*(q-1)/2,v=3+n%11,k=9+n%10,p=k+12
      const budget=2*k+Math.ceil(Math.log2(pairs))+Math.ceil(Math.log2(v))+3
      return {
        signal:q+' packets · '+v+' guesses · b + t ≤ '+budget+' · failure ≤ 1/2^'+k,
        prompt:'Budget nonce bits b and tag bits t. Give the union bound’s numerator over 2^'+p+'.',
        labels:['Nonce b','Tag t','Numerator'], maximum:4096,
        inspect: ([b,t,z]) => {
          if (b<1 || t<1 || b+t>budget || Math.max(b,t)>p) return 'Stay within the total bit budget and the denominator exponent.'
          const risk=pairs*2**(p-b)+v*2**(p-t)
          if (risk>4096) return 'The combined bound exceeds the failure target.'
          return z!==risk ? 'Express both terms over the given denominator before adding.' : ''
        },
        why:'What else is required on a channel that can replay packets?',
        choices:['Track authenticated sequence numbers','Increase the nonce length alone','Accept every valid tag again'],
        method:'Model independent uniform random nonces and ideal tags. Bound failure by q(q−1)/(2·2ᵇ) + v/2ᵗ. Start by giving each term half the allowed failure probability.',
        example:'For q = 8, v = 4, b = 14 and t = 11, the bound is 28/16384 + 4/2048 = 60/16384. That meets 1/256.',
        result:'This toy model accounts for nonce collisions and ideal tag guesses. Real systems must use vetted schemes, actual security bounds, full-size parameters and authenticated replay state.'
      }
    }
  ]
  function make(index,record) {
    const { labels, maximum, inspect, choices, ...task } = makers[index](record.seed + 13*index + record.revision)
    return {...task, answer:{ type:'construction', labels, maximum, inspect, choices }}
  }
  function issue(answer, response) {
    const v=response?.values
    if (!Array.isArray(v) || v.length!==answer.labels.length ||
        !Array.from(v).every(x=>Number.isInteger(x) && x>=0 && x<=answer.maximum)) return 'Check every field. Use nonnegative whole numbers.'
    return answer.inspect(v) || (response.reason!==0 ? 'Your numbers work. Reconsider the explanation.' : '')
  }
  return { titles, make, issue }
})()
