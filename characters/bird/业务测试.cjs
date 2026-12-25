const assert=require('node:assert/strict')
require('./bird.js')
const {create,gear}=BirdMechanic
const batch={buyer:'A',recipient:'B',kind:'合同',from:9,to:10,name:'书籍',kg:5,qty:10,requestId:'weekly'}
function run(a,n){for(let i=0;i<n;i++)a.step()}
{
 const stock=[{owner:'A',name:'书籍',place:9,qty:30,weightKg:.5}]
 const a=create({stock,minute:600,grocer:'A'}),s=a.service
 assert.equal(s.submit(batch),s.submit(batch))
 assert.equal(s.amount('A'),96)
 assert.equal(stock[0].qty,20)
 assert.throws(()=>s.submit({...batch,requestId:'extra'}))
 assert.throws(()=>s.submit({...batch,kind:'正常单',requestId:'bad',qty:31,kg:15.5}))
 a.step();s.load(s.save());run(a,5)
 assert.equal(stock[1].owner,'B');assert.equal(stock[1].qty,10)
 assert.equal(s.report().delivery,4);assert.equal(s.amount('托管'),0)
 assert.equal(s.inspect().air[0].count,1)
 run(a,330)
 assert.equal(s.submit({...batch,requestId:'next'}),2)
 assert.equal(stock[0].qty,10)
}
{
 const stock=[{owner:'A',name:'书籍',place:9,qty:10}]
 const a=create({stock,minute:600}),s=a.service
 const order={...batch,kind:'正常单',requestId:undefined}
 let id=s.submit(order);s.stopOrder(id)
 assert.equal(s.amount('A'),100);assert.equal(stock[0].qty,10)
 assert.throws(()=>s.stopOrder(id))
 id=s.submit({...order,value:12,life:.1})
 run(a,4)
 assert.equal(s.inspect().orders[0].status,'过期');assert.equal(s.amount('A'),112)
 assert.equal(stock.length,1);assert.equal(stock[0].qty,0);assert.equal(s.amount('托管'),0)
}
{
 const a=create({minute:600,live:true}),s=a.service
 const id=s.submit({...batch,kind:'正常单',large:true,kg:20})
 a.step()
 assert.equal(a.trip().stage,0);assert.equal(a.arrive(id,10,1,620),false)
 assert.equal(a.arrive(id,9,0,622),true)
 s.load(s.save());assert.equal(a.trip().stage,1)
 assert.equal(a.arrive(id,10,1,628),true)
 assert.equal(a.arrive(id,10,1,629),false)
 assert.equal(s.amount('托管'),0)
}
{
 gear.scan({id:'A',equipment:[{id:'scale',name:'秤',d:49}]})
 const e=gear.all.get('A:scale'),a=create({minute:600,autoRepair:['A']}),s=a.service
 a.step();assert.equal(e.use(),false);assert.equal(e.efficiency,0)
 s.load(s.save());run(a,7)
 assert.equal(e.d,100);assert.equal(e.locked,false);assert.equal(s.report().repair,12)
 assert.equal(s.inspect().orders.length,1);assert.equal(e.use(),true)
}
console.log('PASS 周配、库存、跨周存档、退单、过期赔付、人工交接、自动送修与锁定')
