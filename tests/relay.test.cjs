const test = require('node:test')
const assert = require('node:assert/strict')

global.window = global
require('../course.js')
require('../workbench.js')
require('../relay/checks.js')
require('../relay/quick.js')
require('../relay/course.js')
require('../relay/engine.js')

const restore = s => Relay.load(JSON.parse(JSON.stringify(s)))
const next = s => School.question(s.study, s.picks.length)
const solve = s => {
  const { task } = next(s)
  assert.ok(Relay.study(s, task.answer.correct ?? task.answer).passed)
}
const passArea = s => {
  for (let n = 0; next(s); n++) {
    assert.ok(n < 50)
    solve(s)
  }
}

test('each original skill has a single home, a short prompt, and independent questions', () => {
  const ids = School.units.flat().flatMap(unit => unit.ids)
  assert.equal(ids.length, 57)
  assert.deepEqual(ids.sort(), [...School.all].sort())
  for (const id of ids) {
    assert.equal(Quick[id].length, 2)
    const { lab } = School.topics[id]
    if (lab) assert.equal(typeof workbenches[lab], 'function')
    for (let seed = 0; seed < 100; seed++) {
      const { prompt, answer, result } = Checks.make(id, seed)
      assert.ok(prompt && result && answer)
      if (typeof answer === 'string') assert.match(answer, /^([A-Z]+|[0-9.]+)$/)
      else assert.equal(new Set(answer.choices).size, answer.choices.length, id)
    }
  }
})

test('each required prompt fits in 16 words and compact choices preserve the answer slots', () => {
  const brief = s => assert.ok(s.trim().split(/\s+/).length <= 16, s)
  for (const id of School.all) {
    brief(Quick[id].join(' '))
    if (ShortChoices[id]) {
      assert.equal(new Set(ShortChoices[id]).size, School.topics[id].answer.choices.length, id)
    }
    for (let i = 0; i < 100; i++) brief(Checks.make(id, i).prompt)
  }
  const record = School.load({ learned: School.all, passed: School.all, final: 10 })
  while (record.final < School.totalFinal) {
    const { task } = School.question(record, 6)
    brief(task.prompt)
    assert.ok(School.submit(record, 6, task.answer.correct ?? task.answer).passed)
  }
})

test('numeric equivalents work, but dropping a leading bit or omitting an ordered step fails', () => {
  assert.ok(School.correct('0.3', '0.30'))
  assert.ok(School.correct('0.3', '.3'))
  assert.ok(!School.correct('0', ''))
  assert.ok(!School.correct('0100', '100'))
  assert.ok(!School.correct(School.topics.reduction.answer, [1,2]))
  assert.ok(!School.correct(School.topics.reduction.answer, [0,1,2]))
})

test('income, holds and purchases cannot substitute for learning', () => {
  const s = Relay.load({}, 1)
  for (let i = 1; i <= 30; i++) assert.equal(Relay.tap(s, i), 1)
  assert.equal(Relay.tap(s, 31), 3)
  assert.equal(Relay.rates(s, 10030).tap, 1)
  assert.ok(Relay.buy(s, 1, 1))
  assert.equal(s.power, 33)
  assert.equal(Relay.tick(s, 1 + 1000 * 3600 * 30), 14400)
  assert.ok(!Relay.ready(s))
  assert.ok(!Relay.decide(s, 0))
  assert.ok(!Relay.buy(s, 5, 1))
  assert.equal(Relay.load({ balance: 1e9, picks: [1, 1], ending: 'broadcast' }).picks.length, 0)
})

test('bulk purchases match single prices and never overspend', () => {
  for (const qty of [10, 'max']) {
    const s = Relay.load({ balance: 2400 })
    const single = restore(s)
    const { units } = Relay.quote(s, 0, qty)
    assert.ok(Relay.buy(s, 0, qty))
    for (let i = 0; i < units; i++) assert.ok(Relay.buy(single, 0, 1))
    assert.equal(single.balance, s.balance)
    assert.ok(s.balance >= 0)
    if (qty === 'max') assert.ok(!Relay.buy(s, 0, 1))
  }
})

test('guided rounds, practice, Bit Rush and review persist independently', () => {
  let s = Relay.load({ study: { seed: 9 } })
  assert.equal(next(s).phase, 'learn')
  solve(s)
  s = restore(s)
  assert.equal(next(s).phase, 'practice')
  assert.ok(!Relay.study(s, 'wrong').passed)
  solve(s)
  assert.equal(s.gems, 0)
  solve(s)
  s = restore(s)
  assert.equal(s.gems, 5)
  for (let i = 0; i < 5; i++) assert.ok(Relay.collect(s, Date.now()) > 0)
  assert.equal(Relay.collect(s, Date.now()), 0)
  assert.equal(s.study.passed.length, 0)
  while (next(s).phase !== 'check') solve(s)
  const missed = next(s)
  const balance = s.balance
  assert.ok(!Relay.study(s, 'wrong').passed)
  assert.equal(s.balance, balance)
  assert.notEqual(next(s).id, missed.id)
  passArea(s)
  s.power = 0
  assert.ok(!Relay.decide(s, 0))
  s.power = Relay.goals[0]
  assert.ok(Relay.decide(s, 0))
  s = restore(s)
  while (next(s).phase !== 'recall') solve(s)
  assert.equal(next(s).id, missed.id)
  assert.ok(!Relay.ready(s))
  solve(s)
  assert.deepEqual(s.study.revisit, [])
})

test('each ending needs all seven districts, all skills, mixed review and a consecutive final case', () => {
  for (const ending of Relay.endings) {
    let s = Relay.load({})
    for (let district = 0; district < 6; district++) {
      s.power = 1e12
      assert.ok(!Relay.ready(s))
      passArea(s)
      assert.ok(Relay.decide(s, ending === 'witness' ? district % 2 : 1))
      s = restore(s)
    }
    s.power = 1e12
    while (next(s).phase !== 'final') solve(s)
    assert.equal(s.study.passed.length, 57)
    assert.ok(!Relay.decide(s, ending))
    const chapters = new Set()
    for (let i = 0; i < 10; i++) {
      chapters.add(School.topics[next(s).id].chapter.name)
      solve(s)
    }
    assert.equal(chapters.size, 10)
    const signal = next(s).task.signal
    solve(s)
    solve(s)
    assert.ok(!Relay.study(s, 'wrong').passed)
    s = restore(s)
    assert.equal(s.study.final, 10)
    assert.notEqual(next(s).task.signal, signal)
    passArea(s)
    assert.equal(s.study.final, 14)
    if (ending !== 'witness') assert.ok(!Relay.decide(s, 'witness'))
    assert.ok(Relay.decide(s, ending))
    s = restore(s)
    assert.equal(s.ending, ending)
    assert.ok(!Relay.decide(s, ending))
    assert.ok(Relay.restart(s, Date.now()))
    assert.equal(s.study.passed.length, 57)
    assert.equal(s.study.final, 0)
    assert.deepEqual(s.history, [ending])
    assert.ok(!Relay.ready(s))
  }
})
