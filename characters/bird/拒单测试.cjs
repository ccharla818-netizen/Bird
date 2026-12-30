const assert=require('node:assert/strict')
require('./bird.js')
const req={buyer:'A',name:'烤箱',kind:'维修',d:78,owner:1}
function create(minute=600,patch={},affinity=30,random=0,options={}){
 const a=BirdMechanic.create({minute,random:()=>random,...options}),s=a.service
 const v=JSON.parse(s.save());Object.assign(v.S,patch);v.S.friend[1]=affinity;s.load(JSON.stringify(v));return s
}
function refused(s,o={},reason){
 const old=[s.amount('A'),s.amount('托管'),s.inspect().orders.length]
 let receipt
 assert.throws(()=>s.submit({...req,...o}),e=>{receipt=e.refusal;return receipt&&receipt.reason.includes(reason)})
 assert.deepEqual([s.amount('A'),s.amount('托管'),s.inspect().orders.length],old)
 return receipt
}
for(const n of [4,5,19,20,69,70,79,80]){
 const s=create(1320,{},n)
 if(n<80)refused(s,{},'营业')
 else assert.equal(s.submit(req),1)
 const a=create(1290,{},n)
 if(n<70)refused(a,{},'营业')
 else assert.equal(a.submit(req),1)
 const b=create(1350,{},n)
 if(n<20)refused(b,{privateRequest:true},n<5?'好感':'营业')
 else assert.equal(b.submit({...req,privateRequest:true}),1)
}
for(const [money,p] of [[20,14],[30,35],[80,70],[201,84],[301,98]]){
 const s=create(1380,{a:'在家读新书',book:true,money})
 assert.equal(refused(s,{privateRequest:true},'读新书').probability,p)
}
for(const [patch,reason] of [[{e:29},'体力'],[{h:29},'就医'],[{m:29},'心情'],[{p:0},'零件']])refused(create(600,patch),{},reason)
refused(create(600),{d:100},'耐久')
refused(create(600),{kind:'正常单',kg:51,from:1,to:2},'50')
refused(create(600),{kind:'正常单',kg:1,from:2,to:2},'地点')
refused(create(600,{},30,0,{initialBalances:{A:0}}),{},'余额')
let s=create();s.submit(req);refused(s,{},'同一物品')
s=create();s.incident('A','欠款',5);refused(s,{},'欠款');s.incident('A','欠款',0);s.submit(req)
s=create();s.incident('A','偷窃');refused(s,{privateRequest:true},'偷窃')
s=create(600,{m:80});s.incident('A','恶作剧');s.incident('A','恶作剧')
for(let i=0;i<4;i++)refused(s,{requestId:String(i)},'恶作剧')
assert.equal(s.inspect().Mood,83);assert.equal(s.inspect().friend[1],28)
s.load(s.save());refused(s,{requestId:'0'},'恶作剧');assert.equal(s.inspect().friend[1],28)
refused(s,{name:'微波炉'},'恶作剧');assert.equal(s.inspect().Mood,85);assert.equal(s.inspect().friend[1],26)
s=create(240);refused(s,{},'睡眠');assert.equal(s.submit({...req,emergency:'公共设施抢修'}),1)
refused(create(240,{h:0}),{emergency:'公共设施抢修'},'就医')
s=create(600,{a:'午休'},30,1)
s.submit(req);s.submit({...req,name:'微波炉'});refused(s,{name:'冰箱'},'打断')
console.log('PASS 好感度边界、资产、救援、资金、休息、拒单幂等、心情上限')
