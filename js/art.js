// Original vector scenery. The six hit areas in each room share the drawing coordinates.
function art(room,interactive=false){
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const rect=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`
 const gold='#de9e51',ink='#39281f',paper='#decfb6',wood='#895338',blue='#9cabb1'
 const frame=rect(10,5,180,140,gold)+rect(17,12,166,126,wood)+rect(23,18,154,114,paper)
 const portrait=frame+`<ellipse cx="100" cy="75" rx="53" ry="55" fill="#616030"/><path fill="${ink}" d="M54 103Q60 87 91 78Q60 58 83 34Q116 12 126 52L132 62L122 65L116 80Q140 90 144 105Q106 150 54 103"/><path fill="${paper}" d="M81 83L108 106L121 81L111 92Z"/><circle cx="106" cy="104" r="5" fill="${gold}"/>`
 const chart=frame+`<path fill="${blue}" d="M24 19H176V131H24V97L67 83L48 65L95 49L68 19Z"/><path stroke-dasharray="4 4" fill="none" d="M45 105Q146 95 117 28"/><g transform="translate(137 83)">${repeat(8,i=>`<path transform="rotate(${45*i})" d="M0 -29L6 0H-6Z" fill="${i%2?ink:gold}"/>`)}</g>`
 const drawers=rect(4,20,192,128,wood)+repeat(6,i=>`<g transform="translate(${11+i%2*91} ${27+Math.floor(i/2)*39})">${rect(0,0,86,35,'#775b3d')}${rect(32,13,22,10,gold)}</g>`)
 const books=repeat(9,i=>rect(12+i*19,40+(i*13)%32,18,105-(i*13)%32,[wood,'#602930','#60602f',blue][i%4])+rect(14+i*19,92,14,6,gold))
 const clock=`<circle cx="100" cy="76" r="65" fill="${gold}"/><circle cx="100" cy="76" r="56" fill="${paper}"/>${repeat(12,i=>`<path transform="rotate(${i*30} 100 76)" d="M100 23v8"/>`)}<path d="M77 49L100 76L134 54" stroke-width="5"/>`
 const vase=`<path fill="${blue}" d="M69 25H131Q110 54 143 79Q164 111 127 144H73Q36 111 57 79Q90 54 69 25Z"/><path d="M57 80Q100 94 143 80M54 112Q100 129 146 112" stroke="${gold}" stroke-width="7" fill="none"/>`
 const desk=rect(13,74,174,70,wood)+rect(3,65,194,12,gold)+rect(28,81,144,45,ink)+rect(45,56,91,9,paper)+rect(148,32,21,32,blue)
 const objects={mask:'<path fill="#de9e51" d="M9 30Q60 8 100 47Q140 8 191 30Q185 139 125 101L100 129L75 101Q15 139 9 30Z"/><path fill="#492f42" d="M35 50Q78 45 84 78Q40 90 35 50M165 50Q122 45 116 78Q160 90 165 50"/>',letter:rect(12,26,176,105,paper)+'<path fill="none" d="M12 26L100 94L188 26"/><circle cx="100" cy="88" r="16" fill="#602930"/>',chart,map:chart,portrait,frame,drawer:drawers,cabinet:drawers,desk,books,book:books,clock,vase,
 case:rect(6,23,188,118,blue)+rect(18,36,164,91,'#602930')+'<ellipse cx="100" cy="80" rx="49" ry="35" fill="none" stroke="#de9e51" stroke-dasharray="5 4"/>',
 box:rect(10,49,180,94,wood)+rect(10,77,180,7,ink)+rect(88,70,24,23,gold),
 lamp:rect(95,40,10,104,gold)+rect(66,132,68,12,gold)+'<path d="M57 16H143L170 83H30Z" fill="#e09c4d"/>',
 bench:rect(12,85,176,34,'#602930')+rect(18,119,13,26,wood)+rect(168,119,13,26,wood),
 label:rect(15,45,170,76,gold)+repeat(4,i=>rect(35,61+i*13,130-i*8,2,ink)),
 easel:'<path d="M40 149L100 4L160 149" fill="none" stroke-width="11"/><g transform="translate(30 8) scale(.7)">'+portrait+'</g>',
 bottles:repeat(4,i=>rect(20+42*i,51,17,38,gold)+rect(11+42*i,78,35,66,[blue,wood,'#60602f','#602930'][i]))}
 return `<div class="scene"><svg viewBox="0 0 720 450" aria-hidden="true" stroke="${ink}" stroke-width="2">
 ${rect(0,0,720,450,room.name.includes('Ballroom')?'#602930':room.name.includes('Darkroom')?'#796261':room.name.includes('Workshop')?'#616030':'#4b4158')}
 ${repeat(24,i=>rect(i*30,0,1,410,'#ffffff10')).replaceAll('<rect','<rect stroke="none"')}
 ${repeat(3,i=>`<path d="M${i*230+21} 398V105a109 90 0 0 1 218 0V398Z" fill="#0002" stroke="#bd926d"/>`)}
 ${rect(0,400,720,50,wood)}${repeat(14,i=>`<path d="M${i*54} 400l-44 50"/>`)}
 ${[196,392].map(y=>rect(0,y,720,13,wood)+rect(0,y,720,3,gold)).join('')}
 ${room.objects.map(([key],i)=>`<g transform="translate(${30+230*(i%3)} ${49+196*Math.floor(i/3)})">${objects[key]}</g>`).join('')}</svg>
 ${interactive?room.objects.map(([,name],i)=>`<button aria-label="${name}" title="${name}" data-spot="${i+6*g.room}" style="left:${3+i%3*32}%;top:${9+44*Math.floor(i/3)}%">${g.seen.includes(i+6*g.room)?'✓':''}</button>`).join(''):''}</div>`
}
