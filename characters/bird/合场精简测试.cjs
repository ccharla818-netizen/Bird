const assert=require('node:assert/strict')
require('./bird.js')
const {create,perceive,freightCatalog,gear}=BirdMechanic
assert.equal(Object.keys(freightCatalog).length,45)
for(const [w,q] of Object.values(freightCatalog))assert(w>0&&q>=1&&q<=10)
const rows=[{name:'书籍',shelf:2,warehouse:2,personal:2},{name:'木靠背椅',target:1}]
let got=0
const a=create({minute:600,groceryStock:()=>({rows,authorized:true,freightPaid:false}),onRestocked:b=>{got++;assert.equal(b.fee,4)}})
const s=a.service
assert.equal(a.state().Money,200)
const q=s.freight(rows)
assert.deepEqual([q.kg,q.fee,q.loads.length],[7,4,2])
assert.equal(q.lines.reduce((n,l)=>n+l.share,0),4)
assert.equal(s.freight([{name:'书籍',shelf:10}]).fee,0)
assert.equal(s.freight([{name:'双人沙发',target:3}]).loads.length,3)
assert.throws(()=>s.freight([{name:'未知',target:1}]))
s.weekly();s.weekly();assert.equal(s.amount('托管'),4)
s.load(s.save())
for(let n=0;n<22;n++){a.step();const j=a.trip();if(j)a.arrive(j.id,j.path[j.stage],j.stage,a.state().minute)}
assert.equal(s.inspect().contractIncome,4);assert.equal(s.amount('托管'),0);assert.equal(got,1)
const locked=create({minute:600,groceryStock:()=>({rows,authorized:true,freightPaid:true})});locked.step();assert.equal(locked.service.amount('托管'),0)
for(const money of [80,81,200]){
 const b=create({minute:1320,offer:item=>item==='分身药水'?{seller:'R008-grocery',stock:1,price:12}:null}),v=JSON.parse(b.service.save());v.S.money=money;b.service.load(JSON.stringify(v))
 b.step();b.service.load(b.service.save())
 for(let i=0;i<9;i++)b.step()
 assert.equal(b.service.amount('R008-grocery'),money>80?112:100)
 assert.equal(b.state().parts,money>80?24:27)
}
const z=create(),u=z.service,ticket={accepted:true,id:'p',price:9}
u.station(ticket);u.station(ticket);assert.equal(u.amount('R003-planner'),109);assert.equal(z.state().Money,191)
for(const distance of [5,5.01])assert.equal(perceive({sameScene:true,activeCall:true,audible:true,distance},'help'),distance===5)
const tool={name:'扳手'};gear.scan({id:'X',equipment:[tool]});assert.equal(tool.durability,undefined)
console.log('PASS 45项估重、缺货混运、单次托管、夜间分身、建站去重及呼救边界')
