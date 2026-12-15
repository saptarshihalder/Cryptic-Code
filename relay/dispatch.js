globalThis.Dispatch = (() => {
  const settings = [
    ['Passenger name', 'Readable header', 'Sealed payload', 'Leave it out'],
    ['Tram route', 'Sealed payload', 'Unchecked header', 'Authenticated header'],
    ['Ticket ID', 'Remember after verification', 'Never remember', 'Reserve before verification']
  ]
  const task = {
    signal: 'One last ride',
    prompt: 'Deliver Maela’s name privately, once. Keep the route readable and reject edits without blocking valid tickets.',
    answer: { type:'dispatch', correct:[1,2,0] },
    result: 'AES-GCM protects the payload. Associated data authenticates the visible route and ID. Recording IDs after verification rejects duplicates and keeps an invalid packet from burning a valid ticket.'
  }
  const bytes = text => new TextEncoder().encode(text)
  const hex = data => Array.from(new Uint8Array(data),b=>b.toString(16).padStart(2,'0')).join('')
  async function run(policy, engine=globalThis.crypto) {
    const [nameMode,routeMode,ledger]=policy
    const route='Brine Gate', passenger='Maela', id=7
    const header=routeMode===0?'':route
    const payload=JSON.stringify([nameMode===1?passenger:'',routeMode===0?route:''])
    const aad=stop=>bytes(JSON.stringify([id,routeMode===2?stop:'',nameMode===0?passenger:'']))
    const api=engine?.subtle
    if(!api) return {live:false,tests:[nameMode===1,routeMode===2,ledger!==2,ledger===0],sample:''}
    const params={name:'ECDH',namedCurve:'P-256'}
    const create=()=>api.generateKey(params,false,['deriveBits'])
    const [sender,receiver]=await Promise.all([create(),create()])
    const salt=engine.getRandomValues(new Uint8Array(32))
    async function derive(local,peer,operation) {
      const secret=await api.deriveBits({name:'ECDH',public:peer.publicKey},local.privateKey,256)
      const base=await api.importKey('raw',secret,'HKDF',false,['deriveKey'])
      return api.deriveKey({name:'HKDF',salt,hash:'SHA-256',info:bytes('Cairnrelay/Ticket/v1/sender-receiver')},
        base,{name:'AES-GCM',length:256},false,[operation])
    }
    const [outgoing,incoming]=await Promise.all([derive(sender,receiver,'encrypt'),derive(receiver,sender,'decrypt')])
    const iv=engine.getRandomValues(new Uint8Array(12))
    const cipher=stop=>({name:'AES-GCM',iv,additionalData:aad(stop),tagLength:128})
    const ticket=await api.encrypt(cipher(header),outgoing,bytes(payload))
    async function open(stop,data) {
      try {
        const clear=await api.decrypt(cipher(stop),incoming,data)
        return JSON.parse(new TextDecoder().decode(clear))
      } catch(error) {
        if(error.name==='OperationError')return null
        throw error
      }
    }
    const seen=new Set()
    async function deliver(data) {
      if(seen.has(id))return false
      if(ledger===2)seen.add(id)
      const verified=await open(header,data)
      if(verified && ledger===0)seen.add(id)
      return !!verified
    }
    const valid=await open(header,ticket)
    if(!valid) throw Error('The two endpoints did not agree on a ticket key.')
    const edited=await open('Cinder Court',ticket)
    const damaged=new Uint8Array(ticket.slice(0))
    damaged[0]^=1
    const discarded=!(await deliver(damaged))
    const accepted=await deliver(ticket)
    const replay=await deliver(ticket)
    return {
      live:true, sample:hex(ticket), nonce:hex(iv),
      tests:[nameMode===1 && valid[0]===passenger,header===route && !edited,discarded && accepted,accepted && !replay]
    }
  }
  function view(exam) {
    return '<div class="seal-banner dispatch-banner"><small>'+(exam?'Final case · 4 / 4':'Workshop experiment')+'</small><h3>'+task.signal+'</h3>'+
      '<div class="wire"><i class="gem"></i></div></div><p class="question">'+task.prompt+'</p><div class="policies">'+
      settings.map(([label,...options])=>'<label>'+label+'<select data-policy><option value="">Choose…</option>'+
        options.map((item,i)=>'<option value="'+i+'">'+item+'</option>').join('')+'</select></label>').join('')+
      '</div><button id="transmit" class="primary full" disabled>Send test ticket</button><div id="report" role="status"></div>'+
      '<details class="explanation"><summary>Inside the relay</summary><p>Two endpoints on this device trust each other’s public keys. They agree on a secret with P-256 ECDH and derive a one-way AES-GCM key with HKDF-SHA-256. Each run uses a new key and nonce.</p>'+
      '<p>The receiver tries a damaged copy, the genuine ticket and a repeat, in that order. A separate check changes the route. No ticket leaves your device.</p></details>'+
      (exam?'':'<button class="secondary full" data-view="workshop">Back to workshop</button>')
  }
  function report(data) {
    const lines=['Name arrived privately','Route readable and authenticated','Genuine ticket survived a damaged copy','Duplicate rejected after delivery']
    return '<div class="checks">'+lines.map((l,i)=>'<div class="'+(data.tests[i]?'ok':'bad')+'">'+(data.tests[i]?'✓ ':'× ')+l+'</div>').join('')+'</div>'+
      (data.live?'<details><summary>AES-GCM ticket</summary><small>Nonce</small><code>'+data.nonce+'</code><small>Ciphertext and tag</small><code>'+data.sample+'</code></details>':
       '<small>Simulated check. Web Crypto is unavailable in this browser context.</small>')
  }
  function bind(host,finish) {
    const go=host.querySelector('#transmit')
    const fields=[...host.querySelectorAll('[data-policy]')]
    const output=host.querySelector('#report')
    const banner=host.querySelector('.dispatch-banner')
    for (const field of fields)field.onchange=()=>{
      go.disabled=fields.some(el=>el.value==='')
      output.replaceChildren()
      banner.classList.remove('sent')
    }
    go.onclick=async()=>{
      if(go.disabled)return
      const policy=fields.map(el=>Number(el.value))
      go.disabled=true
      fields.forEach(el=>el.disabled=true)
      banner.classList.add('sent')
      go.textContent='Checking delivery…'
      try {
        const [data]=await Promise.all([run(policy),new Promise(resolve=>setTimeout(resolve,document.body.classList.contains('still')?0:640))])
        if(!go.isConnected || !go.closest('dialog').open)return
        const passed=data.tests.every(Boolean)
        const correct=task.answer.correct.every((val,i)=>val===policy[i])
        if(passed!==correct) throw Error('Unexpected test result')
        if(finish)return finish(policy,report(data))
        output.innerHTML=report(data)+(passed?'<p>Ticket delivered. Maela can board.</p>':'<p>Adjust the failed checks and send another ticket.</p>')
        output.scrollIntoView({block:'nearest'})
      } catch {
        output.textContent='The local test could not run. Reload the page and try again in a current browser.'
      } finally {
        go.textContent='Send again'
        go.disabled=false
        fields.forEach(el=>el.disabled=false)
        banner.classList.remove('sent')
      }
    }
  }
  return {task,run,view,bind}
})()
