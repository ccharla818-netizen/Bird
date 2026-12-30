const assert=require('node:assert/strict')
require('./bird.js')
const {create,wear,perceive}=BirdMechanic
function setup(money=29,energy=88,stock=1,live=false){
 const sales=[],a=create({minute:870,live,offer:(item,id,n)=>item.endsWith('餐')?{seller:'R006',price:7,stock,done:q=>{stock-=q;sales.push([item,n,q])}}:null})
 assert.equal(a.state().Satiety,100)
 const v=JSON.parse(a.service.save())
 Object.assign(v.S,{money,e:energy,b:51,lastMeal:v.S.n-48})
 a.service.load(JSON.stringify(v))
 return {a,sales}
}
{
 const {a,sales}=setup()
 const before=a.service.amount('R006')
 assert.equal(a.step().Satiety,100)
 assert.equal(a.state().Money,22)
 assert.equal(a.service.amount('R006'),before+7)
 a.service.load(a.service.save())
 assert.equal(a.service.buy('普通餐'),false)
 for(let i=0;i<36;i++)a.step()
 assert.equal(a.state().foodToday,0)
 assert.deepEqual(sales,[['普通餐',1,1]])
}
for(const args of [[6],[29,88,0]]){
 const {a,sales}=setup(...args)
 for(let i=0;i<4;i++)a.step()
 assert.equal(a.state().Satiety,47)
 assert.equal(sales.length,0)
 assert.equal(a.state().Money,args[0])
}
{
 const {a,sales}=setup(29,50,1,true)
 assert.match(a.step().action,/餐饮店吃午餐/)
 a.service.load(a.service.save())
 a.advanceAir(30)
 assert.equal(a.step().foodToday,1)
 assert.equal(sales.length,1)
}
{
 let meals=0
 const a=create({minute:540,offer:item=>item.endsWith('餐')?{price:6,seller:'R006',done:()=>meals++}:null})
 for(let i=0;i<336;i++)a.step()
 assert.equal(meals,7)
 assert.equal(a.state().Satiety,64)
}
assert.equal(wear.produce({d:1},10),10)
assert.equal(wear.produce({d:0},10),0)
for(const distance of [.25,.5,1,2,2.01]){
 const p={distance,walkDistance:distance,sameFloor:true,blocked:false}
 assert.equal(perceive(p),distance<=2)
 assert.equal(perceive(p,true),distance<=.25)
 assert.equal(perceive({...p,blocked:true}),false)
}
console.log('PASS 初始满饱腹、整份结算、余额与库存、堂食读档、七日午餐、耐久与感知')

{
 const a=create({minute:600,live:true})
 assert.equal(a.step().Satiety,100)
 a.advanceAir(29);assert.equal(a.state().Satiety,100)
 a.advanceAir(30);a.advanceAir(30);assert.equal(a.state().Satiety,99)
 assert.equal(Object.keys(a.state().Affinity).length,10)
 assert.deepEqual(Object.values(a.state().Affinity),Array(10).fill(50))
 const saved=JSON.parse(a.service.save());saved.S.friend[1]=37;a.service.load(JSON.stringify(saved))
 assert.equal(a.state().Affinity['R006-chef'],37)
}
for(const now of [179,180,539,540]){
 const a=create({minute:Math.floor(now/30)*30,nowMinute:()=>now})
 const o={buyer:'R006',kind:'急单',from:1,to:0,name:'物资',kg:2}
 const night=now>=180&&now<540
 if(night)assert.throws(()=>a.service.submit(o))
 assert.equal(a.service.quote({...o,emergency:'救命药品',kind:'正常单'}).fee,night?14.5:7.5)
}
