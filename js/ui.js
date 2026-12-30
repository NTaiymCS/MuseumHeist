const main=document.querySelector('main'), modal=document.querySelector('dialog')
const statusLine=document.querySelector('#status')
let g=Game.resume(),audio,muted=true
const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const button=(label,action)=>`<button type="button" data-action="${action}">${label}</button>`
const choices=items=>items.map(x=>`<option>${x}</option>`).join('')
function sound(){
 if(muted)return
 try{
 audio??=new AudioContext()
 const osc=audio.createOscillator(),gain=audio.createGain()
 osc.frequency.value=480
 gain.gain.setValueAtTime(.06,audio.currentTime)
 gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.17)
 osc.connect(gain).connect(audio.destination);osc.start();osc.stop(audio.currentTime+.18)
 }catch{muted=true;document.querySelector('#sound').textContent='Audio unavailable'}
}
function persist(){statusLine.textContent=Game.save(g)?'Saved locally':'Save unavailable • keep this tab open'}
function popup(title,body){
 modal.innerHTML=`<div class="bar"><h2 id="title">${title}</h2>${button('Close','close')}</div>${body}<p role="alert"></p>`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
 modal.querySelector('input,textarea,button[data-action="close"]').focus()
}
function home(){
 main.innerHTML=`<section class="opening"><div><small>Case files &nbsp; / &nbsp; 0214</small><h1>Museum<br><em>Heist</em></h1>
 <p>An island drawn overnight. An invitation delivered 87 years late.</p>
 <form id="start"><label>Investigator name<input required name="player" maxlength="30" autocomplete="off"></label>
 <label>Investigation<select name="level"><option value="random">Surprise me</option><option value="island">The Cartographer’s Lie</option><option value="ball">The Last Invitation</option></select></label>
 <label>Difficulty<select name="difficulty">${choices(['easy','medium','hard'])}</select></label>
 <details><summary>Timer &amp; reproducible case</summary><label><input type="checkbox" name="timed"> 20-minute lockdown</label><label>Optional seed<input name="seed" maxlength="50" pattern="[a-zA-Z0-9_\\-]+" placeholder="Letters, numbers, _ or -"></label></details>
 <button>Open case file</button><p role="alert"></p></form></div>
 <figure>${art(MHStories[0].rooms[0])}<figcaption>Plate I &nbsp; · &nbsp; Sounding Hall</figcaption></figure></section>`
}
function roster(){
 return '<h3>Seal register</h3>'+g.staff.map(s=>`<div>${s.name} · ${s.tag} seal · ${s.shift} shift</div>`).join('')
}
function journal(){
 return g.files.map((f,i)=>`<p>${i+1}. ${g.solved.includes(i)?'<b>'+f.digit+'</b> — '+f.clue:g.seen.includes(f.spot)?button(f.title,'file'+i):'Unlocated'}</p>`).join('')+
 '<h3>Inventory</h3>'+[g.seen.includes(g.key)?g.opened?'Brass key (used)':'Brass key':'',g.opened?'Counterfoil • Use file numbers 1–5 for vault order.':'',g.seen.includes(g.trace)?'Registry fragment • Match the unknown visitor’s seal AND shift.':''].filter(Boolean).join('<br>')+roster()
}
function render(){
 if(!g)return home()
 persist()
 if(g.end){
 main.innerHTML=`<section class="report"><small>${g.story.title} / Final report</small><h1>${g.end==='expired'?'Lockdown':'Case closed'}</h1>
 <p>${g.end==='expired'?'The vault sealed before recovery.':g.signer.name+(g.story.id==="ball"?" was the unlisted guest. ":" drew the island. ")+"You recovered "+g.artifact.name+' from the '+g.locker+'. '+g.motive.reveal}</p>
 <p>${escapeText(g.options[0])} · ${g.solved.length}/5 files · ${g.hints.reduce((a,b)=>a+b)} hints · ${Math.max(0,Math.floor(((g.finished||g.options[5]+1200000)-g.options[5])/1000))} seconds</p>
 <p>Seed ${g.options[3]}</p>${button('New investigation','new')}</section>`;return
 }
 const room=g.story.rooms[g.room]
 main.innerHTML=`<div class="bar"><small>${escapeText(g.options[0])} / ${g.options[2]} / ${g.solved.length} of 5 solved</small><b id="time"></b>${button('New case','new')}</div>
 <h1>${g.story.title}</h1><div class="layout"><section><nav>${g.story.rooms.map((r,i)=>button((i===g.room?'• ':'')+r.name,'room'+i)).join('')}</nav>
 ${art(room,true)}<p>${room.description} Inspect each object, or open the list.</p>
 <details><summary>Search by object name</summary>${room.objects.map((o,i)=>button(o[1],'spot'+(i+6*g.room))).join('')}</details></section>
 <aside><small>Field journal</small><h2>${g.artifact.name}</h2>${button('Briefing','brief')}${button('Notes','notes')}${button('Search hint','help')}
 ${journal()}${button('Open vault','vault')}<p>Seed ${g.options[3]}</p></aside></div>`
 tick()
}
function documentText(p){
 const d=p.data
 switch(p.type){
 case 'acrostic':return d.lines.map(l=>l.order+' · '+l.mark+' · '+l.text).join('\n')
 case 'cipher':return d.encoded+'\nABCDEFGHIJKLMNOPQRSTUVWXYZ'
 case 'marks':return d.tiles.map(t=>MHPuzzles.glyphs[t.symbol]+' '+t.symbol+' '+t.status).join(' / ')
 case 'sequence':return d.values.join(' · ')+' · ?'
 case 'ledger':return d.records.map(r=>[r.number,r.material,r.stamp,r.copies+' copies'].join(' · ')).join('\n')
 case 'routing':return d.stops.join(' → ')+'\n'+d.weights.map(w=>w.name+' '+w.weight).join(' / ')
 case 'inventory':return 'Opening '+d.initial+' / dispatched '+d.departures+(d.mode>1?' / arrived '+d.arrivals:'')+(d.mode===3?' / quarantined '+d.damaged:'')
 case 'comparison':return 'Original → current\n'+d.rows.map(r=>r.index+' '+r.part+' '+r.original+' → '+r.copy).join('\n')
 }
}
function file(i){
 const f=g.files[i]
 popup(f.title,`<p>${f.instructions}</p><article>${f.interactive?workbench(f,i):documentText(f)}</article>`+(g.solved.includes(i)?`<p>Verified · ${f.answer} / vault digit ${f.digit}</p>${f.clue}`:
 `<form id="answer" data-id="${i}"><label>${f.prompt}<input required maxlength="100" name="answer" autocomplete="off"></label><button>Verify</button></form>
 <p>${f.hints.slice(0,g.hints[i]).join(' ')}</p>${g.hints[i]<3?button('Hint '+(g.hints[i]+1)+'/3','hint'+i):''}`))
}
const objectAt=i=>g.story.rooms[Math.floor(i/6)].objects[i%6]
function inspect(i){
 Game.act(g,'inspect',i);render()
 const [,name,desc]=objectAt(i),n=g.files.findIndex(f=>f.spot===i)
 let result='Only dust. Try another object.'
 if(n>=0)result=button('Examine '+g.files[n].title,'file'+n)
 if(i===g.key)result='A brass key lies under the lining. Added to your inventory.'
 if(i===g.trace)result='You found the authentic registry fragment. Keep it for the vault.'
 if(i===g.secret)result=g.opened?'Counterfoil retrieved.':g.seen.includes(g.key)?button('Use brass key','use'):'A concealed compartment. Find its brass key and return here.'
 popup(name,'<p>'+desc+'</p>'+result)
}
function vault(){
 if(!g.opened||!g.seen.includes(g.trace)||g.solved.length<5)return popup('Vault sealed','Solve five files, recover the registry fragment and unlock the concealed compartment. Search hint can locate missing items.')
 popup('Break the archive seal',`<form id="finish"><label>Five digits in file order<input required name="code" pattern="[0-9]{5}" inputmode="numeric"></label>
 <label>${g.story.id==="ball"?"Unlisted guest":"Map forger"}<select name="person">${choices(g.staff.map(s=>s.name))}</select></label><label>Destination<select name="place">${choices(g.story.lockers)}</select></label><button>Open archive</button></form>${journal()}`)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b||e.detail>1)return
 if(b.id==='sound'){muted=!muted;b.textContent=muted?'Sound off':'Sound on';sound();return}
 const a=b.dataset.action
 if(!a&&b.dataset.spot===undefined)return
 sound()
 if(a==='close')return modal.close()
 if(a==='new')return popup('Replace this case?',button('Start over','reset')+button('Keep case','close'))
 if(a==='reset'){
 try{localStorage.removeItem(Game.slot)}catch{}
 g=null;modal.close();statusLine.textContent='';return home()
 }
 if(!g||g.end)return
 if(b.dataset.spot!==undefined)return inspect(+b.dataset.spot)
 if(a.startsWith("work-"))return manipulate(a)
 const i=Number(a.slice(4))
 if(a.startsWith('room')){g.room=i;render();main.querySelectorAll('nav button')[i].focus()}
 if(a.startsWith('spot'))inspect(i)
 if(a.startsWith('file'))file(i)
 if(a.startsWith('hint')){Game.act(g,'hint',i);persist();file(i)}
 if(a==='brief')popup(g.story.title,'<p>'+(g.story.id==="ball"?"“Admit one — "+escapeText(g.options[0])+".” ":"")+g.story.briefing+'</p><b>'+g.artifact.name+'</b> · '+g.artifact.detail+'<p>Search both rooms for five records, a key, a hidden compartment and a registry fragment. Match the seal and shift to the seal register.</p>')
 if(a==='notes')popup('Field notes','<label>Saved as you type<textarea maxlength="1500">'+escapeText(g.notes)+'</textarea></label>')
 if(a==='use'){Game.act(g,'use',g.secret);inspect(g.secret)}
 if(a==='vault')vault()
 if(a==='help'){
 const next=[g.key,g.trace,...g.files.map(f=>f.spot)].find(n=>!g.seen.includes(n))??(!g.opened?g.secret:null)
 popup('Search hint',next===null?'Open unsolved records in your journal, then visit the vault.':'Look in '+g.story.rooms[Math.floor(next/6)].name+' near the '+objectAt(next)[1]+'.')
 }
})
document.addEventListener('input',e=>{if(e.target.matches('textarea')){g.notes=e.target.value;persist()}})
document.addEventListener('submit',e=>{
 e.preventDefault()
 const form=e.target,data=Object.fromEntries(new FormData(form))
 if(form.id==='start'){
 try{g=Game.create(data.player.trim(),data.level,data.difficulty,data.seed||MHRandom.newSeed(),!!data.timed)}
 catch{return form.querySelector('[role=alert]').textContent='Enter a name and check your seed.'}
 render();main.querySelector('[data-action=brief]').click();return
 }
 const i=Number(form.dataset.id)
 if(form.id==='answer'&&Game.act(g,'solve',i,data.answer)){sound();render();return file(i)}
 if(form.id==='finish'&&Game.act(g,'finish',data.code,data)){modal.close();sound();return render()}
 if(g.end){modal.close();return render()}
 modal.querySelector('[role=alert]').textContent='The evidence doesn’t match. Check the record and try again.'
})
function tick(){
 if(!g||g.end||!g.options[4])return
 const t=Game.remaining(g)
 if(!t){Game.act(g,'tick');modal.close();render();return}
 document.querySelector('#time').textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
}
render()
setInterval(tick,1000)

