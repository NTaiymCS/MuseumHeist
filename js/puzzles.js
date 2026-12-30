// Generators return plain data. The renderer never needs to know the correct answer.
(function (root) {
  const R = typeof module !== 'undefined' && module.exports ? require('./random.js') : root.MHRandom;
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const shift = (word, distance) => [...word].map(c => alphabet[(alphabet.indexOf(c) + distance + 26) % 26]).join('');
  const words = ['AMBER','IVORY','CEDAR','OLIVE','PEARL','BRASS','SLATE','LINEN'];
  const labels = ['Star','Crescent','Diamond','Circle'];
  const glyphs = { Star: '✦', Crescent: '☾', Diamond: '◆', Circle: '●' };
  const titles = {
    acrostic:'The margin note', marks:'The inspection marks', cipher:'The cipher strip',
    sequence:'The accession sequence', ledger:'The signed ledger', routing:'The transfer route',
    inventory:'The inventory balance', comparison:'The altered register'
  };
  function generate(type, difficulty, rng, theme) {
    const complexity = { easy: 1, medium: 2, hard: 3 }[difficulty];
    if (!complexity || !titles[type]) throw new Error('Unknown puzzle or difficulty');
    let data, prompt, instructions, hints;
    if (type === 'acrostic') {
      const word = R.pick(rng, words);
      const fragments = {
        A:'Archive records were amended.', M:'Missing labels require inspection.', B:'Brass seals were checked.',
        E:'Every slip was numbered.', R:'Records belong in the register.', I:'Inventory must be reconciled.',
        V:'Visitors may not enter storage.', O:'Only signed transfers are valid.', Y:'Yesterday the register was intact.',
        C:'Check the accession stamp.', D:'Doors remain under observation.', L:'Labels must stay with objects.',
        P:'Paper copies are filed separately.', S:'Signatures must be compared.', T:'Transfers require authorization.', N:'No duplicate entries are permitted.'
      };
      // On higher difficulty, extra lines carry a different mark. Every needed line has a precise rule.
      const target = R.pick(rng, labels);
      const lines = [...word].map((c,i) => ({ text: fragments[c], mark: target, order: i + 1 }));
      if (complexity > 1) for(let i=0;i<complexity+1;i++) lines.push({text:fragments[R.pick(rng,Object.keys(fragments))],mark:R.pick(rng,labels.filter(l=>l!==target)),order:word.length+i+1});
      data = { lines: complexity === 3 ? R.shuffle(rng,lines) : lines, target };
      instructions = complexity === 1 ? 'Read the initials of the lines from top to bottom.' : 'Use only '+target.toLowerCase()+' lines. Read their first letters in printed record-number order.';
      prompt = 'What word is concealed in the note?';
      hints = ['An initial is the first letter of a line.', 'Find the first valid line. Its first letter is '+word[0]+'.'];
    } else if (type === 'marks') {
      const target = R.pick(rng,labels);
      const amount = R.integer(rng,3,7);
      const tiles = Array.from({length:amount},(_,i)=>({symbol:target,status:'valid',row:i%2+1}));
      const others = labels.filter(x=>x!==target);
      if(complexity>1) for(let i=0;i<complexity;i++) tiles.push({symbol:target,status:'void',row:i%2+1});
      for(let i=tiles.length;i<12+complexity*2;i++) tiles.push({symbol:R.pick(rng,others),status:i%3===0?'void':'valid',row:i%2+1});
      data={tiles:R.shuffle(rng,tiles),target};
      instructions = 'Count '+target.toLowerCase()+' marks'+(complexity>1?' that are stamped VALID; ignore VOID entries.':'.')+(complexity===3?' Then multiply the count by two and subtract one.':'');
      data.multiply=complexity===3?2:1; data.subtract=complexity===3?1:0;
      prompt='Enter the resulting number.';
      hints=['Ignore all other types of mark.', complexity===3?'First count only valid marks, then apply ×2 −1.':'There are between three and seven matching marks.'];
    } else if (type === 'cipher') {
      const word=R.pick(rng,words), distance=R.integer(rng,complexity,complexity+3);
      data={encoded:shift(word,distance),distance,example:shift('A',distance)};
      instructions=complexity===1?'Each letter was shifted forward '+distance+' places. Move it backward.':
        'The calibration label reads A → '+data.example+'. Every other letter follows the same alphabet shift.'+(complexity===3?' The strip was also filed backward; read it right to left first.':'');
      if(complexity===3) data.encoded=[...data.encoded].reverse().join('');
      data.reverse=complexity===3;
      prompt='Decode the storage keyword.';
      hints=['Use the alphabet as a circular wheel.', 'Move letters backward '+distance+' spaces'+(data.reverse?', after reversing the strip.':'.')];
    } else if (type === 'sequence') {
      const start=R.integer(rng,2,12), step=R.integer(rng,2,6), step2=R.integer(rng,step+1,step+5);
      const values=[start];
      for(let i=1;i<5;i++) values.push(complexity===1?values[i-1]+step:complexity===2?values[i-1]*2:values[i-1]+(i%2?step:step2));
      data={values,mode:complexity};
      instructions=['','The same number is added each time.','The same whole-number multiplier is used each time.','The register repeats two alternating additions.'][complexity];
      prompt='What is the next full accession number?';
      hints=['Compare consecutive entries.', complexity===1?'The first difference is '+step+'.':complexity===2?'Each entry is twice the previous one.':'Additions alternate '+step+' and '+step2+'.'];
    } else if (type === 'ledger') {
      const wanted={material:R.pick(rng,['linen','brass','paper']),stamp:R.pick(rng,['A','B','C']),copies:R.integer(rng,2,7)};
      const entry=(n,attrs)=>({number:n,...attrs});
      const nums=R.shuffle(rng,Array.from({length:8},(_,i)=>R.integer(rng,1,8)*100+i+10));
      const records=[entry(nums[0],wanted)];
      for(let i=1;i<4+complexity;i++){
        const bad={...wanted};
        // Each decoy differs on at least one field required at this difficulty.
        const field=['material','stamp','copies'][(i-1)%complexity];
        bad[field]=field==='material'?R.pick(rng,['linen','brass','paper'].filter(x=>x!==wanted.material)):field==='stamp'?R.pick(rng,['A','B','C'].filter(x=>x!==wanted.stamp)):wanted.copies+1;
        records.push(entry(nums[i],bad));
      }
      data={records:R.shuffle(rng,records),wanted,fields:['material','stamp','copies'].slice(0,complexity)};
      instructions='Find the single record with '+data.fields.map(f=>f+' = '+wanted[f]).join(', ')+'.';
      prompt='Enter its record number.';
      hints=['Every listed requirement must match.', 'Cross out entries with the wrong '+data.fields[0]+'.'];
    } else if(type==='routing'){
      const stops=R.shuffle(rng,['North','East','South','West']).slice(0,complexity+1);
      const weights=stops.map(name=>({name,weight:R.integer(rng,2,9)}));
      const ordered=R.shuffle(rng,weights);
      data={weights:ordered,stops};
      instructions='Follow the transfer itinerary in exactly the recorded order. Write the seal digits together, with no spaces.';
      prompt='Enter the route password.';
      hints=['Find each destination on the seal list.', 'The first stop is '+stops[0]+'.'];
    } else if(type==='inventory'){
      const initial=R.integer(rng,12,25), arrivals=R.integer(rng,2,7), departures=R.integer(rng,2,8), damaged=R.integer(rng,1,3);
      data={initial,arrivals,departures,damaged,mode:complexity};
      instructions=complexity===1?'Subtract dispatched objects from the opening count.':complexity===2?'Add arrivals to the opening count, then subtract dispatches.':'Reconcile opening count, arrivals and dispatches, then subtract objects quarantined for repair.';
      prompt='How many usable objects remain?';
      hints=['Start with the opening count.', 'Dispatches always reduce the total'+(complexity===3?', and quarantined objects do too.':'.')];
    } else {
      const rows=R.shuffle(rng,['Ribbon','Frame','Seal','Lining','Corner']).map((part,i)=>({part,original:R.pick(rng,['olive','copper','cream','umber']),copy:null,index:i+1}));
      rows.forEach(r=>r.copy=r.original);
      const changed=R.shuffle(rng,rows).slice(0,complexity);
      changed.forEach(r=>r.copy=R.pick(rng,['olive','copper','cream','umber'].filter(c=>c!==r.original)));
      data={rows};
      instructions='Compare the original condition register with the current copy. Enter the numbers of every altered row in ascending order, together without spaces.';
      prompt='Which rows were altered?';
      hints=['Compare the two columns in each row.', 'Exactly '+complexity+' row'+(complexity===1?' was':'s were')+' altered.'];
    }
    const puzzle={id:type,type,title:titles[type],theme,difficulty,data,prompt,instructions,hints};
    puzzle.answer=solve(puzzle);
    puzzle.hints.push('The record resolves to '+puzzle.answer+'.');
    return puzzle;
  }
  function solve(p) {
    const d=p.data;
    switch(p.type){
      case 'acrostic': return d.lines.filter(l=>l.mark===d.target).sort((a,b)=>a.order-b.order).map(l=>l.text[0]).join('');
      case 'marks': return String(d.tiles.filter(t=>t.symbol===d.target&&t.status==='valid').length*d.multiply-d.subtract);
      case 'cipher': return shift(d.reverse?[...d.encoded].reverse().join(''):d.encoded,-d.distance);
      case 'sequence': { const v=d.values, n=v.length; return String(d.mode===2?v[n-1]*2:v[n-1]+(d.mode===3?v[1]-v[0]:v[n-1]-v[n-2])); }
      case 'ledger': {const matches=d.records.filter(r=>d.fields.every(f=>r[f]===d.wanted[f])); return matches.length===1?String(matches[0].number):null;}
      case 'routing': return d.stops.map(s=>d.weights.find(w=>w.name===s).weight).join('');
      case 'inventory': return String(d.initial-d.departures+(d.mode>1?d.arrivals:0)-(d.mode===3?d.damaged:0));
      case 'comparison': return d.rows.filter(r=>r.original!==r.copy).map(r=>r.index).sort((a,b)=>a-b).join('');
      default: return null;
    }
  }
  function normalize(value) { return typeof value==='string'&&value.length<=100?value.trim().toUpperCase().replace(/\s+/g,' '):''; }
  function validate(p, input) {const result=normalize(input);return Boolean(p&&result&&result===normalize(p.answer));}
  const api={generate,solve,validate,normalize,glyphs,types:Object.keys(titles)};
  root.MHPuzzles=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
