const test=require('node:test'),vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
test('classic scripts, four scenes, all generated documents and recovery reports',()=>{
 const element=()=>({innerHTML:'',querySelector:()=>({focus(){}}),showModal(){},close(){}})
 const main=element(),dialog=element()
 const ctx=vm.createContext({document:{querySelector:s=>s==='main'?main:s==='dialog'?dialog:element(),addEventListener(){}},setInterval(){}})
 const run=s=>vm.runInContext(s,ctx)
 for(const [,src] of fs.readFileSync('index.html','utf8').matchAll(/script src="([^"]+)"/g))run(fs.readFileSync(src,'utf8'))
 assert.match(main.innerHTML,/Open case file/)
 const seen=new Set()
 for(let i=0;i<120;i++){
 run("g=Game.create('Nan','random','"+['easy','medium','hard'][i%3]+"','run"+i+"');render()")
 for(let j=0;j<12;j++){
 run('g.room='+Math.floor(j/6)+';inspect('+j+')')
 assert.equal((main.innerHTML.match(/data-spot=/g)||[]).length,6)
 assert(!main.innerHTML.includes('undefined'))
 }
 run("Game.act(g,'use',g.secret)")
 for(let j=0;j<5;j++){
 seen.add(run('g.files['+j+'].type'))
 run('file('+j+')');assert.match(dialog.innerHTML,/Verify/);assert(!dialog.innerHTML.includes('undefined'))
 run("Game.act(g,'solve',"+j+",g.files["+j+"].answer)")
 }
 run("vault();Game.act(g,'finish',g.files.map(f=>f.digit).join(''),{person:g.signer.name,place:g.locker});render()")
 assert.match(main.innerHTML,/Case closed/)
 }
 assert.equal(seen.size,11)
})
