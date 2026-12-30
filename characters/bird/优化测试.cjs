const assert=require('node:assert/strict')
require('./bird.js')
function make(state={},opts={}) {
 const a=BirdMechanic.create({minute:600,random:()=>.9,...opts})
 const v=JSON.parse(a.service.save());Object.assign(v.S,state);a.service.load(JSON.stringify(v));return a
}
const req={buyer:'A',name:'烤箱',kind:'维修',d:75,owner:1}
{
 const a=make({h:10,money:0},{offer:()=>({price:4,seller:'clinic'})}),s=a.service
 a.step();a.heal(40);assert.equal(s.inspect().medicalDebt,4);assert.equal(a.state().health,50)
 s.load(s.save());s.transfer('A',s.ID,14,'测试');a.step()
 assert.equal(s.inspect().medicalDebt,0);assert.equal(s.amount(s.ID),10)
}
{
 const s=make({e:40}).service
 assert.throws(()=>s.submit({...req,deadline:610}))
 s.submit({...req,deadline:640});assert.equal(s.inspect().orders[0].due,640)
 assert.throws(()=>make({},{minute:1230}).service.submit({...req,d:10}))
}
{
 const s=make({inventions:{made:3,stock:7,batches:[{quantity:2,paid:false}]}}).service
 assert.equal(s.dismantle(),true);assert.equal(s.dismantle(),false);assert.equal(s.sales().stock,5)
}
{
 const a=make({h:10},{live:true,weekly:true,sampleContract:true,grocer:'shop'}),s=a.service
 const speed=s.inspect().speed
 a.event('雨天');assert.equal(s.inspect().speed,speed*.85)
 a.event('强风');a.step();a.advanceAir();assert.equal(s.inspect().air[0].count,0)
 a.event('晴天');for(let i=0;i<6;i++){a.step();a.advanceAir()}
 assert.equal(s.inspect().air[0].count,2)
}
for(const split of [false,true]){
 const a=make({h:10},{live:true,weekly:true,sampleContract:true,grocer:'shop',weeklyOrder:split?undefined:{name:'大箱',kg:15,large:true}}),s=a.service
 for(let i=0;i<78;i++){a.step();a.advanceAir()}
 const order=s.inspect().orders[0]
 assert.equal(order.status,split?'部分签收':'退回')
 assert.equal(order.refund,split?5.4:7)
 assert.equal(s.inspect().late,0)
 if(split)assert.equal(order.cargo.returnedKg,12)
 assert.equal(s.amount('托管'),0);assert.equal(s.amount('shop'),split?96.4:100)
}
console.log('PASS 医疗记账、工期、库存、合同延期与退款')

