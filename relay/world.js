window.createWorld = ({ state: s, show, effects, save, toast, icon, update, submit, study, format }) => {
  const $ = id => document.getElementById(id)
  const camera = $('camera'), stage = document.querySelector('.stage')
  const hero = $('hero'), familiar = $('familiar'), steps = $('steps'), loot = $('loot')
  const vista = camera.querySelector('.vista')
  const cast = [
    [0,15,60,44],[60,15,60,44],[120,15,60,44],[180,15,60,44],
    [0,79,60,44],[60,79,60,44],[120,79,60,44],[180,79,60,44],
    [8,143,43,46],[68,143,43,46],[128,143,43,46],[188,143,43,46]
  ]
  const props = [
    [8,22,32,23],[56,16,32,29],[108,11,25,20],
    [8,68,33,25],[62,56,21,35],[101,58,39,35],[108,36,25,20]
  ]
  const memories = [
    ['A tram bell at midnight.', 'Two tickets. Only one passenger.', 'A child’s voice. “Mum? Wait!”'],
    ['A light beneath the floor.', 'Seventeen bowls at supper.', 'A delivery marked for an empty ward.'],
    ['A lock with seven keys.', 'A signature shared by strangers.', 'Your name pressed into the seal.'],
    ['A cup still in its saucer.', 'An old recording in your voice.', 'Your approval on the missing list.'],
    ['A shadow on the stairs.', 'A name whispered behind the lamp.', 'A witness who wants to speak.'],
    ['Two taps in the rain.', 'A third knock rings out.', '“Keep the platform lights on.”'],
    ['A folded tram ticket.', 'The first light of day.', 'One transmission left.']
  ]
  const introductions = [
    'My mother left a message in that crystal. Can you read it?',
    'Seventeen beds. The register says zero. Let’s check the delivery.',
    'Someone shared a signing key. Whose name is on the seal?',
    'I found a recording in the stacks. That’s your voice.',
    'Can we prove what happened without naming the witness?',
    'Three knocks in the static. Can you bring her voice back?',
    'One gate left. Get this message through safely.'
  ]
  const relic = ['Tram ticket','Copper coil','Court seal','Query log','Witness lamp','Voice reel','Dispatch key']
  const locations = { chest: 71 / 640, rune: 325 / 640, friend: 422 / 640, gate: 567 / 640 }
  const layouts = [
    [[.25,.115],[.42,.236],[.59,.355],[.74,.204],[.86,.09]],
    [[.16,.14],[.32,.28],[.47,.16],[.63,.27],[.79,.38]],
    [[.21,.3],[.37,.16],[.52,.075],[.66,.21],[.82,.32]],
    [[.19,.09],[.36,.24],[.52,.365],[.685,.24],[.81,.085]],
    [[.14,.335],[.31,.19],[.47,.30],[.64,.18],[.79,.09]],
    [[.16,.12],[.335,.27],[.51,.125],[.675,.26],[.82,.13]],
    [[.18,.325],[.34,.21],[.5,.08],[.66,.21],[.82,.325]]
  ]
  const faceIndex = [8,9,10,0,11,-1,8]
  const count = () => [1,2,4].filter(mask => s.shards & mask).length
  const paused = () => document.querySelector('dialog[open]') !== null
  const reduced = () => document.body.classList.contains('still')
  const clamp = (v,lo,hi) => Math.max(lo,Math.min(hi,v))
  const pct = x => (100*x)+'%'
  const chime = notes => { effects.prime(); effects.chime(notes) }
  let area = -1, echo = false, actor = -1, target, crossing, objective, nextLoot, size, speech
  let x = 0, y = 0, facing = 1, vy = 0, grounded = true, standing = -1
  let walk = 0, elapsed = 0, last = 0, glide, grace = 0, platforms = [], first = true
  let lastPan, wings
  const keys = new Set()

  function sprite(el, frame, object=false) {
    const [sx,sy,w,h] = (object ? props : cast)[frame]
    const width = object ? 144 : 240
    const height = object ? 96 : 192
    el.style.aspectRatio = w+'/'+h
    el.style.backgroundSize = pct(width/w)+' '+pct(height/h)
    el.style.backgroundPosition = pct(sx/(width-w))+' '+pct(sy/(height-h))
  }

  sprite($('rune').firstElementChild,3,true)
  sprite($('rune').children[1],4,true)
  for (const key of Object.keys(locations)) {
    const el=$(key)
    el.onclick = () => visit(key)
  }

  function resize() {
    size = { width: camera.offsetWidth, height: camera.offsetHeight, screen: stage.offsetWidth }
    draw(true)
  }
  new ResizeObserver(resize).observe(stage)
  function flash(el = $('curtain')) {
    if (reduced()) return
    el.animate([{opacity:.65},{opacity:0}], { duration:470, easing:'ease-out' })
  }
  function particles(xx,yy,tint='#ffe697',n=18) {
    if (reduced()) return
    for (let i=0;i<n;i++) {
      const dot = document.createElement('i')
      const angle = i/n * Math.PI*2
      const dist = 22+Math.random()*80
      dot.style.cssText = 'left:'+pct(xx)+';bottom:calc(var(--floor) + '+pct(yy)+');color:'+tint
      $('dust').append(dot)
      dot.animate([{transform:'translate(0,0)'},{opacity:0,transform:'translate('+Math.cos(angle)*dist+'px,'+(Math.sin(angle)*dist-24)+'px)'}],
        { duration: 560+Math.random()*320, easing:'ease-out' }).onfinish = () => dot.remove()
    }
  }
  function region(i) {
    area = i
    if (!first) {
      flash()
      stage.animate([{opacity:.18},{opacity:1}], {duration:reduced()?0:450})
    }
    first = false
    clearMotion()
    x = stage.offsetWidth < stage.offsetHeight ? .4 : .44
    facing = 1
    echo = false
    crossing = null
    $('bridge')?.remove()
    stage.classList.remove('echo','crossing')
    stage.style.setProperty('--door',pct(locations.gate))
    stage.style.setProperty('--floor',pct(1 - 235 / 336))
    for (const layer of ['sky', 'echo', 'ground']) {
      const url = new URL('./relay/pixel/' + layer + '-' + i + '.png', document.baseURI)
      vista.style.setProperty('--' + layer, 'url("' + url.href + '")')
    }
    for(const [id,v] of Object.entries(locations)) $(id).style.left=pct(v)
    const friend=$('friend').firstElementChild
    friend.className=faceIndex[i]===-1?'object':'actor'
    friend.classList.toggle('operator', faceIndex[i]===0)
    if (faceIndex[i]===-1) sprite(friend,2,true)
    else sprite(friend,faceIndex[i])
    $('friend').setAttribute('aria-label','Talk to '+cairnStory[i].speaker)
    steps.replaceChildren()
    loot.replaceChildren()
    nextLoot=elapsed+15
    setPhase(false)
    sync()
    resize()
  }

  function clearMotion() {
    keys.clear()
    glide = target = null
    standing = -1
    y = vy = 0
    grounded = true
  }

  function setLine(person, msg, verb, extra='', action=()=>visit('rune')) {
    const key = [area,person,msg,verb,extra].join('/')
    objective=action
    if (speech===key) return
    speech=key
    $('speaker').textContent=person
    $('line').textContent=msg
    $('progress').textContent=extra
    $('answer').innerHTML=verb+icon('arrow-right')
    $('portrait').style.setProperty('--pos', person==='Veybit'?'100% 100%':(area===6?0:area%3)*50+'% '+(area>2&&area<6?100:0)+'%')
  }
  function guide() {
    if(crossing) return
    const person=cairnStory[area].speaker
    const next=School.milestone(s.study,area)
    const recovered=count()
    const seal=next?.phase==='seal'
    const lab=next?.phase==='trial'
    const final=next?.phase==='final'||next?.phase==='capstone'
    const start=!s.study.learned.includes(School.units[area][0].ids[0]) && !s.study.drill
    const stepsLeft=3-recovered
    let marker='rune'
    if(echo && stepsLeft) {
      marker=''
      setLine('Veybit','Jump to the winged keys. Each one holds a memory.', 'Find key',recovered+' / 3', follow)
    } else if(s.ending) {
      marker='gate'
      setLine(person,cairnEndings[s.ending].name,'Epilogue','',()=>show('ending'))
    } else if(!stepsLeft && !s.opened) {
      marker='chest'
      setLine('Veybit','All three memories fit the lock. Let’s open the chest.', 'Open chest','',()=>visit('chest'))
    } else if(!s.opened && (!next || lab || seal || final || s.study.drill==='shift' || s.solved>0 && s.solved%3===0 && s.gems)) {
      marker='phase'
      setLine('Veybit','The past is showing through. Use Echo sight to find the hidden keys.', 'Echo sight',recovered+' / 3',()=>setPhase(true))
    } else if(Relay.ready(s)) {
      marker='gate'
      setLine(person,'The gate is open. We have a choice to make.', 'Enter gate','',()=>visit('gate'))
    } else if(seal) {
      marker='gate'
      setLine(person,'The last lock needs your design. '+Seals.titles[next.index]+'.','Solve lock','',()=>visit('gate'))
    } else if(next) {
      if(lab||final) marker='friend'
      const label = lab ? Trials.names[next.index].title : study.names[next.id]
      const message = start ? introductions[area] : lab ? (next.retest?'Recall · Trial ':'Trial ')+(next.index+1)+' · '+label :
        final ? 'Final review · '+label : (next.phase==='check'?'Prove your skill':'Follow the signal')+' · '+label
      setLine(person,message,lab?'Take trial':final?'Continue':start?'Inspect crystal':'Decode',
        lab ? (next.part+1)+' / 4':final ? (s.study.final+1)+' / 14':'',()=>visit(marker))
    }
    $('phase').hidden = area === 0 && !echo && start && !s.shards && marker !== 'phase'
    const badge=document.querySelector('.quest')
    badge.hidden = !marker||marker==='phase'
    if(!badge.hidden && $(marker)!==badge.parentElement) $(marker).append(badge)
    $('friend').classList.toggle('active',marker==='friend')
    $('phase').classList.toggle('wanted',marker==='phase')
  }
  function sync() {
    const ready = Relay.ready(s)||!!s.ending
    stage.classList.toggle('ready',ready)
    sprite($('chest').firstElementChild,s.opened?1:0,true)
    $('chest').classList.toggle('opened',s.opened)
    $('chest').classList.toggle('unlocked',s.shards===7&&!s.opened)
    guide()
    syncLoot()
  }
  function setPhase(value) {
    if(crossing) return
    if(value!==echo) {
      flash()
      chime(value ? [392,523,784]:[784,523,392])
    }
    clearMotion()
    echo=value
    stage.classList.toggle('echo',echo)
    $('phase').setAttribute('aria-pressed',echo)
    $('phase').innerHTML=icon(echo?'sun':'moon-star')+'<span>'+(echo?'Return':'Echo sight')+'</span><kbd>Q</kbd>'
    steps.replaceChildren()
    platforms=[]
    if(echo) {
      platforms=layouts[area].map(([pos,h],j)=>({pos,h,shard:j%2?-1:j/2}))
      for(const [j,p] of platforms.entries()) {
        const btn=document.createElement('button')
        btn.className='stone'
        btn.style.left=pct(p.pos)
        btn.style.bottom='calc(var(--floor) + '+pct(p.h)+')'
        const memory=p.shard>=0 && !(s.shards & (1<<p.shard))
        btn.setAttribute('aria-label',memory?'Recover memory '+(p.shard+1):'Jump to step '+(j+1))
        if(memory) {
          btn.innerHTML='<i class="object"></i>'
          sprite(btn.firstElementChild,5,true)
        }
        btn.onclick=()=>navigate(j)
        steps.append(btn)
      }
    }
    $('path-count').textContent=count()+' / 3 memories'
    guide()
  }
  function follow() {
    const j=platforms.findIndex(p=>p.shard>=0 && !(s.shards & (1<<p.shard)))
    if(j!==-1) navigate(j)
    else setPhase(false)
  }
  function navigate(j) {
    if(!echo||!platforms[j])return
    target={j,x:platforms[j].pos}
    effects.prime()
  }
  function visit(id) {
    if(crossing||paused())return
    effects.prime()
    if(echo) setPhase(false)
    const position=locations[id]
    const dest=id==='gate'?position:position+(position>=x?-.078:.078)
    target={x:clamp(dest,.04,.96),id}
    if(Math.abs(x-position)<.095&&grounded) arrive()
  }
  function arrive() {
    const id=target?.id
    target=null
    if(!id)return
    facing = locations[id]>=x?1:-1
    if(id==='chest'){
      if(s.opened) return show('relic')
      if(s.shards!==7) return show('chest')
      const bonus=Relay.open(s)
      particles(x,.1)
      chime([523,659,784,1047,1318])
      sync()
      save()
      show('relic')
      $('relic-bonus').textContent='+'+format(bonus)+' bits'
    } else if(id==='gate') {
      if(Relay.ready(s)||s.ending) show('call')
      else if(s.opened && School.milestone(s.study,area)?.phase==='seal') show('lesson')
      else show('gate')
    } else if(id==='friend') {
      const q=School.milestone(s.study,area)
      if(['trial','final','capstone'].includes(q?.phase)) show('lesson')
      else show('friend')
    } else if(id==='rune') {
      if(School.milestone(s.study,area))show('lesson')
      else show('gate')
    }
  }
  function interact() {
    if(paused()||crossing) return
    if(echo) return follow()
    let nearest=Object.keys(locations).sort((a,b)=>Math.abs(locations[a]-x)-Math.abs(locations[b]-x))[0]
    if(Math.abs(locations[nearest]-x)<.1)visit(nearest)
    else objective()
  }
  function jump() {
    if(grounded||grace>0) {
      vy=1.34
      standing=-1
      grace=0
      grounded=false
      chime([370,494])
    }
  }
  function glideTo(tx,ty,j) {
    glide={x,y,tx,ty,j,t:0,duration:reduced() ? .05 : clamp(Math.abs(tx-x)*2.3,.33,.63)}
    facing=tx>x?1:-1
    grounded=false
    standing=-1
  }
  function land(j) {
    standing=j
    grounded=true
    y=platforms[j]?.h||0
    vy=0
    if(!echo||j<0)return
    const p=platforms[j]
    if(p.shard<0)return
    const reward=Relay.recover(s,p.shard)
    if(!reward)return
    const btn=steps.children[j]
    btn.replaceChildren()
    btn.setAttribute('aria-label','Jump to step '+(j+1))
    particles(p.pos,p.h+.045)
    chime([554,659,831,1109])
    toast(memories[area][p.shard]+'  +'+format(reward),'key-round',2900)
    $('path-count').textContent=count()+' / 3 memories'
    save()
    guide()
  }

  function physics(dt) {
    walk=0
    if(glide) {
      const a=glide
      const progress=clamp(a.t+=dt/a.duration,0,1)
      x=a.x+(a.tx-a.x)*progress
      y=a.y+(a.ty-a.y)*progress+Math.sin(Math.PI*progress)*.12
      if(progress===1) {
        glide=null
        land(a.j)
        if(target?.j===a.j)target=null
      }
      return
    }
    if(crossing)return
    if(grounded)grace=.085
    else grace-=dt
    let direction=Number(keys.has('right'))-Number(keys.has('left'))
    let bound=1
    if(target){
      const dx=target.x-x
      direction=Math.sign(dx)
      bound=Math.abs(dx)
      if(target.j!==undefined && grounded) {
        const end=platforms[target.j]
        if(bound<=.225&&end.h-y<.24) return glideTo(end.pos,end.h,target.j)
        const options=platforms.map((p,i)=>({...p,i})).filter(p=>p.h>y+.02&&p.h<=y+.21)
        if(end.h-y>=.21 && options.length) {
          const near=options.sort((a,b)=>Math.abs(a.pos-end.pos)-Math.abs(b.pos-end.pos))[0]
          const dist=near.pos-x
          if(Math.abs(dist)<.23)return glideTo(near.pos,near.h,near.i)
          direction=Math.sign(dist)
          bound=Math.abs(dist)
        }
      } else if(bound<.002&&grounded) {
        arrive()
        return
      }
    }
    if(direction){
      facing=direction
      walk=direction*Math.min(.4*dt,bound)
      x=clamp(x+walk,.033,.967)
    }
    if(grounded&&standing!==-1&&Math.abs(x-platforms[standing].pos)>.065){
      grounded=false
      standing=-1
    }
    if(!grounded){
      const prior=y
      vy-=3.73*dt
      y+=vy*dt
      if(vy<0) {
        const j=platforms.findIndex(p=>Math.abs(p.pos-x)<.066&&prior>=p.h&&y<=p.h)
        if(j!==-1)land(j)
        else if(y<=0)land(-1)
      }
    }
  }
  function draw(force=false){
    if(!size||area<0)return
    const width=size.width
    const offset=clamp(x*width-size.screen*(crossing ? .39 : .266),0,width-size.screen)
    camera.style.transform='translate3d('+(-Math.round(offset))+'px,0,0)'
    const pan = reduced() ? 0 : Math.round((x - .44) * width * .046)
    if (pan !== lastPan) {
      vista.style.setProperty('--pan', pan + 'px')
      lastPan = pan
    }
    const frame=!grounded?7:walk?1+Math.floor(elapsed*13)%6:0
    if(actor!==frame||force) {
      sprite(hero.firstElementChild,frame)
      actor=frame
    }
    hero.style.left=pct(x)
    hero.style.bottom='calc(var(--floor) + '+pct(y)+')'
    hero.style.setProperty('--dir',facing)
    hero.classList.toggle('air',!grounded)
    const wingFrame = reduced() || elapsed % .52 < .33 ? 2 : 6
    if(wings !== wingFrame) {
      sprite(familiar.firstElementChild, wingFrame, true)
      wings = wingFrame
    }
    const buddy=x-facing*Math.min(.063, size.height*.104/width)
    familiar.style.left=pct(clamp(buddy,.025,.975))
    familiar.style.bottom='calc(var(--floor) + '+pct(y*.82)+' + var(--buddy))'
  }

  function syncLoot(){
    if(area<0)return
    const total=Math.min(5,s.gems)
    if(loot.querySelectorAll('.drop').length===total)return
    loot.replaceChildren()
    for(let i=0;i<total;i++) addDrop(.215+i*.143,false,i)
  }
  function addDrop(position,timed,index=0){
    const btn=document.createElement('button')
    btn.className=timed?'packet':'drop'
    btn.setAttribute('aria-label',timed?'Catch a golden packet':'Collect gold gem')
    btn.style.left=pct(position)
    btn.style.bottom='calc(var(--floor) + '+(timed?29:19+Math.sin(index*Math.PI/4)*9)+'%)'
    btn.innerHTML='<i class="crystal"></i>'
    btn.dataset.pos=position
    if(timed)btn.dataset.expiry=elapsed+9
    btn.onclick=()=>{
      const bonus=timed?Relay.catchPacket(s):Relay.collect(s,Date.now())
      btn.remove()
      if(!bonus)return
      chime([659,784,1047])
      particles(position,.24)
      toast('+'+format(bonus)+' bits','gem',850)
      save()
      update()
      syncLoot()
    }
    loot.append(btn)
  }
  function tickLoot() {
    if(crossing||echo)return
    if(area&&elapsed>nextLoot&&!s.gems){
      nextLoot=elapsed+30
      addDrop(.2+Math.random()*.6,true)
    }
    for(const btn of [...loot.children]){
      if(elapsed>Number(btn.dataset.expiry))btn.remove()
      else if(Math.abs(x-Number(btn.dataset.pos))<.047&&y>.065) btn.click()
    }
  }

  const letter = n => String.fromCharCode(65+(n+26)%26)
  function bridge(q) {
    if(!q||!['learn','practice'].includes(q.phase)||!['shift','known-text','vigenere'].includes(q.id))return false
    setPhase(false)
    const code=q.task.signal.trim().split(/\s+/).at(q.id==='known-text'&&q.phase==='learn'?-1:0)
    crossing={q,code,guess:'',miss:0}
    stage.classList.add('crossing')
    flash()
    x=.154
    facing=1
    platforms=Array.from(code,(c,i)=>({pos:.16+.674*(i+1)/code.length,h:.092+.080*Math.sin(Math.PI*(i+1)/code.length)}))
    steps.innerHTML=platforms.map((p,i)=>'<div class="stone" style="left:'+pct(p.pos)+';bottom:calc(var(--floor) + '+pct(p.h)+')"><b>'+code[i]+'</b></div>').join('')
    const panel=document.createElement('section')
    panel.id='bridge'
    panel.innerHTML='<div><small></small><strong></strong><div class="clue" aria-live="polite"></div></div><div class="runes"></div><button aria-label="Leave crossing" class="close">'+icon('x')+'</button>'
    stage.append(panel)
    panel.querySelector('button').onclick=exitBridge
    panel.querySelector('.runes').onclick=e=>{ if(e.target.dataset.letter) step(e.target.dataset.letter) }
    bridgePrompt()
    draw(true)
    return true
  }

  function bridgePrompt() {
    const {q,code,guess,miss}=crossing
    const i=guess.length
    const p=$('bridge')
    const a=code.charCodeAt(i)-65,b=q.task.answer.charCodeAt(i)-65
    const d=(a-b+26)%26
    const guide=q.phase==='learn'||miss>0
    p.querySelector('small').textContent=study.names[q.id]+'  ·  '+(i+1)+' / '+code.length
    p.querySelector('strong').textContent=q.id==='shift'?'Move back '+d+' letters.':q.phase==='learn'?Quick[q.id].join(' '):q.task.prompt.replace('. What was the original word?', '.')
    p.querySelector('.clue').textContent=guide && (q.id==='shift'||miss>0) ?
      Array.from({length:d},(_,k)=>letter(a-k)).join(' → ')+' → '+(miss>=2?letter(b):'?') : code[i]+' → ?'
    const letters=[b,b+1,b-1,b+2].map(letter)
    for(let j=3;j>0;j--){
      const k=Math.floor(Math.random()*(j+1))
      ;[letters[k],letters[j]]=[letters[j],letters[k]]
    }
    if(!miss)p.querySelector('.runes').innerHTML=letters.map(c=>'<button data-letter="'+c+'">'+c+'</button>').join('')
    steps.children[i].classList.add('lit')
  }
  function step(c) {
    if(!crossing||crossing.won)return
    const i=crossing.guess.length
    const answer=crossing.q.task.answer
    const btn=$('bridge').querySelector('[data-letter="'+c+'"]')
    if(!btn)return
    if(answer[i]!==c){
      crossing.miss++
      btn.disabled=true
      chime([262,220])
      bridgePrompt()
      return
    }
    const stone=steps.children[i],p=platforms[i]
    stone.className='stone solved'
    stone.firstChild.textContent=c
    glideTo(p.pos,p.h,i)
    particles(p.pos,p.h,'#84ffeb',11)
    chime([[392,440,494,523,587,659][i]])
    crossing.guess+=c
    crossing.miss=0
    if(crossing.guess!==answer)return bridgePrompt()
    crossing.won=true
    const result=submit(answer)
    const panel=$('bridge')
    panel.querySelector('small').textContent='Crossing complete  ·  +'+format(result.reward)+' bits'
    panel.querySelector('strong').textContent=answer
    panel.querySelector('.clue').textContent=crossing.q.id==='shift'&&crossing.q.phase==='learn'?'A memory path has appeared.':'The next signal is clear.'
    panel.querySelector('.runes').innerHTML='<button class="primary" data-done>Continue '+icon('arrow-right')+'</button>'
    panel.querySelector('[data-done]').onclick=exitBridge
  }

  function exitBridge(){
    if(!crossing)return
    const won=crossing.won
    crossing=null
    $('bridge').remove()
    stage.classList.remove('crossing')
    x=won ? .58 : .416
    setPhase(false)
    sync()
    draw(true)
  }
  function start(key) {
    if(paused()||crossing)return
    effects.prime()
    if(key==='act')return interact()
    target=null
    if(key==='jump')return jump()
    keys.add(key)
  }
  $('answer').onclick=()=>objective()
  $('phase').onclick=()=>setPhase(!echo)
  document.querySelectorAll('[data-move]').forEach(btn=>{
    btn.onpointerdown=e=>{
      btn.setPointerCapture(e.pointerId)
      start(btn.dataset.move)
    }
    btn.onlostpointercapture=btn.onpointercancel=btn.onpointerup=()=>keys.delete(btn.dataset.move)
  })
  camera.addEventListener('click',e=>{
    if(e.target.closest('button')||paused()||crossing)return
    effects.prime()
    const rect=camera.getBoundingClientRect()
    target={x:clamp((e.clientX-rect.left)/rect.width,.033,.967)}
  })
  const bindings={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'jump',KeyW:'jump',ArrowUp:'jump',KeyE:'act'}
  document.addEventListener('keydown',e=>{
    if(paused()||e.altKey||e.ctrlKey||e.metaKey)return
    if(crossing){
      if(e.repeat)return
      if(e.key==='Escape'||(crossing.won&&e.key==='Enter'))exitBridge()
      else if(/^[a-z]$/i.test(e.key))step(e.key.toUpperCase())
      return
    }
    if(e.code==='KeyQ'&&!e.repeat) setPhase(!echo)
    else if(bindings[e.code]){
      e.preventDefault()
      if(!e.repeat)start(bindings[e.code])
    }
  })
  document.addEventListener('keyup',e=>keys.delete(bindings[e.code]))
  window.addEventListener('blur',()=>{keys.clear();target=null})
  function frame(now) {
    const dt=Math.min((now-last)/1000,.045)
    last=now
    if(!paused()&&area!==-1){
      elapsed+=dt
      physics(dt)
      tickLoot()
      draw()
    } else keys.clear()
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
  return { region, sync, bridge, setPhase, count, memories, relic, visit, pause(){ target=null; keys.clear(); exitBridge() } }
}
