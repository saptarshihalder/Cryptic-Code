window.createStudy = ({ state, detail, icon, show, submit, tickKey }) => {
  const names = {
    shift: 'Caesar shifts', 'known-text': 'Known plaintext', mod: 'Modular arithmetic',
    vigenere: 'Vigenère keys', frequency: 'Letter frequency', period: 'Key periods',
    binary: 'Binary numbers', hex: 'Hexadecimal', xor: 'XOR', otp: 'One-time pads', reuse: 'Mask reuse',
    aes: 'AES rounds', ecb: 'ECB patterns', aead: 'Authenticated encryption', factor: 'Prime factors',
    rsa: 'RSA inverses', dh: 'Diffie–Hellman', curve: 'Elliptic curves', lwe: 'Learning with errors',
    hash: 'Hash collisions', mac: 'Message authentication', signature: 'Digital signatures', replay: 'Replay protection',
    search: 'Binary search', cost: 'Time and space', poly: 'Growth rates', random: 'Randomized algorithms',
    average: 'Average versus worst case', classes: 'NP certificates', conp: 'Complements', bpp: 'Error reduction',
    reduction: 'Reductions', complete: 'NP-completeness', 'one-way': 'One-way functions', indist: 'Distinguishing advantage',
    circuits: 'Nonuniform circuits', interactive: 'Soundness', ip: 'Interactive proofs', sumcheck: 'Sum-check',
    pcp: 'PCP theorem', zk: 'Zero knowledge', extract: 'Witness extraction', query: 'Query complexity',
    comm: 'Communication complexity', fine: 'Fine-grained reductions', blackbox: 'Oracle separations',
    min: 'Min-entropy', smooth: 'Smooth min-entropy', renyi: 'Collision probability', extractor: 'Randomness extraction',
    wiretap: 'Secrecy capacity', qubit: 'Qubit measurement', bb84: 'BB84', 'relay-key': 'Recover a mask',
    'relay-open': 'Decode a word', 'relay-tamper': 'Test integrity', 'relay-repair': 'Repair the relay'
  }
  const examples = {
    shift: 'Start with D. One step back is C, two is B, three is A. So DEF with a shift of three means ABC.',
    'known-text': 'If C turned into E, the sender moved forward two. Decode by moving back two everywhere.',
    mod: 'On an eight-stop loop, stop 7 plus three stops takes you through 0, 1, 2. Subtract 8 from 10 to get the same answer.',
    vigenere: 'With key AB, the shifts are 0, 1, 0, 1. Undo them on NBPF and you get NAPE.',
    period: 'If a chunk repeats after 10 letters and again after 15, a key of length 5 could line up at all three positions.',
    binary: 'Read 0101 using the weights 8, 4, 2, 1. The second and fourth bits are on, so you get 4 + 1 = 5.',
    hex: 'For 2B, take two groups of sixteen and add eleven for B. That makes 43.',
    xor: '01 ⊕ 11 gives 10. The first pair differs, the second matches.',
    otp: 'If 01 turns into 11, XOR those two values. Only the first bit changed, so the mask is 10.',
    reuse: 'If 00 turns into 01, the mask is 01. Use it again on 11 and you get 10.',
    rsa: 'Modulo 10, the inverse of 3 is 7. Multiply them to get 21, then subtract 20 to leave 1.',
    dh: 'To compute 3² mod 7, square 3 to get 9, then remove one group of 7. The shared value is 2.',
    curve: 'When subtracting goes below zero, add the modulus. For example, −3 has the same remainder as 14 modulo 17.',
    lwe: 'If the clean value is 8, an error of at most one can produce 7, 8 or 9.',
    bpp: 'For three independent votes with success probability p, a majority succeeds with probability 3p²(1−p) + p³.',
    interactive: 'Two independent 1-in-3 guesses both pass with probability 1/3 × 1/3 = 1/9.',
    extract: 'For 2x ≡ 1 mod 11, try adding 11 to 1 before dividing. That gives 2x = 12 and x = 6.',
    min: 'A best guess with probability 1/8 gives three bits of min-entropy because 2³ is 8.',
    renyi: 'For a fair coin, either two heads or two tails match. The chance is ½² + ½² = ½.',
    extractor: 'An exponent of −2 means one quarter. Multiply by one half and the bound becomes one eighth.'
  }
  const phases = { learn: 'Lesson', practice: 'Practice', check: 'Skill check', recall: 'Quick recall', final: 'Final review', capstone: 'Final case' }
  const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  const button = (dest, caption) => '<button class="primary full" data-view="' + dest + '">' + caption + icon('arrow-right') + '</button>'
  const back = '<button class="secondary full" data-view="course">Course overview</button>'
  const district = () => state.picks.length
  const current = () => School.milestone(state.study, district())
  const reference = id => {
    const task = School.topics[id]
    return '<details><summary>How it works</summary><p>' + esc(task.theory) + '</p>' +
      task.chapter.sources.map(([label, url]) => '<a class="source" target="_blank" rel="noopener noreferrer" href="' + url + '">' + esc(label) + ' ↗</a>').join('') +
      '</details>' + (task.lab ? '<details><summary>Try the simulator</summary><div class="sim" data-lab="' + task.lab + '"></div></details>' : '')
  }
  function overview() {
    const record = state.study
    const next = current()
    const count = record.passed.length
    const active = next ? (next.unit?.title || (next.phase === 'recall' ? 'Earlier skills' : 'Final exam')) + ' / ' + phases[next.phase] : 'All checks passed'
    const path = next ? names[next.id] : state.ending ? 'Course complete' : 'District complete'
    const go = next ? button('lesson', 'Continue') : gameButton()
    const intro = '<div class="syllabus"><small>' + active + '</small><h3>' + path + '</h3>' +
      '<p>' + count + ' / ' + School.all.length + ' skills checked · ' + record.final + ' / ' + School.totalFinal + ' final questions</p>' +
      '<progress aria-label="Skills checked" value="' + count + '" max="' + School.all.length + '"></progress>' + go + '</div>'
    return intro + '<p>Three solves earn a Bit Rush. Clear every skill check and the final exam to finish.</p>' +
      School.units.map((groups, i) => {
        const ids = groups.flatMap(g => g.ids)
        const locked = i > district() && state.loops === 0
        return '<details' + (i === district() ? ' open' : '') + '><summary>' + window.cairnStory[i].name +
          '<small>' + (locked ? 'Locked' : ids.filter(id => record.passed.includes(id)).length + '/' + ids.length) +
          '</small></summary>' + groups.map(g => '<div class="unit-name">' + g.title + '</div>' + g.ids.map(id => {
            const done = record.passed.includes(id)
            const learned = record.learned.includes(id)
            const reviewing = next?.unit && next.unit.ids.includes(id) && next.phase === 'check'
            const active = next?.id === id && next.phase !== 'final' && next.phase !== 'capstone'
            const enabled = active || (learned && !reviewing)
            const attr = active ? 'data-view="lesson"' : enabled ? 'data-review="' + id + '"' : 'disabled'
            return '<button class="topic" ' + attr + '>' + icon(done ? 'circle-check' : active ? 'play' : learned ? 'book-open' : 'lock-keyhole') +
              names[id] + '<small>' + (active ? phases[next.phase] : done ? 'Review' : learned ? 'Studied' : '') + '</small></button>'
          }).join('')).join('') + '</details>'
      }).join('')
  }
  function gameButton() {
    const done = state.ending || Relay.ready(state)
    return button(done ? 'call' : 'play', state.ending ? 'Read epilogue' : done ? 'Answer the call' : 'Power up the relay')
  }

  const links = id => '<div class="resources">' + reference(id) + '</div>'
  function review(id) {
    const task = School.topics[id]
    return '<h3>' + names[id] + '</h3><p>' + esc(task.brief) + '</p><div class="signal">' +
      esc(task.signal) + '</div><p>' + esc(task.prompt) + '</p><p>' + esc(task.result) + '</p>' +
      links(id) + '<button class="primary full" data-rehearse="' + id + '">Practice again</button>' + back
  }

  const shuffle = array => {
    const result = [...array]
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[result[i],result[j]] = [result[j],result[i]]
    }
    return result
  }
  let question, response, reviewing = '', lastPractice = 0

  const guided = () => question.phase === 'learn' || question.phase === 'practice'
  function charge() {
    return '<div class="rush-charge">' + [0,1,2].map(i => '<i class="gem' +
      (state.solved % 3 > i ? ' lit' : '') + '"></i>').join('') + '<span>Bit Rush</span></div>'
  }
  function letterKeys(answer) {
    if (question.id === 'frequency') {
      return shuffle(['X','R','Q']).map(c => '<button data-key="' + c + '">' + c + '</button>').join('')
    }
    const index = response.length
    const code = answer.charCodeAt(index) - 65
    return shuffle([0, -1, 1, 2]).map(delta => {
      const char = String.fromCharCode(65 + (code + delta + 26) % 26)
      return '<button data-key="' + char + '">' + char + '</button>'
    }).join('')
  }
  function inputs(answer) {
    if (typeof answer === 'string') {
      response = ''
      const binary = /^[01]{4}$/.test(answer)
      const alpha = /^[A-Z]+$/.test(answer)
      if (alpha && guided()) {
        return '<div class="entry word"><output id="response"></output></div><div class="keys guided"></div><p role="status" class="tip"></p>'
      }
      const keys = binary ? '01' : alpha ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' : '1234567890' + (answer.includes('.') ? '.' : '')
      return '<div class="entry"><output id="response" aria-label="Your answer"></output>' +
        '<button data-undo aria-label="Delete last character">' + icon('delete') + '</button></div>' +
        '<div class="keys ' + (binary ? 'bits' : alpha ? 'letters' : '') + '">' +
        Array.from(keys, key => '<button data-key="' + key + '">' + key + '</button>').join('') + '</div>'
    }
    const order = answer.type === 'order'
    response = order ? [] : null
    return '<div class="choices">' + shuffle(answer.choices.keys()).map(i =>
        '<button aria-pressed="false" data-key="' + i + '"><span></span>' + esc(answer.choices[i]) + '</button>').join('') + '</div>'
  }

  function lesson() {
    if (reviewing) {
      lastPractice++
      question = { phase: 'practice', id: reviewing, task: Checks.make(reviewing, lastPractice + state.study.seed) }
    } else question = School.question(state.study, district())
    if (!question) return overview()
    const { id, task, phase, unit } = question
    const learning = guided()
    const topic = School.topics[id]
    const progress = unit ? unit.title : reviewing ? 'Free practice' : phase === 'recall' ? 'From earlier' : (state.study.final + 1) + ' of ' + School.totalFinal
    const [rule, short] = Quick[id]
    const prompt = phase === 'learn' ? rule + ' ' + short : task.prompt
    const help = learning ? '<div class="resources"><details><summary>' + icon('lightbulb') + ' Need a hand?</summary><p>' +
      esc(phase === 'practice' ? (examples[id] || topic.result) : topic.hint) + '</p>' +
      (examples[id] && phase === 'learn' ? '<p>' + examples[id] + '</p>' : '') +
      (phase === 'learn' ? '<p>' + esc(task.brief) + '</p>' : '') + '</details>' + reference(id) + '</div>' : ''
    const binary = id === 'binary' && learning
    const signal = binary ? '<div class="weights">' + Array.from(task.signal, (bit, i) =>
      '<span class="bit' + bit + '"><small>' + (128 >> i) + '</small>' + bit + '</span>').join('') + '</div>' : esc(task.signal)
    const automatic = learning && (task.answer.type === 'pick' || (typeof task.answer === 'string' && /^[A-Z]+$/.test(task.answer)))
    return '<div class="learn-top"><div class="lesson-step">' + phases[phase] + ' / ' + progress + '</div>' +
      (reviewing ? '' : charge()) + '</div><h3>' +
      (phase === 'capstone' ? 'Relay test ' + (state.study.final - 9) : names[id]) + '</h3>' +
      '<p class="question">' + esc(prompt) + '</p>' + (signal ? '<div class="signal">' + signal + '</div>' : '') +
      inputs(task.answer) + '<button class="primary full" id="evaluate" disabled' + (automatic ? ' hidden' : '') + '>Check answer</button>' + help + back
  }

  function wordSignal() {
    const part = question.phase === 'learn' && question.id === 'known-text' ? -1 : 0
    return question.task.signal.trim().split(/\s+/).at(part)
  }
  function trail(code) {
    const start = code.charCodeAt(response.length) - 65
    const letter = step => String.fromCharCode(65 + (start - step + 26) % 26)
    return '<div class="trail">' + [0,1,2].map(letter).join(' → ') + ' → <strong>?</strong></div>'
  }

  function update() {
    const answer = question.task.answer
    const typed = typeof answer === 'string'
    const ordered = answer.type === 'order'
    if (typed) {
      const size = /^[A-Z]+$|^[01]{4}$/.test(answer) ? answer.length : 1
      const line = detail.querySelector('#response')
      line.textContent = response + '₋'.repeat(Math.max(0, size - response.length))
      const word = detail.querySelector('.keys.guided')
      if (word) {
        word.innerHTML = letterKeys(answer)
        if (answer.length > 1) {
          const code = wordSignal()
          detail.querySelector('.signal').innerHTML = Array.from(code, (c,i) =>
            '<b class="' + (i === response.length ? 'current' : i < response.length ? 'past' : '') + '">' + esc(c) + '</b>').join('') +
            (question.phase === 'learn' && question.id === 'shift' ? trail(code) : '')
        }
      } else detail.querySelector('[data-undo]').disabled = !response.length
    } else {
      detail.querySelectorAll('[data-key]').forEach(el => {
        const value = Number(el.dataset.key)
        const on = ordered ? response.includes(value) : response === value
        el.setAttribute('aria-pressed', on)
        el.firstChild.textContent = on ? ordered ? response.indexOf(value) + 1 : '✓' : ''
      })
    }
    detail.querySelector('#evaluate').disabled = typed ? !response.length :
      ordered ? response.length !== answer.correct.length : response === null
  }

  function select(key, undo) {
    const answer = question.task.answer
    if (typeof answer === 'string') {
      const size = /^[A-Z]+$|^[01]{4}$/.test(answer) ? answer.length : 8
      if (detail.querySelector('.keys.guided')) {
        if (undo) return
        const ok = key === answer[response.length]
        detail.querySelector('.tip').textContent = ok ? '' : question.id === 'frequency' ? 'Try the highest count.' :
          'Count back from ' + wordSignal()[response.length] + '.'
        if (ok) {
          tickKey(response.length)
          response += key
          if (response.length === answer.length) return check()
          update()
        }
        return
      }
      if (undo) response = response.slice(0, -1)
      else if (response.length < size) { tickKey(response.length); response += key }
    } else if (answer.type === 'order') {
      const value = Number(key)
      if (response.includes(value)) response = response.filter(n => n !== value)
      else response.push(value)
    } else {
      response = Number(key)
      if (guided()) return check()
    }
    update()
  }

  function check() {
    const { task, id, phase } = question
    const result = reviewing ? { passed: School.correct(task.answer, response) } : submit(response)
    const { passed, reward } = result
    const next = current()
    const end = !reviewing && !next
    const rush = reward && state.solved % 3 === 0
    const headline = rush ? 'Bit Rush ready!' : passed ? end ? 'All checks passed' : 'Decoded' : 'Try another pass'
    const label = reviewing ? 'Practice again' : !passed ? (phase === 'capstone' ? 'Retry with a new signal' :
      phase === 'check' && next?.id !== id ? 'Next · retry this one later' : 'Try again') : next ?
      (next.phase === 'check' && phase !== next.phase ? 'Start skill check' : 'Next') : ''
    const control = end ? gameButton() : reviewing ? '<button class="primary full" data-rehearse="' + id + '">Practice again</button>' : button('lesson', label)
    const caption = reward ? '<small>+' + reward.toLocaleString('en-US') + ' bits</small>' : ''
    const right = typeof task.answer === 'string' ? task.answer : task.answer.type === 'pick' ?
      task.answer.choices[task.answer.correct] : task.answer.correct.map(i => task.answer.choices[i]).join(' → ')
    const feedback = '<p class="solution">' + (passed ? '' : 'Answer · ') + esc(right) + '</p>'
    const choices = rush ? button('play', 'Collect 5 gems') +
      '<div class="continue">' + control + '</div>' : control
    detail.innerHTML = '<div class="outcome' + (passed ? '' : ' miss') + '">' + icon(rush ? 'gem' : passed ? 'circle-check' : 'lightbulb') +
      headline + caption + '</div>' + feedback + choices +
      '<details class="explanation"><summary>Why this works</summary><p>' + esc(task.result) + '</p></details>' +
      (!end && !rush && !reviewing ? '<button class="secondary full" data-view="play">Back to core</button>' : '') + (reviewing ? back : '')
    question = null
    detail.scrollTop = 0
    detail.querySelector('.primary').focus({ preventScroll: true })
  }

  function mount(view) {
    if (view !== 'lesson') {
      question = null
      reviewing = ''
    }
    if (detail.querySelector('#evaluate')) update()
  }

  detail.addEventListener('toggle', event => {
    if (!event.target.open) return
    const sim = event.target.querySelector('[data-lab]')
    if (sim && !sim.hasChildNodes()) window.workbenches[sim.dataset.lab](sim)
  }, true)
  detail.addEventListener('click', e => {
    const btn = e.target.closest('button')
    if (!btn) return
    const { key, undo, review: topic, rehearse } = btn.dataset
    if (topic) {
      detail.innerHTML = review(topic)
      detail.scrollTop = 0
    } else if (rehearse) {
      reviewing = rehearse
      show('lesson')
    } else if (btn.id === 'evaluate') check()
    else if (question && (key !== undefined || undo !== undefined)) select(key, undo !== undefined)
  })
  document.addEventListener('keydown', event => {
    if (!question || !detail.closest('dialog').open || event.ctrlKey || event.altKey || event.metaKey ||
        typeof question.task.answer !== 'string' || event.target.matches('input, select, textarea, summary')) return
    const key = event.key.toUpperCase()
    if (/^[A-Z0-9.]$/.test(key) && detail.querySelector('[data-key="' + key + '"]')) select(key, false)
    else if (key === 'BACKSPACE') select('', true)
    else return
    event.preventDefault()
  })
  return { overview, lesson, mount, names }
}