function workbench(f,i){
 const {n,digits,names,order}=f.data
 const state=g.work[i]??={pos:0,strips:order.slice(),selected:null,picks:[]}
 const control=(label,cmd)=>button(label,'work-'+i+'-'+cmd)
 if(f.type==='overlay'){
 const cells=digits.map((d,k)=>`<div>${k===f.data.target?'L':'·'}<br>${d}<br>${k===state.pos?'✛':k===(state.pos+1)%n?'◯':'·'}</div>`).join('')
 return `<div class="mapgrid">${cells}</div>Cross at column ${state.pos+1}. Ring over ${digits[(state.pos+1)%n]}. Wrap at the edge.<br>${control('Slide west','left')}${control('Slide east','right')}`
 }
 if(f.type==='dial'){
 return `<svg viewBox="-110 -110 220 220" style="max-width:225px;margin:auto" aria-hidden="true"><circle r="104" fill="#4b4158" stroke="#a17c36" stroke-width="8"/>${digits.map((d,k)=>`<text x="${84*Math.sin(k*2*Math.PI/n)}" y="${6-84*Math.cos(k*2*Math.PI/n)}" fill="white" text-anchor="middle">${d}</text>`).join('')}<path transform="rotate(${360*state.pos/n})" d="M0 -70L10 12L0 39L-10 12Z" fill="#e09c4d"/></svg>Stop ${state.pos+1} of ${n} · depth ${digits[state.pos]}<br>${control('Back','left')}${control('Clockwise','right')}`
 }
 if(f.type==='masks'){
 return 'Dance order · '+order.map(k=>names[k]).join(' / ')+'<br>'+names.map((name,k)=>control(`<svg viewBox="0 0 80 45" width="48" aria-hidden="true"><path fill="#dfcfb6" d="M2 4Q20 0 40 15Q60 0 78 4Q69 54 40 34Q11 54 2 4"/><path d="M12 14L32 20Q18 33 12 14M68 14L48 20Q62 33 68 14"/></svg>${name[0]} · ${digits[k]}`,k)).join('')+'<p>Selected · '+state.picks.join(' ')+'</p>'+control('Clear','clear')
 }
 const letter=k=>String.fromCharCode(65+k)
 return '<div class="strips">'+state.strips.map((k,j)=>control(`<svg viewBox="${k*300/n} 0 ${300/n} 145" aria-hidden="true"><rect width="300" height="145" fill="#bc936e"/><circle cx="145" cy="61" r="53" fill="#dfcfb6"/>${[44,112,182,253].map((x,t)=>`<circle cx="${x}" cy="${55+t*6}" r="22" fill="#39281f"/><path fill="#39281f" d="M${x-42} 145q42 -150 84 0"/><path stroke="#dfcfb6" stroke-width="5" d="M${x-19} ${55+t*6}h38"/>`).join('')}</svg>${letter(k)}–${letter(k+1)}<br>${digits[k]}${state.selected===j?' ✓':''}`,j)).join('')+'</div>'
}
function manipulate(action){
 const [,i,cmd]=action.split('-'),f=g.files[i],s=g.work[i]
 if(cmd==='left'||cmd==='right')s.pos=(s.pos+f.data.n+(cmd==='left'?-1:1))%f.data.n
 else if(cmd==='clear')s.picks=[]
 else if(f.type==='masks'){
 const digit=f.data.digits[+cmd]
 if(!s.picks.includes(digit))s.picks.push(digit)
 }else if(s.selected===null)s.selected=+cmd
 else{
 const j=s.selected
 ;[s.strips[j],s.strips[+cmd]]=[s.strips[+cmd],s.strips[j]]
 s.selected=null
 }
 persist()
 const panel=modal.querySelector('article')
 panel.innerHTML=workbench(f,i)
 panel.querySelector('[data-action="'+action+'"]').focus()
}
