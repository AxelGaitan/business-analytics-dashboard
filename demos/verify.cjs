function verify(relay,flow){
let count=0
const check=(a,b)=>{if(a!==b)throw Error(String(a)+' != '+b);count++}
const doc={getElementById:id=>nodes[id],createElement:()=>({click(){}})}
let nodes={}
function run(html,keys){
nodes={}
for(const [,id] of html.matchAll(/ id=(\w+)/g))nodes[id]={selectedIndex:0,value:'',textContent:'',replaceChildren(){},append(){}}
nodes.seats&&(nodes.seats.value='4',nodes.cycle.value='15')
return Function('document',html.split('<script>')[1].split('</script>')[0]+';return {'+keys+'}')(doc)}
let {price}=run(relay,'price')
for(let i=1;i<=100;i++){check(price(i,12),12*i);check(price(i,15),15*i)}
for(let i of [0,101,2.2,-1,NaN])check(price(i,15),null)
nodes.cycle.value='12';nodes.cycle.oninput();check(nodes.terms.textContent,'$576 billed annually · Save $144 per year')
nodes.ok.onclick();check(nodes.status.textContent,'Approved');nodes.reset.onclick();check(nodes.ok.disabled,false);nodes.rev.onclick();check(nodes.status.textContent,'Edits requested')
let {classify,examples,records}=run(flow,'classify,examples,records')
for(let [i,q] of ['Billing','Shipping','Access','Manual'].entries())check(classify(examples[i]).queue,q)
for(let [m,q] of [['INVOICE','Billing'],['Late parcel','Shipping'],['locked','Access'],['hello','Manual'],['login invoice','Manual'],['','Manual']])check(classify(m).queue,q)
nodes.run.onclick();nodes.route.value='Manual';nodes.route.onchange();nodes.save.onclick();check(records[0].queue,'Manual');check(records[0].suggestion,'Billing');check(nodes.download.disabled,false);nodes.clear.onclick();check(nodes.download.disabled,true)
nodes.msg.value=' ';nodes.run.onclick();check(nodes.save.disabled,true)
return count}
const read=name=>require('node:fs').readFileSync(__dirname+'/'+name+'.html','utf8')
console.log(verify(read('Relay'),read('TriageDesk'))+' checks passed in simulated DOM')