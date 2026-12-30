const test=require('node:test'),assert=require('node:assert/strict')
const G=require('../js/game'),P=require('../js/puzzles')
const make=(i=0)=>G.create('Nan','random',['easy','medium','hard'][i%3],'seed'+i,false,100)
const samples=Array.from({length:100},(_,i)=>make(i))
const variety=fn=>new Set(samples.map(fn)).size
const inspect=g=>{for(let i=0;i<12;i++)G.act(g,'inspect',i)}
function solve(g){
 inspect(g);G.act(g,'use',g.secret)
 g.files.forEach((f,i)=>assert(G.act(g,'solve',i,f.answer)))
}
const finish=g=>G.act(g,'finish',g.files.map(f=>f.digit).join(''),{person:g.signer.name,place:g.locker})
const store={setItem(k,v){this[k]=v},getItem(k){return this[k]}}
test('story selection',()=>assert.equal(variety(g=>g.story.id),2))
test('puzzle selection',()=>assert(variety(g=>g.files.map(f=>f.type).join())>20))
test('seed',()=>assert.deepEqual(make(),make()))
test('no repeated puzzle',()=>samples.forEach(g=>assert.equal(new Set(g.files.map(f=>f.type)).size,5)))
test('wrong answer',()=>assert(!P.validate(make().files[0],'incorrect')))
test('letter case',()=>assert(P.validate(P.generate('cipher','easy',()=>.2),' ivory ')))
test('invalid inputs',()=>{assert.throws(()=>G.create(' ','random','hard'));assert(!P.validate(make().files[0],null))})
test('vault digits',()=>samples.forEach(g=>assert.match(g.files.map(f=>f.digit).join(''),/^\d{5}$/)))
test('difficulty',()=>{assert.throws(()=>G.create('a','random','fake'));assert.equal(make(2).files[0].difficulty,'hard')})
test('progress requires discovery',()=>{const g=make();assert(!G.act(g,'solve',0,g.files[0].answer))})
test('receipt',()=>{const g=make();G.act(g,'inspect',g.trace);assert(g.seen.includes(g.trace))})
test('duplicate collection',()=>{const g=make();inspect(g);inspect(g);assert.equal(g.seen.length,12)})
test('inventory',()=>{const g=make();G.act(g,'inspect',g.secret);assert(!G.act(g,'use',g.secret));G.act(g,'inspect',g.key);assert(G.act(g,'use',g.secret))})
test('invalid location',()=>assert(!G.act(make(),'inspect',12)))
test('hint cap',()=>{const g=make();inspect(g);for(let j=0;j<4;j++)G.act(g,'hint',0);assert.equal(g.hints[0],3)})
test('consistent clues',()=>samples.forEach(g=>assert(g.files[0].clue.includes(g.signer.tag)&&g.files[1].clue.includes(g.signer.shift))))
test('wrong signer',()=>{const g=make();solve(g);assert(!G.act(g,'finish',g.files.map(f=>f.digit).join(''),{place:g.locker}))})
test('compartment reachable',()=>samples.forEach(g=>assert.equal(new Set([g.key,g.trace,g.secret,...g.files.map(f=>f.spot)]).size,8)))
test('completion',()=>{const g=make();solve(g);assert(finish(g));assert.equal(g.end,'recovered')})
test('save',()=>assert(G.save(make(),store)))
test('resume',()=>{const g=make();solve(g);G.save(g,store);assert.deepEqual(G.resume(store),g)})
test('corrupt save',()=>assert.equal(G.resume({getItem:()=>'{'}),null))
test('reset',()=>{const g=make();solve(g);assert.deepEqual(make().solved,[])})
test('new case',()=>assert.notEqual(G.create('A','random','easy').options[3],G.create('A','random','easy').options[3]))
test('both levels available',()=>['island','ball'].forEach(l=>assert.equal(G.create('A',l,'easy').story.id,l)))
test('timeout',()=>{const g=G.create('A','random','easy','x',true,0);G.act(g,'inspect',1,null,1200000);assert.equal(g.end,'expired')})
test('double submit',()=>{const g=make();solve(g);assert(!G.act(g,'solve',0,g.files[0].answer))})
test('missing data',()=>assert.equal(G.resume({getItem:()=>'{}'}),null))
test('blocked storage',()=>assert(!G.save(make(),{setItem(){throw Error()}})))
test('6000 seeded runs with independent solutions',()=>{
 for(let i=0;i<6000;i++){
 const g=make(i);inspect(g);G.act(g,'use',g.secret)
 g.files.forEach((f,j)=>{
 const d=f.data,v=d.values
 const answers={
 overlay:()=>d.digits[(d.target+1)%d.n],dial:()=>d.digits[d.target-(d.n>3?1:0)],photo:()=>d.digits.join(""),masks:()=>d.order.map(k=>d.digits[k]).join(""),
 sequence:()=>d.mode===2?v[4]*2:v[4]+v[3]-v[2],
 cipher:()=>Array.from(d.reverse?d.encoded.split('').reverse():d.encoded,c=>String.fromCharCode(65+(c.charCodeAt(0)-65+26-d.distance)%26)).join(''),
 comparison:()=>d.rows.flatMap(r=>r.original===r.copy?[]:[r.index]).join(''),
 marks:()=>d.tiles.reduce((a,t)=>a+Number(t.status==='valid'&&t.symbol===d.target),0)*d.multiply-d.subtract,
 acrostic:()=>d.lines.slice().sort((a,b)=>a.order-b.order).flatMap(l=>l.mark===d.target?[l.text.charAt(0)]:[]).join(''),
 inventory:()=>d.initial+(d.mode===1?0:d.arrivals)-d.departures-(d.mode===3?d.damaged:0),
 routing:()=>d.stops.map(s=>Object.fromEntries(d.weights.map(w=>[w.name,w.weight]))[s]).join(''),
 ledger:()=>d.records.filter(r=>!d.fields.some(k=>r[k]!==d.wanted[k])).map(r=>r.number).join(',')
 }
 assert(G.act(g,'solve',j,String(answers[f.type]())))
 })
 assert.equal(g.staff.filter(s=>g.files[0].clue.includes(s.tag)&&g.files[1].clue.includes(s.shift)).length,1)
 assert(finish(g))
 }
})
test('case-specific interactions and persisted controls',()=>{
 for(const level of ['island','ball']){
 const g=G.create('Nan',level,'hard','gallery')
 const types=g.files.map(f=>f.type)
 for(const type of level==='island'?['overlay','dial']:['masks','photo','acrostic'])assert(types.includes(type))
 const i=g.files.findIndex(f=>f.interactive)
 G.act(g,'inspect',g.files[i].spot)
 g.work[i]={pos:1,strips:g.files[i].data.order,selected:null,picks:[]}
 G.save(g,store);assert.deepEqual(G.resume(store),g)
 }
})
