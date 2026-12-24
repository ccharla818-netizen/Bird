const assert=require('node:assert/strict')
require('./bird.js')
let id=BirdMechanic.cfg.id, rejected=false
const map={[id]:100,'托管':0,'大城市':0,A:70,B:0,C:0},seen=new Set()
const wallet={balance:k=>map[k],commit({key,rows}){
 if(rejected)return false
 if(seen.has(key))return true
 let copy={...map}
 for(const [from,to,sum] of rows){copy[from]-=sum;copy[to]+=sum}
 if(Object.values(copy).some(x=>!Number.isFinite(x)||x<0))return false
 Object.assign(map,copy);seen.add(key);return true
}}
const a=BirdMechanic.create({minute:600,weekly:true,samples:true,wallet,authorize:k=>k==='A'||k==='C',offer:()=>({seller:'B',price:3})}),s=a.service
assert.equal(a.state().orders.length,0)
const o={buyer:'A',name:'水泵',kind:'维修',d:75,requestId:'1'}
assert.throws(()=>s.submit({...o,buyer:'C'}));assert.throws(()=>s.submit({...o,buyer:'B'}))
assert.equal(s.submit(o),s.submit(o))
assert.equal(map.A,66);assert.equal(map['托管'],4)
rejected=true
for(let i=0;i<4;i++)a.step()
assert.equal(s.inspect().orders[0].status,'待结算')
rejected=false;s.retry();s.retry()
assert.equal(map[id],104);assert.equal(map['托管'],0)
s.buy('书籍');assert.equal(map.B,3)
s.transfer(id,'B',20,'建站','build1');s.transfer(id,'B',20,'建站','build1')
assert.equal(map.B,23);assert.equal(map[id],81)
s.submit({buyer:'A',name:'新货',kind:'正常单',from:9,to:10,kg:12,large:true})
for(let i=0;i<5;i++)a.step()
assert.equal(map['托管'],0)
assert.equal(Object.values(map).reduce((a,b)=>a+b),170)
console.log('PASS',map)
