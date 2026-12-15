const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('dist/index.html','utf8');
const [model,ui]=[...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(a=>a[1]);
new vm.Script(ui);
const api=vm.runInNewContext(model+';({fixtures,selectRows,compare,exportRows,sum})');
const data=api.fixtures();
assert.equal(data.length,768);
assert.equal(api.sum([{orders:2,sales:100,cost:70},{orders:1,sales:300,cost:120}]).margin,.525);
let checks=0;
for(const n of [3,6,12]) for(const r of ['','North','West','South','East']) for(const c of ['','Online','In-store']){
 const rows=api.selectRows(data,n,r,c);
 assert.equal(rows.length,n*(r?1:4)*(c?1:2)*4*2);
 const csv=api.exportRows(rows).split('\r\n').slice(1).map(l=>l.split(','));
 assert.equal(csv.length,rows.length);
 assert.ok(csv.every(a=>+a[1]>12-n&&(!r||a[2]===r)&&(!c||a[3]===c)&&+a[8]===a[6]-a[7]));
 api.compare(rows).forEach((v,i)=>{
 const subtotal=col=>csv.filter(a=>+a[0]===2025-i).reduce((s,a)=>s+Number(a[col]),0);
 assert.equal(v.sales,subtotal(6));assert.equal(v.profit,subtotal(8));assert.equal(v.orders,subtotal(5));assert.equal(v.margin,subtotal(8)/subtotal(6));
 });
 checks++;
}
console.log(checks,'filter combinations passed',api.compare(data));
const nodes={};
for(const id of html.matchAll(/id="([^"]+)"/g)){
 nodes[id[1]]={value:'',add(){},selectedOptions:[{text:'Test'}],querySelectorAll:()=>[]};
}
const doc={getElementById:id=>nodes[id],querySelectorAll:()=>[]};
nodes.period.value='12';nodes.metric.value='sales';
const context=vm.createContext({document:doc,Option:class{}});
vm.runInContext(model+'\n'+ui,context);
assert.match(nodes.cards.innerHTML,/1,834,448/);
for(const period of [3,6,12])for(const region of ['','North','South','East','West'])for(const channel of ['','In-store','Online'])for(const metric of ['sales','profit']){
 Object.entries({period,region,channel,metric}).forEach(([id,val])=>nodes[id].value=val);
 vm.runInContext('draw()',context);
 assert.equal(nodes.plot.innerHTML.match(/<rect /g).length,period*2);
 assert.equal(nodes.rows.innerHTML.match(/<tr>/g).length,4);
 assert.doesNotMatch(nodes.plot.innerHTML+nodes.cards.innerHTML+nodes.total.innerHTML,/NaN|undefined|Infinity/);
}
console.log('90 chart states passed in simulated DOM');
