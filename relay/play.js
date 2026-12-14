(() => {
  const $ = selector => document.querySelector(selector)
  const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24">' + window.glyphs[name] + '</svg>'
  document.querySelectorAll('[data-icon]').forEach(el => { el.outerHTML = icon(el.dataset.icon) })
  const game = window.Relay
  const areas = window.cairnStory
  const endings = window.cairnEndings
  const saveKey = 'cryptic-code-relay-v1'
  const stage = $('.stage')
  const shop = $('#shop')
  const core = $('#core')
  const dialog = $('dialog')
  const detail = $('#detail')
  const packet = $('#packet')
  const touch = matchMedia('(pointer: coarse)').matches
  const action = touch ? 'tap' : 'click'
  document.querySelectorAll('.action-word').forEach(el => { el.textContent = el.closest('#instruction') ? (touch ? 'Tap' : 'Click') : action })
  let data, canSave = true
  try { data = JSON.parse(localStorage.getItem(saveKey)) } catch { canSave = false }
  const state = game.load(data)
  const effects = window.createEffects(state)
  const money = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })
  const pad = n => String(n).padStart(2, '0')
  const pos = (i, cols, rows) => (i % cols) * 100 / (cols - 1) + '% ' + Math.floor(i / cols) * 100 / (rows - 1) + '%'
  const sprite = i => '<i class="item" style="--pos:' + pos(i, 4, 3) + '"></i>'
  const facePos = i => pos(i === 6 ? 0 : i, 3, 2)
  const face = i => '<div class="face" style="--pos:' + facePos(i) + '"></div>'
  const hero = i => '<div class="scene ' + (i ? 'other' : '') + '" style="--view:' + pos(Math.max(0, i - 1), 3, 2) + '"></div>'
  let view = 'play', quantity = 1, currentArea = -1, nextPacket = 0, packetEnds = 0
  let toastTimer, autoHold, lastSave = 0, callReady = false
  const rows = []
  const colors = ['#63e7ff', '#c291ff', '#6fffb3', '#ffdb56', '#ff48b2', '#648fff', '#ff9d38', '#ff61a9']
  const skins = [
    ['Ice', 0, '#52f7fc', 'Default', () => true],
    ['Orchid', 81, '#b387ff', 'Visit Mothworks', s => s.furthest >= 1],
    ['Rose', 137, '#ff7da9', 'Reach Cinder Court', s => s.furthest >= 2],
    ['Jade', -45, '#62ff99', 'Reach Ash Registry', s => s.furthest >= 3],
    ['Amber', 205, '#ffc859', 'Reach Root Relay', s => s.furthest >= 6],
    ['Ember', 180, '#ff8651', 'Find all three endings', s => s.history.length === 3]
  ]
  const badges = [
    ['Codebreaker', 'Pass all 57 skill checks', 11, s => s.study.passed.length, 57],
    ['On the air', 'Earn 100 bits', 8, s => s.earned, 100],
    ['Hands free', 'Buy an automatic upgrade', 1, s => s.automated ? 1 : 0, 1],
    ['Live wire', 'Start 3 overdrives', 3, s => s.bursts, 3],
    ['Last train out', 'Leave Brine Gate', 11, s => s.furthest, 1],
    ['Packet hunter', 'Catch 5 golden packets', 4, s => s.packets, 5],
    ['Full workshop', 'Buy 50 upgrade levels', 2, s => s.buys, 50],
    ['Millionaire', 'Earn a million bits', 5, s => s.earned, 1000000],
    ['Key operator', 'Press the core 1,000 times', 0, s => s.taps, 1000],
    ['First light', 'Reach Root Relay', 6, s => s.furthest, 6],
    ['A night to remember', 'Finish a run', 9, s => s.history.length, 1],
    ['Once more', 'Start a new shift', 10, s => s.loops, 1],
    ['All the ways home', 'Find three endings', 7, s => s.history.length, 3]
  ]
  const chapters = [
    [
      [10, 'The gate’s dead. ' + (touch ? 'Tap' : 'Click') + ' the core to get us 10 bits.'],
      [35, 'Spend 10 on Power Click. Every bit you earn still counts.'],
      [85, 'An Auto Chip keeps collecting while you’re away.'],
      [180, 'Two tram tags, one passenger. Help me read the other tag.']
    ],
    [[800, 'The register says this room is empty. I count seventeen beds.'],
      [1650, 'See a gold packet? Grab it before the signal fades.'],
      [3000, 'The heater’s running. Can you get a name off that order?']],
    [[12000, 'I signed every one of those forms. I thought I had to.'],
      [36000, 'The terminal kept a second copy. Give me another minute.']],
    [[75000, 'I left my cup by this console six years ago. It’s still here.'],
      [260000, 'That voice on the tape is mine. Please play it all the way through.']],
    [[650000, 'Keep your voice down. They can hear us from the stairs.'],
      [1600000, 'She’ll testify if we can keep her daughter’s address private.']],
    [[4500000, 'I caught a knock in the static. Two short taps, then one long.'],
      [12000000, 'Maela says it’s her mother. I’ll clean up the recording.']],
    [[22000000, 'My mother’s voice. All this time I thought she’d left me.'],
      [50000000, 'The tram’s waiting. We have time for one last transmission.']]
  ]

  function format(n, precision = 1) {
    if (n < 10000) return money.format(Math.floor(n))
    const scale = Math.min(5, Math.floor(Math.log10(n) / 3))
    const factor = 10 ** precision
    return (Math.floor(n / 1000 ** scale * factor) / factor) + ['', 'K', 'M', 'B', 'T', 'Q'][scale]
  }

  function text(el, value) {
    if (el.textContent !== value) el.textContent = value
  }

  function save() {
    if (!canSave) return
    try {
      localStorage.setItem(saveKey, JSON.stringify(state))
      lastSave = Date.now()
    } catch {
      canSave = false
      saveLabel()
    }
  }

  function saveLabel() {
    $('#save-state').innerHTML = canSave ? icon('cloud-check') + 'Auto-save on' : icon('cloud-off') + 'Session only'
  }

  function toast(message, name = 'zap', delay = 2100) {
    clearTimeout(toastTimer)
    const el = $('#toast')
    el.innerHTML = icon(name)
    el.append(message)
    el.classList.add('show')
    toastTimer = setTimeout(() => el.classList.remove('show'), delay)
  }

  function soundLabel() {
    const el = $('#sound')
    el.innerHTML = icon(state.sound ? 'volume-2' : 'volume-x')
    el.title = state.sound ? 'Mute sound' : 'Enable sound'
    el.setAttribute('aria-pressed', state.sound)
  }

  function updateArea() {
    const district = state.picks.length
    currentArea = district
    const area = areas[district]
    stage.dataset.area = district
    stage.style.setProperty('--view', pos(Math.max(district - 1, 0), 3, 2))
    $('#number').textContent = 'District ' + pad(district + 1)
    $('#district').textContent = area.name
    $('#speaker').textContent = area.speaker
    $('#portrait').style.setProperty('--pos', facePos(district))
    if (!skins[state.skin][4](state)) state.skin = 0
    stage.style.setProperty('--hue', skins[state.skin][1] + 'deg')
    if (!nextPacket) nextPacket = Date.now() + 8000
  }

  const study = window.createStudy({
    state, detail, icon, show,
    tickKey(index) {
      effects.prime()
      effects.chime([[392,440,494,587,659,784][index % 6]], .034, .11)
    },
    submit(response) {
      const now = Date.now()
      game.tick(state, now)
      const result = game.study(state, response)
      effects.prime()
      effects.chime(result.passed ? [659, 880, 1175] : [330, 262])
      render(now)
      save()
      return result
    }
  })

  function status() {
    const answer = $('#answer')
    const finished = !!state.ending
    const ready = game.ready(state)
    const chapter = chapters[currentArea]
    const mission = chapter.find(([target]) => state.power < target)
    if (ready && !callReady) {
      effects.chime([440,659,880])
      save()
    }
    callReady = ready
    $('.radio').classList.toggle('ready', ready || finished)
    const course = !ready && !finished && state.power >= 10 && !School.complete(state.study, currentArea)
    answer.hidden = !ready && !finished && !course
    answer.dataset.view = course ? 'lesson' : 'call'
    $('.radio').classList.toggle('studying', course)
    if (ready || finished) {
      text($('#line'), finished ? endings[state.ending].name : areas[currentArea].signal)
      text(answer, finished ? 'Epilogue' : 'Answer')
      return
    }
    if (course) {
      const { id, phase } = School.milestone(state.study, currentArea)
      const check = phase === 'recall' || phase === 'check' || phase === 'final' || phase === 'capstone'
      const message = id === 'shift' && phase === 'learn' ? 'I found a cipher on the tag. Can you read it?' :
        (phase === 'recall' ? 'Quick recall' : check ? 'Skill check' : 'Next signal') + ' · ' + study.names[id]
      text($('#line'), message)
      text(answer, check ? 'Take test' : 'Decode')
      const goal = game.goals[currentArea]
      text($('#progress'), format(Math.min(state.power, goal)) + ' / ' + format(goal) + ' bits')
      $('.track div').style.transform = 'scaleX(' + Math.min(1, state.power / goal) + ')'
      return
    }
    const [target, hint] = mission
    let message = hint
    if (currentArea === 0 && target === 35 && state.levels[0]) message = 'There. I can hear you now. Keep going.'
    if (currentArea === 0 && target === 85 && state.levels[1]) message = 'Hear that? Your chip’s pulling bits all by itself.'
    text($('#line'), message)
    const progress = $('#progress')
    text(progress, format(state.power, 2) + ' / ' + format(target) + ' bits')
    $('.track div').style.transform = 'scaleX(' + (state.power / target) + ')'
  }

  function buildShop() {
    game.products.forEach((item, i) => {
      const el = document.createElement('button')
      el.className = 'upgrade'
      el.style.setProperty('--tint', colors[i])
      el.innerHTML = sprite(i) + '<span><span class="item-label"><strong>' + item.name +
        '</strong><span class="level"></span></span><span class="benefit"></span></span><span class="price"></span>'
      shop.append(el)
      rows.push({ el, level: el.querySelector('.level'), benefit: el.querySelector('.benefit'), price: el.querySelector('.price') })
      el.onclick = () => {
        const now = Date.now()
        game.tick(state, now)
        const deal = game.quote(state, i, quantity)
        if (deal.locked) return
        if (game.buy(state, i, quantity)) {
          effects.prime()
          effects.chime([587,880,1175])
          render(now)
          save()
          if (state.buys === deal.units) toast('Upgrade installed. Your progress stays put.', 'check')
        } else if (deal.units) {
          toast('You need ' + format(Math.ceil(deal.cost - state.balance), 2) + ' more bits.', 'gem', 1250)
        }
      }
    })
  }

  function updateShop() {
    let firstLocked = true
    game.products.forEach((item, i) => {
      const row = rows[i]
      const { el, level, benefit, price } = row
      const { units, locked, cost, available } = game.quote(state, i, quantity)
      el.hidden = locked && !firstLocked
      if (el.hidden) return
      if (locked) firstLocked = false
      const mark = [units, cost, available, locked, state.levels[i], action].join()
      if (row.mark === mark) return
      row.mark = mark
      el.classList.toggle('locked', locked)
      el.disabled = locked || !units
      if (available) el.removeAttribute('aria-disabled')
      else el.setAttribute('aria-disabled', 'true')
      level.hidden = locked
      level.textContent = 'Lv. ' + state.levels[i]
      const power = (item.tap || item.idle) * (units || 1)
      const unit = item.tap ? action : 'second'
      benefit.textContent = locked ? 'Unlocks in District ' + pad(item.district)
        : !units ? 'Fully upgraded' : '+' + format(power) + (power === 1 ? ' bit' : ' bits') + ' per ' + unit
      price.innerHTML = locked ? icon('lock-keyhole') : !units ? 'Max' : '<i class="gem"></i>' + format(cost, 2)
      const desc = locked || !units ? benefit.textContent : 'Buy ' + units + ' for ' + money.format(cost) + ' bits. ' + benefit.textContent
      el.title = desc
      el.setAttribute('aria-label', item.name + '. Level ' + state.levels[i] + '. ' + desc)
    })
  }

  function render(now) {
    if (currentArea !== state.picks.length) updateArea()
    const { tap, idle } = game.rates(state, now)
    const boost = state.until > now
    stage.classList.toggle('boost', boost)
    const value = format(state.balance, 2)
    text($('#bits'), value)
    $('#bits').toggleAttribute('data-long', value.length > 3)
    text($('#return b'), format(state.balance))
    text($('#manual'), format(tap))
    text($('#auto'), format(idle))
    $('#instruction').hidden = state.taps > 0
    $('#charge').hidden = !state.taps
    const fill = boost ? (state.until - now) / game.burstTime : state.charge / game.chargeTime
    $('.meter div').style.transform = 'scaleX(' + fill + ')'
    text($('#charge-value'), boost ? '3× · ' + Math.ceil(fill * 10) + 's' : 'Overdrive ' + state.charge + '/' + game.chargeTime)
    status()
    updateShop()
    syncRush()
  }

  const rush = $('#rush')
  const gems = [[20,40], [80,40], [18,60], [82,60], [50,71]]
  function syncRush() {
    const count = state.gems
    rush.hidden = !count
    if (!count) return
    packet.hidden = true
    if (rush.childElementCount === Math.min(count, 5)) return
    rush.replaceChildren()
    for (const [x,y] of gems.slice(0, count)) {
      const gem = document.createElement('button')
      gem.className = 'drop'
      gem.style.left = x + '%'
      gem.style.top = y + '%'
      gem.setAttribute('aria-label', 'Collect gold gem')
      gem.innerHTML = '<i class="gem"></i>'
      gem.onclick = () => {
        const now = Date.now()
        const bonus = game.collect(state, now)
        if (!bonus) return
        effects.prime()
        effects.burst('+' + format(bonus), gem)
        gem.remove()
        if (!state.gems) {
          hidePacket(now)
          effects.chime([587,784,988,1175])
        }
        render(now)
        save()
      }
      rush.append(gem)
    }
  }

  function press() {
    if (dialog.open) return
    const now = Date.now()
    game.tick(state, now)
    const amount = game.tap(state, now)
    effects.burst('+' + format(amount))
    if (state.until === now + game.burstTime) {
      effects.chime([523,659,784,1047])
      toast('Overdrive! Triple ' + action + ' power for 10s.')
    }
    if (state.taps === 10) effects.chime([659,880])
    render(now)
  }

  function stopHold() {
    clearTimeout(autoHold)
    autoHold = null
  }

  function hold() {
    if (autoHold || dialog.open) return
    effects.prime()
    press()
    autoHold = setTimeout(function repeat() {
      press()
      autoHold = setTimeout(repeat, 325)
    }, 400)
  }

  core.addEventListener('pointerdown', event => {
    if (event.button || !event.isPrimary) return
    core.setPointerCapture(event.pointerId)
    hold()
  })
  core.addEventListener('lostpointercapture', stopHold)
  core.addEventListener('pointercancel', stopHold)
  core.addEventListener('pointerup', stopHold)
  core.addEventListener('contextmenu', e => e.preventDefault())
  $('#instruction').onclick = () => { effects.prime(); press(); core.focus({ preventScroll: true }) }
  core.onclick = e => {
    if (e.detail === 0 && !autoHold) { effects.prime(); press() }
  }
  window.addEventListener('blur', stopHold)
  window.addEventListener('keydown', event => {
    if (event.code !== 'Space' || dialog.open || (event.target !== document.body && event.target !== core)) return
    event.preventDefault()
    if (!event.repeat) hold()
  })
  window.addEventListener('keyup', event => { if (event.code === 'Space') stopHold() })
  document.querySelectorAll('[data-qty]').forEach(btn => {
    btn.onclick = () => {
      quantity = btn.dataset.qty === 'max' ? 'max' : Number(btn.dataset.qty)
      document.querySelectorAll('[data-qty]').forEach(other => other.setAttribute('aria-pressed', other === btn))
      updateShop()
    }
  })
  function hidePacket(now) {
    packet.hidden = true
    nextPacket = now + 18000 + Math.random() * 13000
  }
  function updatePacket(now) {
    if (state.gems || !currentArea || dialog.open || document.hidden) return
    if (!packet.hidden && now > packetEnds) hidePacket(now)
    if (packet.hidden && now >= nextPacket) {
      packet.style.left = (Math.random() < .5 ? 13 : 74) + '%'
      packet.style.top = (33 + Math.random() * 22) + '%'
      packetEnds = now + 9000
      packet.hidden = false
    }
  }
  packet.onclick = () => {
    if (packet.hidden) return
    const now = Date.now()
    game.tick(state, now)
    const reward = game.catchPacket(state)
    effects.prime()
    effects.burst('+' + format(reward), packet)
    hidePacket(now)
    render(now)
    toast('Golden packet! +' + format(reward) + ' bits', 'gem')
    save()
  }
  $('#sound').onclick = () => {
    state.sound = !state.sound
    effects.prime()
    effects.chime([523,784])
    soundLabel()
    save()
  }

  const headings = {
    course: ['graduation-cap', 'Cryptography course'], lesson: ['graduation-cap', 'Cipher lab'],
    districts: ['map', 'Districts'], journal: ['book-open', 'Journal'], achievements: ['trophy', 'Achievements'],
    settings: ['settings', 'Settings'], help: ['circle-help', 'How to play'], reset: ['rotate-ccw', 'Erase clicker save?'],
    call: ['radio', 'Incoming call'], next: ['check', 'Signal restored'], ending: ['moon', 'Epilogue'],
    shift: ['refresh-cw', 'Start a new shift?']
  }

  function districtList() {
    return '<div class="route">' + areas.map((area, i) => {
      const cleared = i < currentArea || state.ending
      const current = i === currentArea && !state.ending
      const ids = School.units[i].flatMap(g => g.ids)
      const subtitle = cleared ? 'Signal restored' : current ? ids.filter(id => state.study.passed.includes(id)).length + '/' + ids.length + ' skills checked' : 'Locked'
      return '<div class="stop' + (current ? ' here' : cleared ? '' : ' pending') + '">' + hero(i) +
        '<div><small>District ' + pad(i + 1) + '</small><h3>' + area.name + '</h3><p>' + subtitle + '</p></div>' +
        icon(cleared ? 'circle-check' : current ? 'activity' : 'lock-keyhole') + '</div>'
    }).join('') + '</div>'
  }

  function routeInfo() {
    const trust = state.picks.filter(p => p === 0).length
    return '<div class="facts"><div>Trust<b>' + trust + '</b></div><div>Proof<b>' + (currentArea - trust) +
      '</b></div><div>Shift<b>' + (state.loops + 1) + '</b></div></div>'
  }

  function journal() {
    const found = state.history.map(key => '<details><summary>' + endings[key].name + '</summary><p>' +
      endings[key].text + '</p><p>' + endings[key].after + '</p></details>').join('')
    return routeInfo() + '<p>Two choices for trust and two for proof unlock a third way to end the night.</p>' +
      '<h3>Dispatches</h3>' + areas.slice(0, currentArea + 1).reverse().map((area, j) => {
        const i = currentArea - j
        const outcome = area.options?.[state.picks[i]]
        return '<details' + (!j ? ' open' : '') + '><summary>' + face(i) + area.name + '</summary>' +
          '<p><b>' + area.speaker + '</b> “' + area.line + '”</p>' + (outcome ?
            '<p>' + area.reveal + '</p><p><b>' + outcome.name + '</b></p><p>' + outcome.outcome + '</p>' :
            '<p>' + area.scene + '</p>') + '</details>'
      }).join('') + (found ? '<h3>Endings (' + state.history.length + '/3)</h3>' + found : '') +
      '<h3>From the archive</h3><a class="classic" href="./classic.html">' + sprite(11) +
      '<span><strong>Classic puzzles</strong><small>Original campaign and saves</small></span>' + icon('chevron-right') + '</a>'
  }

  function achievements() {
    const total = badges.filter(([, , , value, target]) => value(state) >= target).length
    return '<div class="facts"><div>Badges<b>' + total + ' / ' + badges.length + '</b></div><div>Total bits<b>' +
      format(state.earned) + '</b></div><div>Core hits<b>' + format(state.taps) + '</b></div></div>' +
      '<div class="badges">' + badges.map(([name, goal, art, value, target]) => {
        const progress = Math.min(target, value(state))
        return '<div class="badge ' + (progress < target ? 'unearned' : '') + '">' + sprite(art) + '<span><strong>' + name +
          '</strong><small>' + goal + '</small></span>' + (progress >= target ? icon('circle-check') :
            '<small>' + format(progress) + '/' + format(target) + '</small>') + '</div>'
      }).join('') + '</div>'
  }

  function settings() {
    const option = (key, name) => '<button class="setting" data-toggle="' + key + '" role="switch" aria-checked="' +
      state[key] + '">' + name + '<i></i></button>'
    return option('sound', 'Sound effects') + option('motion', 'Animation') +
      (matchMedia('(prefers-reduced-motion: reduce)').matches ? '<p>Your device has reduced motion on.</p>' : '') +
      '<h3>Core color</h3><div class="swatches">' + skins.map(([name, , tint, rule, unlocked], i) => {
        const open = unlocked(state)
        return '<button data-skin="' + i + '" style="--color:' + tint + '" aria-label="' + name + '" aria-pressed="' +
          (i === state.skin) + '" title="' + (open ? name : rule) + '"' + (!open ? ' disabled' : '') + '>' +
          (i === state.skin ? icon('check') : !open ? icon('lock-keyhole') : '') + '</button>'
      }).join('') + '</div><p>' + (skins.find(skin => !skin[4](state))?.[3] || 'All colors unlocked') +
      '.</p><h3>Game data</h3><p>' + (canSave ? 'Progress saves automatically in this browser.' :
        'Storage is unavailable. Progress lasts only for this session.') + '</p>' +
      '<button class="menu-row" data-view="help">' + icon('circle-help') + ' How to play</button>' +
      '<a class="menu-row" href="./classic.html">' + icon('cassette-tape') + ' Classic puzzles</a>' +
      '<button class="menu-row danger" data-view="reset">' + icon('rotate-ccw') + ' Reset clicker progress</button>'
  }

  function guide() {
    const sections = [
      ['mouse-pointer-click', 'Collect bits', 'Press the cube or use Space. Hold for slower automatic hits. Every 30 hits, overdrive triples your power for 10 seconds.'],
      ['graduation-cap', 'Decode each signal', 'Three correct answers earn five gold gems. You can collect them anytime by tapping them around the core. You need both the bit target and every skill check to leave a district. The final exam mixes the first ten chapters and a four-step relay case.'],
      ['chevrons-up', 'Build your relay', 'Buy an upgrade by pressing its row. Choose ×1, ×10, or Max for the most levels you can afford. Upgrades list base gains before bonuses. Each item goes up to level 50.'],
      ['clock-3', 'Let it run', 'Automatic upgrades collect bits even when the game is closed, for up to four hours. Your core also gains 15% of base automatic output per hit, rounded to the nearest bit.'],
      ['radio', 'Answer calls', 'Earn enough bits to reach each radio target. Spending never reduces progress. Answer the district call to choose a path and continue. Each trust choice adds 50% of base click power. Each proof choice adds 50% of base automatic income.'],
      ['gem', 'Catch a packet', 'From Mothworks on, watch for floating gold gems. Catch one for 20 normal hits and 12 seconds of automatic income.'],
      ['refresh-cw', 'Work another shift', 'After the last call, you can keep playing or start over with an extra 50% production bonus. Try different choices to find all three endings.']
    ]
    return sections.map(([symbol, title, body]) => '<div class="lesson">' + icon(symbol) + '<div><h3>' + title +
      '</h3><p>' + body + '</p></div></div>').join('')
  }

  const messages = [
    'The register says Mum and I left together. I never got on that tram. The patrol’s coming.',
    'They cut the heat to seventeen beds. This coil can warm them up or trace the order.',
    'I know whose key they used. We can take the records or get me on that tram.',
    'That’s my voice on the tape. I built the search they used to strike people off the register.',
    'The stairs are flooding. I can carry the transcript or hold on to you.',
    'I found the knock. It’s her mother. We have room for one more message.',
    'We can prove what they did. But the register gives away where the survivors live.'
  ]

  function call() {
    const area = areas[currentArea]
    let options
    if (area.options) {
      options = area.options.map((opt, i) =>
        '<button class="option" data-pick="' + i + '"><span>' + opt.name + '<small>' +
        (i === 0 ? 'Trust · +50% base click power' : 'Proof · +50% base automatic income') +
        '</small></span>' + icon('chevron-right') + '</button>').join('')
    } else {
      options = game.endings.map(key => {
        const locked = key === 'witness' && !game.canWitness(state)
        return '<button class="option" data-pick="' + key + '"' + (locked ? ' disabled' : '') + '><span>' +
          endings[key].action + '<small>' + (locked ? 'Requires at least 2 trust and 2 proof.' : endings[key].cost) +
          '</small></span>' + icon(locked ? 'lock-keyhole' : 'chevron-right') + '</button>'
      }).join('')
    }
    return '<div class="caller">' + face(currentArea) + '<div><small>' + area.name + '</small><h3>' +
      area.speaker + '</h3></div></div><p>“' + messages[currentArea] + '”</p>' +
      (area.choice ? '' : routeInfo()) + '<div class="options">' + options + '</div>' +
      '<details class="explanation"><summary>Full transmission</summary><p>“' + area.line + '”</p><p>' +
      area.reveal + '</p>' + (area.choice ? '<p>' + area.choice + '</p>' : '') + '</details>'
  }

  function next() {
    const previous = currentArea - 1
    const result = areas[previous].options[state.picks[previous]]
    return hero(currentArea) + '<h3>' + areas[currentArea].name + '</h3><p>' + result.outcome.split('. ')[0] + '.</p><div class="perk">' +
      (result.kind === 'trust' ? '+50% base click power' : '+50% base automatic income') +
      '</div><button class="primary full" data-view="play">Continue' + icon('arrow-right') + '</button>' +
      '<details class="explanation"><summary>After the call</summary><p>' + result.outcome + '</p></details>'
  }

  function epilogue() {
    const result = endings[state.ending]
    const i = areas.findIndex(area => area.id === result.coda.district)
    const headlines = {
      broadcast: 'Maela finds her mother’s name on the wall. By noon, strangers are copying the survivors’ addresses.',
      silence: 'The survivors get away. At dawn, families gather outside your window, holding photos of the missing.',
      witness: 'The report goes public. The addresses stay sealed. At the hearing, Maela plays her mother’s voice.'
    }
    return hero(6) + '<h3>' + result.name + '</h3><p>' + headlines[state.ending] +
      '</p><div class="perk">57 skills checked · 14 final answers correct</div>' +
      '<details class="explanation"><summary>Read the full ending</summary><p>' + result.text + '</p><p>' +
      result.after + '</p><p>' + result.coda.lines[state.picks[i]] + '</p></details>' +
      '<button class="primary full" data-view="shift">New shift' + icon('refresh-cw') +
      '</button><button class="secondary full" data-view="play">Keep playing</button>'
  }

  function confirmView(reset) {
    return '<p>' + (reset ? 'This will erase all your clicker coursework, upgrades, choices, achievements and endings on this device. Classic puzzle saves stay intact.' :
      'Start at Brine Gate with a permanent ' + (state.loops + 1) * 50 +
      '% production bonus. This resets your bits, upgrades and choices. You keep your skills, achievements, colors and endings. The final exam resets with new questions.') +
      '</p><button class="primary full' + (reset ? ' erase' : '') + '" data-confirm="' +
      (reset ? 'reset' : 'shift') + '">' + (reset ? 'Erase clicker save' : 'Start new shift') +
      '</button><button class="secondary full" data-view="play">Cancel</button>'
  }

  const panels = { course: study.overview, lesson: study.lesson, districts: districtList, journal, achievements, settings, help: guide, call, next, ending: epilogue,
    reset: () => confirmView(true), shift: () => confirmView(false) }

  function show(name) {
    stopHold()
    if (name === 'play') {
      dialog.close()
      if (window.scrollY) window.scrollTo(0, 0)
      return
    }
    if (name === 'call' && state.ending) name = 'ending'
    if (name === 'call' && !game.ready(state)) return
    view = name
    const [symbol, title] = headings[name]
    $('#dialog-title').innerHTML = icon(symbol) + title
    detail.innerHTML = panels[name]()
    study.mount(name)
    detail.scrollTop = 0
    if (!dialog.open) dialog.showModal()
    $('#close').focus({ preventScroll: true })
  }

  document.addEventListener('click', event => {
    const btn = event.target.closest('button')
    if (!btn) return
    const { view: dest, pick, toggle, confirm, skin } = btn.dataset
    if (dest) return show(dest)
    const now = Date.now()
    if (pick !== undefined && view === 'call') {
      game.tick(state, now)
      if (!game.decide(state, currentArea === 6 ? pick : Number(pick))) return
      effects.prime()
      effects.chime([523,659,784,988,1047])
      hidePacket(now)
      render(now)
      save()
      show(state.ending ? 'ending' : 'next')
    } else if (confirm) {
      if (confirm === 'reset') {
        Object.assign(state, game.load(null, now))
        currentArea = -1
        soundLabel()
        effects.refresh()
      } else if (!game.restart(state, now)) return
      shop.scrollTop = 0
      hidePacket(now)
      quantity = 1
      $('[data-qty="1"]').click()
      render(now)
      save()
      show('play')
    } else if (toggle) {
      state[toggle] = !state[toggle]
      btn.setAttribute('aria-checked', state[toggle])
      soundLabel()
      effects.prime()
      effects.chime([523,784])
      effects.refresh()
      save()
    } else if (skin !== undefined && skins[skin][4](state)) {
      state.skin = Number(skin)
      detail.querySelectorAll('[data-skin]').forEach(el => el.setAttribute('aria-pressed', el === btn))
      updateArea()
      save()
    }
  })

  $('#close').onclick = () => dialog.close()
  dialog.onclose = () => { view = 'play'; study.mount(view) }
  dialog.onclick = e => {
    if (e.target !== dialog) return
    const rect = dialog.getBoundingClientRect()
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) dialog.close()
  }
  const updateReturn = () => { $('#return').hidden = $('.readout').getBoundingClientRect().bottom > $('header').offsetHeight }
  window.addEventListener('scroll', updateReturn, { passive: true })
  window.addEventListener('resize', updateReturn)

  let earned = badges.map(([, , , value, target]) => value(state) >= target)
  function celebrate() {
    badges.forEach(([name, , , value, target], i) => {
      const won = value(state) >= target
      if (!earned[i] && won && !dialog.open) toast('Achievement · ' + name, 'trophy')
      earned[i] = won
    })
  }

  function wake() {
    const now = Date.now()
    const away = now - state.time
    const credit = game.tick(state, now)
    render(now)
    if (away > 30000 && credit >= 1) toast('While you were away, your relay earned ' + format(credit) + ' bits.', 'clock-3', 4200)
    save()
  }

  function suspend() {
    stopHold()
    game.tick(state, Date.now())
    save()
  }

  document.addEventListener('visibilitychange', () => document.hidden ? suspend() : wake())
  window.addEventListener('pagehide', suspend)
  window.addEventListener('pageshow', e => { if (e.persisted) wake() })
  buildShop()
  soundLabel()
  saveLabel()
  wake()
  updateReturn()
  setInterval(() => {
    if (document.hidden) return
    const now = Date.now()
    const income = game.tick(state, now)
    if (income || state.until > now || stage.classList.contains('boost')) render(now)
    celebrate()
    updatePacket(now)
    if (now - lastSave > 2000) save()
  }, 125)
})()
