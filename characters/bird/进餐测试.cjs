const assert=require('node:assert/strict')
require('./bird.js')
const bought=[]
const a=BirdMechanic.create({minute:600,offer:(item,id,n)=>({price:6,seller:'餐厅',done:q=>{if(item.endsWith('餐'))bought.push([n,q])}})})
for(let i=0;i<46;i++){
 const old=a.state(),s=a.step()
 if(s.action.includes('打包晚餐')){assert.equal(s.foodToday,.8);a.service.load(a.service.save())}
 if(s.foodToday>old.foodToday)assert.equal(s.Satiety,old.Satiety-1+24)
 if(s.action.includes('在家吃晚饭'))assert.equal(s.foodToday,1.6)
}
assert.equal(a.state().foodToday,0)
assert.deepEqual(bought,[[.8,.8],[.8,.8]])
for(const paid of [false,true]){
 const b=BirdMechanic.create({minute:870,offer:()=>paid?{seller:'餐厅',price:6}:null})
 let v=JSON.parse(b.service.save());v.S.b=95;v.S.lunch=2;b.service.load(JSON.stringify(v))
 let s=b.step()
 assert.equal(s.Satiety,paid?100:94);assert.equal(s.foodToday,paid?.8:0)
}
console.log('PASS 小鸟胃、份量回执、晚餐读档、外卖、上限、缺餐、跨日')
