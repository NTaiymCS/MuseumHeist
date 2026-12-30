(function(root){
const node=typeof module!=='undefined'
const R=node?require('./random'):root.MHRandom
const P=node?require('./puzzles'):root.MHPuzzles
const stories=node?require('./stories'):root.MHStories
function create(name,level,difficulty,seed=R.newSeed(),timed=false,start=Date.now()){
 const rank=['easy','medium','hard'].indexOf(difficulty)
 if(rank<0||!['random','island','ball'].includes(level)||typeof name!=='string'||!name.trim()||name.length>30||!/^[\w-]{1,50}$/.test(seed))throw Error('Check name, level and seed')
 const rng=R.randomFrom(seed), pick=a=>R.pick(rng,a), mix=a=>R.shuffle(rng,a)
 const story=level==='random'?pick(stories):stories.find(s=>s.id===level)
 const artifact=pick(story.artifacts), motive=pick(story.motives), locker=pick(story.lockers)
 const people=mix(story.people).slice(0,rank+3)
 const tags=mix(['Oak','Ash','Elm','Yew','Fir'])
 const staff=people.map((name,i)=>({name,tag:tags[i],shift:i%2?'late':'early'}))
 const signer=pick(staff)
 const spots=mix([...mix([0,1,2,3,4,5]).slice(0,4),...mix([6,7,8,9,10,11]).slice(0,4)])
 const key=spots.pop(),secret=spots.pop(),trace=spots.pop()
 const exhibits=node?require('./exhibits'):root.Exhibits
 const special=story.id==='ball'?['masks','photo']:['overlay','dial']
 const pool=mix(story.puzzleTypes)
 const types=mix([...special,...(story.id==='ball'?['acrostic',...pool.filter(t=>t!=='acrostic').slice(0,2)]:pool.slice(0,3))])
 const clues=[
 'Seal impression • '+(rank===2?'Either '+mix([signer.tag,pick(staff.filter(s=>s.shift!==signer.shift)).tag]).join(' or '):signer.tag),
 'Witness • The unknown visitor was recorded on the '+signer.shift+' shift.',
 'Archive index • '+(rank?locker.split(' ')[0]+' wing':locker),
 'Margin note • '+artifact.detail,
 'Unfinished chapter • '+motive.label
 ]
 const files=types.map((type,i)=>({...(special.includes(type)?exhibits.build(type,rank,rng):P.generate(type,difficulty,rng,story.theme)),spot:spots[i],digit:String(R.integer(rng,0,9)),clue:clues[i]}))
 if(story.id==='ball'){
 const invite=files.find(f=>f.type==='acrostic')
 invite.title='Inside the invitation'
 invite.instructions='The host concealed a password in the invitation. '+invite.instructions
 }
 return {options:[name,level,difficulty,seed,timed,start],story,artifact,motive,staff,signer,locker,key,secret,trace,files,work:{},room:0,seen:[],solved:[],hints:[0,0,0,0,0],opened:false,notes:'',end:null}
}
function remaining(g,now=Date.now()){return Math.max(0,1200-Math.floor((now-g.options[5])/1000))}
function act(g,type,id,value,now=Date.now()){
 if(!g||g.end)return false
 if(g.options[4]&&!remaining(g,now)){g.end='expired';return false}
 const f=g.files[id]
 switch(type){
 case 'inspect':
  if(!Number.isInteger(id)||id<0||id>=12||g.seen.includes(id))return false
  g.seen.push(id);return true
 case 'use':
  if(id!==g.secret||!g.seen.includes(g.key)||!g.seen.includes(id)||g.opened)return false
  g.opened=true;return true
 case 'hint':case 'solve':
  if(!Number.isInteger(id)||!f||!g.seen.includes(f.spot)||g.solved.includes(id))return false
  if(type==='hint'){if(g.hints[id]>=3)return false;g.hints[id]++;return true}
  if(!P.validate(f,value))return false
  g.solved.push(id);return true
 case 'finish':
  if(g.solved.length!==5||!g.opened||!g.seen.includes(g.trace)||id!==g.files.map(p=>p.digit).join('')||value?.person!==g.signer.name||value?.place!==g.locker)return false
  g.end='recovered';g.finished=now;return true
 default:return false
 }
}
const slot='museum-revised-1'
function save(g,storage){
 try{(storage||root.localStorage).setItem(slot,JSON.stringify(g));return true}catch{return false}
}
function resume(storage){
 try{
 const s=JSON.parse((storage||root.localStorage).getItem(slot))
 const g=create(...s.options)
 if(![0,1].includes(s.room)||typeof s.notes!=='string'||s.notes.length>1500||!Number.isSafeInteger(s.options[5])||typeof s.options[4]!=='boolean'||s.hints.length!==5)return null
 const replay=(type,id,value)=>{if(!act(g,type,id,value,g.options[5]))throw Error()}
 for(const id of s.seen)replay('inspect',id)
 if(s.opened)replay('use',g.secret)
 s.hints.forEach((n,i)=>{if(!Number.isInteger(n)||n<0||n>3)throw Error();while(n--)replay('hint',i)})
 for(const i of s.solved)replay('solve',i,g.files[i].answer)
 for(const [i,w] of Object.entries(s.work||{})){
 const f=g.files[i],n=f?.data?.n
 if(!f?.interactive||!Number.isInteger(w.pos)||w.pos<0||w.pos>=n||!Array.isArray(w.strips)||w.strips.length!==n||new Set(w.strips).size!==n||!w.strips.every(k=>f.data.order.includes(k))||!(w.selected===null||w.strips.includes(w.selected))||!Array.isArray(w.picks)||w.picks.length>n||!w.picks.every(d=>f.data.digits.includes(d)))return null
 g.work[i]=w
 }
 g.room=s.room;g.notes=s.notes
 if(s.end==='recovered'){
 if(!Number.isSafeInteger(s.finished)||!act(g,'finish',g.files.map(f=>f.digit).join(''),{person:g.signer.name,place:g.locker},s.finished))return null
 }else act(g,'tick')
 return g
 }catch{return null}
}
root.Game={create,act,remaining,save,resume,slot}
if(node)module.exports=root.Game
})(globalThis)
