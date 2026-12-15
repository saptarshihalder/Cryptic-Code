const test = require('node:test')
const assert = require('node:assert/strict')

global.window = global
require('../course.js')
require('../workbench.js')
require('../relay/checks.js')
require('../relay/quick.js')
require('../relay/labs.js')
require('../relay/seals.js')
require('../relay/dispatch.js')
require('../relay/course.js')
require('../relay/engine.js')

const restore = s => Relay.load(JSON.parse(JSON.stringify(s)))
const next = s => School.question(s.study, s.picks.length)
const numbers = text => text.match(/\d+/g).map(Number)
const splitPoint = (u,v,offset) => {
  const mod = x => (x%17+17)%17
  const points = []
  for(let x=0;x<17;x++)for(let y=0;y<17;y++){
    if(mod(y*y-x**3-2*x-2)===0) points.push([x,y])
  }
  for(const [x,y] of offset?points.reverse():points) {
    for(const [X,Y] of points){
      if(x===X)continue
      for(let m=0;m<17;m++){
        if(mod(m*(x-X))===mod(y-Y) && mod(m*m-x-X)===u && mod(m*(x-u)-y)===v) return [x,y,X,Y]
      }
    }
  }
  throw Error('No split')
}
const designValues = (index,task,offset=0) => {
  const [a,b,c,d]=numbers(task.signal)
  switch(index) {
    case 0: return [offset,13+offset,(a*offset+b)%26]
    case 1: return [offset,(c+17-a*offset)%17,offset+1,(c+34-a*(offset+1))%17]
    case 2: return splitPoint(...numbers(task.signal).slice(-2),offset)
    case 3: {
      const drop=(a-b)/3
      return [a-drop+offset,b+drop,2]
    }
    case 4: {
      let x=0
      while(x<11 && (2**x)%23!==b)x++
      const r=2+offset
      return [2**r%23,(r+d*x)%11,(r+numbers(task.signal).at(-1)*x)%11]
    }
    case 5: return [a,a,a-1-offset,1+offset,2*a*a+(a-1-offset)**2+(1+offset)**2]
    case 6: {
      const k=numbers(task.signal).at(-1), pairs=a*(a-1)/2
      const bits=k+Math.ceil(Math.log2(pairs))+1+offset, tag=k+Math.ceil(Math.log2(b))+1
      return [bits,tag,pairs*2**(k+12-bits)+b*2**(k+12-tag)]
    }
  }
}
const solve = s => {
  const { task, phase, index } = next(s)
  const response=phase==='seal'?{values:designValues(index,task),reason:0}:task.answer.correct ?? task.answer
  assert.ok(Relay.study(s,response).passed)
}
const explore = s => {
  for (let i = 0; i < 3; i++) assert.ok(Relay.recover(s, i))
  assert.ok(Relay.open(s))
}
const passArea = s => {
  for (let n = 0; next(s); n++) {
    assert.ok(n < 350)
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
  const record = School.load({ learned: School.all, passed: School.all, trial: 21, final: 10 })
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
  explore(s)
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
      explore(s)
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
    explore(s)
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

test('seven design locks validate multiple solutions, their reasoning and the required ranges', () => {
  for(let index=0;index<7;index++)for(let seed=1;seed<=100;seed++){
    const t=Seals.make(index,{seed,revision:0})
    const a=t.answer
    assert.ok(t.prompt.split(/\s+/).length<=16,t.prompt)
    const values=designValues(index,t)
    const alternate=designValues(index,t,1)
    assert.notDeepEqual(values,alternate)
    for(const solution of [values,alternate]){
      assert.ok(School.correct(a,{values:solution,reason:0}),JSON.stringify({index,seed,solution,signal:t.signal}))
      assert.ok(!School.correct(a,{values:solution,reason:1}))
      assert.ok(!School.correct(a,{values:solution.slice(1),reason:0}))
      assert.ok(!School.correct(a,{values:solution.map(()=>-1),reason:0}))
      assert.ok(!School.correct(a,{values:solution.map(()=>0),reason:0}))
    }
  }
})

test('a lock cannot be skipped with a chest and perfect trial scores', () => {
  const s=Relay.load({study:{seed:19,passed:School.all,learned:School.all,trial:3}})
  explore(s)
  const q=next(s)
  assert.equal(q.phase,'seal')
  assert.ok(!Relay.ready(s))
  const values=designValues(0,q.task)
  assert.ok(!Relay.study(s,{values,reason:1}).passed)
  assert.equal(next(restore(s)).index,0)
  assert.ok(Relay.study(s,{values,reason:0}).passed)
  assert.ok(Relay.ready(restore(s)))
  assert.ok(Relay.decide(s,1))
  assert.equal(next(s).index,3)
  assert.equal(s.study.seals,1)
})

test('memory keys, unopened chests, old decisions and academic progress persist', () => {
  const cleared=School.units[0].flatMap(g=>g.ids)
  let s=Relay.load({picks:[1],study:{passed:cleared,learned:cleared}})
  assert.deepEqual(s.picks,[1])
  assert.equal(s.study.trial,0)
  assert.equal(s.study.seals,0)
  assert.ok(!Relay.open(s))
  for(const i of [2,0,1]){
    assert.ok(Relay.recover(s,i))
    s=restore(s)
    assert.equal(Relay.recover(s,i),0)
  }
  assert.equal(s.shards,7)
  assert.ok(Relay.open(s))
  s=restore(s)
  assert.ok(s.opened)
  assert.equal(Relay.open(s),0)
  assert.ok(!Relay.ready(s))
  passArea(s)
  assert.equal(s.study.trial,6)
  assert.equal(s.study.seals,2)
  assert.ok(Relay.ready(s))
})

test('a missed trial rotates the case and retains earlier trials and saved steps', () => {
  let s=Relay.load({study:{seed:32,passed:School.all,learned:School.all}})
  for (let k=0;k<4;k++) solve(s)
  const original=next(s).task.signal
  solve(s)
  solve(s)
  s=restore(s)
  assert.equal(s.study.part,2)
  assert.ok(!Relay.study(s,'bad').passed)
  s=restore(s)
  assert.equal(s.study.part,0)
  assert.equal(s.study.trial,1)
  assert.equal(s.study.attempt,1)
  assert.notEqual(next(s).task.signal,original)
  assert.ok(!Relay.ready(s))
})

test('84 trial tasks have compact prompts, valid answer formats and alternate cases', () => {
  assert.equal(Trials.total,21)
  for(let i=0;i<21;i++)for(let n=0;n<120;n++){
    const tasks=Trials.build(i,n)
    assert.equal(tasks.length,4)
    assert.notEqual(tasks[0].signal,Trials.build(i,n+1)[0].signal)
    for (const task of tasks) {
      assert.ok(task.prompt.split(/\s+/).length<=16,task.prompt)
      assert.ok(task.signal && task.result)
      if (typeof task.answer==='string')assert.match(task.answer,/^\d{1,8}$/)
      else {
        const a=task.answer
        assert.equal(a.choices.length,new Set(a.choices).size)
        assert.ok(School.correct(a,a.correct))
      }
    }
  }
})

test('independent domain calculations verify generated arithmetic across 120 seeds', () => {
  const pow=(a,b,p)=>Number(BigInt(a)**BigInt(b)%BigInt(p))
  for(let n=0;n<120;n++){
    const tasks=i=>Trials.build(i,n)
    const values=i=>tasks(i).map(t=>Number(t.answer))
    const [m,p,k,q]=numbers(tasks(1)[0].signal)
    assert.equal(values(1)[2]%p,m)
    assert.equal(values(1)[2]%q,k)
    const [a]=numbers(tasks(3)[0].signal)
    assert.equal(values(3)[1],(2*a)^0x11b)
    assert.equal(values(3)[2],(2*a)^0x11b^a)
    const [c,d,N]=numbers(tasks(6)[2].signal)
    const e=numbers(tasks(6)[1].signal)[1]
    assert.equal(e*d%values(6)[0],1)
    assert.equal(values(6)[2],pow(c,d,N))
    const [A,B,secret]=numbers(tasks(7)[1].signal)
    assert.equal(A,pow(2,secret,23))
    assert.equal(values(7)[1],pow(B,secret,23))
    const [x,y]=numbers(tasks(8)[0].signal).slice(-2)
    const [s,u,v]=values(8)
    for(const [x0,y0] of [[x,y],[u,v]])assert.equal(y0**2%17,(x0**3+2*x0+2)%17)
    assert.equal(2*y*s%17,(3*x*x+2)%17)
    assert.equal((s*x+17*20-s*u)%17,(y+v)%17)
    const [slope,intercept]=values(14)
    const [f1,,f3]=numbers(tasks(14)[0].signal).slice(-3)
    assert.equal((slope+intercept)%17,f1)
    assert.equal((3*slope+intercept)%17,f3)
    const [R,Y,challenge]=numbers(tasks(19)[1].signal)
    const [lhs,rhs]=values(19)
    assert.equal(lhs,rhs)
    assert.equal(lhs,R*pow(Y,challenge,23)%23)
  }
})

test('the practical exam checks all 27 ticket policies using Web Crypto', async () => {
  const {webcrypto}=require('node:crypto')
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(let k=0;k<3;k++){
    const policy=[i,j,k]
    const data=await Dispatch.run(policy,webcrypto)
    assert.ok(data.live)
    assert.match(data.sample,/^[0-9a-f]{32,}$/)
    assert.equal(data.nonce.length,24)
    assert.deepEqual(data.tests,(await Dispatch.run(policy,null)).tests)
    assert.equal(data.tests.every(Boolean), School.correct(Dispatch.task.answer,policy))
  }
})

test('later trials revisit missed skills with a different case and preserve the prior pass', () => {
  let s=Relay.load({study:{seed:978,learned:School.all,passed:School.all}})
  for(let i=0;i<4;i++)solve(s)
  assert.equal(next(s).index,1)
  assert.equal(Relay.study(s,'wrong').passed,false)
  const original=next(s).task.signal
  passArea(s)
  explore(s)
  assert.ok(Relay.decide(s,0))
  s=restore(s)
  for(let i=0;i<12;i++)solve(s)
  assert.equal(s.study.trial,6)
  const q=next(s)
  assert.ok(q.retest)
  assert.equal(q.index,1)
  assert.notEqual(q.task.signal,original)
  solve(s)
  assert.ok(!Relay.study(s,'wrong').passed)
  s=restore(s)
  assert.equal(next(s).part,0)
  assert.notEqual(next(s).task.signal,q.task.signal)
  for(let i=0;i<4;i++)solve(s)
  assert.equal(next(s).phase,'seal')
  assert.equal(s.study.trial,6)
  assert.deepEqual(s.study.retakes,{})
})

test('a miss in the last district gets a second independent case before the exam', () => {
  const r=School.load({seed:13,learned:School.all,passed:School.all,seals:6,trial:20})
  const advance=()=>{
    const q=School.question(r,6)
    assert.ok(School.submit(r,6,q.task.answer.correct ?? q.task.answer).passed)
  }
  assert.ok(!School.submit(r,6,'wrong').passed)
  const caseOne=School.question(r,6)
  for(let i=0;i<4;i++)advance()
  const caseTwo=School.question(r,6)
  assert.ok(caseTwo.retest)
  assert.notEqual(caseOne.task.signal,caseTwo.task.signal)
  for(let i=0;i<4;i++)advance()
  assert.equal(School.question(r,6).phase,'final')
})
