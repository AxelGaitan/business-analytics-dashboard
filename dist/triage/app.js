'use strict';
// Synthetic English training vocabulary; no external model or service.
const el=id=>document.getElementById(id);
const examples=['I was charged twice for one invoice.','Where is my parcel? The tracking link shows a delay.','I cannot login after a password reset.','Refund my payment and update my delivery.','Can you tell me more about your company?'];
const train={Billing:'invoice payment charged charge refund card billing twice duplicate receipt price subscription',Shipping:'parcel shipping shipment tracking delivery package courier address arrived delay delayed shipped',Access:'login password reset account locked access authentication verification code sign signin unlock'};
const templates={Billing:'Could you share the invoice reference and transaction date? Please omit card details.',Shipping:'Could you share your order number so we can check the latest delivery scan?',Access:'What error appears when you try to sign in? Please do not send passwords or verification codes.',Manual:'Could you clarify which issue you would like us to address first?'};
const vocabulary=new Set(Object.values(train).join(' ').split(' '));
function classify(text){
 const words=(text.toLowerCase().match(/[a-z]+/g)||[]).filter(w=>vocabulary.has(w));
 const scores=Object.entries(train).map(([name,corpus])=>{
  const tokens=corpus.split(' '),hits=words.filter(w=>tokens.includes(w));
  return {name,hits,score:words.reduce((s,w)=>s+Math.log((1+tokens.filter(t=>t===w).length)/(tokens.length+vocabulary.size)),0)};
 }).sort((a,b)=>b.score-a.score);
 const matched=scores.filter(x=>x.hits.length);
 return {queue:matched.length===1?matched[0].name:'Manual',words:[...new Set(words)],reason:matched.length>1?'Mixed-category vocabulary':matched.length===0?'No familiar terms':'Recognized vocabulary'};
}
let records=[],suggestion=null;
function invalidate(){
 suggestion=null;el('save').disabled=el('route').disabled=el('reply').disabled=true;
 el('reply').value='';el('route').value='Manual';el('result').textContent='Awaiting classification';el('signals').textContent='Recognized words will appear here.';
 el('length').textContent=el('msg').value.length+' / 2500';
}
el('msg').oninput=()=>{invalidate();el('feedback').textContent='Classify the revised request before approving.'};
el('sample').onchange=()=>{el('msg').value=examples[el('sample').selectedIndex];invalidate();el('feedback').textContent='Sample loaded. Classify to continue.'};
el('route').onchange=()=>{el('reply').value=templates[el('route').value];el('feedback').textContent='Queue changed. Review the replacement template before approval.'};
el('run').onclick=()=>{
 invalidate();const message=el('msg').value.trim();
 if(!message){el('result').textContent='Enter a request.';return}
 suggestion=classify(message);el('result').textContent=suggestion.queue;el('signals').textContent=suggestion.reason+' · '+(suggestion.words.join(', ')||'No matching words');
 el('save').disabled=el('route').disabled=el('reply').disabled=false;el('route').value=suggestion.queue;el('reply').value=templates[suggestion.queue];el('feedback').textContent='Review the queue and response draft, then approve locally.';
};
function cell(tr,text,badge=false){const td=document.createElement('td');if(badge){const span=document.createElement('span');span.className='queue';span.textContent=text;td.append(span)}else td.textContent=text;tr.append(td)}
function render(){
 el('log').replaceChildren();
 records.forEach(r=>{const tr=document.createElement('tr');cell(tr,r.message);cell(tr,r.suggestion,true);cell(tr,r.queue,true);cell(tr,new Date(r.reviewed).toLocaleTimeString('en-US'));el('log').append(tr)});
 el('count').textContent=records.length;el('manual').textContent=records.filter(r=>r.queue==='Manual').length;el('overrides').textContent=records.filter(r=>r.suggestion!==r.queue).length;el('download').disabled=el('clear').disabled=!records.length;el('empty').hidden=records.length>0;
}
el('save').onclick=()=>{
 if(!suggestion||!el('msg').value.trim())return;
 if(!el('reply').value.trim()){el('feedback').textContent='Add a response first.';return}
 records.push({message:el('msg').value.trim(),suggestion:suggestion.queue,queue:el('route').value,reply:el('reply').value.trim(),reviewed:new Date().toISOString()});
 render();el('msg').value='';invalidate();el('feedback').textContent='Decision approved locally. No message was sent.';
};
el('clear').onclick=()=>{records=[];render();el('feedback').textContent='Review history cleared.'};
el('download').onclick=()=>{if(!records.length)return;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(records,null,2)],{type:'application/json'}));a.download='triage-reviewed.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
el('sample').onchange();render();
