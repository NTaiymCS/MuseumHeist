(function(root){
const R=typeof module==='undefined'?root.MHRandom:require('./random')
function build(type,rank,rng){
 const n=rank+3, mix=a=>R.shuffle(rng,a), items=Array.from({length:n},(_,i)=>i)
 const digits=mix('123456789'.split('')).slice(0,n)
 const target=R.integer(rng,1,n-1)
 const names=mix(['Lark','Finch','Raven','Swan','Robin']).slice(0,n)
 const order=mix(items)
 if(order.every((v,i)=>v===i))order.reverse()
 const data={n,digits,target,names,order}
 const records={
 overlay:['The tracing sheet','Slide the translucent survey sheet until its cross touches the lighthouse (L). Read the digit under the ring.','The cross starts at the left edge.','Align it with column '+(target+1)+'.',digits[(target+1)%n]],
 dial:['The deviation wheel','Rotate the needle clockwise '+target+' stops from north. '+(rank?'Then correct for drift by going back one stop.':'')+' Read the selected depth.','North is the first stop.','Finish at stop '+(target-rankCorrection(rank)+1)+'.',digits[target-rankCorrection(rank)]],
 photo:['The broken negative','Swap two strips at a time until the left margin reads A and every adjoining letter matches. Read the edge numbers from left to right.','The cut edges have matching letters.','Begin with A–B, then B–C.',digits.join('')],
 masks:['The cloakroom tags','Choose each dancer’s mask by matching the embroidered initials. Read mask numbers in the dance order shown.','The names have unique initials.','The first dancer is '+names[order[0]]+'.',order.map(i=>digits[i]).join('')]
 }
 const [title,instructions,h1,h2,answer]=records[type]
 return {difficulty:['easy','medium','hard'][rank],id:type,type,title,instructions,data,answer,prompt:'Enter the reading',hints:[h1,h2,'The reading is '+answer+'.'],interactive:true}
}
function rankCorrection(rank){return rank?1:0}
root.Exhibits={build}
if(typeof module!=='undefined')module.exports=root.Exhibits
})(globalThis)
