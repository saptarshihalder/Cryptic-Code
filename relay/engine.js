globalThis.Relay = (() => {
  const products = [
    { name: 'Power Click',    tap: 1,      cost: 10,      growth: 1.45 },
    { name: 'Auto Chip',      idle: 1,     cost: 25,      growth: 1.34 },
    { name: 'Relay Bot',      idle: 8,     cost: 120,     growth: 1.36 },
    { name: 'Pulse Booster',  tap: 12,     cost: 360,     growth: 1.48 },
    { name: 'Signal Dish',    idle: 100,   cost: 1600,    growth: 1.38 },
    { name: 'Server Rack',    idle: 850,   cost: 14500,   growth: 1.38, district: 2 },
    { name: 'Fusion Core',    tap: 4200,   cost: 135000,  growth: 1.45, district: 3 },
    { name: 'Quantum Lens',   idle: 72000, cost: 1250000, growth: 1.38, district: 4 }
  ]
  const goals = [180, 3000, 36000, 260000, 1600000, 12000000, 50000000]
  const endings = ['broadcast', 'silence', 'witness']
  const cap = 50
  const chargeTime = 30
  const burstTime = 10000
  const offlineLimit = 4 * 3600
  const limit = 1e15
  const bounded = (n, max = limit) => Number.isFinite(n) ? Math.max(0, Math.min(n, max)) : 0
  const count = (n, max) => Math.floor(bounded(n, max))

  function load(data, now = Date.now()) {
    const saved = data && typeof data === 'object' ? data : {}
    const study = School.load(saved.study)
    const picks = []
    for (const pick of Array.isArray(saved.picks) ? saved.picks : []) {
      if (picks.length === goals.length - 1 || (pick !== 0 && pick !== 1)) break
      if (!School.cleared(study, picks.length)) break
      picks.push(pick)
    }
    const history = endings.filter(key => Array.isArray(saved.history) && saved.history.includes(key))
    const ending = picks.length === 6 && School.cleared(study, 6) && history.includes(saved.ending) ? saved.ending : ''
    const levels = products.map((item, i) => (item.district || 1) <= picks.length + 1 ? count(saved.levels?.[i], cap) : 0)
    return {
      balance: bounded(saved.balance), earned: bounded(saved.earned), power: bounded(saved.power),
      automated: saved.automated === true || levels.some((v, i) => v && products[i].idle),
      solved: count(saved.solved), gems: count(saved.gems, 10000),
      shards: count(saved.shards, 7), opened: saved.opened === true && saved.shards === 7,
      caches: count(saved.caches, 127), study, levels, picks, ending, history, loops: count(saved.loops, 999),
      taps: count(saved.taps), bursts: count(saved.bursts), packets: count(saved.packets),
      buys: count(saved.buys), furthest: Math.max(count(saved.furthest, 6), picks.length),
      charge: count(saved.charge, chargeTime - 1), until: count(saved.until, now + burstTime),
      time: bounded(saved.time, now) || now, sound: saved.sound !== false,
      motion: saved.motion !== false, skin: count(saved.skin, 5)
    }
  }

  function rates(s, now = Date.now()) {
    const trust = s.picks.filter(p => p === 0).length
    const proof = s.picks.length - trust
    const boost = 1 + s.loops * .5
    const auto = products.reduce((v, p, i) => v + (p.idle || 0) * s.levels[i], 0)
    const manual = products.reduce((v, p, i) => v + (p.tap || 0) * s.levels[i], 1)
    const idle = Math.round(auto * (1 + proof * .5) * boost)
    const base = Math.round((manual + auto * .15) * (1 + trust * .5) * boost)
    return { idle, tap: base * (s.until > now ? 3 : 1), base }
  }

  function earn(s, amount) {
    s.balance = bounded(s.balance + amount)
    s.earned = bounded(s.earned + amount)
    s.power = bounded(s.power + amount)
  }

  function tick(s, now) {
    const seconds = bounded((now - s.time) / 1000, offlineLimit)
    s.time = now
    const amount = seconds * rates(s, now).idle
    if (amount) earn(s, amount)
    return amount
  }

  function tap(s, now) {
    const amount = rates(s, now).tap
    earn(s, amount)
    s.taps++
    if (s.until <= now && ++s.charge === chargeTime) {
      s.until = now + burstTime
      s.charge = 0
      s.bursts++
    }
    return amount
  }

  function collect(s, now) {
    if (s.gems <= 0) return 0
    s.gems--
    const { base, idle } = rates(s, now)
    const amount = 4 * base + idle
    earn(s, amount)
    return amount
  }

  function catchPacket(s) {
    const { base, idle } = rates(s)
    const amount = base * 20 + idle * 12
    earn(s, amount)
    s.packets++
    return amount
  }

  function quote(s, i, quantity) {
    const item = products[i]
    const locked = (item.district || 1) > s.picks.length + 1
    let cost = 0
    let units = 0
    const desired = quantity === 'max' ? cap : quantity
    while (units < desired && s.levels[i] + units < cap) {
      const next = Math.ceil(item.cost * item.growth ** (s.levels[i] + units))
      if (quantity === 'max' && units > 0 && next + cost > s.balance) break
      cost += next
      units++
    }
    return { cost, units, locked, available: !locked && units > 0 && cost <= s.balance }
  }

  function buy(s, i, quantity) {
    const offer = quote(s, i, quantity)
    if (!offer.available) return false
    s.balance -= offer.cost
    s.levels[i] += offer.units
    if (products[i].idle) s.automated = true
    s.buys += offer.units
    return true
  }

  function recover(s, index) {
    if (![0,1,2].includes(index) || s.shards & (1 << index)) return 0
    s.shards |= 1 << index
    const amount = Math.ceil(goals[s.picks.length] / 6)
    earn(s, amount)
    return amount
  }

  function open(s) {
    if (s.shards !== 7 || s.opened) return 0
    s.opened = true
    s.caches |= 1 << s.picks.length
    const amount = Math.ceil(goals[s.picks.length] / 2)
    earn(s, amount)
    return amount
  }

  const ready = s => !s.ending && s.opened && School.complete(s.study, s.picks.length)

  function study(s, response) {
    const district = s.picks.length
    const result = School.submit(s.study, district, response)
    if (!result?.passed) return result
    s.solved++
    if (s.solved % 3 === 0) s.gems += 5
    const reward = Math.ceil(goals[district] / (result.phase === 'check' ? 40 : 80))
    earn(s, reward)
    return { ...result, reward }
  }
  const canWitness = s => s.picks.filter(v => v === 0).length >= 2 && s.picks.filter(v => v === 1).length >= 2
  function decide(s, choice) {
    if (!ready(s)) return false
    if (s.picks.length === goals.length - 1) {
      if (!endings.includes(choice) || (choice === 'witness' && !canWitness(s))) return false
      s.ending = choice
      if (!s.history.includes(choice)) s.history.push(choice)
    } else {
      if (choice !== 0 && choice !== 1) return false
      s.picks.push(choice)
      s.furthest = Math.max(s.furthest, s.picks.length)
      s.power = 0
      s.opened = false
      s.shards = 0
    }
    return true
  }

  function restart(s, now) {
    if (!s.ending) return false
    School.replay(s.study)
    Object.assign(s, {
      levels: products.map(() => 0), power: 0, balance: 0, picks: [], ending: '',
      shards: 0, opened: false, gems: 0, solved: 0, until: 0, charge: 0, time: now, loops: Math.min(s.loops + 1, 999)
    })
    return true
  }

  return { products, goals, endings, cap, chargeTime, burstTime, offlineLimit,
    load, rates, tick, tap, collect, open, recover, catchPacket, quote, buy, ready, canWitness, decide, restart, study }
})()
