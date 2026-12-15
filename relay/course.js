globalThis.School = (() => {
  const units = [
    [['Letter shifts', 'shift known-text mod'], ['Hidden patterns', 'vigenere frequency period']],
    [['Representing data', 'binary hex xor'], ['Secret keys', 'otp reuse aes ecb aead']],
    [['Public keys', 'factor rsa dh curve lwe'], ['Integrity', 'hash mac signature replay']],
    [['Algorithm costs', 'search cost poly random average'], ['Complexity', 'classes conp bpp reduction complete'], ['Security assumptions', 'one-way indist circuits']],
    [['Checking proofs', 'interactive ip sumcheck pcp'], ['Knowledge', 'zk extract'], ['Limits', 'query comm fine blackbox']],
    [['Measuring randomness', 'min smooth renyi extractor'], ['Noisy channels', 'wiretap qubit bb84']],
    [['Final relay', 'relay-key relay-open relay-tamper relay-repair']]
  ].map(groups => groups.map(([title, ids]) => ({ title, ids: ids.split(' ') })))
  const chapters = window.course
  const topics = Object.fromEntries(chapters.flatMap(c => c.missions.map(m => [m.id, { ...m, chapter: c }])))
  const all = Object.keys(topics)
  const previous = chapters.slice(0, -1)
  const capstone = chapters.at(-1).missions
  const totalFinal = previous.length + capstone.length
  const list = (ids, set) => Array.isArray(set) ? ids.filter(id => set.includes(id)) : []
  const int = (n, max = 1e6) => Number.isSafeInteger(n) ? Math.min(Math.max(n, 0), max) : 0

  function load(data = {}) {
    const learned = list(all, data?.learned)
    const passed = list(learned, data?.passed)
    return {
      seed: int(data?.seed) || Math.floor(Math.random() * 100000) + 1,
      retakes: Object.fromEntries(Trials.names.flatMap((_,index) =>
        Number.isSafeInteger(data?.retakes?.[index]) ? [[index,int(data.retakes[index])]] : [])),
      seals: int(data?.seals, Seals.titles.length),
      trial: int(data?.trial, Trials.total), part: int(data?.part, 3), attempt: int(data?.attempt),
      learned, passed, revisit: list(learned, data?.revisit), drill: Object.hasOwn(topics, data?.drill) ? data.drill : '',
      problems: Object.fromEntries(all.map(id => [id, int(data?.problems?.[id])])),
      lastMiss: Object.hasOwn(topics, data?.lastMiss) ? data.lastMiss : '',
      final: passed.length === all.length ? int(data?.final, totalFinal) : 0,
      revision: int(data?.revision), retries: int(data?.retries)
    }
  }

  function reviewDue(record, district) {
    return record.revisit.find(id => district === 6 ||
      units.slice(0, district).some(groups => groups.some(unit => unit.ids.includes(id))))
  }

  function returnTrial(record, district) {
    const index = Object.keys(record.retakes).map(Number).find(i =>
      i < record.trial && (i < 3 * district || district === 6))
    if (index === undefined) return null
    const source = { ...record, attempt: record.retakes[index] }
    const seen = Trials.make(source, index, 0).signal
    let extra = 1
    while (extra < 24 && Trials.make(record, index, 0, extra).signal === seen) extra++
    return { phase:'trial', id:'trial-'+index, index, part:record.part, extra, retest:true }
  }

  function complete(record, district) {
    return !returnTrial(record, district) && record.seals > district && record.trial >= 3 * (district + 1) && cleared(record, district)
  }

  function cleared(record, district) {
    return !reviewDue(record, district) && (district !== 6 || record.final === totalFinal) &&
      units[district].every(unit => unit.ids.every(id => record.passed.includes(id)))
  }

  function milestone(record, district) {
    for (const unit of units[district]) {
      const lesson = unit.ids.find(id => !record.learned.includes(id))
      if (lesson) return { phase: record.drill === lesson ? 'practice' : 'learn', id: lesson, unit }
      const pending = unit.ids.filter(id => !record.passed.includes(id))
      if (pending.length) {
        const pool = pending.length > 1 ? pending.filter(id => id !== record.lastMiss) : pending
        return { phase: 'check', id: pool[(record.seed + record.passed.length) % pool.length], unit }
      }
    }
    const due = reviewDue(record, district)
    if (due) return { phase: 'recall', id: due }
    if (record.trial < 3 * (district + 1)) {
      return { phase: 'trial', id: 'trial-' + record.trial, index: record.trial, part: record.part }
    }
    const again = returnTrial(record, district)
    if (again) return again
    if (district === 6 && record.final < totalFinal) {
      const i = record.final
      const chapter = previous[i]
      if (!chapter) return { phase: 'capstone', id: capstone[i - previous.length].id }
      const id = chapter.missions[(record.seed + i + record.revision) % chapter.missions.length].id
      return { phase: 'final', id }
    }
    if (record.seals <= district) return { phase: 'seal', id: 'seal-' + record.seals, index: record.seals }
    return null
  }

  const bits = n => n.toString(2).padStart(4, '0')
  function finalCase(record) {
    const n = record.seed + record.revision + record.retries
    const mask = 1 + n % 15
    const plain = (n * 7 + 3) % 16
    const other = (plain + 5) % 16
    const change = 1 << (n % 4)
    const wire = other ^ mask
    const cases = [
      ['Test word ' + bits(plain) + ' → ' + bits(plain ^ mask), 'The relay uses XOR. Find its four-bit mask.',
        bits(mask), 'XOR the two words. The matching plaintext bits cancel, leaving ' + bits(mask) + '.'],
      ['Mask ' + bits(mask) + ' · Packet ' + bits(wire), 'Reuse your mask. Decode this packet.',
        bits(other), 'XOR the packet with the recovered mask to obtain ' + bits(other) + '.'],
      ['Word ' + bits(other) + ' · Flip ' + bits(change), 'A bit flipped in transit. What decodes now?',
        bits(other ^ change), 'An XOR mask passes a bit flip through to the original word. The receiver sees ' + bits(other ^ change) + '.']
    ]
    if (record.final === totalFinal - 1) return Dispatch.task
    const [signal, prompt, answer, result] = cases[record.final - previous.length]
    return { signal, prompt, answer, result }
  }

  function lesson(id) {
    const task = topics[id]
    const choices = ShortChoices[id]
    return choices ? { ...task, answer: { ...task.answer, choices } } : task
  }

  function question(record, district) {
    const next = milestone(record, district)
    if (!next) return null
    const { id, phase } = next
    if (phase === 'seal') return { ...next, task: Seals.make(next.index, record) }
    if (phase === 'trial') return { ...next, task: Trials.make(record, next.index, next.part, next.extra) }
    const n = record.seed + all.indexOf(id) * 3 + record.problems[id]
    const task = phase === 'learn' ? lesson(id) : phase === 'capstone' ? finalCase(record) :
      Checks.make(id, n + (phase === 'practice' ? 0 : phase === 'check' ? 1 : 2 + record.revision))
    return { ...next, task }
  }

  function correct(answer, response) {
    if (typeof answer === 'string') {
      const value = String(response).trim().toUpperCase()
      if (/^\d+(\.\d+)?$/.test(answer) && !/^[01]{4}$/.test(answer)) {
        return /^(?:\d+\.?\d*|\.\d+)$/.test(value) && Number(value) === Number(answer)
      }
      return value === answer
    }
    if (answer.type === 'construction') return !Seals.issue(answer, response)
    if (answer.type === 'pick') return response === answer.correct
    return Array.isArray(response) && response.length === answer.correct.length &&
      response.every((v, i) => v === answer.correct[i])
  }

  function submit(record, district, response) {
    const q = question(record, district)
    if (!q) return null
    const { phase, id, task } = q
    const passed = correct(task.answer, response)
    if (phase === 'seal') {
      if (passed) record.seals++
      return { passed, phase, id }
    }
    if (phase === 'trial') {
      if (!passed) {
        record.part = 0
        if (!q.retest) record.retakes[q.index] = record.attempt
        record.attempt += q.extra || 1
      } else if (++record.part === 4) {
        record.part = 0
        if (q.retest) delete record.retakes[q.index]
        else {
          if (Object.hasOwn(record.retakes,q.index)) record.retakes[q.index] = record.attempt
          record.trial++
        }
      }
      return { passed, phase, id }
    }
    if (!passed) {
      record.lastMiss = id
      if (phase === 'check' && !record.revisit.includes(id)) record.revisit.push(id)
      record.problems[id]++
      if (phase === 'capstone') {
        record.final = previous.length
        record.retries++
      }
      return { passed, phase, id }
    }
    if (phase === 'learn' && Checks.hasDrill(id)) record.drill = id
    else if (phase === 'learn' || phase === 'practice') {
      record.learned.push(id)
      record.drill = ''
    } else if (phase === 'check') record.passed.push(id)
    else if (phase === 'recall') record.revisit = record.revisit.filter(key => key !== id)
    else record.final++
    if (record.lastMiss === id) record.lastMiss = ''
    return { passed, phase, id }
  }

  function replay(record) {
    record.seals = 0
    record.final = 0
    record.revision++
    record.retries = 0
    record.lastMiss = ''
  }
  return { units, topics, all, totalFinal, load, milestone, question, correct, submit, cleared, complete, replay }
})()
