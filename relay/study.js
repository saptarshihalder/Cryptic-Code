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
  Trials.names.forEach(({title},i)=>{names['trial-'+i]=title})
  Seals.titles.forEach((title,i)=>{names['seal-'+i]=title})
  const phases = { seal:'Gate design', trial: 'Trial', learn: 'Lesson', practice: 'Practice', check: 'Skill check', recall: 'Quick recall', final: 'Final review', capstone: 'Final case' }
  const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  const button = (dest, caption) => '<button class="primary full" data-view="' + dest + '">' + caption + icon('arrow-right') + '</button>'
  const back = '<button class="secondary full" data-view="course">Open Codex</button>'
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
    const active = next ? (next.unit?.title || (next.phase === 'seal' ? 'Gate lock' : next.phase === 'trial' ? 'Gate trials' : next.phase === 'recall' ? 'Earlier skills' : 'Final exam')) + ' / ' + phases[next.phase] : 'All checks passed'
    const path = next ? names[next.id] : state.ending ? 'Course complete' : 'District complete'
    const go = next ? button('lesson', 'Continue') : gameButton()
    const intro = '<div class="syllabus"><small>' + active + '</small><h3>' + path + '</h3>' +
      '<p>' + count + ' / ' + School.all.length + ' skills · ' + record.trial + ' / 21 trials · ' + record.seals + ' / 7 designs · ' + record.final + ' / ' + School.totalFinal + ' final questions</p>' +
      '<progress aria-label="Skills checked" value="' + count + '" max="' + School.all.length + '"></progress>' + go + '</div>'
    return intro + '<p>Learn each skill. Solve four steps per trial. Build your own key at each gate.</p>' +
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
          }).join('')).join('') + '<div class="unit-name">Gate trials</div>' +
          Trials.names.slice(3*i,3*i+3).map(({ title, subject },j)=>{
            const index=3*i+j, done=index<record.trial, active=next?.phase==='trial' && next.index===index
            return '<details class="trial"><summary>'+icon(done?'circle-check':active?'play':'book-open')+title+'</summary><p>'+subject+'</p>'+
              (active?button('lesson','Take trial'):'')+worked(index)+'</details>'
          }).join('')+'<div class="unit-name">Gate design</div>'+lockExample(i)+'</details>'
      }).join('')
  }
  const solution = a => typeof a === 'string' ? a : a.type === 'pick' ? a.choices[a.correct] : a.correct.map(i=>a.choices[i]).join(' → ')
  function worked(index) {
    const active=current()
    const n=state.study.seed+17*index+state.study.attempt+(active?.index===index && active.retest ? active.extra : 0)
    const sample=Trials.build(index,n)
    let alternate=Trials.build(index,n+1)
    for(let i=2;i<24&&alternate[0].signal===sample[0].signal;i++)alternate=Trials.build(index,n+i)
    return '<details class="explanation"><summary>Worked example</summary>'+alternate.map((task,i)=>
      '<details><summary>Step '+(i+1)+'</summary><div class="signal">'+esc(task.signal)+'</div><p>'+esc(task.prompt)+'</p><p class="solution">'+
      esc(solution(task.answer))+'</p><p>'+esc(task.result)+'</p></details>').join('')+'</details>'
  }
  function gameButton() {
    const done = state.ending || Relay.ready(state)
    return button(done ? 'passage' : state.shards===7 ? 'unlock' : 'echo', state.ending ? 'Read epilogue' : done ? 'Enter gate' : state.shards===7 ? 'Open chest' : 'Find the keys')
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

  function lockExample(i) {
    const task=Seals.make(i,state.study)
    return '<details class="trial"><summary>'+icon(i<state.study.seals?'circle-check':'key-round')+Seals.titles[i]+
      '</summary><p>'+esc(task.method)+'</p><details><summary>Example</summary><p>'+esc(task.example)+'</p></details>'+
      (current()?.id==='seal-'+i?button('lesson','Test your design'):'')+'</details>'
  }

  function scratchpad() {
    return '<details class="scratch"><summary>Scratchpad</summary><div class="operands">'+
      '<input inputmode="numeric" maxlength="8" aria-label="First operand" placeholder="a">'+
      '<select aria-label="Operation"><option>×</option><option>+</option><option>−</option><option>^</option><option>XOR</option><option>Inverse</option></select>'+
      '<input inputmode="numeric" maxlength="8" aria-label="Second operand" placeholder="b">'+
      '<input inputmode="numeric" maxlength="8" aria-label="Optional modulus" placeholder="mod">'+
      '</div><output aria-live="polite">Enter two whole numbers. Modulus optional.</output></details>'
  }
  function calculate(el) {
    const fields=[...el.querySelectorAll('input')]
    const op=el.querySelector('select').value
    const inverse=op==='Inverse'
    fields[1].hidden=inverse
    if(fields.some(f=>!f.hidden && f.value && !/^-?\d{1,8}$/.test(f.value)))return 'Use whole numbers up to eight digits.'
    if(!fields[0].value || !inverse && !fields[1].value)return 'Enter the missing operand.'
    const [a,b,m]=fields.map(f=>f.hidden ? 0n : BigInt(f.value))
    if(m<0n || m===1n || (!m && (inverse||fields[2].value)))return 'Choose a modulus of at least two.'
    const reduce=x=>m ? (x%m+m)%m : x
    if(inverse){
      let x=reduce(a),y=m,u=1n,v=0n
      while(y){
        const q=x/y
        ;[x,y]=[y,x-q*y]
        ;[u,v]=[v,u-q*v]
      }
      return x===1n ? a+' × '+reduce(u)+' ≡ 1 mod '+m : 'No inverse. The gcd is '+x+'.'
    }
    let result
    if(op==='^') {
      if (b<0n || !m && b>64n) return 'Use a nonnegative exponent. Add a modulus for powers above 64.'
      result=1n
      let factor=reduce(a), power=b
      const squares=[]
      while(power){
        squares.push(factor)
        if(power&1n)result=reduce(result*factor)
        power>>=1n
        if(power)factor=reduce(factor*factor)
      }
      return '= '+result+(squares.length>1?' · Successive squares '+squares.join(' → '):'')
    }
    result=op==='×'?a*b:op==='+'?a+b:op==='−'?a-b:a^b
    return '= '+result+(m?' ≡ '+reduce(result)+' mod '+m:'')
  }
  function design(task,index) {
    const a=task.answer
    const controls=inputs(a)
    return '<div class="seal-banner" style="background-image:linear-gradient(90deg,#0a0b21f7,#0a0b2120),url(relay/pixel/ground-'+index+'.png),url(relay/pixel/sky-'+index+'.png)">'+
      '<small>Gate lock '+(index+1)+' / 7</small><h3>'+Seals.titles[index]+'</h3></div>'+
      '<div class="signal">'+esc(task.signal)+'</div><p class="question">'+esc(task.prompt)+'</p>'+
      '<div class="construction">'+a.labels.map((l,i)=>'<label>'+l+'<input data-value="'+i+'" inputmode="numeric" autocomplete="off" placeholder="?" maxlength="5"></label>').join('')+
      '</div>'+scratchpad()+'<p class="question">'+esc(task.why)+'</p>'+controls+
      '<p class="tip" role="status"></p><button class="primary full" id="evaluate" disabled>Test your design</button>'+
      '<small>Many solutions work. Check your method in the Codex.</small>'+back
  }
  function readDesign() {
    const values=[...detail.querySelectorAll('[data-value]')].map(f=>/^\d+$/.test(f.value)?Number(f.value):NaN)
    return {values,reason:response}
  }
  detail.addEventListener('input',e=>{
    const scratch=e.target.closest('.scratch')
    if(scratch) scratch.querySelector('output').textContent=calculate(scratch)
    if(e.target.hasAttribute('data-value'))update()
  })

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
    if (task.answer.type==='dispatch')return Dispatch.view(true)
    if (phase==='seal')return design(task,question.index)
    if (phase==='trial') {
      const {index,part}=question
      const {title,subject}=Trials.names[index]
      const label = question.retest ? 'Recall · Trial '+(index+1) : 'Trial '+(index+1)+' / 21'
      return '<div class="learn-top"><div class="lesson-step">'+label+'</div>'+charge()+'</div><h3>'+title+'</h3>'+
        '<small>'+subject+'</small><div class="trial-steps">'+[0,1,2,3].map(i=>'<span class="'+(i<part?'done':i===part?'here':'')+'">'+(i+1)+'</span>').join('')+
        '</div><div class="signal">'+esc(task.signal)+'</div><p class="question">'+esc(task.prompt)+'</p>'+(typeof task.answer==='string'?scratchpad():'')+inputs(task.answer)+
        '<button class="primary full" id="evaluate" disabled>Check step '+(part+1)+' / 4</button><small>Four correct steps in a row open this seal.</small>'+back
    }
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
    if(answer.type==='construction'){
      detail.querySelector('#evaluate').disabled=response===null || readDesign().values.some(v=>!Number.isFinite(v))
      detail.querySelector('.tip').textContent=''
      return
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

  function check(report='') {
    const { task, id, phase } = question
    const designInput=phase==='seal'?readDesign():null
    const result = reviewing ? { passed: School.correct(task.answer, response) } : submit(designInput || response)
    const { passed, reward } = result
    if (designInput && !passed) {
      detail.querySelector('.tip').textContent=Seals.issue(task.answer, designInput)
      return
    }
    const next = current()
    const end = !reviewing && !next
    const rush = reward && state.solved % 3 === 0
    const headline = designInput ? 'Gate lock solved' : phase==='trial'&&!passed ? 'Trial reset' : phase==='trial'&&question.part===3 ? 'Trial passed' : rush ? 'Bit Rush ready!' : passed ? end ? 'All checks passed' : 'Decoded' : 'Try another pass'
    const label = reviewing ? 'Practice again' : !passed ? (phase === 'capstone' ? 'Retry with a new signal' :
      phase === 'check' && next?.id !== id ? 'Next · retry this one later' : 'Try again') : next ?
      (next.phase === 'check' && phase !== next.phase ? 'Start skill check' : 'Next') : ''
    const control = end ? gameButton() : reviewing ? '<button class="primary full" data-rehearse="' + id + '">Practice again</button>' : button('lesson', label)
    const caption = reward ? '<small>+' + reward.toLocaleString('en-US') + ' bits</small>' : ''
    const right = report ? '' : designInput ? designInput.values.join(' · ') + ' ✓' : solution(task.answer)
    const feedback = report || '<p class="solution">' + (passed ? '' : 'Answer · ') + esc(right) + '</p>'
    const choices = rush ? button('play', 'Collect 5 gems') +
      '<div class="continue">' + control + '</div>' : control
    detail.innerHTML = '<div class="outcome' + (passed ? '' : ' miss') + '">' + icon(rush ? 'gem' : passed ? 'circle-check' : 'lightbulb') +
      headline + caption + '</div>' + feedback +
      (designInput?'<p>'+esc(task.result)+'</p>':'') +
      (phase==='trial'&&!passed ? '<p>Try the four steps again with new values.</p>'+worked(question.index) : '') +
      (next?.phase==='trial'&&next.part===0&&passed ? next.retest ? '<p>Recall · A new case from a trial you missed.</p>' : '<p>Up next · '+Trials.names[next.index].subject+'</p>'+worked(next.index) : '') + choices +
      (designInput?'':'<details class="explanation"><summary>Why this works</summary><p>' + esc(task.result) + '</p></details>') +
      (!end && !rush && !reviewing ? '<button class="secondary full" data-view="play">Back to the city</button>' : '') + (reviewing ? back : '')
    question = null
    detail.scrollTop = 0
    detail.querySelector('.primary').focus({ preventScroll: true })
  }

  function mount(view) {
    if (view !== 'lesson') {
      question = null
      reviewing = ''
    }
    if (view==='experiment') Dispatch.bind(detail)
    else if (question?.task.answer.type==='dispatch') Dispatch.bind(detail,(values,report)=>{
      response=values
      check(report)
    })
    else if (question && detail.querySelector('#evaluate')) update()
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
  return { overview, lesson, mount, names, isReview:()=>!!reviewing }
}
