window.createEffects = (s) => {
  const core = document.querySelector('#core')
  const stage = document.querySelector('.stage')
  const weather = document.querySelector('#weather')
  const sparks = document.querySelector('#sparks')
  const ctx = weather.getContext('2d')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let sound, width, height, active = true, request, last = 0
  const random = (a, b) => a + Math.random() * (b - a)
  const particles = Array.from({ length: 44 }, (_, i) => ({
    x: Math.random(), y: Math.random(), speed: random(.4, 1), size: random(1, 3), glow: i >= 36
  }))

  function frame(time) {
    request = requestAnimationFrame(frame)
    if (time - last < 32) return
    const dt = Math.min(.1, (time - last) / 1000)
    last = time
    ctx.clearRect(0, 0, width, height)
    const echo=stage.classList.contains('echo')
    const area=Number(stage.dataset.area)
    const night=echo || area===3 || area===5
    for (const p of particles) {
      const t=time*.001
      if (p.glow) {
        if (!night) continue
        const x=width*p.x
        const y=height*p.y*.46
        ctx.fillStyle = '#fff8dc'
        ctx.globalAlpha = .45+.42*Math.sin(t*2+p.x*240)
        ctx.fillRect(x-2,y,5,1)
        ctx.fillRect(x,y-2,1,5)
      } else {
        p.y=(p.y+p.speed*dt*.068)%1
        const x=width*p.x-55*Math.sin(p.y*5)+12*Math.sin(t*1.2+p.speed*13)
        const y=height*(night?1-p.y:p.y)
        const size=Math.round(p.size)
        ctx.globalAlpha=.85*Math.sin(Math.PI*p.y)
        ctx.fillStyle=echo?'#83efff':area===2?'#ffac7e':night?'#fff3bf':p.speed>.8?'#f8e097':'#fdf5ce'
        ctx.fillRect(Math.round(x),Math.round(y),size*2,size)
        if(!night && size>1)ctx.fillRect(Math.round(x)+size,Math.round(y)-size,size,size)
      }
    }
  }

  function refresh() {
    if (request) cancelAnimationFrame(request)
    document.body.classList.toggle('still', !s.motion || reduced.matches)
    ctx.clearRect(0, 0, width, height)
    if (active && !document.hidden && s.motion && !reduced.matches) request = requestAnimationFrame(frame)
  }

  new ResizeObserver(() => {
    width = weather.width = stage.clientWidth
    height = weather.height = stage.clientHeight
  }).observe(stage)
  new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting
    refresh()
  }).observe(stage)
  document.addEventListener('visibilitychange', refresh)
  reduced.addEventListener('change', refresh)
  refresh()

  function prime() {
    if (!s.sound || !window.AudioContext) return
    sound ??= new AudioContext()
    if (sound.state === 'suspended') sound.resume().catch(() => {})
  }

  function chime(notes, volume = .046, duration = .2) {
    if (!s.sound || sound?.state !== 'running') return
    notes.forEach((frequency, i) => {
      const osc = sound.createOscillator()
      const envelope = sound.createGain()
      const time = sound.currentTime + .065 * i
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(frequency, time)
      osc.frequency.exponentialRampToValueAtTime(frequency * 1.03, time + .025)
      envelope.gain.setValueAtTime(0, time)
      envelope.gain.linearRampToValueAtTime(volume, time + .007)
      envelope.gain.exponentialRampToValueAtTime(.0001, time + duration)
      osc.connect(envelope).connect(sound.destination)
      osc.start(time)
      osc.stop(time + duration)
    })
  }

  function burst(label, packet = null) {
    const over = s.until > Date.now()
    chime(packet ? [587, 880, 1175, 1760] : [[440, 523, 659, 784, 880][s.taps % 5] * (over ? 1.5 : 1)], .05, .135)
    if (reduced.matches || !s.motion) return
    const hero = core.getBoundingClientRect()
    const hit = packet ? packet.getBoundingClientRect() : hero
    const box = sparks.getBoundingClientRect()
    const x = hit.x - box.x + hit.width / 2
    const y = hit.y - box.y + hit.height / 2
    const r = hit.width / 2
    for (const a of core.getAnimations()) a.cancel()
    core.animate([{ transform: 'scale(.92)' }, { transform: 'scale(1.045)' }, { transform: 'scale(1)' }],
      { duration: 185, easing: 'ease-out' })
    for (let i = 0; i < (packet ? 24 : 9); i++) {
      const angle = random(0, Math.PI * 2)
      const p = document.createElement('i')
      p.style.left = x + 'px'
      p.style.top = y + 'px'
      if (packet || over) p.style.background = 'var(--gold)'
      sparks.append(p)
      const travel = (length) => 'translate(' + Math.sin(angle) * length + 'px,' + Math.cos(angle) * length + 'px)'
      p.animate([{ transform: travel(.52 * r) }, { transform: travel(r + random(22, 105)), opacity: 0 }],
        { duration: random(300, 600), easing: 'ease-out' }).onfinish = () => p.remove()
    }
    const number = document.createElement('b')
    number.textContent = label
    if (packet || over) number.className = 'gold'
    number.style.left = (packet ? x : x + random(-.64, .64) * r) + 'px'
    number.style.top = y - r * .6 + 'px'
    sparks.append(number)
    number.animate([{ transform: 'translate(-50%, 0) scale(.8)' }, { transform: 'translate(-50%, -24px)', offset: .22 },
      { transform: 'translate(-50%, -90px)', opacity: 0 }], { duration: 825 }).onfinish = () => number.remove()
  }
  return { prime, refresh, burst, chime }
}
