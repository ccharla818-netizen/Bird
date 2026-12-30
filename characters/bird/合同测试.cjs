const assert=require('node:assert/strict')
require('./bird.js')
const {create,cfg}=BirdMechanic, id=cfg.id
const run=(a,n)=>{for(let i=0;i<n;i++)a.step()}
const order={name:'书籍',kg:5,qty:10}
{
 const a=create({minute:600,weekly:true,sampleContract:true,grocer:'shop',live:true}),s=a.service
 a.step()
 assert.equal(s.amount('shop'),91);assert.equal(s.amount('托管'),9)
 a.advanceAir();assert.equal(s.inspect().earned,0)
 for(let i=0;i<15;i++){
  a.step();a.advanceAir()
  const j=a.trip()
  if(j)a.arrive(j.id,j.path[j.stage],j.stage,a.state().minute)
 }
 assert.equal(s.inspect().contractIncome,9);assert.equal(s.inspect().contractCount,1)
 assert.equal(s.amount('托管'),0);assert.equal(s.inspect().air[0].income,0)
 assert.equal(s.inspect().orders[0].progress,100)
}
{
 const a=create({minute:600,grocer:'shop',weeklyOrder:order,initialBalances:{shop:3}}),s=a.service
 run(a,2);assert.equal(s.inspect().orders.length,0);assert.equal(s.amount('shop'),3)
 s.transfer('系统','shop',1,'补款');run(a,3);assert.equal(s.amount('shop'),0)
 assert.equal(s.inspect().contractIncome,4)
 s.load(s.save());run(a,4);assert.equal(s.inspect().contractCount,1)
}
{
 const b={[id]:100,shop:100,'托管':0},stock=[{owner:'shop',name:'书籍',qty:20,place:9,weightKg:.5}]
 let fail=true
 const wallet={balance:k=>b[k],commit({rows}){if(fail&&rows[0][0]==='托管')return false
 for(const [x,y,v] of rows){b[x]-=v;b[y]+=v}return true}}
 const a=create({minute:600,wallet,grocer:'shop',stock,weeklyOrder:order,validateSnapshot:()=>true}),s=a.service
 const t=a.state()
 assert.deepEqual([t.Health,t.Energy,t.Satiety,t.Mood,t.Money,t.Affinity['R008-grocery']],[100,100,100,100,100,50])
 run(a,3);assert.equal(s.inspect().orders[0].status,'待结算')
 assert.equal(s.inspect().earned,0);assert.equal(s.inspect().contractIncome,0)
 assert.equal(b.shop,96);assert.equal(b['托管'],4)
 s.load(s.save());fail=false;a.step();s.retry();s.retry()
 assert.equal(b[id],104);assert.equal(b['托管'],0);assert.equal(b.shop,96)
 assert.equal(s.inspect().contractIncome,4);assert.equal(s.inspect().earned,4)
 assert.equal(stock[0].qty,10);assert.equal(stock[1].qty,10)
 assert.ok(a.state().Affinity['R008-grocery']>50)
}
{
 const a=create({minute:600,grocer:'shop',weeklyOrder:()=>null})
 run(a,3);assert.equal(a.service.inspect().orders.length,0)
}
console.log('PASS 合同分批签收、余额不足、读档补结、双向账本、六项属性、无进货不扣款')
