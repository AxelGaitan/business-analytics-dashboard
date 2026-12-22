'use strict';
const el=id=>document.getElementById(id);
const versions={
 1:{description:'Initial concept · dense composition',sun:'#ed9959',sky:'#eae0ca',title:61,caption:255,peaks:'#90a299'},
 2:{description:'Revision · higher contrast and simplified footer',sun:'#f26837',sky:'#eae0ca',title:54,caption:250,peaks:'#8fa799'},
 3:{description:'Latest revision · improved footer safe area',sun:'#f26837',sky:'#eee3cb',title:48,caption:237,peaks:'#8fa799'}
};
let selected=3,states={},events=[];
const initial=()=>({1:'In review',2:'In review',3:'In review'});
states=initial();
function price(n,r){return Number.isInteger(n)&&n>=1&&n<=100&&(r===12||r===15)?n*r:null}
function updatePricing(){
 const rate=Number(el('cycle').value),amount=price(Number(el('seats').value),rate);
 el('cost').textContent=amount===null?'Enter 1–100 whole seats':'$'+amount+' / month';
 el('terms').textContent=amount===null?'':rate===12?'$'+12*amount+' billed annually · Save $'+3*amount+' per year':'$15 per seat · Billed monthly';
}
function poster(v){
 const p=versions[v];
 return '<svg viewBox="0 0 420 265" role="img" aria-label="Alpine poster version '+v+' with layered mountain peaks and orange sun" xmlns="http://www.w3.org/2000/svg"><rect width="420" height="265" fill="'+p.sky+'"/><circle cx="306" cy="89" r="60" fill="'+p.sun+'"/><path fill="'+p.peaks+'" d="M0 190L146 76 248 160 390 107 420 128V265H0Z"/><path fill="#285c52" d="M0 137L118 197 275 103 420 209V265H0Z"/><path fill="#192c2c" d="M0 226L91 180 257 243 420 155V265H0Z"/><text x="18" y="67" font-family="Georgia,serif" font-size="'+p.title+'" fill="#192c2c">Alpine</text><text x="20" y="'+p.caption+'" fill="white" font-family="monospace" font-size="12">FIELD NOTES / 0'+v+'</text></svg>';
}
function status(node,value){node.textContent=value;node.dataset.state=value}
function updateLength(){el('length').textContent=el('note').value.length+' / 1000'}
function render(){
 el('version-title').textContent='Alpine / Poster 0'+selected;
 el('version-description').textContent=versions[selected].description;
 el('poster').innerHTML=poster(selected);
 status(el('status'),states[selected]);status(el('project-status'),states[3]);
 for(const b of document.querySelectorAll('[data-version]'))b.setAttribute('aria-pressed',String(Number(b.dataset.version)===selected));
 const locked=states[selected]!=='In review';el('ok').disabled=el('rev').disabled=el('note').disabled=locked;
 el('comments').replaceChildren();const own=events.filter(e=>e.version===selected);
 if(!own.length){const p=document.createElement('p');p.className='sub';p.textContent='No decisions recorded for this version.';el('comments').append(p)}
 for(const e of own){const div=document.createElement('div');div.className='comment';const title=document.createElement('strong');title.textContent=e.decision;const note=document.createElement('p');note.textContent=e.comment;const stamp=document.createElement('small');stamp.textContent=new Date(e.timestamp).toLocaleString('en-US');div.append(title,note,stamp);el('comments').append(div)}
 el('events').replaceChildren();
 for(const e of events){const tr=document.createElement('tr');for(const t of ['V'+e.version,e.decision,e.comment,new Date(e.timestamp).toLocaleTimeString('en-US')]){const td=document.createElement('td');td.textContent=t;tr.append(td)}el('events').append(tr)}
 el('empty').hidden=events.length>0;el('export').disabled=!events.length;
}
function decide(decision){
 if(states[selected]!=='In review')return;
 const comment=el('note').value.trim();
 if(decision==='Edits requested'&&!comment){el('feedback').textContent='Add an actionable revision note before requesting edits.';el('note').focus();return}
 events.push({version:selected,decision,comment:comment||'Approved without additional notes.',timestamp:new Date().toISOString()});
 states[selected]=decision;el('note').value='';updateLength();render();
 el('feedback').textContent=decision+' for version '+selected+'. Recorded locally; nothing was sent.';
}
for(const b of document.querySelectorAll('[data-version]'))b.onclick=()=>{selected=Number(b.dataset.version);el('note').value='';updateLength();render();el('feedback').textContent='Reviewing version '+selected+'.'};
el('note').oninput=updateLength;
el('rev').onclick=()=>decide('Edits requested');el('ok').onclick=()=>decide('Approved');
el('reset').onclick=()=>{states=initial();events=[];selected=3;el('note').value='';updateLength();render();el('feedback').textContent='Sample workspace reset.'};
el('export').onclick=()=>{if(!events.length)return;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(events,null,2)],{type:'application/json'}));a.download='relay-review-history.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
el('seats').oninput=el('cycle').oninput=updatePricing;el('cycle').onchange=updatePricing;
render();updatePricing();updateLength();
