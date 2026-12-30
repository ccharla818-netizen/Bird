(function(root){
'use strict'
if(root.BirdMechanic)return
const ID='halfsky.mechanic',cfg={id:ID,roleId:'R007',version:'1.9.0',serviceTitle:'好鸟物流·维修',role:'机械维修师兼无人机物流运营者',entry:'bird.js',sprite:'bird.png',model:'bird.glb',anchor:'feet',height:1.7,stepMinutes:30,spawn:'城郊住宅',initial:{money:200,energy:100,health:100,mood:100,parts:30,drones:1,Health:100,Energy:100,Satiety:100,Mood:100,Money:200,Affinity:50}}
const roleCodes=['mechanic','chef','shepherd','doctor','inventor','planner','prankster','officer','performer','thief','grocery']
const roleIds=['R007','R006','R011','R001','R009','R003','R005','R002','R010','R004','R008']
function roleIndex(id){
 const key=String(id).split('-')[0],i=roleIds.indexOf(key)
 const n=i<0?roleCodes.indexOf(key):i
 return n<0?undefined:n
}
function sight(action=''){return /睡眠|昏睡|昏迷/.test(action)?0:2}
function perceive(p,mode=false,state={}){
 if(!p||p.sameScene===false||p.active===false)return false
 const d=p.distance
 if(!Number.isFinite(d)||d<0)return false
 if(mode==='help')return p.sameScene===true&&p.activeCall===true&&(p.audible!==false&&d<=5)
 if(!sight(state.action)||p.sameFloor!==true||p.blocked!==false||p.sameRoom===false)return false
 if(!mode||mode==='look')return d<=2
 if(p.acrossWater||p.reachable===false||p.atPoint===false)return false
 const path=p.walkDistance
 if(!Number.isFinite(path)||path<d)return false
 return path<=(mode==='talk'?0.5:0.25)
}
const dialogue=Object.freeze({"request":"我想要购买一份...,谢谢！","accept":"好的！无人机会去码头取货送到你店里，大货我会亲自运。","decline":"对不起，今晚排单满了，最早要明天，可以接受吗？"})
function accepted(o){
 if(o.kind==='维修')return '好的！我来检修。'
 if(o.from===9&&o.to===10)return dialogue.accept
 return o.large?'好的！大货我会亲自运。':'好的！我会按你填的地址取货、送达。'
}
function refused(reason){
 return /下班前来不及完成|今天的工作时间已满|积压超过 6 小时/.test(reason)?dialogue.decline:''
}
const priv={};
(function(root){
  const presets=Object.fromEntries(['烤箱','灶具','农业机械','医疗设备','对讲机','音响','冰柜','家电','规划设备'].map(n=>[n,[1,'次']]))
  function num(x){if(!Number.isFinite(x)||x<0)throw RangeError('需要非负数');return x}
  function efficiency(d){return num(d)>0?1:0}
  function attach(id,owner,name,rate,unit,d=100){
    const defaults=presets[name]||[]
    rate=rate??defaults[0];unit=unit??defaults[1]
    if(!id||!name||owner==null||!unit||!num(rate))throw Error('请填写唯一编号、持有人、设备名、正损耗量和触发单位')
    return {id,owner,name,rate,unit,d:Math.min(100,num(d))}
  }
  function wear(item,unit,count=1){
    if(!Number.isInteger(count)||count<0)throw RangeError('次数应为非负整数')
    return {...item,d:Math.max(0,item.d-(item.unit===unit?item.rate*count:0))}
  }
  function repair(d){
    if(num(d)>=100)return null
    const [parts,gain,minutes,fee]=d>=75?[1,25,30,4]:d>=50?[2,50,120,7]:[4,100,180,12]
    return {parts,gain,minutes,fee,after:Math.min(100,d+gain)}
  }
  function produce(item,base){return item.locked?0:num(base)*efficiency(item.d)}
  root.TownWear=Object.freeze({attach,wear,repair,produce,efficiency,presets})
})(priv);
const W=priv.TownWear
const hair='#382f49',ink='#222437',skin='#ffcea0',gold='#ffac42',cream='#fff0cd',coat='#317572',dark='#204552',leather='#854534',silver='#c5d8db'
const boxes=[]
function box(x,y,z,w,h,d,color,part='body'){boxes.push({x,y,z,w,h,d,color,part})}
for(let s of [-1,1]){
 let leg=s>0?'right':'left'
 box(s*2,3,0,3.6,5,3.6,dark,leg);box(s*2,1,.55,3.8,2,5,ink,leg);box(s*2,2,.9,3.8,.6,4,leather,leg)
 box(s*4.65,8.75,0,2.3,4,3.5,coat);box(s*4.65,7,0,2.4,1,3.6,gold);box(s*4.65,6,0,2.2,1.7,3,leather)
}
box(0,8.8,0,7.4,6.6,4.6,coat);box(0,9.1,2.4,.6,5,.3,cream)
box(0,6.6,0,8,1.4,5.4,leather);box(0,6.6,2.85,2,1.2,.3,gold)
box(-3.4,6.15,2.9,2.6,2.8,1.4,leather);box(-3.4,6.7,3.7,2.7,.9,.4,gold)
box(3.8,6.5,3.1,.7,4,.6,silver);box(3.8,8.4,3.1,1.8,.65,.7,silver)
box(0,11.7,0,7,1.6,5.9,gold);box(-1,10.4,3,1.6,2,.4,gold)
box(0,16,-.9,11,9,8.4,hair);box(0,15.7,2,9,6.4,5,skin)
box(0,19.7,.4,11,3,9,hair);box(0,22,-3,6,3.8,5,hair);box(0,21.5,-2.6,6.3,.9,5.7,gold)
box(-2.7,18.6,4.6,4.4,2.3,1.1,hair);box(1.5,19,4.6,4,1.8,1.1,hair)
for(let s of [-1,1]){
 box(s*5,15.6,3.1,1.5,5.6,2.7,hair)
 box(s*2.35,15.5,4.6,1.05,2,.4,ink);box(s*2.35,16.15,4.85,.52,.5,.1,'#ffffff')
 box(s*3.34,14.3,4.6,1.35,.65,.25,'#eb906f')
 for(let i=0;i<3;i++)box(s*(5.8+i*.9),15.1+i*1.15,-.1,2.3,1.7,2.8,i===0?gold:cream)
 box(s*2.6,20,.7,4,2.6,9,gold);box(s*2.6,20,5.4,3,1.8,.6,dark);box(s*2.95,20.3,5.77,1.15,.7,.15,silver)
}
function create(opts={}){if(opts.groceryStock&&!opts.grocer)opts={...opts,grocer:'R008-grocery'};if(opts.wallet)opts={...opts,samples:false}
 const TownWear=W,render=()=>{}
const cap=x=>Math.min(100,Math.max(0,x)),rnd=n=>Math.abs(Math.sin(n*1267.1)*8173)%1
// 地点、居民、角色交集
const places=['维修铺','早餐店','牧场','疗愈教堂','回收屋','规划所','河畔公园','执法所','剧场','旧码头','杂货铺','城郊住宅'].map((v,i)=>opts.locations?.[i]||v)
const people=['机械维修师','早餐店老板','牧师','疗愈师','发明家奶奶','规划师','特殊访客','执法者','音乐剧演员','小偷','杂货铺老板']
const jobs=['小发明','检修烤箱','修灌溉泵','配送急药','交换旧件','配送图纸','干扰面板','找回零件','听音乐','偷走零件','寄送杂货']
const desc=['鸟类拟人 · 兼营无人机物流','为她备餐，请她修烤箱、送早点。','兼营农田，托她检修灌溉泵。','在教堂提供治疗，托她为居民急送药品。','交流机械改造，每天首次交流增加 2 经验。','委托她把图纸送往执法所。','弄乱调度面板，暂停两个营业步。','协助追回失窃的零件，也会送修对讲机。','午休为她演奏，委托她调整音箱。','趁人不注意拿走两件库存，可找执法者。','每周签约补货，按正常运费七五折取整。晚上出售研发书籍，也会送修冰柜。']
const colors=['#b26ac7','#ed784d','#70934d','#6884cd','#a87958','#367c86','#d84446','#385981','#d35787','#50475e','#eb9d36','#b86b49']
const xy=i=>[[80,108],[244,108],[410,108],[663,108],[80,266],[244,266],[410,266],[663,266],[80,420],[663,420],[410,420],[244,420]][i]
const road=i=>i===-1?[680,141]:opts.coords?opts.coords(i):[xy(i)[0],xy(i)[1]+33]
const pretty=c=>c.startsWith('聊天')?'与'+people[+c.slice(2)]+'聊天':c;let S,sel=0,running=false,dt=0,prev=0,anim=0,was=true
const tick=()=>S.n%48,day=()=>1+Math.floor(S.n/48),hour=()=>String(tick()>>1).padStart(2,'0')+(tick()%2?':30':':00'),log=x=>{opts.onLog?.(x);return S.log.unshift([day(),hour(),x])},F=()=>(1-Math.exp(-.04*S.perf))/(1-Math.exp(-4)),V=()=>10+10*F(),M=()=>5+5*F()
const bot=()=>({d:100,b:100,f:null})
const orders={'自用午餐':[1,0,1],'寄送杂货':[10,5,4],'配送急药':[3,11,2],'配送图纸':[5,7,3],'配送早餐':[1,2,4]}
orders['每周进货']=[9,10,20]
orders['杂货铺进货']=[9,10,5]
function endpoints(c,path){
 const pair=(path??orders[c]).slice(0,2)
 if(pair.length!==2||pair[0]===pair[1]||!pair.every(n=>Number.isInteger(n)&&places[n]))throw Error('请选择两个不同的有效地点')
 return Object.freeze(pair)
}
const goods='酒 1|派 0.5|薯条 0.2|调料 0.3|小蛋糕 0.5|外套 1|鞋子 1|帽子 0.2|T恤 0.2|毛衣 0.6|裙子 0.4|裤子 0.5|眼镜 0.1|耳环 0.05|项链 0.1|架子 6|椅子 5|毛巾 0.2|肥皂 0.1|书籍 0.5|枕头 1|纸巾 0.3|闹钟 0.4|台灯 1.5|洗洁精 1|彩灯 0.5|花环 0.5|烟花 1|气球 0.1|面具 0.2|贺卡 0.05|普通零件 0.25|手机 0.3|笔记本电脑 2.5|电视机 8|音响 3|魔法药水 0.3'.split('|').map(s=>{let [n,m]=s.split(' ');return {n,m:+m,land:['架子','椅子','电视机','烟花'].includes(n)}})
const total=items=>Math.round(items.reduce((n,p)=>n+p.m,0)*100)/100
function fare(w,type='正常单',food=false,nighttime=false){
 let base=type==='缓单'?2.5:type==='急单'?(nighttime?14:food?3.5:7):3.5
 let price=base+.5*(Math.ceil(w)-1)
 return w<=0?0:type==='合同'?Math.floor(price*.75):price
}
function plan(items){
 let loads=[],ground=[]
 for(let p of [...items].sort((a,b)=>b.m-a.m)){
 let land=p.land||p.m>M(),bins=land?ground:loads,limit=land?50:M()
 let batch=bins.find(b=>b.m+p.m<=limit+1e-8)
 if(!batch){batch={land,m:0};bins.push(batch)}
 batch.m=total([batch,p])
 }
 return [...loads,...ground]
}
function packed(w,land=false,split=false){return split?Array.from({length:Math.ceil(w)},(_,i)=>({m:Math.min(1,Math.round((w-i)*100)/100),land} )):[{m:w,land}]}
function record(j,items){
 j.items=items.map(i=>({...i}));j.weight=j.mass=total(items);j.loads=plan(items);j.trips=0;j.air=0;j.ground=0
}
function freight(rows){
 if(!Array.isArray(rows))throw Error('缺少补货清单')
 const items=[],lines=[],seen=new Set()
 for(const r of rows){
  const name=r.name?.trim(),info=freightCatalog[name]
  if(!name||seen.has(name))throw Error('商品名为空或重复，请合并同名行')
  seen.add(name)
  const [target,shelf,warehouse,personal]=[r.target??info?.[1],r.shelf??0,r.warehouse??0,r.personal??0]
  if(![target,shelf,warehouse,personal].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=5000))throw Error(name+' 请检查目标和库存')
  const qty=Math.max(0,target-shelf-warehouse-personal)
  if(!qty)continue
  const kg=r.weightKg??gear.estimate(name)?.kg
  if(!Number.isFinite(kg)||kg<.01||kg>50||cash(kg)!==kg)throw Error(name+' 请核实单件重量（0.01–50 kg）')
  if(items.length+qty>5000)throw Error('请拆分清单')
  const land=!!(r.large??info?.[2])||kg>M()
  for(let k=0;k<qty;k++)items.push({n:name,m:kg,land})
  lines.push({name,qty,kg,land,weight:cash(kg*qty),estimated:r.weightKg==null})
 }
 const kg=total(items),fee=fare(kg,'合同')
 let sum=0,allocated=0
 for(const l of lines){
  sum=cash(sum+l.weight)
  l.share=cash(cash(fee*sum/kg)-allocated);allocated=cash(allocated+l.share)
  l.unitFee=l.share/l.qty
 }
 return {lines,kg,fee,items,loads:plan(items)}
}
function station(ticket){
 if(!ticket?.id||ticket.accepted!==true||!Number.isFinite(ticket.price)||ticket.price<=0)throw Error('需要规划师的建成验收单与报价')
 if(opts.wallet&&opts.verifyStation?.(ticket)!==true)throw Error('等待社区验收')
 return transfer(ID,'R003-planner',ticket.price,'无人机站验收',session+'-station-'+ticket.id)
}
function weekly(){
 if(opts.groceryStock&&opts.groceryReady?.()===false)return
 if(!opts.grocer||(!opts.weeklyOrder&&!opts.groceryStock&&!opts.sampleContract)||day()%7!==1||tick()<20||weeks.has(week())||S.autoWeek===week())return
 const buyer=opts.grocer
 try{
  const snap=opts.groceryStock?.(week()+1)
  if(opts.groceryStock&&(!snap||snap.freightPaid!==false||snap.authorized!==true))throw Error('等待杂货铺授权并确认未收固定运费')
  const bill=snap?freight(snap.rows??groceryRows(snap)):null
  const input=bill?(bill.kg?{name:'周进货',kg:bill.kg,qty:bill.items.length}:false):typeof opts.weeklyOrder==='function'?opts.weeklyOrder(week()+1):opts.weeklyOrder
  if(input===null||input===false){S.autoWeek=week();S.contractNote='本周不进货 · 不收费';return}
  if(!input&&!opts.sampleContract)return
  const o={...(input||{name:'每周进货',kg:total(S.items)}),buyer,recipient:buyer,owner:10,kind:'合同',from:9,to:10,requestId:'auto-contract-'+week()}
  if(bill&&opts.reachable?.(9,10)===false)throw Error('码头至杂货铺不可达')
  if(bill&&opts.reachable?.(9,10)===false)throw Error('码头至杂货铺不可达')
  const id=submit(o,bill),j=S.q.find(v=>v.id===id)
  S.autoWeek=week()
  if(!j)return
  if(bill){record(j,bill.items);j.manifest=bill.lines}
  else if(!input)record(j,S.items)
  S.contractNote='合同 #'+id+' · 已托管 '+j.paid+' 币，整批签收自动结款'
  log(S.contractNote)
 }catch(e){
  const note='周一进货待处理 · '+e.message
  if(S.contractNote!==note){S.contractNote=note;log(note)}
 }
}
function validWeight(el){return el.value!==''&&el.checkValidity()}

const repair={'检修冰柜':[10,50],'检修烤箱':[1,75],'修灌溉泵':[2,20],'调试音箱':[8,80],'维修对讲机':[7,60]}
const stamp=n=>'D'+(1+Math.floor(n/48))+' '+String((n%48)>>1).padStart(2,'0')+':'+(n%2?'30':'00')
const night=t=>t>=6&&t<18,open=t=>t>=20&&t<=43
const grades=[['小损耗',25,1,1,10,2],['中损耗',50,2,4,20,5],['大损耗',100,4,6,30,8]]
function spec(r){let [name,gain,parts,steps,e,k]=grades[r>=75?0:r>=50?1:2];let q=TownWear.repair(r);steps=q.minutes/30;return {fee:q.fee,name,gain,parts,steps,e,k,r,after:cap(r+gain)}}
function summary(f){return f.name+' · 耐久 '+f.r+' → '+f.after+' · '+f.parts+' 件零件'}
function assemble(){
if(S.bots.length===5&&S.x>=100&&S.perf<100&&S.p>=5){S.p-=5;S.x-=100;S.perf+=25;S.m=cap(S.m+10);log('全队性能升级 · 零件 −5，性能 '+S.perf+'/100');return}
if(S.bots.length>=5||S.x<100||S.p<10)return
S.p-=10;S.x-=100;S.m=cap(S.m+15);S.bots.push(bot());log('装配第 '+S.bots.length+' 架无人机，零件 −10，剩 '+S.p)
}
function mend(d){if(d.f||d.d===100)return false
let f=spec(d.d)
if(S.p<f.parts||S.e<50)return false
S.p-=f.parts;spendEnergy(f.e);S.service={slot:S.bots.indexOf(d),d,f,left:f.steps*15}
log('自修无人机 · '+f.steps*15+' 分钟，零件 −'+f.parts);service();return true}
function service(){let {d,f,left}=S.service;S.a='自修无人机 · '+Math.min(left,30)+' 分钟';S.work=true
if(left<=30){salvage(f.parts);d.repairs=(d.repairs||0)+1;d.d=f.after;d.readyAt=S.n*30+left;S.service=null;xp(2);log('检修完成 · '+summary(f)+'，经验 +2')}
else S.service.left-=30}


function salvage(n){S.scrap+=n;log('拆下废旧机械零件 +'+n+'，现有 '+S.scrap)}
function recycle(){
 const count=Math.floor(S.scrap/2)
 if(!count){log('至少需要 2 个废旧机械零件');return 0}
 const tx={scrap:2*count,parts:count,minute:S.n*30}
 if(opts.wallet&&!opts.approveRecycle){log('等待发明家确认交换');return 0}if(opts.approveRecycle&&opts.approveRecycle({...tx})!==true){log('等待发明家确认');return 0}
 S.scrap-=tx.scrap;S.recycled+=count;S.p+=count
 S.friend[4]=cap(S.friend[4]+1);meet();log('发明家回收 '+tx.scrap+' 个旧件，获得 '+count+' 个再生机械零件，已入库')
 return count
}
function init(){S={startedAt:opts.minute??540,scrap:0,recycled:0,birds:0,workN:0,indoor:0,thirst:0,breakUntil:0,doctor:0,owed:0,claims:0,rain:false,gear:Object.keys(TownWear.presets).map((name,i)=>TownWear.attach('demo'+i,[1,1,2,3,7,8,10,10,5][i],name)),mode:'auto',burst:0,n:opts.minute===undefined?18:Math.max(0,Math.floor(opts.minute/30)),e:100,h:100,m:100,b:100,w:50,p:30,k:Infinity,x:0,perf:0,bots:[bot()],friend:people.map(()=>50),loc:0,old:0,a:'起床 · 准备出门',q:[],todo:[],supply:0,lock:0,lost:0,log:[],fixed:0,sent:0,money:200,weekly:!!opts.weekly,weekDay:1,weekEarn:0,weekCount:0,items:opts.live?[...packed(8,false,true),...packed(12,true)]:packed(20,false,true),meals:0,costs:{meal:0,drink:0,book:0,show:0,clinic:0},earn:0,repIncome:0,partsSpent:0,spent:0,late:0,id:0,sleep:0,lastSleep:0,lunch:0,dinner:0,book:false,study:0,drink:false,history:[],auto:!!opts.samples,buy:true};dt=sel=0;daily();render()}
function daily(){if(!S.auto)return
let i=day()-1;order(['寄送杂货','配送图纸','配送早餐'][i%3],'正常单');order(Object.keys(repair)[i%5],'正常单');if(i%3===0)order('调试音箱','缓单')}
function order(c,type,r,items,path){if(orders[c])path=endpoints(c,path)
let t=tick(),urgent=type==='急单',start=urgent||open(t)?S.n:S.n-t+(t<20?20:68)
let end=start-start%48+48
let j={created:S.n*30,id:++S.id,c,type:urgent?'急单':type,start,due:urgent?start+4:type==='缓单'?start+336:end,path,state:'',mass:orders[c]?.[2]||0}
if(repair[c]){j.fix=spec(r??repair[c][1]);j.price=j.fix.fee}
else{record(j,items||packed(j.mass));j.price=fare(j.mass,j.type,false,night(t))}
let price=j.price
if(S.n<S.breakUntil&&!urgent&&type!=='合同'){j.start=Math.max(start,S.breakUntil);j.due=type==='缓单'?j.start+336:j.start-j.start%48+48;j.state='暂停接单'}S.q.push(j);log('#'+j.id+' '+c+(j.weight?' '+j.weight+'kg':'')+' · '+j.type+' ¥'+price+'，'+stamp(j.start)+' 接单，'+stamp(j.due)+' 到期'+(j.fix?' · '+summary(j.fix):''));return j}
function add(c,type,r){
let msg=''
if(c==='主角'){sel=0;render();return}
if(orders[c]||repair[c]){order(c,type||(c==='配送急药'?'急单':'正常单'),r);msg=S.log[0][2]}
else if(c==='补货'){
if(S.supply)msg='已订购，'+stamp(S.supply)+' 到货'
else if(S.money<5+reserve())msg='预留午餐后不足 5 币'
else{S.supply=S.n-tick()+66;try{transfer(ID,'大城市',5,'采购 20 个零件')}catch(e){S.supply=0;log(e.message);return}S.partsSpent+=5;msg='向大城市订购 20 件零件，−¥5，'+stamp(S.supply)+' 到货'}}
else if(c==='干扰面板'){incident(6,'恶作剧');S.lock=2;S.m=cap(S.m-10);msg='面板受扰，需 2 步复位'}
else if(c==='偷走零件'){incident(9,'偷窃');let z=Math.min(2,S.p);if(z)S.m=cap(S.m-10);S.lost+=z;S.p-=z;msg='失窃 '+z+' 件零件'}
else if(c==='找回零件'&&!S.lost)msg='目前没有失窃的零件'
else{S.todo.push(c);msg=pretty(c)+'已加入个人安排'}
if(!orders[c]&&!repair[c])log(msg);render()}
const cash=v=>Math.round((v+1e-9)*100)/100
function rating(minutes,food,urgent,defer,loss){
 if(loss)return [0,loss==='丢失'?-10:-7]
 if(minutes<=0)return [defer ? .9 : 1,defer?0:urgent&&minutes<0?5:3]
 let band=minutes<=60?0:minutes<=120?1:2
 return [(food?0:[.8,.5,0][band])*(defer ? .9 : 1),[-1,-2,-3][band]]
}
function finish(j){
if(!S.q.includes(j))return
S.q.splice(S.q.indexOf(j),1);let end=j.at??((S.n+1)*30),cutoff=Math.round(j.due*30)+(j.extension&&j.type==='合同'?1440:0),late=end>cutoff
let [factor,aff]=rating(end-cutoff,false,j.type==='急单',j.defer,j.loss)
j.price=cash(j.price*(j.type==='合同'&&j.extension&&!j.loss?1:factor))
if(j.loss){S.claims=cash(S.claims+j.value);}
S.m=cap(S.m+(late||j.loss?-8:j.fix?.parts===4?5:1))
if(j.stop&&j.type==='合同')weeks.delete(Math.floor(j.created/10080));if(j.stop){j.price=0;aff=j.loss?aff:0;late=false}
const tool=gear.all.get(j.device);if(tool){tool.locked=false;if(!j.stop)tool.repair(j.fix.after)}
if(j.cargo)handover(j,j.loss||(j.stop?'退回':'已签收'),j.loss||places[j.path[j.stop?0:1]])
if(j.stop)bucket().failed++;else{bucket().done++;if(late)bucket().late++}
if(j.fix&&!j.stop){let key=j.deviceName||j.c;if(!seenTools.has(key)){seenTools.add(key);xp(2);log('首次拆解 '+key+' · 经验 +2')}salvage(j.fix.parts);xp(({1:1,2:2,4:3})[j.fix.parts]);if(j.device){let item=S.gear.find(x=>x.id===j.device);if(item)item.d=j.fix.after}}

release(j,end);settleRecord(j,end,late);if(late)S.late++
let id=j.owner??j.path?.[1]??orders[j.c]?.[1]??repair[j.c][0];if(id>0&&id<people.length)S.friend[id]=cap(S.friend[id]+aff);else if(j.buyer){const c=(S.contacts??={})['@'+j.buyer]??={};c.affinity=cap((c.affinity??50)+aff)}
if(!j.stop){if(orders[j.c])S.sent++;else S.fixed++}
let a='#'+j.id+' '+j.c+(j.path?' '+places[j.path[0]]+'→'+places[j.path[1]]:'')+' · '+(j.stop&&!j.loss?j.stop:j.loss?j.loss+'赔 ¥'+j.value:j.partial?'部分签收':late?'逾期 '+(end-cutoff)+' 分':j.defer?'延期九折':j.extension?'延期内送达':'准时')+' · 好感 '+(aff>0?'+':'')+aff+(dues.has(j.id)?' 待结算 ¥':' +¥')+j.price+' · '+(j.weight?j.weight+'kg · 空运 '+j.air+' 趟 / 亲送 '+j.ground+' 趟':j.method)
S.history.unshift(hm(end)+' '+a);S.log.unshift([1+Math.floor(end/1440),hm(end).split(" ")[1],a])}
function delivered(j){if(j.cargo?.expires&&j.cargo.expires<=(j.at??(S.n+1)*30)){stopOrder(j.id,"过期",true);return}if(j.type==='合同')j.signedKg=cash(j.weight-total(j.loads));if(j.loads.length){delete j.at;j.state='分批待送'}else finish(j)}
const hm=min=>stamp(Math.floor(min/30)).slice(0,-2)+String(min%60).padStart(2,'0')
function route(j,fast=false){
 const [from,to]=j.path, mass=j.loads?.[0]?.m??j.mass
 const pts=[0,from,to,0].map(road)
 const legs=pts.slice(1).map(([x,y],i)=>Math.hypot(x-pts[i][0],y-pts[i][1])*5)
 const speed=15*V()*(fast?2:1)*(S.rain?.85:1),boost=opts.booster?.(),[a,b,r]=legs.map((m,i)=>Math.ceil((m-(boost&&i===1?Math.min(m,300)/3:0))/speed))
 const L=legs.reduce((a,b)=>a+b),sign=a+4+b+2
 return {from,to,mass,L,legs,a,b,r,sign,t:sign+r,fast,cost:Math.ceil((L/500+mass*2)*(fast?1.5:1)),wear:fast?4:2}
}
function pending(){return S.q.filter(j=>orders[j.c]&&(!S.breakUntil||S.n>=S.breakUntil||j.type==="急单"||j.type==="合同")&&j.start<=S.n&&!j.loads[0]?.land&&!j.hand&&j.state!=='在途'&&(open(tick())||j.type==='急单'||j.due<=S.n-tick()+(tick()<18?0:48))).sort((a,b)=>(b.type==='急单')-(a.type==='急单')||a.due-b.due||a.id-b.id)}
function launch(j,d,min,self=false,auto=false){if(S.check&&d===S.bots[0])return false
 if(S.wind||S.service?.d===d||d.readyAt>min||j.loads?.[0]?.land||d.f||d.d<30)return false
 let f=route(j),hot=!self&&(S.mode==='fast'||S.mode==='auto'&&j.type==='急单'&&(pending().length>1||j.due*30-min-f.sign<30||S.burst>min))
 if(hot){let h=route(j,true);if(d.b>=h.cost+10)f=h}
 if(d.b<f.cost+10)return false
 if(!self){const boost=opts.booster?.();if(boost)boost.left--;j.loads.shift();j.trips++;j.air++;j.mass=total(j.loads)}j.method=f.fast?'高耗能':'普通飞行';j.state='在途'
 d.f={...f,age:0,j,self};d.b-=f.cost;d.d-=f.wear;if(!auto){spendEnergy(2);S.dispatched=true}if(d.d<30){S.m=cap(S.m-5);log('无人机故障 · 情绪 −5')}
 S.log.unshift([1+Math.floor(min/1440),hm(min).split(' ')[1],j.method+' · '+j.c+' '+f.mass+'kg · '+(f.L/1000).toFixed(2)+' km，'+f.sign+' 分签收 / '+f.t+' 分返航，电 −'+f.cost+'，耐久 −'+f.wear])
 return true
}
function dispatch(j,self=false){
 if(fleetOrder().some(d=>launch(j,d,S.n*30,self))){S.a=self?'无人机取午餐':'派飞 · '+j.c;return true}
 if(self)return false
 let [a,b]=j.path,dist=(i,k)=>road(i).reduce((n,v,h)=>n+Math.abs(v-road(k)[h]),0)
 if(S.e<30){rest('体力低 · 暂缓配送');return true}
 let load=j.loads.shift();j.trips++;j.ground++;bucket().manual++;j.mass=total(j.loads);j.tripWeight=load.m;j.cart=load.land||load.m>10
 j.hand=Math.ceil(((dist(S.loc,a)+dist(a,b))*5/(j.cart?50:4000/60)+10)*.6/30);j.total=j.hand;j.pickSteps=Math.max(1,Math.ceil((dist(S.loc,a)*5/(j.cart?50:4000/60)+4)*.6/30));j.hand=j.total=Math.max(j.hand,j.pickSteps+1);j.method=j.cart?'推车亲送':'步行亲送';j.state='亲送中';log(j.method+' · '+j.c+' '+load.m+'kg，预计 '+j.hand*30+' 分钟');return carry(j)
}
let trip=null
function arrive(id,place,stage,minute){
 if(!trip||trip.id!==id||trip.stage!==stage)return false
 let j=S.q.find(q=>q.id===id)
 if(!j||place!==j.path[stage])return false
 S.loc=place
 if(stage===0){handover(j,'运输中','维修师');trip.stage=1;j.state='已取货';log('#'+id+' 在'+places[place]+'装货');return true}
 j.hand=0;j.at=minute;trip=null;S.a='卸货完成 · '+places[place];delivered(j);return true
}
function carry(j){
 if(opts.live){
 if(!trip)trip={id:j.id,cart:j.cart,path:j.path,stage:0,kg:j.tripWeight}
 S.work=true;S.a=j.method+' · '+j.c
 if(j.total>0){spendEnergy((j.cart?8:5)*(opts.carryFactor?.()||1));j.total--}
 return
 }let [a,b]=j.path;let remain=j.pickSteps-(j.total-j.hand);if(remain===1){S.loc=a;handover(j,'运输中','维修师')}if(j.hand===1)S.loc=b;S.a=(remain>0?(j.cart?'空车取货':j.type==='急单'?'赶路取货':'步行取货'):j.method)+' · '+j.c;S.work=true;spendEnergy((j.cart?8:5)*(opts.carryFactor?.()||1));if(!--j.hand){delivered(j)}}
function assign(min){
 if(S.blocked){
  if(!S.lock&&(S.wait||S.h<30)){
   const q=pending().filter(j=>j.type==='合同'&&j.buyer&&j.paid!=null&&min<j.due*30+1440)
   for(const d of fleetOrder()){const i=q.findIndex(j=>launch(j,d,min,false,true));if(i>=0)q.splice(i,1)}
  }
  return
 }
 if(S.e<2)return
 let q=pending()
 if(q.filter(j=>j.type==='急单').length>=2)S.burst=min+60
 for(let d of fleetOrder()){if(S.e<2||!q.length)break;const i=q.findIndex(j=>launch(j,d,min));if(i>=0)q.splice(i,1)}
 if(!q.length&&S.e>=2)sendCity(min)
}
let flown=0;function fleet(until=30){
 if(!flown)for(let d of S.bots)d.trace=[]
 for(;flown<until;flown++){let i=flown
 if(opts.live&&i===29&&!opts.readSatiety)S.b=cap(S.b-1)
 let min=(S.n-1)*30+i
 if(i){S.n--;assign(min);S.n++}
 for(let d of S.bots){
 let f=d.f;d.trace.push(f?{...f}:null)
 if(f){
 bucket().busy++;f.age++
 if(f.cityWeek){cityMinute(d,f,min);continue}
 if(!f.aborted&&!f.self&&f.age===f.a+4)handover(f.j,'运输中','无人机 '+(1+S.bots.indexOf(d)))
 if(!f.aborted&&f.age===f.sign){if(f.self&&S.lunch===1){S.lunch=2;log('午饭已送到，免配送费')}else if(!f.self){f.j.at=min+1;if(!f.j.loads.length)f.j.finalDrone=S.bots.indexOf(d);delivered(f.j);bucket().air++;d.count=(d.count||0)+1}}
 if(f.age>=f.t){d.km=(d.km||0)+f.L/1000;d.f=null}
 }else if(d.d>=30&&S.service?.d!==d&&!(d.readyAt>min)){let z=Math.min(20/30,100-d.b,S.k*10);d.b=Math.min(100,d.b+z);S.k=Math.max(0,S.k-z/10)}
 }}
}
function flightAt(f){
 let a=[0,f.from,f.to,0].map(road),t=f.age
 let i=t<f.a?0:t<f.sign?1:2
 let p=cap(100*(t-[0,f.a+4,f.sign][i])/Math.max(1,[f.a,f.b,f.r][i]))/100
 return a[i].map((v,k)=>v+(a[i+1][k]-v)*p)
}
function xp(n){if(S.perf<100){bucket().xp+=n;S.x+=n;assemble()}}
function spendEnergy(v){S.e=cap(Math.round((S.e-v*(S.h>=30&&S.h<=60?1.1:1))*10)/10)}
// 成品独立计数，经验倍率和技术上限均不改变产量。
function inventions(){
 return S.inventions??={made:0,stock:0,sold:0,income:0,batches:[]}
}
const salePrice=10, itemKg=0.5, cityMeters=3000
function sendCity(min){
 const v=inventions(), batch=v.batches.find(b=>b.transport&&!b.paid&&b.delivered<b.quantity)
 if(S.wind||!batch||min<batch.week*10080||S.bots.some(d=>d.f?.cityWeek))return
 const pieces=Math.min(batch.quantity-batch.delivered,Math.floor(M()/itemKg))
 const mass=pieces*itemKg,L=2*cityMeters,cost=Math.ceil(L/500+mass*2)
 const d=fleetOrder().find(d=>canLaunch(d,cost,min))
 if(!d)return
 const leg=Math.ceil(cityMeters/(15*V())),sign=4+leg+2
 d.f={cityWeek:batch.week,pieces,j:{id:'city-'+batch.week,c:'小发明外销'},age:0,from:0,to:-1,a:0,b:leg,r:leg,t:sign+leg,sign,L,mass,cost,wear:2,fast:false}
 d.b-=cost;d.d-=2;spendEnergy(2);S.dispatched=true
 batch.trips++;batch.drone=S.bots.indexOf(d)+1
 log('第 '+batch.week+' 周外销 · 无人机 '+batch.drone+' 发往城外 · '+pieces+' 件 · 往返 '+L/1000+' km · 电量 −'+cost+' · 耐久 −2')
}
function cityMinute(d,f,min){
 const batch=inventions().batches.find(b=>b.week===f.cityWeek)
 if(f.age===f.sign){
  batch.delivered+=f.pieces;bucket().air++;d.count=(d.count||0)+1
  log('大城市签收 '+f.pieces+' 件小发明 · 本批 '+batch.delivered+'/'+batch.quantity+' · 无人机返航')
  settleExports(min+1)
 }
 if(f.age>=f.t){
  d.km=(d.km||0)+f.L/1000;d.f=null;batch.returned=(batch.returned||0)+1
  log('外销无人机 '+batch.drone+' 已返回维修铺')
 }
}
function salesView(){
 const v=inventions(),quantity=Math.floor(v.made*2/3)
 const reserved=v.batches.reduce((n,b)=>n+(b.paid?0:b.quantity),0)
 return {week:week()+1,made:v.made,quantity,expected:quantity*salePrice,unitPrice:salePrice,flight:S.bots.find(d=>d.f?.cityWeek)?.f?.cityWeek||null,
 stock:v.stock,reserved,surplus:Math.max(0,v.stock-reserved-v.made),available:v.stock-reserved,sold:v.sold,income:v.income,
 last:v.batches.length?{...v.batches[v.batches.length-1]}:null}
}
function settleExports(minute){
 const v=inventions()
 for(const b of v.batches){
  if(b.paid||(b.transport&&b.delivered<b.quantity))continue
  try{
   pay([['大城市',ID,b.amount]],'小发明外销 · 第 '+b.week+' 周 · '+b.quantity+' 件 × '+(b.amount/b.quantity)+' 币',session+'-exports-'+b.week,minute)
  }catch(e){
   if(!b.alert){b.alert=true;log('第 '+b.week+' 周外销待收款 · '+e.message)}
   continue
  }
  b.paid=true;b.minute=minute
  v.stock-=b.quantity;v.sold+=b.quantity;v.income+=b.amount;S.earn=cash(S.earn+b.amount)
  log('第 '+b.week+' 周外销 '+b.quantity+' 件小发明，到账 '+b.amount+' 币')
 }
}
function closeSalesWeek(){
 const v=inventions(),quantity=Math.floor(v.made*2/3)
 v.batches.push({week:S.n/336,made:v.made,quantity,amount:salePrice*quantity,transport:true,delivered:0,trips:0,returned:0,paid:quantity===0})
 v.made=0
 if(quantity)log('每周外销备货 · '+quantity+' 件，等待自有无人机')
 settleExports(S.n*30-1)
}


function develop(){
S.madeToday=(S.madeToday||0)+1;const vStock=inventions();vStock.made++;vStock.stock++;bucket().produced=(bucket().produced||0)+1
let v=(S.book&&S.readTonight?10:5)+(S.inspired?2:0);S.inspired=false
if(S.perf<100){xp(v);if(S.x>=100)log('研发已满 · 等待补充零件')}
else v=0
S.m+=5;log('小发明完成 · 经验 +'+v)}
function rest(a){S.a=a;S.e+=4;S.m+=2;if(/看云|观鸟/.test(a)){S.loc=6;S.m+=2;if(++S.birds===2){S.inspired=true;log('观察飞鸟满 1 小时 · 下一次发明 +2 经验')}}}
// 每个生活日只买一整份午餐。0 未购、1 在途、2 已领、3 已吃。
const mealPortion=1,satietyRate=2
function mealStats(){
 return {mealPortion,satietyRate,foodToday:S.foodToday??S.meals,mealSatiety:(opts.mealBase??37)*satietyRate}
}
function reserve(){return S.lunchPrice??opts.mealPrice??7}
function eat(){
 if(S.meals||S.lunch!==2)return
 S.lunch=3;S.meals=S.foodToday=1;S.lastMeal=S.n
 const before=S.b
 S.b=cap(S.b+mealStats().mealSatiety);S.e+=4;opts.onMeal?.({id:ID,minute:S.n*30,satiety:S.b-before,energy:4})
 S.loc=1;S.a='餐饮店吃午餐'
 log(S.a+' · 整份午餐，饱腹 +'+(S.b-before))
}
function music(){if(S.money<80||!buy('音乐节目'))return rest('安静休息');S.a='听音乐剧演员的节目';S.e+=4;S.m+=6}
function meet(){if(S.meetDay!==dayForNight()){S.meetDay=dayForNight();xp(2);log('与发明家交流 · 经验 +2')}}




function cloneActive(){return S.potionNight===dayForNight()&&S.loc===11&&(tick()>=44||tick()<6)}
function study(){if(!S.study&&(S.madeToday||0)>=(cloneActive()?6:3))return rest('今天试制完成 · 坐着发呆');if(S.m<30)return rest('看云观鸟');S.work=true;S.ind=true;S.a='设计与试制小发明';if(S.study){S.study=0;develop()}else{S.study=1;spendEnergy(5);S.p--;S.k--;log("试制小发明 · 零件 −1")
if(cloneActive()){S.study=0;S.a='分身协作 · 试制小发明';develop()}}}
function job(j){
if(!orders[j.c])S.loc=0
if(orders[j.c])return dispatch(j)
if(!j.left){let {steps:l,e,parts:p,k}=j.fix
if(S.p<p){j.state='缺件';if(j.type==='正常单'&&!j.defer&&!j.customDue){j.defer=true;j.due+=48;log('#'+j.id+' 缺件，延期至次日结束')}return}
if(j.state==='缺件')j.state='';if(S.e<repairFloor(j.fix)){rest('恢复体力再修');return}
if(S.k<k){rest('等待供电');return}
spendEnergy(e);S.k-=k;S.p-=p;j.extra=rnd(j.id+31)<.15?10:0;j.left=l;j.method=summary(j.fix);log('#'+j.id+' 开工 · 零件 −'+p+'，剩 '+S.p)}
S.work=true;S.ind=true;j.state='检修中';S.a=(j.deviceName?'检修'+j.deviceName:j.c)+' · 剩 '+Math.round(j.left*30+j.extra)+' 分钟';if(--j.left<=0){if(j.extra&&j.left===0){j.left=1/3;j.extra=0;S.a='维修复检 · 追加 10 分钟';return}if(j.left<0)j.at=S.n*30+10;j.durability=j.fix.after;finish(j)}}
function act(){
let t=tick(),live=S.q.filter(j=>j.start<=S.n).sort((a,b)=>(b.type==='急单')-(a.type==='急单')||a.due-b.due||a.id-b.id)

let due=j=>j.type==='急单'||j.due<=S.n-t+(t<18?0:48)
let urgent=live.some(j=>j.type==='急单'&&j.state!=='在途')
let working=open(t),active=live.filter(j=>j.state!=='在途'&&(working||due(j)))
active.sort((a,b)=>(b.type==='急单')-(a.type==='急单')||Number(b.fix?.r<25)-Number(a.fix?.r<25)||a.due-b.due||(S.friend[b.owner]||0)-(S.friend[a.owner]||0))
let urgentWork=active.some(j=>j.type==='急单')
if(S.service)return service()
let hand=live.find(j=>j.hand);if(hand)return carry(hand)
const promised=active.some(j=>j.buyer&&j.paid!=null)
if(!promised&&S.m<15&&!S.broken){S.broken=true;S.breakUntil=S.n+4;log('情绪低谷 · 非紧急订单暂停 2 小时')}
if(S.m>=15)S.broken=false
if(S.n<S.breakUntil&&!urgent&&!promised)return rest('看云观鸟')
if(S.m<30&&!urgent&&working&&!promised)return rest('看云观鸟')
if(!promised&&S.m<40&&!urgent&&working&&!S.drink){if(!buy('饮料')){S.drink=true;S.w+=32;S.a='店内喝水';return}S.loc=1;S.a='早餐店买喜欢的饮料';S.w+=32;S.m+=10;S.drink=true;return}


const priority=active.find(j=>j.buyer&&(S.m<30||j.due*30<=S.n*30+queuedMinutes(j)+30))
if(priority&&!S.lock&&!urgent){job(priority);if(priority.state!=='缺件'||priority.left)return}
if(t===18&&!urgent){S.loc=11;S.a='洗漱、准备出门';return}
if(t===19&&!urgent){S.loc=0;spendEnergy(3);S.a='步行去维修铺';return}
if(working)S.loc=0



if((working||urgent)&&S.lock){S.lock--;S.a='复位面板';return};if(working&&S.check&&!S.bots[0].f){S.check=false;if(mend(S.bots[0]))return;log('首机无需维修或资源不足')}
if(t>=29&&t<33&&!urgent&&!S.meals){
 if(!S.lunch){
  if(!buy('普通餐')){S.a='午餐未成交 · 喝水解渴';S.w+=32;return}
 }
 if(S.lunch===1){rest('等待午餐');return}
 eat();return
}
if(working&&!urgent&&(S.w<=45||S.m<40&&!S.drink)){const purchased=S.m<40&&buy('饮料');S.loc=purchased?1:0;S.a=purchased?'早餐店买饮料':'店里喝水';S.w+=32;if(purchased){S.m+=10;S.drink=true};log(S.a);return}
if(working&&t>=30&&t<33&&!urgent){if(t===32)music();else rest('午休');return}
for(let j of active){if(j.loads&&!j.loads[0]?.land&&S.bots.some(d=>d.f)&&j.due-S.n>4&&j.type!=='急单')continue;job(j);if(j.state!=='缺件'||j.left)return}
if(!working&&live.some(j=>due(j)&&j.state==='在途')){rest('等待签收');return}
if(working){
let bad=S.bots.find(d=>!d.f&&d.d<40)
if(bad&&mend(bad))return;
if(S.study)return study()
if(S.workN>=16&&!S.rain)return rest('看云观鸟')
if(S.chat){let i=S.chat;S.chat=0;S.friend[i]=cap(S.friend[i]+3);S.m+=4;S.a='与'+people[i]+'聊天';return}
if(!S.todo.length&&t===26&&opts.nearby){let p=opts.nearby(),i=typeof p==='object'?(perceive(p,'talk',{action:S.a,Health:S.h})?roleIndex(p.id):null):roleIndex(p)??p;if(people[i]&&i){S.chat=i;S.a='打招呼';return}}
let c=S.todo.shift()
if(c==='交换旧件'){S.loc=4;S.a=recycle()?'交换旧件':'未交换旧件';return}
if(c==='找回零件'){S.p+=S.lost;S.lost=0}
if(c?.startsWith('聊天')){let i=+c.slice(2);if(i===4)meet();S.friend[i]=cap(S.friend[i]+3);S.m+=4}
if(c==='听音乐')return music()
if(c==='看云'||c==='观鸟'||S.m<30)return rest('看云休息')
if(c&&c!=='小发明'){S.a=pretty(c);log(S.a);return}
if(c&&S.e>=50&&S.x<100&&S.p&&S.k>=1)return study()
if(c)S.todo.unshift(c)
if(!S.rain&&(t===35||S.m<60&&tick()%2===0))return rest('看云观鸟');return rest(t===20?'开店巡检':t===43?'清点工具、关店':S.loc===0?'坐着发呆':'发呆')}
if(S.dinner<3){
if(S.dinner===0)S.dinner=1
if(S.dinner===1){S.loc=10;S.a='逛杂货铺'
if((t>=44||t<6)&&amount(ID)>80&&S.potionNight!==dayForNight()&&buy('分身药水')){S.potionNight=dayForNight();S.a+=' · 购入分身药水';log('购入分身药水 · 今晚试制用时减半')}
let found=dayForNight()%2===1;S.readTonight=false;S.book=opts.collectBook?opts.collectBook():found&&S.buy&&S.money>=40&&buy('书籍');found=S.book||found;if(S.book)S.m=cap(S.m+5);if(S.book)S.a+=' · 买到书';log(found?(S.book?'买到机械书，今晚经验翻倍':'发现书籍，未购买'):'今晚没有新书')}
if(S.dinner===2){S.loc=11;S.a=S.book?'带着新书步行回家':'步行回家';spendEnergy(3)}

log(S.a);S.dinner++;return}
S.loc=11
if(t===6&&S.m>60&&S.p&&S.e>=50&&rnd(day()+73)<.2){S.a='灵感突现 · 补画草图';xp(1);return}
if(night(t)){S.a='睡眠';S.e+=Math.round((S.sleep+1)*25/3)-Math.round(S.sleep*25/3);S.sleep++;return}
if(S.dinner===3){S.dinner=4;S.w+=32;if(!S.book){S.a='在家喝水休息';return}}
if(S.book&&!S.readTonight){S.a='在家读新书';S.readTonight=true;return}
if(S.m>=30&&(S.study||S.x<100&&(cloneActive()||t<=4&&t%2===0)&&S.p>0&&S.k>=1&&S.e>=50&&S.m>=30))return study()
music()}
function dayForNight(){return day()-(tick()<18?1:0)}

const healthState=()=>S.h<=0?'昏迷 · 系统呼救':S.h<10?'请医生上门':S.h<30?'前往医院':S.h<=60?'体力消耗 +10%':'健康'
function emergency(){
 if(S.h<30||S.todo.includes('就医')||S.wait){
 S.todo=S.todo.filter(v=>v!=='就医')
 S.a=S.h===0?'昏迷 · 系统请求医生上门':S.h<10?'请求医生上门':'医院候诊'
 if(S.h>=10)S.loc=3
 if(!S.wait){S.wait=true;opts.requestDoctor?.({id:ID,home:S.h<10,health:S.h});S.clinic=3;log(S.a+' · 等待治疗回执')}
 if(S.doctor>0&&--S.clinic<=0)heal(S.doctor)
 return true}
 if(S.e<20||S.forced){S.a='低体力昏睡';S.forced=true;S.e=cap(S.e+4);if(S.e>=40)S.forced=false;return true}
 return false
}
// Shared admission and execution estimates. All durations below are minutes.
function repairFloor(f){return f.parts===1?30:50}
function queuedMinutes(j){
 if(j.state==='在途')return 0
 if(j.fix)return j.left?Math.ceil(j.left*30):j.fix.steps*30
 if(j.hand)return j.hand*30
 return (j.loads||[]).reduce((sum,l)=>sum+(l.land?groundTime(j.path,l.m,true):30),0)
}
function groundTime([from,to],kg,large){
 const dist=(a,b)=>road(a).reduce((n,v,i)=>n+Math.abs(v-road(b)[i]),0)*5
 const speed=large||kg>10?50:4000/60
 const pick=Math.ceil((dist(S.loc,from)/speed+4)*.6/30)
 return Math.max(1+Math.max(1,pick),Math.ceil(((dist(S.loc,from)+dist(from,to))/speed+10)*.6/30))*30
}
function fleetOrder(){
 return [...S.bots].sort((a,b)=>((b.b+b.d)-(a.b+a.d))||((a.count||0)-(b.count||0)))
}
function canLaunch(d,cost,min){
 return !S.wind&&!d.f&&!(S.check&&d===S.bots[0])&&S.service?.d!==d&&!(d.readyAt>min)&&d.d>=30&&d.b>=cost+10
}
function medicalBalance(){return cash((S.bills||[]).reduce((n,b)=>n+b.left,0))}
function repay(){
 const b=S.bills?.[0]
 if(!b||S.h<30)return
 const n=Math.min(b.left,Math.max(0,cash(amount(ID)-Math.max(10,reserve()))))
 if(!n)return
 try{transfer(ID,b.to,n,'归还治疗费',b.key+'-'+b.left)}
 catch(e){S.notice='医疗欠款待重试 · '+e.message;return}
 b.left=cash(b.left-n);if(!b.left)S.bills.shift()
 log('归还治疗费 '+n+' 币 · 尚欠 '+medicalBalance()+' 币')
}
function heal(gain){
 if(!S.wait||!Number.isFinite(gain)||gain<=0)return false
 const offer=opts.offer?.('治疗',ID,1)
 if(!offer||!offer.seller||!Number.isFinite(offer.price)||offer.price<0){S.notice='等待医生报价';return false}
 if(amount(ID)<offer.price){
  const key=session+'-clinic-'+S.n
  const ok=opts.allowCredit?opts.allowCredit({key,from:ID,to:offer.seller,fee:offer.price})===true:!opts.wallet
  if(!ok){S.notice='等待医生确认赊账';return false}
  ;(S.bills??=[]).push({to:offer.seller,left:offer.price,key})
  log('紧急治疗 · 赊账 '+offer.price+' 币')
 }else try{transfer(ID,offer.seller,offer.price,'治疗')}catch(e){S.notice=e.message;return false}
 S.h=cap(S.h+gain);S.wait=false;S.a='已接受治疗';S.notice=''
 try{offer.done?.(1)}catch(e){S.notice='治疗回执待核实 · '+e.message}
 log('医生回复 · 健康 +'+gain);return true
}
function contractWatch(){
 for(const j of [...S.q]){
  if(j.type!=='合同'||!j.buyer)continue
  const now=S.n*30
  if(now>=j.due*30+1440){
   if(j.state==='在途'&&S.bots.some(d=>d.f?.j===j&&d.f.age<d.f.sign))continue
   if(!j.cargo.stock&&j.signedKg>0){
    const raw=j.paid
    j.price=cash(raw*j.signedKg/j.weight);j.partial=true;j.at=now
    j.loads=[];if(trip?.id===j.id)trip=null
    j.cargo.deliveredKg=j.signedKg;j.cargo.returnedKg=cash(j.weight-j.signedKg)
    finish(j)
   }else stopOrder(j.id,'退回',true)
   continue
  }
  if(!j.extension&&(now>=j.due*30||S.wait||S.h<30||S.forced||S.wind)){
   j.extension=true
   S.contractNote='合同 #'+j.id+' · 交付受阻，最晚 '+hm(j.due*30+1440)+'，届时退回未送部分'
   log(S.contractNote)
   opts.onContractDelay?.({id:j.id,buyer:j.buyer,until:j.due*30+1440})
  }
 }
}
function cooldownKey(o){
 return JSON.stringify([o.buyer,o.kind,o.asset||o.cargoId||o.name.trim(),o.from,o.to,!!o.unpaid])
}
function cooling(o){
 if(o.kind==='合同'||o.emergency)return
 const r=S.cooldowns?.find(c=>c.key===cooldownKey(o))
 if(!r||requestMinute()>=r.until)return
 if(r.icon==='cloud'&&r.reason==='心情低落'&&S.m>=30)return
 if(r.activity&&S.a!==r.activity)return
 throw refusalError({...r,face:!!o.inPerson})
}
function rememberRefusal(o,d,r){
 if(o.emergency||o.kind==='合同'||!d.loss&&!d.mood&&!d.interrupts)return
 const limit=d.reason.includes('恶作剧')?120:d.reason.includes('午休')?30:60
 const activity=/读新书|研发|听节目|午休|放松/.test(d.reason)?S.a:null
 S.cooldowns=(S.cooldowns||[]).filter(c=>c.until>d.now&&c.key!==cooldownKey(o)).slice(-99)
 S.cooldowns.push({...r,key:cooldownKey(o),activity,until:d.now+limit})
}
function dismantle(){
 const view=salesView()
 if(view.surplus<2)return false
 inventions().stock-=2;S.p++;log('拆解上周留存小发明 2 件 · 可用零件 +1');return true
}
function endDay(){
 let sleep=S.sleep>=12?3:S.sleep>=8?-2:S.sleep>=4?-5:-10
 let food=S.meals||opts.sharedMeals||S.n*30-(S.startedAt??540)<1440?0:-4
 S.h=S.h===0?0:cap(S.h+sleep+food);log('健康结算 · 睡眠 '+sleep+'，漏餐 '+food+'，实际用餐 '+S.meals+' 次')
 if(S.rain)S.m=cap(S.m-1)
 S.birds=0;S.woken=false

}
function next(){shopApi.retry();repay();weekly();monitor();contractWatch();let partStart=S.p;bucket().available+=30*S.bots.length;S.money=amount(ID);S.log.length=Math.min(100,S.log.length);S.history.length=Math.min(50,S.history.length);
S.old=S.loc;S.b=cap(opts.readSatiety?.()??(opts.live?S.b:S.b-1));S.w=cap(S.w-2);S.dispatched=false;S.work=false;S.ind=false;let halted=emergency();S.blocked=halted||S.lock>0
let before=S.q.filter(j=>j.state!=='在途'&&j.type==='急单'&&orders[j.c]).length
if(!halted){if(S.q.some(j=>j.type==='急单'&&j.state!=='在途')&&S.a==='睡眠'&&night(tick()))S.m=cap(S.m-8);assign(S.n*30)
if(before&&night(tick())&&!pending().length&&!S.q.some(j=>j.hand||j.type==='急单'&&!orders[j.c]))S.a='夜间响应 · 调度无人机'
else act();if(S.sleep&&night(tick())&&S.a==='睡眠')S.loc=11}
S.thirst=S.w<15?S.thirst+1:0
if(S.thirst&&S.thirst%4===0){S.h-=2;log('持续口渴 2 小时 · 健康 −2')}
S.workN=S.work||S.dispatched?S.workN+1:0;S.indoor=S.ind?S.indoor+1:0
if(S.workN>8&&S.workN%2===0)S.m-=3
if(S.workN>20&&S.workN%4===0){S.h-=2;log('连续工作超时 · 健康 −2')}
if(S.indoor&&S.indoor%12===0)S.m-=5
for(let k of ['h','m','b','w','e'])S[k]=cap(S[k])
if(!halted)assemble();if(!halted&&S.p<=10&&!S.supply&&S.money>=5+reserve())add('补货')
bucket().parts+=Math.max(0,partStart-S.p);if(S.work||S.dispatched)bucket().work+=.5;if(S.a==='睡眠')bucket().sleep+=.5;if(S.dispatched&&/发呆|巡检/.test(S.a))S.a='遥控派飞';if(S.a!==S.lastAction){log(S.a);S.lastAction=S.a}S.n++;flown=0;if(!opts.live)fleet()
if(S.n%336===0)closeSalesWeek()
if(tick()===18){endDay()
S.lastSleep=S.sleep;S.a=S.h<30?healthState():'起床 · 新的一天';log('09:00 起床 · 实睡 '+S.sleep/2+' 小时，恢复额度 '+Math.round(S.sleep*25/3))
S.madeToday=0;S.byAir=false;S.sleep=S.lunch=S.dinner=0;S.drink=false;S.book=false;S.k=Infinity;S.meals=0;S.foodToday=0
if(S.supply&&S.supply<=S.n){S.supply=0;S.p+=20;log('大城市发货抵达 · 零件 +20');assemble();for(let j of S.q)if(j.state==='缺件')j.state=''}
daily()}
if(!S.skip)render()}
function wearItem(it,unit,n){
 if(S.q.some(j=>j.device===it.id))return
 Object.assign(it,TownWear.wear(it,unit,n))
}
 const closed=[],journal=[],accounts=new Map([['托管',0],['系统',1000000],['大城市',1000000]]),requests=new Map()
for(const [name,balance] of Object.entries(opts.initialBalances||{})){if(!Number.isFinite(balance)||balance<0)throw Error("账户初始资金必须为非负数");accounts.set(name,balance)}const balances=opts.wallet
const amount=id=>balances?balances.balance(id):id===ID?S.money:accounts.get(id)??100
const receipts=new Map()
let serial=0
let session=opts.session||Date.now()+'-'+Math.random()
function pay(rows,note,key=session+'-'+(++serial),minute=S.n*30){
 const signature=JSON.stringify(rows)
 if(receipts.has(key)){if(receipts.get(key)!==signature)throw Error('交易编号已使用');return true}
 const net=new Map()
 for(const [from,to,n] of rows){
 if(!from||!to||from===to||!Number.isFinite(n)||n<0||n!==cash(n))throw Error('交易对象或金额无效')
 net.set(from,cash((net.get(from)||0)-n));net.set(to,cash((net.get(to)||0)+n))
 }
 for(const [id,d] of net)if(!Number.isFinite(amount(id))||cash(amount(id)+d)<0)throw Error(id+' 余额不足或钱包未接入')
 if(balances&&balances.commit({key,rows,note})!==true)throw Error('社区未确认转账')
 receipts.set(key,signature);opts.onTransfer?.(rows,note,key,minute)
 if(!balances)for(const [id,d] of net){let v=cash(amount(id)+d);if(id===ID)S.money=v;else accounts.set(id,v)}
 S.money=amount(ID)
 for(const [id,delta] of net)if(delta)journal.unshift({id,delta,note,minute,balance:amount(id),key,other:[...net.keys()].filter(k=>k!==id).join(' / ')})
 if(net.get(ID)<0)S.spent=cash(S.spent-net.get(ID))
 return true
}
function transfer(from,to,n,note,key){return pay([[from,to,n]],note,key)}
function buy(item){
 try{
 const meal=['普通餐','高级餐'].includes(item)
 if(meal&&(S.lunch||S.meals||tick()<29||tick()>=33))return false
 if(meal)log(dialogue.request.replace('...',item))
 const offer=opts.offer?.(item,ID,1)
 if(item==='音乐节目'&&offer&&!['R010-performer','R010','performer'].includes(offer.seller))return false
 if(item==='音乐节目'&&offer&&!['R010-performer','R010','performer'].includes(offer.seller))return false
 if(item==='分身药水'&&(S.loc!==10||!(tick()>=44||tick()<6)||amount(ID)<=80||S.potionNight===dayForNight()||!['R008-grocery','grocery','R008'].includes(offer?.seller)||!(offer?.stock>=1)||offer.visible===false||!(offer.price>0)))return false
 if(!offer||!Number.isFinite(offer.price)||offer.price<0||offer.stock<1)throw Error('暂无可用报价')
 if(item==='普通餐')S.lunchPrice=offer.price
 if(!meal&&amount(ID)-offer.price<reserve())throw Error('保留午餐费')
 transfer(ID,offer.seller,offer.price,item)
 if(item==='分身药水')S.potionNight=dayForNight()
  if(meal)S.lunch=2
 try{offer.done?.(1)}catch(e){log(item+'已付款，商家需核对库存回执')}
 return true
 }catch(e){S.notice=item+' · '+e.message;log(S.notice);return false}
}
const dues=new Map()
function release(j,end){
 const rows=[]
 if(j.loss&&j.buyer&&j.paid&&!j.refunded){try{pay([['托管',j.buyer,j.paid]],'#'+j.id+' 退还运费',session+'-refund-'+j.id,end);j.refunded=true}catch(e){dues.set(j.id,{j,end});return}}
 if(j.price>0)rows.push([j.buyer?'托管':'系统',ID,j.price])
 let refund=cash((j.paid??j.price)-j.price)
 if(refund>0&&!j.refunded)rows.push(['托管',j.buyer,refund])
 if(j.loss&&j.value)rows.push([ID,j.buyer||'系统',j.value])
 try{if(rows.length)pay(rows,'#'+j.id+' '+(j.deviceName||j.c)+' 交付结算',session+'-settle-'+j.id,end);dues.delete(j.id)}
 catch(e){dues.set(j.id,{j,end});if(j.type==='合同')S.contractNote='合同 #'+j.id+' · 待结算，自动重试';S.notice='订单 #'+j.id+' 待结算 · '+e.message;log(S.notice);return}
 if(S.notice?.startsWith('订单 #'+j.id+' 待结算'))S.notice=''
 if(j.stop){if(j.type==='合同')S.contractNote='合同 #'+j.id+' · '+j.stop+'，已退回运费';return}
 if(!j.credited){
  j.credited=true;S.earn=cash(S.earn+j.price)
  if(j.type==='合同'){
    if(j.manifest&&!j.loss){
     const receipt={id:session+'-'+j.id,lines:j.manifest,fee:j.price,signedKg:j.signedKg,returnedKg:cash(j.weight-j.signedKg),partial:!!j.partial}
     try{if(j.partial){opts.onPartialDelivery?.(receipt);log('部分签收 · 按签收重量对账，不自动整批入库')}else opts.onRestocked?.(receipt)}catch{log('进货回执需复核')}
    }
   S.weekEarn=cash(S.weekEarn+j.price);S.weekCount++
   S.contractNote='合同 #'+j.id+' · 已自动结款 +'+j.price+' 币'+(j.partial?' · 部分签收，退回 '+refund+' 币':'');log(S.contractNote)
  }
  if(j.fix)S.repIncome=cash(S.repIncome+j.price)
  const drone=S.bots[j.finalDrone];if(drone)drone.income=cash((drone.income||0)+j.price)
 }
 try{opts.onSettle?.({buyer:j.buyer,path:j.path,order:j.id,fee:j.price,asset:j.device,scrap:j.fix?.parts||0,after:j.fix?.after,late:end>Math.round(j.due*30)+(j.extension&&j.type==='合同'?1440:0),minute:end})}catch(e){log('交付回执异常 · '+e.message)}
}
const rescueTypes=['救命药品','医疗设备故障','自然灾害','公共设施抢修','执法紧急协助','生命危险']
const requestMinute=()=>Math.max(0,opts.nowMinute?.()??(S.n*30-(opts.live&&S.n*30>(opts.minute??540)?30-flown:0)))
function incident(who,type,value=1){
 const now=requestMinute(),key='@'+(roleIndex(who)??who),r=(S.contacts??={})[key]??={}
 if(type==='欠款')r.debt=Math.max(0,Number(value)||0)
 if(type==='偷窃')r.theft=Math.floor(now/1440)
 if(type==='恶作剧'){
  if(r.day!==Math.floor(now/1440)){r.day=Math.floor(now/1440);r.times=0}
  if(++r.times>=2)r.until=now+120
 }
}
function decide(o,q){
 const now=requestMinute(),t=now%1440,dayNo=Math.floor(now/1440),fix=o.kind==='维修'
 const owner=roleIndex(o.buyer)??opts.friendIndex?.(o.buyer)??(o.buyer===opts.grocer?10:o.owner)
 const idx=Number.isInteger(owner)&&owner>0&&owner<people.length?owner:0
 const affinity=idx?S.friend[idx]:S.contacts?.['@'+o.buyer]?.affinity??50
 const extra=affinity>=80?60:affinity>=70?30:0
 const special=!!q&&rescueTypes.includes(o.emergency)&&(opts.verifyEmergency?opts.verifyEmergency(o)===true:!opts.wallet)
 const urgent=special||['急单'].includes(o.kind),priv=!!o.privateRequest
 const r=S.contacts?.['@'+o.buyer]||{},other=idx?S.contacts?.['@'+idx]||{}:{}
 const stop=(reason,icon,result='直接拒绝',mood=0,loss=0)=>({...base,reason,icon,result,mood,loss,allowed:false})
 const later='建议改期',wait='暂时拒绝'
 const base={allowed:true,idx,affinity,extra,special,urgent,now,probability:0}
 if(o.inPerson&&o.proximity&&!perceive(o.proximity,'talk',{action:S.a,Health:S.h}))return stop('须同层、无遮挡且交谈距离 0.5 格','cross');if(o.kind==='合同')return base
 if(S.h<30||S.wait)return stop('身体不适，需要先就医','ill',wait)
 if(!fix&&o.kg>50)return stop(o.qty>1?'总重超过 50 kg，请分单':'单件超过 50 kg，无法承运','heavy')
 if(fix&&o.d===100)return stop('耐久已满，无需维修','parts')
 if(!fix&&(o.from===o.to||![o.from,o.to].every(n=>Number.isInteger(n)&&places[n])||opts.reachable?.(o.from,o.to)===false))return stop('取送地点无效或无法到达','cross')
 if(S.q.some(j=>o.asset&&j.device===o.asset||j.buyer===o.buyer&&(o.cargoId?j.cargoId===o.cargoId:!o.asset&&j.deviceName===o.name.trim()&&(fix?!!j.fix:j.path?.[0]===o.from&&j.path?.[1]===o.to))))return stop('同一物品已有进行中的委托','list')
 if(!q)return base
 if(o.emergency&&!special)return stop('紧急情况尚未获得社区确认','cross')
 if(r.debt>0||other.debt>0||opts.debt?.(o.buyer)>0)return stop('请先结清欠款','coin')
 if(o.unpaid)return stop('不接受无偿劳动','coin','直接拒绝',2)
 if(q.balance<q.fee)return stop('余额不足，无法预付','coin')
 const part=fix?spec(o.d):null
 const backlog=S.q.reduce((n,j)=>n+queuedMinutes(j),0)
 const need=S.q.reduce((n,j)=>n+(!j.left&&j.fix?j.fix.parts:0),part?.parts||0)
 const eta=(S.supply||((amount(ID)>=5+reserve()&&S.p<=10)?S.n-tick()+66:Infinity))*30
 if(fix&&S.p<need&&(need>S.p+20||eta+part.steps*30>q.due))return stop('零件不足，补货赶不上交付','parts',later)
 const air=!fix&&!o.large&&o.kg<=M()?route({path:q.path,mass:o.kg}):null
 const fly=air&&S.bots.some(d=>canLaunch(d,air.cost,now))
 const manual=fix?0:groundTime(q.path,o.kg,o.large)
 const recover=fix?Math.ceil(Math.max(0,repairFloor(part)-S.e)/4)*30:0
 const duration=fix?part.steps*30+recover:fly?air.sign:manual
 const deadline=Math.min(q.due,Number.isFinite(o.deadline)?o.deadline:Infinity)
 if(S.e<20||S.forced||S.e<30&&!fly)return stop('体力不足，休息后再试','energy',wait)
 if(!fix&&!fly&&(!Number.isFinite(manual)||now+manual>deadline||S.e<30))return stop('无人机不可用，人工配送无法及时完成','time',later)
 if(Math.max(now,q.start)+duration+(urgent?0:backlog)>deadline)return stop(backlog>360?'积压超过 6 小时，无法按时完成':'剩余时间不足','list',later)
 if(special)return base
 if(t>=180&&t<540)return stop('睡眠期间只响应紧急救援','sleep',wait,1)
 if(urgent)return base
 if((records[dayNo+1]?.work||0)>=10+extra/60)return stop('今天的工作时间已满','energy',later)
 if(priv&&(r.theft===dayNo||other.theft===dayNo))return stop('今天发生过偷窃，暂不接受私人请求','cross',wait)
 if(r.until>now||other.until>now)return stop('连续恶作剧后两小时内不接单','cloud',wait,3,2)
 if(priv&&affinity<5)return stop('好感度不足，不接私人请求','cross','直接拒绝',1,1)
 const outside=t<600||t>=1290,limit=1290+extra
 if(outside&&!priv&&(t<600||t>=limit))return stop('非营业时间，请在 10:00–21:30 委托','time',later,1)
 if(t>=600&&t<limit&&o.kind!=='缓单'&&Math.max(t,q.start-dayNo*1440)+duration+backlog>limit)return stop('下班前来不及完成','time',later)
 const relax=/读新书|读书|阅读|呆|午休|观鸟|听音乐|休息|打盹/.test(S.a)
 const interrupts=(S.interrupts||[]).filter(n=>now-n<60)
 if(relax&&interrupts.length>=2)return {...stop('一小时内休息已被打断两次','sleep',wait,1),interrupts:[]}
 const choices=[]
 if(priv&&outside&&affinity>=5&&affinity<20)choices.push([30,'非营业时间的额外请求','time'])
 if(S.m<30)choices.push([50,'心情低落','cloud'])
 if(priv||o.extra){
 if(S.book&&/读.*书|阅读/.test(S.a))choices.push([70,'正在读新书','sleep'])
 if(/发明|研发|试制/.test(S.a))choices.push([60,'正在研发','parts'])
 if(priv&&S.x>=95)choices.push([80,'即将技术突破','parts'])
 if(/听音乐/.test(S.a))choices.push([60,'正在听节目','sleep'])
 if(t>=870&&t<990&&relax)choices.push([50,'正在午休','sleep'])
 if(/观鸟|发呆/.test(S.a)&&!backlog)choices.push([30,'正在放松','sleep'])
 }
 const [chance,reason,icon]=choices.sort((a,b)=>b[0]-a[0])[0]||[0]
 const money=amount(ID),probability=Math.min(100,Math.round(chance*(money<30?.2:money<80?.5:money>300?1.4:money>200?1.2:1)))
 return {...base,probability,reason,icon,interrupts:relax?[...interrupts,now]:interrupts}
}
function rejectOrder(o,d){
 const key=o.buyer+'|'+o.requestId
 const dayNo=Math.floor(d.now/1440)
 if(S.rewardDay!==dayNo){S.rewardDay=dayNo;S.reward=0}
 const gain=Math.min(5-S.reward,d.mood||0)
 S.reward+=Math.max(0,gain);S.m=cap(S.m+gain)
 if(d.loss){
 if(d.idx)S.friend[d.idx]=cap(d.affinity-d.loss)
 else ((S.contacts??={})['@'+o.buyer]??={}).affinity=cap(d.affinity-d.loss)
 }
 const receipt={item:o.name.trim(),result:d.result,reason:d.reason,icon:d.icon,minute:d.now,probability:d.probability,buyer:o.buyer,face:!!o.inPerson,mood:gain,affinity:-(d.loss||0)}
 rememberRefusal(o,d,receipt)
 S.refusals??=[];S.refusals.unshift({key:o.requestId?key:null,...receipt});S.refusals.length=Math.min(100,S.refusals.length)
 log(refused(d.reason)||d.result+' · '+d.reason)
 throw refusalError(receipt)
}
function refusalError(r){return Object.assign(Error((refused(r.reason)?refused(r.reason)+'　':'')+r.result+' · '+r.reason+'。未扣款。'),{refusal:r})}
function quote(o,bill){
 if(!o||typeof o.buyer!=='string'||!o.buyer.trim()||[ID,'托管','系统','大城市'].includes(o.buyer)||!o.name?.trim()||o.name.length>60)throw Error('请填写委托人和物品名称')
 if(roleIndex(o.buyer)===0)throw Error('本人不能作为居民委托人');if(opts.authorize&&!opts.authorize(o.buyer))throw Error('请使用本人的居民账户');let fix=o.kind==='维修',urgent=['急单'].includes(o.kind)
 if(o.kind==='合同'&&(!opts.grocer||opts.grocer!==o.buyer||o.from!==9||o.to!==10||day()%7!==1||weeks.has(week())))throw Error('限签约账户，每周一旧码头至杂货铺一次');if(!fix&&!['合同','急单','正常单','缓单'].includes(o.kind))throw Error('未知业务')
 if(fix&&(!Number.isInteger(o.d)||o.d<0||o.d>=100))throw Error('请填 0–99 的设备耐久')
 if(!fix&&!o.kg)throw Error('请输入物品名估重，或手填总重');if(!fix&&!(Number.isFinite(o.kg)&&o.kg>0&&(o.kg<=50||o.kind==='合同'&&bill?.kg===o.kg&&bill.items?.length===o.qty)))throw Error('每单重量需大于 0 且不超过 50 kg')
 let path=fix?null:endpoints('寄送杂货',[o.from,o.to]),x=fix?spec(o.d):null
 let fee=fix?x.fee:fare(o.kg,urgent||rescueTypes.includes(o.emergency)?'急单':o.kind,false,requestMinute()%1440>=180&&requestMinute()%1440<540)
 const at=requestMinute()%1440
 let start=urgent||o.privateRequest||rescueTypes.includes(o.emergency)||at>=600&&at<1350||open(tick())?S.n:S.n-tick()+(tick()<20?20:68)
 if(!fix)cargo(o);if(!urgent&&!rescueTypes.includes(o.emergency)&&S.n<S.breakUntil)start=Math.max(start,S.breakUntil);let due=urgent?start+4:o.kind==='缓单'?start+336:start-start%48+48
 if(rescueTypes.includes(o.emergency)&&o.kind!=='合同')due=start+Math.max(4,x?.steps||0)
 if(o.deadline!=null&&(!Number.isSafeInteger(o.deadline)||o.deadline<=requestMinute()))throw Error('截止时间必须为未来的社区分钟')
 return {fee,path,due:Math.min(due*30,o.deadline??Infinity),start:start*30,balance:amount(o.buyer),method:fix?x.name+' · '+x.steps*30+' 分钟 · '+x.parts+' 个零件':o.large||o.kg>M()?'推车亲送':'无人机优先，忙时人工配送'}
}
function submit(o,bill){
 if(o.kind==='合同'&&opts.groceryStock&&!bill)throw Error('请由库存系统发起合同')
 const key=o.buyer+'|'+o.requestId
 if(opts.authorize&&!opts.authorize(o.buyer))throw Error('未获委托人授权');if(o.requestId&&requests.has(key))return requests.get(key)
 if(!o.buyer?.trim()||[ID,'托管','系统','大城市'].includes(o.buyer)||!o.name?.trim())throw Error('请填写委托人和物品名称')
 const old=o.requestId&&S.refusals?.find(r=>r.key===key)
 if(old)throw refusalError({...old,face:!!o.inPerson})
 cooling(o)
 const preliminary=decide(o)
 if(!preliminary.allowed)rejectOrder(o,preliminary)
 const q=quote(o,bill),fix=o.kind==='维修'
 if(fix&&!o.asset){const matches=[...gear.all.values()].filter(e=>e.owner===o.buyer&&e.name===o.name.trim());if(matches.length>1)throw Error('请选择具体设备');if(matches.length)o={...o,asset:matches[0].id}}
 const rule=decide(o,q)
 if(!rule.allowed){if(rule.interrupts)S.interrupts=rule.interrupts;rejectOrder(o,rule)}
 if(fix&&o.asset&&gear.all.has(o.asset)){const e=gear.all.get(o.asset);if(e.locked||e.owner!==o.buyer||e.d!==o.d)throw Error('设备归属或耐久已变化')}if(fix&&opts.asset){let asset=opts.asset(o.buyer,o.asset);if(!asset||asset.d!==o.d)throw Error('请核实设备归属和最新耐久')}
 if(fix&&o.asset&&gear.all.has(o.asset)&&gear.all.get(o.asset).name!==o.name.trim())throw Error('设备名称不匹配');if(o.asset&&S.q.some(j=>j.device===o.asset))throw Error('该设备已送修')
 const parcel=fix?null:cargo(o)

 if(rule.probability>0&&(opts.random||Math.random)()*100<rule.probability){
 if(rule.interrupts)S.interrupts=rule.interrupts
 const low=rule.icon==='cloud',close=rule.affinity>=70
 rejectOrder(o,{...rule,result:'暂时拒绝',mood:low?0:close?-2:1,loss:low?2:close?3:1})
 }
 transfer(o.buyer,'托管',q.fee,'预付 #'+(S.id+1)+' '+o.name,o.kind==='合同'?session+'-contract-'+week()+'-'+(S.id+1):undefined)
 const j=fix?order('检修冰柜','正常单',o.d):order('寄送杂货',o.kind,undefined,packed(o.kg,!!o.large),q.path)
 if(rule.interrupts)S.interrupts=rule.interrupts
 if(o.cargoId)j.cargoId=o.cargoId
 if(rule.special){j.type='急单';j.rescue=o.emergency;j.due=S.n+Math.max(4,j.fix?.steps||0)}
 if(o.kind!=='合同'&&(rule.special||rule.extra||o.privateRequest)){j.start=S.n;j.due=rule.special?j.due:o.kind==='缓单'?S.n+336:Math.max(S.n+1,Math.ceil(q.due/30));j.state=''}
 if(o.deadline!=null){j.customDue=true;j.due=q.due/30}
 j.buyer=o.buyer;j.deviceName=o.name.trim();j.paid=q.fee;j.price=q.fee
 if(parcel){j.cargo=parcel.data;if(parcel.src)parcel.src.qty-=parcel.data.qty;if(o.kind==='合同')weeks.add(week())}
 if(fix&&gear.all.has(o.asset))gear.all.get(o.asset).locked=true
 if(fix)j.device=o.asset||'resident-'+j.id
 if(rule.idx)j.owner=rule.idx;else if(j.buyer)j.owner=0
 if(o.requestId)requests.set(key,j.id)
 log(accepted(o))
 return j.id
}
function detail(j){
 const f=S.bots.find(d=>d.f?.j===j)?.f
 let status=j.state||(j.start>S.n?'待接单':'排队中'),p=0
 if(j.fix)p=j.left==null?0:1-j.left/j.fix.steps
 else if(j.loads){
 let part=0
 if(f){part=f.age/f.sign;status=f.age<f.a?'飞往取货点':f.age<f.a+4?'取货中':f.age<f.sign-2?'空运中':'交付中'}
 else if(trip?.id===j.id){part=trip.stage?.55:.1;status=trip.stage?'已装货 · 亲送中':'前往取货'}
 else if(j.hand)part=1-j.hand/j.total
 p=(Math.max(0,j.trips-(f||j.hand?1:0))+part)/Math.max(1,j.trips+j.loads.length)
 }
 return {manifest:j.manifest?.map(r=>({...r})),cargo:j.cargo&&{...j.cargo},eff:j.fix?[W.efficiency(j.fix.r),W.efficiency(j.fix.after)]:null,cancellable:!j.trips&&!j.left&&!j.stop,id:j.id,buyer:j.buyer||'演示',name:j.deviceName||j.c,type:j.fix?'维修':j.type,path:j.path,weight:j.weight,fee:j.price,paid:j.paid,created:j.created,start:j.start*30,due:Math.round(j.due*30),extendedUntil:j.extension?Math.round(j.due*30)+1440:null,status,progress:Math.min(99,Math.round(100*p)),info:j.fix?j.fix.name+' · 耐久 '+j.fix.r+' → '+j.fix.after+' · '+j.fix.parts+' 个零件 · '+j.fix.steps*30+' 分钟':j.weight+' kg · 空运 '+j.air+' 趟 / 人工 '+j.ground+' 趟'+(j.partial?' · 已签收 '+j.signedKg+' kg，退回 '+j.cargo.returnedKg+' kg':j.stop?' · '+j.stop:j.loads.length?' · 尚待发出 '+j.loads.length+' 批':'')}
}
function settleRecord(j,end,late){
 const refund=cash((j.paid??j.price)-j.price)
 closed.unshift({...detail(j),progress:100,refund,end,status:j.stop||j.loss||(j.partial?'部分签收':null)|| (late?'逾期交付':j.defer?'延期交付':'已完成')})
}
function inspect(){
 return {...attributes(),...mealStats(),medicalDebt:medicalBalance(),contractNote:S.contractNote,contractIncome:S.weekEarn,contractCount:S.weekCount,speed:V()*.9*(S.rain?.85:1),capacity:M(),notice:S.notice,orders:S.q.map(detail).concat(closed.map(j=>dues.has(j.id)?{...j,status:'待结算'}:j)),ledger:journal.map(e=>({...e})),history:S.log.slice(0,50),hunger:S.b,water:S.w,meals:S.meals,sleep:S.sleep/2,work:S.workN/2,friend:S.friend.slice(),people,places,boost:S.book?2:1,study:S.study,supply:S.supply*30,earned:S.earn,spent:S.spent,late:S.late,air:S.bots.map(d=>({km:(d.km||0).toFixed(2),count:d.count||0,repairs:d.repairs||0,income:d.income||0,load:d.f&&!d.f.aborted&&d.f.age>=d.f.a+4&&d.f.age<d.f.sign?d.f.mass:0,order:d.f?.j.id,eta:d.f?d.f.t-d.f.age:0,trips:Math.max(0,Math.min(Math.ceil((d.d-29)/2),Math.floor((d.b-10)/10))),battery:d.b,hp:d.d,route:d.f?[d.f.from,d.f.to]:null,progress:d.f?Math.floor(100*d.f.age/d.f.t):0,mode:d.f?.fast?'高耗能':'普通',cityWeek:d.f?.cityWeek,status:d.f?.cityWeek?(d.f.age>=d.f.sign?'城外返航':'外销配送'):d.f?(d.f.age>=d.f.sign?'返航':d.f.age<d.f.a+4?'取货':'送货'):d.d<30?'停飞':d.b<100?'充电':'待命'}))}
}
const warehouse=opts.stock||[], weeks=new Set(), records={},seenTools=new Set()
function bucket(n=day()){return records[n]??={work:0,sleep:0,manual:0,air:0,busy:0,available:0,xp:0,parts:0,done:0,late:0,failed:0}}
const week=()=>Math.floor((day()-1)/7)
function cargo(o){
 const qty=o.qty??1, value=o.value??0,life=o.life??0
 if(!Number.isInteger(qty)||qty<1||qty>5000||!Number.isFinite(value)||value<0||cash(value)!==value||!Number.isFinite(life)||life<0)throw Error('检查件数、申报总价和保鲜时长')
 if(o.kind==='合同'&&opts.groceryStock&&o.name==='周进货')return {data:{name:o.name,owner:o.buyer,qty,kg:o.kg,from:9,to:10,phase:'已预留',holder:places[9]}}
 const src=warehouse.find(i=>i.place===o.from&&i.name===o.name.trim()&&i.owner===o.buyer)
 if(src?.weightKg&&Math.abs(src.weightKg*qty-o.kg)>.009)throw Error('库存实重为 '+(src.weightKg*qty).toFixed(2)+' kg，请核实');if((opts.stock&&!src&&(!opts.stockOwners||opts.stockOwners.includes(o.buyer)))||(src&&(!Number.isInteger(src.qty)||src.qty<qty)))throw Error('取货地可用库存不足')
 return {src,data:{id:session+'-'+(S.id+1),name:o.name.trim(),owner:o.buyer,toOwner:o.recipient||o.buyer,qty,kg:o.kg,unitKg:o.kg/qty,value,from:o.from,to:o.to,holder:places[o.from],fragile:!!o.fragile,air:!o.large&&o.kg<=M(),expires:life?S.n*30+life*60:null,phase:'已预留',stock:!!src}}
}
function handover(j,phase,holder){
 const c=j.cargo;if(!c||c.final)return
 c.phase=phase;c.holder=holder
 if(!['已签收','退回','丢失','破损','过期'].includes(phase))return
 c.final=true;if(j.partial)c.phase='部分签收'
 if(c.stock&&['已签收','退回'].includes(phase)){
 let place=phase==='退回'?c.from:c.to,owner=phase==='退回'?c.owner:c.toOwner
 let row=warehouse.find(i=>i.name===c.name&&i.owner===owner&&i.place===place)
 if(row)row.qty+=c.qty;else warehouse.push({name:c.name,owner,place,qty:c.qty,weightKg:c.unitKg})
 }
}
function stopOrder(id,reason='取消',internal=false){
 const j=S.q.find(v=>v.id===id)
 if(!j?.buyer||!['取消','拒单','丢失','破损','过期','退回'].includes(reason))throw Error('订单或操作无效')
 if(!internal&&opts.authorize&&!opts.authorize(j.buyer))throw Error('账户无权操作')
 const cancel=['取消','拒单'].includes(reason)
 if(j.left||cancel&&j.trips||!cancel&&!j.cargo)throw Error('已开始处理或操作不适用')
 j.at=S.n*30;j.stop=reason
 if(!cancel&&reason!=='退回'){j.loss=reason;j.value=j.cargo.value}
 if(trip?.id===id)trip=null
 for(let d of S.bots)if(d.f?.j===j)d.f.aborted=true
 finish(j);return true
}
function monitor(){
 for(const j of [...S.q])if(j.cargo?.expires&&j.cargo.expires<=S.n*30)stopOrder(j.id,'过期',true)
 for(const e of gear.all.values()){
 if(!opts.autoRepair?.includes(e.owner)||e.locked||e.d>=75)continue
 if(e.alert!==e.d){log(e.name+' 耐久 '+e.d+'，建议检修');e.alert=e.d}
 if(e.d<50&&amount(e.owner)>=spec(e.d).fee)try{submit({kind:'维修',buyer:e.owner,name:e.name,d:e.d,asset:e.id})}catch(err){S.notice=err.message}
 }
}
function report(range='day'){
 const first=range==='all'?1:range==='week'?week()*7+1:day()
 let r={exports:0,exportDue:inventions().batches.reduce((n,b)=>n+(!b.paid&&(!b.transport||b.delivered===b.quantity)?b.amount:0),0),delivery:0,repair:0,other:0,compensation:cash([...dues.values()].reduce((n,v)=>n+(v.j.loss?v.j.value:0),0)),cost:0,life:0,partsCost:0,pending:cash([...dues.values()].reduce((n,v)=>n+v.j.price,0)),escrow:cash(S.q.reduce((n,j)=>n+(j.paid||0),0))}
 for(const [d,b] of Object.entries(records))if(+d>=first)for(let k in b)r[k]=(r[k]||0)+b[k]
 for(const e of journal)if(e.id===ID&&e.minute>=(first-1)*1440){
 if(e.delta>0){let id=Number(e.note.match(/^#(\d+)/)?.[1]);r[e.note.startsWith('小发明外销 · ')?'exports':!id?'other':closed.find(j=>j.id===id)?.type==='维修'?'repair':'delivery']+=e.delta}
 else if(/餐|书籍|饮料|节目|治疗/.test(e.note))r.life-=e.delta
 else{r.cost-=e.delta;if(/采购/.test(e.note))r.partsCost-=e.delta}
 }
 r.net=cash(r.exports+r.delivery+r.repair+r.other-r.cost-r.life);r.util=Math.round(100*(r.busy||0)/(r.available||1))
 return r
}
function save(){
 return JSON.stringify({version:15,confirmedIncome:true,S,session,serial,flown,trip,closed,journal,accounts:[...accounts],weeks:[...weeks],requests:[...requests],receipts:[...receipts],dues:[...dues],warehouse,records,seen:[...seenTools],tools:[...gear.all.values()].filter(e=>opts.autoRepair?.includes(e.owner)||S.q.some(j=>j.device===e.id)).map(e=>[e.id,e.current])},(k,v)=>k==='trace'?undefined:v)
}
function load(raw){
 const a=JSON.parse(raw);if(a.version!==15||!a.S?.bots?.length||!Array.isArray(a.S.q)||!a.journal)throw Error('存档版本不符')
 if(opts.wallet&&!opts.validateSnapshot?.(a.session,a.serial))throw Error('请先同步社区钱包和库存快照')
 for(const e of gear.all.values())if(S.q.some(j=>j.device===e.id))e.locked=false
 if(!a.S.inventions&&!opts.wallet&&!Object.hasOwn(opts.initialBalances||{},'大城市'))a.accounts.push(['大城市',1000000]);S=a.S;S.k=Infinity;session=a.session;serial=a.serial;flown=a.flown;trip=a.trip
 for(let [arr,data] of [[closed,a.closed],[journal,a.journal],[warehouse,a.warehouse]]){arr.length=0;for(let v of data)arr.push(v)}
 for(let [m,data] of [[accounts,a.accounts],[requests,a.requests],[receipts,a.receipts],[dues,a.dues]]){m.clear();for(let [k,v] of data)m.set(k,v)}
 if(!a.confirmedIncome)for(const {j} of dues.values()){
  S.earn=cash(S.earn-j.price)
  if(j.fix)S.repIncome=cash(S.repIncome-j.price)
  if(j.type==='合同'){S.weekEarn=cash(S.weekEarn-j.price);S.weekCount--}
 }
 weeks.clear();a.weeks.forEach(w=>weeks.add(w));seenTools.clear();a.seen.forEach(v=>seenTools.add(v))
 for(let k in records)delete records[k];Object.assign(records,a.records)
 for(let [id,n] of a.tools)gear.all.get(id)?.restore(n)
 for(let j of S.q){let e=gear.all.get(j.device);if(e)e.locked=true}
 for(let d of S.bots){d.trace=[];if(d.f&&!d.f.self)d.f.j=S.q.find(j=>j.id===d.f.j.id)||d.f.j}
 if(S.service)S.service.d=S.bots[S.service.slot]
 return state()
}


const shopApi={weekly,freight,station,dismantle,medicalBalance,incident,refusals:()=>S.refusals?.map(({key,...r})=>r)||[],sales:salesView,save,load,report,stopOrder,inventory:()=>warehouse.map(i=>({...i})),days:()=>JSON.parse(JSON.stringify(records)),amount,transfer,submit:o=>submit(o),inspect,quote:o=>quote(o),ID,buy,retry(){settleExports(S.n*30);for(let {j,end} of [...dues.values()])release(j,end)}}







 init()
 if(opts.wallet)S.money=amount(ID);S.gear=[]
 function attributes(){
 const Affinity=Object.fromEntries(roleIds.slice(1).map((id,i)=>[id+"-"+roleCodes[i+1],cap(S.friend[i+1])]))
 people.slice(1).forEach((name,i)=>Object.defineProperty(Affinity,name,{value:Affinity[roleIds[i+1]+"-"+roleCodes[i+1]]}))
  return {Health:cap(S.h),Energy:cap(S.e),Satiety:cap(S.b),Mood:cap(S.m),Money:amount(ID),roleId:'R007',perceptionRadius:sight(S.a,S.h),Affinity}
 }
 function state(){if(opts.wallet)S.money=amount(ID);return {...attributes(),...mealStats(),satiety:S.b,affinity:S.friend.slice(),id:ID,minute:S.n*30,location:places[S.loc],action:S.a,book:S.book,energy:S.e,mood:S.m,health:S.h,money:S.money,parts:S.p,scrap:S.scrap,recycled:S.recycled,xp:S.x,performance:S.perf,drones:S.bots.map(d=>({charge:d.b,durability:d.d,servicing:S.service?.d===d||!!(d.readyAt>(S.n-(opts.live?1:0))*30+flown),flying:!!d.f})),waitingForDoctor:!!S.wait,orders:S.q.map(j=>({asset:j.device,id:j.id,name:j.deviceName||j.c,path:j.path,weight:j.weight,fee:j.price,status:j.state,due:j.due*30})),last:S.log.slice(0,4).map(r=>r.slice())}}
 return {restore7(n){let k=Math.min(n,S.lost);S.lost-=k;S.p+=k;return k},leaveScrap(){if(S.scrap<1)return false;S.scrap--;log('捐出旧件 1 个');return true},restock(){add('补货');return S.log[0][2]},flightMode(mode){if(['fast','normal','auto'].includes(mode))S.mode=mode;return S.mode},service:shopApi,state,perceive:(p,contact=false)=>perceive(p,contact,{action:S.a,Health:S.h}),recycle,trip:()=>trip&&({...trip}),arrive,advanceAir:fleet,air:()=>S.bots.map(d=>d.f),where:()=>S.loc,traces:()=>S.bots.map(d=>d.trace),food:()=>S.b,injure(){S.h=Math.max(1,S.h-30)},treat(){S.wait=false;S.h=Math.min(100,S.h+10)},step(){next();return state()},heal(n){if(S.wait)heal(n);return state()},
 delivery(kg,kind='正常单',large=false,path){if(opts.wallet)throw Error('请使用 service.submit 提交付费订单');if(!(Number.isFinite(kg)&&kg>0&&kg<=50&&['正常单','急单','缓单'].includes(kind)))throw Error('检查订单类型和重量');return order(large?'杂货铺进货':'寄送杂货',kind,undefined,packed(kg,large),path).id},
 repairItem(item){if(opts.wallet)throw Error('请使用 service.submit 提交付费订单');if(!item||!Number.isFinite(item.d)||item.d<0||item.d>=100||!item.id||S.q.some(j=>j.device===item.id))throw Error('设备无须送修或已在维修')
 S.gear=S.gear.filter(i=>i.id!==item.id);S.gear.push({...item})
 const j=order('检修冰柜','正常单',item.d);j.device=item.id;j.owner=Number.isInteger(item.owner)?item.owner:0;j.deviceName=String(item.name);return j.id},
 event(name){if(name==='强风'||name==='风停'||name==='晴天')S.wind=name==='强风';if(name==='雨天'||name==='晴天')S.rain=name==='雨天';if(['干扰面板','偷走零件','小发明','看云','听音乐','找回零件','交换旧件'].includes(name))add(name);return state()}}
}

// Canvas 2D 平面像素绘制或正交投影。共享脚底原点。
function draw(ctx,x,y,height=96,angle=0,tilt=0,stride=0){
 let c=Math.cos(angle),s=Math.sin(angle),u=Math.cos(tilt),v=Math.sin(tilt),faces=[]
 for(let b of boxes){
 let z=b.z+(b.part==='body'?0:b.part==='left'?stride:-stride)
 let vs=Array.from({length:8},(_,i)=>{
 let X=b.x+((i&1)?.5:-.5)*b.w,Y=b.y+((i&2)?.5:-.5)*b.h,Z=z+((i&4)?.5:-.5)*b.d
 let depth=Z*c-X*s;return [X*c+Z*s,depth*v-Y*u,depth*u+Y*v]})
 for(let [p,light] of [[[4,5,7,6],1],[[0,2,3,1],.8],[[1,3,7,5],.78],[[0,4,6,2],.9],[[2,6,7,3],1.12],[[0,1,5,4],.67]]){
 let pts=p.map(i=>vs[i]),[a,d,e]=pts
 if((d[0]-a[0])*(e[1]-a[1])-(d[1]-a[1])*(e[0]-a[0])>=0)continue
 faces.push({pts,rgb:b.color.slice(1).match(/../g).map(k=>Math.min(255,Math.round(parseInt(k,16)*light))),depth:pts.reduce((t,q)=>t+q[2],0),color:'rgb('+b.color.slice(1).match(/../g).map(k=>Math.min(255,Math.round(parseInt(k,16)*light))).join(',')+')'})
 }}
 const w=Math.max(4,Math.ceil(height*1.4)),k=w/33
 const surface=ctx.canvas.ownerDocument?.createElement('canvas')||new OffscreenCanvas(w,w)
 surface.width=surface.height=w
 const gc=surface.getContext('2d'),im=gc.createImageData(w,w),zbuf=new Float32Array(w*w).fill(-Infinity)
 for(let f of faces){
 let pts=f.pts.map(([x,y,z])=>[w*.5+k*x,w*.84+k*y,z])
 const [a,b,,d]=pts, X=b[0]-a[0],Y=b[1]-a[1],U=d[0]-a[0],V=d[1]-a[1],den=X*V-Y*U
 if(Math.abs(den)<1e-7)continue
 let xs=pts.map(q=>q[0]),ys=pts.map(q=>q[1]),r=Math.ceil(Math.max(...xs)),t=Math.ceil(Math.max(...ys)),l=Math.floor(Math.min(...xs))
 for(let j=Math.floor(Math.min(...ys));j<t;j++)for(let i=l;i<r;i++){
 const dx=i+.5-a[0],dy=j+.5-a[1],p=(dx*V-dy*U)/den,q=(dy*X-dx*Y)/den
 if(p<0||q<0||p>1||q>1)continue
 let at=j*w+i,z=a[2]+p*(b[2]-a[2])+q*(d[2]-a[2])
 if(z<zbuf[at])continue
 zbuf[at]=z;im.data.set(f.rgb,at*4);im.data[at*4+3]=255
 }}
 gc.putImageData(im,0,0);let size=height*33/24;ctx.drawImage(surface,x-size*.5,y-size*.84,size,size)
}
function model(T,h=1.7){
 const group=new T.Group(),geometry=new T.BoxGeometry(1,1,1),mats=new Map()
 group.name=ID;group.scale.setScalar(h/24)
 for(const b of boxes){
 if(!mats.has(b.color))mats.set(b.color,new T.MeshStandardMaterial({color:b.color,roughness:.85}))
 let mesh=new T.Mesh(geometry,mats.get(b.color));mesh.position.set(b.x,b.y,b.z);mesh.scale.set(b.w,b.h,b.d);group.add(mesh)}
 group.userData.dispose=()=>{geometry.dispose();for(let m of mats.values())m.dispose()}
 return group
}
function createGear(){
 const all=new Map(),weights=new Map()
 const defaults={电子秤:.5,锅具:1.5,平底锅:1.2,锅铲:.12,菜刀:.35,鱼竿:.35,采集篮:.45,背包:.7,味觉笔记本:.2,蛋炒饭:.45,蔬菜汤:.4,烤鱼:.65,蘑菇浓汤:.45,肉类盖饭:.5,招牌饭:.55,鸡蛋:.06,大米:1,牛奶:.25,羊奶:.25,面粉:1,调料:.1,蘑菇:.25,鱼:1,蔬菜:.5,肉:.5,糖果:.008,书籍:.35,机械零件:.25,对讲机:.3,扳手:.35,冰箱:45,冰柜:35,烤箱:12,微波炉:12,手推车:9,椅子:5,架子:6,电视机:8,音响:3,手机:.2,笔记本电脑:1.6,台灯:1,毛巾:.2,肥皂:.1,闹钟:.4,鞋子:.6,帽子:.2,小蛋糕:.4,书:.35,水泵:8,灌溉泵:10,电脑:3,礼包:.5,南瓜:2}
 const norm=n=>n.normalize('NFKC').replace(/\s/g,'').toLowerCase()
 function add(name,kg,source='角色包'){if(name&&Number.isFinite(kg)&&kg>0)weights.set(norm(name),{kg,source,name})}
 for(const [n,w] of Object.entries(defaults))add(n,w,'估重')
 for(const [n,w] of Object.entries({'安眠牛奶':.25,'清醒咖啡':.3,'快乐布丁':.2,'滋养浓汤':.45,'大力盖饭':.5,'持饱拉面':.65,'安心花茶':.3,'轻盈饭团':.18,'灵感蛋糕':.35}))add(n,w,'估重')
 function scan(actor){
 let owner=actor.walletId||actor.id||actor.manifest?.id||actor.name
 if(!owner)return
 function collect(group,equip=false){
 if(!group||typeof group!=='object')return
 for(const [key,value] of Object.entries(group)){
 if(value==null||value===0)continue
 let obj=typeof value==='object'?value:{},name=typeof value==='string'?value:obj.name||obj.label||key
 if(!name||/^\d+$/.test(name))continue
 add(name,obj.weightKg??obj.massKg??(Number.isFinite(obj.weightG)?obj.weightG/1000:(obj.weightUnit||obj.unit)==='kg'?obj.weight:(obj.weightUnit||obj.unit)==='g'?obj.weight/1000:undefined))
 const orig=obj.durability??obj.d??obj.耐久度
 if(obj.repairable===false||obj.consumable||(!equip&&orig==null&&!obj.repairable&&!/设备|工具|机械|电器|载具|tool|equipment|device/i.test(obj.type||obj.category||'')&&!/秤|锅具|鱼竿|刀|扳手|机$|炉$|灶具|电脑|烤箱|音响|冰箱|手推车|台灯|电子表|对讲机/.test(name))||/糖果|食材|纸巾|饮料|药水|食物|消耗品/.test(name))continue
 const id=owner+':'+(obj.id??name)
 if(all.has(id))continue
 let rev=actor.revision,slot=rev&&(name==='锅具'?'pan':name==='电子秤'?'weight':null)
 if(!Number.isFinite(rev?.[slot]))slot=null
 const max=slot?(slot==='pan'?30:40):obj.maxDurability??obj.maxD??100
 if(!Number.isFinite(max)||max<=0)continue
 let field=slot||(obj.耐久度!==undefined?'耐久度':obj.d!==undefined?'d':'durability'),store=slot?rev:obj
 if(!Number.isFinite(store[field]))continue
 let entry={id,name,owner,max,native:!!slot||orig!=null,unit:slot?'批':'点',get current(){return store[field]},get d(){return this.current>0?Math.max(1,Math.min(100,Math.floor(100*this.current/max))):0},use(n=1){if(this.locked||!Number.isInteger(n)||n<1||this.current<n)return false;store[field]-=n;return true},restore(n){store[field]=n},get efficiency(){return this.locked?0:W.efficiency(this.d)},repair(d){store[field]=Math.round(max*Math.min(100,Math.max(0,d))/100)}}
 all.set(id,entry)
 }}
 collect(actor.equipment,true);collect(actor.tools,true);collect(actor.devices,true);collect(actor.inventory?.equipment,true);collect(actor.inventory?.items||actor.inventory);collect(actor.items);collect(actor.resource_catalog);collect(actor.装备,true);collect(actor.物品)
 }
 function bars(root,owner){
 const nodes=new Map()
 function update(){
 for(let e of all.values()){
 if(owner&&owner!==e.owner)continue
 if(!nodes.has(e.id)){
 let row=document.createElement('div'),title=document.createElement('span'),bar=document.createElement('progress')
 row.style.cssText='font:13px/1.7 sans-serif;margin:6px 0';bar.style.cssText='display:block;width:100%;height:10px';row.append(title,bar);root.append(row);nodes.set(e.id,{title,bar})
 }
 const {title,bar}=nodes.get(e.id);title.textContent=(owner?'':e.owner+' · ')+e.name+'　'+e.current+' / '+e.max+' '+e.unit+(e.locked?' · 送修锁定':e.d===0?' · 停用':e.d<75?' · 建议检修':'')+(e.efficiency?' · 正常产出':' · 不可用');bar.max=e.max;bar.value=e.current;bar.style.accentColor=e.d<30?'#d36341':'#269582'
 }}
 update();const timer=setInterval(update,500);return ()=>{clearInterval(timer);for(let n of nodes.values())n.bar.parentNode.remove()}
 }
 return {all,scan,bars,weights,add,estimate(name,count=1){let d=weights.get(norm(name));return d&&Number.isInteger(count)&&count>0?{...d,total:Math.ceil(d.kg*count*100-1e-8)/100}:null}}
}
const gear=createGear()
const freightCatalog={"派": [0.5, 3, false], "薯片": [0.1, 6, false], "调料": [0.3, 4, false], "巧克力": [0.1, 6, false], "咖啡豆": [0.25, 6, false], "茶叶": [0.1, 6, false], "肥皂": [0.1, 3, false], "毛巾": [0.2, 3, false], "书籍": [0.5, 10, false], "枕头": [1, 4, false], "闹钟": [0.4, 3, false], "台灯": [1.5, 3, false], "花瓶": [1, 4, true], "装饰画": [0.8, 3, true], "珍珠贝耳坠": [0.05, 1, false], "水母耳坠": [0.05, 1, false], "鲸尾项链": [0.1, 1, false], "浪花项链": [0.1, 1, false], "海星发夹": [0.05, 1, false], "珊瑚发梳": [0.1, 1, false], "双人沙发": [35, 1, true], "单人沙发": [20, 1, true], "木靠背椅": [5, 1, true], "软垫圆凳": [3, 1, true], "橡木餐桌": [25, 1, true], "玻璃茶几": [16, 1, true], "抽屉书桌": [28, 1, true], "床头柜": [8, 1, true], "双门衣柜": [45, 1, true], "开放书柜": [24, 1, true], "藤编收纳箱": [2, 1, true], "电视矮柜": [18, 1, true], "梳妆台": [22, 1, true], "流苏地毯": [4, 1, true], "手机": [0.3, 4, false], "电脑": [3, 1, false], "电视机": [8, 2, true], "音响": [3, 2, false], "彩灯": [0.5, 4, false], "花环": [0.5, 4, false], "烟花": [1, 4, true], "气球": [0.1, 4, false], "面具": [0.2, 3, false], "贺卡": [0.05, 5, false], "种子": [0.05, 2, false]}
for(const [name,[weight]] of Object.entries(freightCatalog))gear.add(name,weight,'进货估重')
function groceryRows(data){
 const s=data.state||{}
 return data.inventory.filter(i=>i.type==='stock'&&i.price!=null).map(i=>({name:i.name,shelf:i.qty,warehouse:s.warehouse?.[i.name]??0,personal:s.personalWarehouse?.[i.name]??0,target:i.target??freightCatalog[i.name]?.[1],weightKg:i.weightKg}))
}
function autoGear(host,actor){
 let target=host.equipmentRoot,created=false
 if(!target&&host.navigation===false&&root.document?.body){target=document.createElement('details');target.style.cssText='position:fixed;right:12px;bottom:12px;background:white;color:#163c4e;border:1px solid #bbd3db;padding:12px;z-index:999;width:245px;max-height:55vh;overflow:auto;border-radius:12px';target.innerHTML='<summary>设备耐久</summary>';document.body.append(target);created=true}
 const register=c=>{if(c)gear.scan(c)}
 function sync(){let people=host.characters||host.residents||[];for(let c of people instanceof Map?people.values():Object.values(people))register(c)}
 sync();let off=host.onCharacterAdded?.(register),stop=target&&gear.bars(target),timer=setInterval(sync,1000)
 const unlock=host.beforeItemUse?.(({owner,id,name})=>{const e=gear.all.get(owner+':'+(id??name));return !e||(!e.locked&&e.current>0)})
 const unuse=host.onItemUsed?.(({owner,id,name,count=1})=>{let e=gear.all.get(owner+':'+(id??name));if(e&&!e.native)e.use(count)})
 return ()=>{clearInterval(timer);if(typeof unlock==='function')unlock();if(typeof unuse==='function')unuse();if(typeof off==='function')off();stop?.();if(created)target.remove()}
}

const clips={idle:'待机',cart:'推车送大件',carry:'双手抱箱',walk:'步行',rush:'小跑赶路',repair:'维修设备',drone:'检修无人机',remote:'遥控派飞',invent:'拼装小发明',sky:'发呆观鸟',nap:'打盹',sleep:'睡觉',eat:'端碗吃饭',drink:'喝水',listen:'听音乐剧',read:'翻书',sick:'身体不适',trade:'交换旧件',...{"greet":"擦肩招呼","talk":"交谈","passItem":"递接物品","checkItem":"指认核对","teamLift":"双人搬运","inspect":"演示验收","stop":"受惊拦停","yieldWay":"让行改道","decline":"拒绝委托","treat":"接受治疗"}}
const title='好鸟物流·维修'
function caption(s){
 const a=s.action
 for(const [id,label] of Object.entries({"greet":"擦肩招呼","talk":"交谈","passItem":"递接物品","checkItem":"指认核对","teamLift":"双人搬运","inspect":"演示验收","stop":"受惊拦停","yieldWay":"让行改道","decline":"拒绝委托","treat":"接受治疗"}))if(a.includes(label))return id;return /空车/.test(a)?'cart':/自修无人机/.test(a)?'drone':/昏睡|午休/.test(a)?'nap':/医院|医生|昏迷/.test(a)?'sick':/交换旧件/.test(a)?'trade':/打招呼/.test(a)?'greet':/聊天/.test(a)?'talk':/赶路/.test(a)?'rush':/推车/.test(a)?'cart':/亲送/.test(a)?'carry':/检修|维修|清点|巡检/.test(a)?'repair':/小发明/.test(a)?'invent':/喝水|饮料/.test(a)?'drink':/吃|用餐/.test(a)?'eat':/音乐/.test(a)?'listen':/读书|读新书/.test(a)?'read':/睡眠/.test(a)?'sleep':/休息/.test(a)?'nap':/步行/.test(a)?'walk':/无人机|派飞/.test(a)?'remote':'sky'
}
const airClips={rest:'停坪待命',sleep:'收臂休眠',charge:'接电充能',scan:'飞前自检',spin:'旋翼启动',rise:'离坪起飞',fly:'空载巡航',turn:'转向侧倾',hover:'定点悬停',pick:'降索取货',lock:'收索锁货',carry:'载货巡航',dash:'加速配送',drop:'降索卸货',sign:'确认签收',return:'空载返航',land:'对位降落',fold:'停桨收臂',low:'低电提示',fault:'故障停飞',fix:'开盖检修'}
const tripClips=['rest','scan','spin','rise','fly','turn','hover','pick','lock','carry','dash','drop','sign','return','land','fold','charge','sleep']
function drawSwift(ctx,x,y,scale=1,k='rest',t=0,dir='down',phase=t%2/2,freight){
 const c=drawSwift.buf||(drawSwift.buf=document.createElement('canvas'))
 if(c.width!==128||c.height!==76){c.width=128;c.height=76}
 const g=c.getContext('2d'),R=Math.round,a=Math.max(0,Math.min(1,phase)),z=a*a*(3-2*a)
 const colors=ctx.canvas===renderActor.buffer?{n:'#20203e',b:'#29559a',h:'#83b7e8',w:'#fff6dd',y:'#ffca56'}:{n:'#192743',b:'#2c67b0',h:'#62c3ef',w:'#fff7da',y:'#ffb846',r:'#f15340',q:'#37d8bd',o:'#b46436'}
 const stopped=['rest','charge','sleep','scan','low','fault','fix'].includes(k)
 const air=k==='rise'?z:k==='land'?1-z:stopped||k==='spin'||k==='fold'?0:1
 const spin=stopped?0:k==='spin'?a:k==='fold'?1-a:k==='dash'?1.6:1
 const side=dir==='left'||dir==='right',back=dir==='up',beat=Math.floor(t*8)%8
 const bank=k==='turn'?R(2*Math.sin(a*Math.PI)):0
 const folded=k==='sleep'||k==='charge'||k==='fault',load=freight??['lock','carry','dash','drop'].includes(k)
 g.resetTransform();g.clearRect(0,0,128,76);g.translate(64,33+R(3*(1-air)+air*Math.sin(t*4)*.62));if(dir==='left')g.scale(-1,1)
 function p(x,y,w,h,c){g.fillStyle=colors[c];g.fillRect(x,y,w,h)}
 function stamp(x,y,rows){rows.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]!=='.')p(x+i,y+j,1,1,r[i])})}
 function both(fn){for(let i of [-1,1]){g.save();g.scale(i,1);fn(i);g.restore()}}

 const led=folded?'b':k==='low'?'r':k==='scan'?'q':'h'
 const close=folded||t%2>=1.875
 const retract=folded?2:k==='fold'?R(2*z):k==='spin'?R(2*(1-z)):0
 both(j=>{
   for(let i=0;i<2;i++){
     const X=(i?11:7)-retract,Y=(i?-5:-10)+bank*j
     for(let m=0;m<4;m++)p(X-1-m,Y+2+m,3,2,'n')
     p(X-1,Y+1,3,2,'n');p(X,Y+1,1,1,'y')
     let len=spin?[4,2,4,3][Math.floor(t*13*spin+i*2)%4]:4
     p(X-len,Y,2*len+1,1,'n');p(X,Y-1,1,1,'b')
   }
   p(4,3,1,3,'n');p(3,5,4,1,'n')
 })
 if(side)stamp(-10,-1,['nnnn','..nb','nnnn'])
 stamp(-7,-5,['.nnnnnnnnnnnn.','nhhhhhhhhhhhbn','nbbbbbbbbbbbbn','nbbbbbbbbbbbbn','nbbbbbbbbbbbbn','nbbbbbbbbbbbbn','nwwwwwwwwwwwwn','nwwwwwwwwwwwwn','.nnnnnnnnnnnn.'])
 if(back){
   p(-4,-2,8,3,'n');p(-3,-1,6,1,close?'b':led)
   stamp(-3,1,['nnnnnn','nbbbbn','nn..nn'])
 }else if(side){
   p(1,-3,6,4,'n');p(3,-2,2,close?1:2,led)
   p(6,0,3,2,'n');p(6,0,2,1,'y')
   p(-5,-2,4,2,'n');p(-4,-2,2,1,'h')
 }else{
   p(-5,-3,10,4,'n');both(()=>p(2,-2,2,close?1:2,led))
   p(-2,0,4,1,'w');p(-1,0,2,1,'y')
 }
 if(k==='fix')p(-5,-7,9,2,'b')
 stamp(side?-1:-2,k==='fix'?-10:-8,back?['...b','.bhb','nbb.']:['b...','bhb.','.bbn'])
 if(k==='scan'){p(-7,-5+R(8*z),14,1,'q')}
 if(k==='fix'){let i=beat<4?0:1;stamp(4,-3+i,['...n.n','...nnn','..nn..','.nn...','nn....'])}
 if(k==='charge'||k==='low'){p(-5,6,10,5,'n');p(5,7,1,3,'n');p(-4,7,8,3,'w');p(-4,7,k==='low'?2:(1+Math.floor(t*3)%4)*2,3,k==='low'?(beat<4?'r':'o'):'q')}
 if(k==='fault'){p(-1,5,2,4,beat<4?'r':'y');p(-1,10,2,1,'r')}
 if(k==='sleep')stamp(9,-13-(beat<4?1:0),['bbb','..b','.b.','bbb'])
 if(k==='dash'||k==='return'){
 let v=R(t*18)%5
 if(side){p(-15-v,0,4,1,'h');p(-16-v,3,k==='dash'?6:3,1,'w')}
 else both(()=>p(3,back?6+v:-15-v,1,4,'h'))
 }
 if(load||k==='pick'||k==='drop'||k==='sign'){
 const l=R(5*(k==='pick'||k==='drop'?z:k==='lock'||k==='sign'?1-z:0)),yy=6+(['pick','sign'].includes(k)?5:l)
 both(()=>p(2,3,1,l+3,'n'))
 if(k!=='sign'||a<.65){p(-5,yy,10,8,'n');p(-4,yy+1,8,6,'y');p(-4,yy+5,8,2,'o');p(-1,yy+1,2,3,'w')}
 }
 if(k==='sign')stamp(-3,-15,['.....qq','q...qq.','qq.qq..','.qqq...','..q....'])
 const size=scale*2
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(c,x-64*size,y-33*size,128*size,76*size);ctx.restore()
}


function swiftStage(){
 const modal=document.createElement('dialog')
 modal.id='swiftStage';modal.style.cssText='width:min(820px,96vw);max-height:94dvh;overflow:auto;padding:14px;background:#f9efd7;color:#213651;border:3px solid #233552'
 modal.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center"><strong style="font-size:18px">鸟形无人机 · 21 个动作</strong><button>关闭 ×</button></div><canvas width="216" height="83" style="width:100%;height:auto;display:block;image-rendering:pixelated;cursor:default"></canvas><div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap"><b></b><div data-dir></div></div><div data-picks style="display:grid;grid-template-columns:repeat(auto-fit,minmax(95px,1fr));gap:4px"></div><small>动作演示不产生实际订单或收支。可切换朝向，点击「整趟配送」自动播放。</small>'
 document.body.appendChild(modal);modal.querySelector('button').onclick=()=>modal.close()
 const c=modal.querySelector('canvas'),g=c.getContext('2d'),buttons={},dirs={}
 let dir='down',clip='',start=performance.now(),id
 function add(parent,name,fn){const b=document.createElement('button');b.textContent=name;b.onclick=fn;b.style.cssText='padding:6px;font:600 14px sans-serif;border:2px solid #233552;background:#fffdf4;color:#233552;cursor:pointer';modal.querySelector(parent).append(b);return b}
 for(let [k,n] of Object.entries({down:'正面',left:'左侧',right:'右侧',up:'背面'}))dirs[k]=add('[data-dir]',n,()=>dir=k)
 for(let [k,n] of Object.entries({'':'整趟配送',...airClips}))buttons[k]=add('[data-picks]',n,()=>{clip=k;start=performance.now()})
 function frame(now){
 const t=Math.max(0,(now-start)/1000),j=Math.floor(t/2)%tripClips.length,k=clip||tripClips[j],a=t%2/2
 let air=!['rest','charge','sleep','low','fault','fix','spin','fold','scan'].includes(k),z=k==='rise'?a:k==='land'?1-a:air?1:0
 const p=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),w,h)}
 p(0,0,216,83,'#a3deee');p(0,49,216,34,'#77bed1')
 for(let i=0;i<9;i++){
 let x=(i*43+222-Math.floor(t*3)%242)%242-18,y=6+i*13%31
 p(x,y,18,2,'#f5ffff');p(x+5,y-2,8,2,'#f5ffff')
 }
 for(let i=0;i<13;i++){let h=3+i*17%12;p(i*19,49-h,15,h,'#6595b3');p(i*19+3,51-h,4,2,'#ffe79a')}
 p(0,65,216,18,'#4c6486');p(0,66,216,3,'#b6c9d5')
 for(let i=0;i<15;i++)p(i*15,72,9,2,'#ffc960')
 p(81,69,54,12,'#243957');p(83,70,50,8,'#8aaab9')
 p(90+z*7,73,36-14*Math.round(z),2,'#405978')
 let dx=['fly','return','dash','carry'].includes(k)?Math.round(12*Math.sin(Math.PI*t)):0
 drawSwift(g,108+dx,50-Math.round(z*15),1,k,t,dir,a)
 modal.querySelector('b').textContent=(clip?'':(j+1)+' / '+tripClips.length+'　')+airClips[k]
 for(let n in buttons)buttons[n].style.background=n===clip?'#ffca59':n===k?'#acf0dd':'#fffdf4'
 for(let n in dirs)dirs[n].style.background=n===dir?'#ffca59':'#fffdf4'
 id=requestAnimationFrame(frame)
 }
 modal.onclose=()=>{cancelAnimationFrame(id);modal.remove()};modal.showModal();frame(start)
}

function dockPose(d,minute){
 if(d.servicing)return 'fix'
 if(d.durability<30)return 'fault'
 if(d.charge<=15)return 'low'
 if(d.charge<99.99)return 'charge'
 return minute%1440<540||minute%1440>=1320?'sleep':'rest'
}

function renderActor(ctx,x,y,height,k='sky',t=0,face='right',loaded=true,preview=false,still=false,refusalIcon=null){
 const buf=renderActor.buffer||(renderActor.buffer=document.createElement('canvas'))
 if(buf.width!==128||buf.height!==76){buf.width=128;buf.height=76}
 const C=buf.getContext('2d'),sn=Math.sin
 C.resetTransform();C.clearRect(0,0,128,76);C.save()
 C.translate(64,62);if(face==='left')C.scale(-1,1)
 try{pose(k,Math.floor(t*24)/24,face,loaded,still)}finally{C.restore()}
 const z=height/41
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(buf,x-64*z,y-62*z,128*z,76*z);ctx.restore()
function pose(k,t,face,loaded,still){
 const idle=k==='idle',run=k==='rush',moving=['walk','rush','cart','carry'].includes(k)||idle
 const sick=k==='sick',sleep=k==='sleep',nap=k==='nap',up=k==='sky',listen=k==='listen',eat=k==='eat',drink=k==='drink',trade=k==='trade',sw=(1-Math.cos(3*t))/2,bl=t%3.75>3.58
 const dyes={n:'#20203e',i:'#20203e',d:'#19386d',b:'#29559a',c:'#477fc6',h:'#83b7e8',w:'#fff6dd',a:'#9ecce4',l:'#9ecce4',f:sick?'#87cd80':'#ffdfc1',s:sick?'#408276':'#edaa88',p:'#edaa88',g:'#ffca56',t:'#c26b39',m:'#703b42',u:'#345577',v:'#538eae',j:'#538eae',red:'#f44c56'}
const frame=still||idle?0:Math.floor(t*(run?16:k==='cart'?8:10))%8
function paintAt(x,y,fn){
 let m=C.getTransform(),sx=Math.sign(m.a),ox=m.e,oy=m.f
 C.save();C.resetTransform()
 function p(i,j,w,h,c){C.fillStyle=dyes[c];C.fillRect(ox+sx*Math.round(i),oy+Math.round(j),w*sx,h)}
 function stamp(i,j,rows){for(let row of rows){let xx=i;for(let c of row){if(c!=='.')p(xx,j,1,1,c);xx++}j++}}
 fn(p,stamp);C.restore()
}
function locks(p,s,x,y,profile,back){
 const flow=moving&&!idle?[0,0,1,1,0,0,-1,-1][frame]:Math.round(sn(t*2)*.68)
 const tips=[5,8,10,11,12,13,13,14,14,14,14,13,13,12,11,10,8,5]
 for(let j=0;j<16;j++){
 const dx=Math.round((flow-(profile?(run?7:3):0))*j/15)
 for(let i=0;i<18;i++){
 let end=tips[i];if(j>end)continue
 let rim=j===end||j>(tips[i-1]??-1)||j>(tips[i+1]??-1)
 let c=rim?'n':j>end-3||i>13?'d':'b'
 p(x-9+i+dx-(profile?1:0),y+j,1,1,c)
 }}
}
function portrait(p,s,x,y,profile,back){
 const top=y-15,a=(i,j,rows)=>s(x+i,top+j,rows)
 const flip=rows=>rows.map(r=>[...r].reverse().join(''))
 const shut=bl||sleep||nap||listen||drink&&sw>.7||eat&&sw>.88
 const front=["............d.............","...........dcd............","...........dcdd......d....",".........ddcddddd...dwd...","......dddccccccccddddwwd..","....ddcccccccccccccdwwwd..","...dccchhhhhcccccccdwwwd..","..dccchhhhcccccccccdwwwad.","..dcchhccccccccccccdwwwad.",".ddddcccbbccccccccccdwwad.",".dbbadcbfcccccccccccdwwad.",".ddaadcffccccccccccccdwad.",".daaaabffccccccccccccbdbd.","daawwafffbccccccccccbdbbd.","ddaaawffffbccccbccccbbbdd.","..ddaafffffbcccfbbccbddd..",".dbbddffffffbbbfffbbswwbd.",".ddbcsffffffffffffffscwdd.",".ddbcsffffffffffffffscbdd.","..dbcsssffffffffffssscbd..","..dbbdfffffffsffffffdbbd..","..dbbbdffffffffffffdbbbd..","..ddbbdddffffffffdddbbdd..","...dbbddddddddddddddbbd...","...dbd..............dbd...","....dd..............dd...."]
 if(!profile&&!back){
  a(-13,-2,front)
 }else{
 const widths=[0,4,7,9,10,11,11,12,12,12,12,12,12,12,12,12,12,11,11,10,9,7]
 a(-2,-2,['.d..','dcd.','dcdd','ccdd'])
 for(let j=1;j<22;j++)for(let i=-widths[j];i<widths[j];i++){
 let z=face==='left'?-1-i:i
 let edge=Math.abs(i+.5)>=Math.min(widths[j]-1,widths[j-1],widths[j+1]||0)
 let col=edge?'d':j>16?'d':z>7||j>12?'b':'c'
 if(!edge&&j>=4&&j<=6&&z>=-j-2&&z<=(j===4?-2:j===5?-4:-7))col='h'
 if(back&&j>7){let r=Math.abs(i+.5);col=r>=widths[j]-1&&(j<18||r>8)?'d':j>15-Math.floor(r*r/14)||i>7?'b':'c'}
 p(x+i,top+j,1,1,col)
 }
 if(!back){
 const edge=face==='left'?[14,13,14,14,13,12,11,12,14,14,13,11,10,8,9,11]:[13,12,11,9,8,11,12,13,14,14,14,12,13,13,13,12]
 for(let i=0;i<16;i++){
 let xx=i-5,e=Math.min(i,15-i),end=e===0?17:e===1?18:e<4?19:20
 for(let j=edge[i]-1;j<=end+1;j++)p(x+xx,top+j,1,1,j===edge[i]-1?'b':j>end?'d':e===0?'s':'f')
 }
 a(-10,14,['dbbcd','dbccd','dbccd','dbbbd','dbbbd','.dbbd','.dbbd','..dbd','..dd.'])
 if(!sick){a(-3,17,['ss']);a(8,17,['ss'])}
 if(!sick&&!drink)a(4,18,['s'])
 }
 const plume=['..d...','.dwd..','.dwwd.','dwwwd.','dwwwd.','dwwwad','dwwwad','.dwwad','.dwwad','..dwad','...dbd']
 const ear=['.ddddd.','.dbbad.','.ddaad.','.daaaa.','daawwa.','ddaaaw.','..ddaa.','....dd.']
 if(back){a(-12,0,flip(plume));a(6,7,flip(ear))}
 else if(face==='left'){a(-11,0,flip(plume));a(-7,14,['wwd','.wd'])}
 else{a(6,0,plume);a(-13,7,ear)}
 }
 if(!back){
 const ey=up?14:15
 for(let i of profile?[0,7]:[-4,4]){
 if(shut||trade)a(i-1,ey+1,trade?['.n.','n.n']:['nnn'])
 else if(sick)a(i-1,ey,['nn.','..n'])
 else a(i>0?i:i-1,ey,['nn','nn'])
 }
 }
}
function gait(){
 paintAt(0,0,(p,stamp)=>{
 const back=face==='up',profile=!back&&face!=='down',carry=k==='carry',cart=k==='cart',held=carry||cart
 const bob=idle?Math.round(sn(t*2.45)*.69):(still||idle)?0:[0,0,-1,-1,0,0,-1,-1][frame]*(run?2:1)
 const x=profile?(run?2:cart?1:0):0,y=-26+bob
 const swing=idle?Math.round(sn(t*2.45)):(still||idle)?0:[4,3,0,-3,-4,-3,0,3][frame]
 const leg=(j)=>{
 let z=(frame+(j?4:0))%8
 let dx=(still||idle)?0:(run?[6,3,0,-4,-6,-6,-2,3]:[4,2,0,-2,-4,-3,0,3])[z]
 let dy=(still||idle)?0:(run?[0,0,0,0,4,6,4,2]:[0,0,0,0,1,3,2,1])[z]
 let ankle=profile?dx+((still||idle)?(j?3:-3):0):(j?3:-3),foot=-dy
 let knee=profile?Math.round(dx*.52+dy*.85):ankle+(j?0:1)
 for(let i=0;i<7;i++){
 let f=i/6,xx=Math.round(i<3?(profile?0:ankle)+(knee-(profile?0:ankle))*i/3:knee+(ankle-knee)*(i-3)/3)
 let yy=Math.round((-10+bob)*(1-f)+(foot-3)*f)
 p(xx-2,yy,5,2,'n');p(xx-1,yy,3,2,j?'u':'d')
 }
 stamp(ankle-2,foot-4,profile?['nvvun','ntmmnn','ntttmn','nnnnnn']:['nvvun','ntmmn','ntttn','nnnnn'])
 }
 function pack(xx,yy){stamp(xx,yy,['nnnnnnnnnnn','ngggwwwgggn','ntttaaatttn','ngggwwwggtn','nggggggggtn','nggggggggtn','nwwggggggtn','ntttttttttn','nnnnnnnnnnn'])}
 function wagon(xx,yy){
 if(loaded){pack(xx-5,yy-11);pack(xx-5,yy-19)}
 p(xx-8,yy-3,16,2,'n');p(xx-8,yy-3,16,1,'v')
 for(let i of [-6,4])stamp(xx+i,yy-2,['nnn','nan','nnn'])
 }
 if(back&&cart)wagon(0,-15)
 if(back&&carry)pack(-5,-18)
 leg(0);leg(1)
 if(!back)locks(p,stamp,x,y+3,profile,false)
 function arm(j){
 let sign=j===1?1:-1
 let ax=profile?x-4:sign*5,ay=y+8
 let wx=profile?(held?7:swing*sign+(run?3:0)):sign*8
 let wy=profile?(held?-13:run?-14-Math.round(sign*swing/2):-10+bob-Math.abs(swing)*.5):-10+bob+(held?-2:Math.round(swing*sign*.7)*(back?-1:1))
 wy=Math.round(wy)
 let ex=profile?Math.round((ax+wx)/2)-(run?3:1):sign*7,ey=run?ay+4:Math.round((ay+wy)/2)+1
 for(let i=0;i<=8;i++){
 let f=i<4?i/4:(i-4)/4
 let xx=Math.round(i<4?ax*(1-f)+ex*f:ex*(1-f)+wx*f),yy=Math.round(i<4?ay*(1-f)+ey*f:ey*(1-f)+wy*f)
 p(xx-2,yy-1,5,3,'i');p(xx-1,yy-1,3,2,i>6?'a':i>4?'u':'v')}
 stamp(wx-2,wy,['nfffn','nsssn','.nnn.'])
 }
 if(profile)arm(-1)
 stamp(x-5,y+6,['.niwwwwin.','nvutggtuvn','nvuuaauuvn','niaguu gain'.replace(' ',''),'niujjjuuin','niuuuuuuin','niiuuuuiin','nmmmg gmmmn'.replace(' ',''),'nttmggmmmn','nttnuuuuin','nnniiiinnn'])
 stamp(x-6,y+13,['ngggn','ntttn','nmttn','.nnn.'])
 if(!profile){arm(-1);arm(1)}
 if(back)locks(p,stamp,x,y+3,false,true)
 if(cart&&profile){
 wagon(21,-1);p(6,-14,5,1,'n')
 for(let i=0;i<11;i++)p(10+Math.floor(i/3),-14+i,2,1,'i')
 }else if(cart&&!back){wagon(0,4);p(-6,-12,12,1,'n')}
 if(carry&&!back)pack(profile?3:-5,-17+bob)
 if(!profile&&!back&&held)for(let j of [-1,1])stamp(j*6-2,-13,['nffn','nssn','.nn.'])
 portrait(p,stamp,x,y,profile,back)
 if(profile)arm(1)
 })
}
if(sleep||up||listen||sick){
 paintAt(0,0,(p,s)=>{
 const R=Math.round,u=t%4.8,step=(a,b)=>Math.min(1,Math.max(0,(u-a)/(b-a))),pulse=(a,b,c,d)=>step(a,b)-step(c,d)
 function tiltHead(x,y,angle,profile){
 const dots=new Map()
 function place(i,j,w,h,c){for(let a=i;a<i+w;a++)for(let b=j;b<j+h;b++)dots.set(a+b*100,c)}
 function stamp(i,j,rows){for(let line of rows){let a=i;for(let c of line){if(c!=='.')place(a,j,1,1,c);a++}j++}}
 portrait(place,stamp,0,0,profile,false)
 let cos=Math.cos(angle),sin=Math.sin(angle)
 for(let i=-20;i<=20;i++)for(let j=-20;j<=20;j++){
 let c=dots.get(R(i*cos+j*sin)+100*R(j*cos-i*sin));if(c)p(x+i,y+j,1,1,c)
 }
 }
 if(sleep){
 p(-23,-19,3,19,'m');p(-22,-18,1,17,'t');p(20,-10,3,10,'m')
 p(-21,-9,42,6,'n');p(-21,-9,42,4,'w');p(-20,-5,40,1,'a')
 p(-20,-13,18,5,'a');p(-19,-13,16,4,'w')
 p(-7,-19,6,5,'n');p(-7,-18,6,4,'f')
 s(-22,-30,[
'.......nnnnnn........',
'.....nnccccccnn......',
'...nncccccccccbnnnn..',
'..nccchhhcccbbfffffn.',
'.nccchhccccbbfffffffn',
'.ncccccccccbffnfffffn',
'ncccccccccbbffnfffffn',
'nccccccccbbfffnfffffn',
'nccccccbbbbbfffffff n.'.replace(' ',''),
'nbcccbbbbbbffssffffn.',
'nbbbbbbbwwwfffffffn..',
'ndbbbbwwwwaaabbbbn...',
'.ndbwwwaaabbbbbbbbn..',
'..nwwaaabbbbbbbbbbdn.',
'.nwaabbbbbbbbbbbddn..',
'.nnnbbbbddddddddnn...',
'...ndddnnnnnnnnn.....',
'....nnn..............'])
 s(-24,-25,['...d','..dc','dddc']);s(-10,-29,['s']);s(-20,-23,['..dddaa','ddwwaad','dwwaad.','ddd....']);let y=-19-R(.65*sn(t*2.7))
 for(let i=-5;i<20;i++){
 let top=y+Math.floor(Math.max(0,i-1)/5)+(i>=18?1:0)
 p(i,top,1,-5-top,'d');p(i,top+1,1,-7-top,i<-2?'l':'v')
 p(i,top+1,1,2,i<-2?'w':'h')
 }
 for(let x of [1,8,15])s(x,-10,['.w.','www','.w.'])
 for(let i=0;i<2;i++)s(7*i,-29-6*i-R(sn(t*2)),['ddddd','...d.','..d..','.d...','ddddd'])
 return
 }
 let sway=listen?R(1.5*sn(t*3.93)):0,beat=listen?R(Math.max(0,sn(t*7.86))):0
 let heave=sick?R(4*pulse(.95,1.55,3.25,4.15)):0
 let X=sway+heave,Y=-26+beat+heave
 if(sick&&u<.8){dyes.f='#ffdfc1';dyes.s='#edaa88'}
 locks(p,s,X,Y+3,up||heave>0,false)
 for(let j of [-1,1]){
 let x=j*3;p(x-2,-10,5,10,'i');p(x-1,-9,3,6,'u');s(x-2,-4,['nvvun','ntmmn','ntttn','nnnnn'])
 }
 p(-5,-19,10,12,'i');p(-4,-18,8,10,'u')
 p(-5,-11,10,2,'m');p(-6,-11,4,4,'t');p(-5,-11,3,1,'g');p(0,-11,2,2,'g')
 p(-3,-16,6,1,'a');p(-2,-15,4,2,'v')
 if(up){
 p(-2,-24,5,7,'s');p(-1,-24,4,6,'f');p(-3,-19,6,2,'g')
 let look=(1-Math.cos(1.31*t))/2
 tiltHead(0,-28,-.08-.31*look,true)
 s(-6,-18,['.iii','ivvi','ivvi','iuui','iuui','iuui','iaai','iffi','issi','.nn.'])
 for(let j=0;j<3;j++){
 let x=19+j*8-R(t%4.8*2),y=-49+4*(j%2)+R(sn(3*t+j))
 s(x,y,sn(t*9+j)>.1?['n.....n','.nn.nn.','...n...']:['.......','.nn.nn.','n..n..n'])
 }
 }else if(listen){
 tiltHead(X,Y,0,false)
 s(X-8,Y-15,['.....nnnnnn.....','...nnvvvvvvnn...','..nv........vn..','.nv..........vn.','.n............n.','nv............vn','nv............vn','nv............vn','nv............vn'])
 for(let j of [-1,1]){
 let x=X+j*10
 s(x-2,Y-2,['.nnn.','ngggn','ngtgn','ngtgn','ngggn','.nnn.'])
 let elbow=R(X*.6)+j*8
 for(let a=0;a<5;a++){let xx=R(j*4+(elbow-j*4)*a/4);p(xx-2,-19+R(a*.45),4,4,'i');p(xx-1,-18+R(a*.45),2,2,'v')}
 for(let a=0;a<=5;a++){let xx=R(x+(elbow-x)*a/5),yy=R(Y+4+(-17-Y-4)*a/5);p(xx-2,yy,4,4,'i');p(xx-1,yy,2,3,'u')}
 s(x-2,Y+1,['.nnn','nffn','nssn','naan'])
 }
 for(let i=0;i<6;i++){
 let v=(t*.55+i/6)%1,x=[-21,-15,-5,6,15,21][i]+R(sn(v*6+i)),y=-38-R(11*v)-(i===2||i===3?6:0)
 let c=['d','m','b'][i%3]
 const mask=i%2?['..####','..#..#','..#..#','..#..#','###.##','##..##']:['..##.','..###','..#.#','..#..','###..','##...']
 s(x-2,y-(i===1?4:0),mask.map(r=>r.replaceAll('#',c)))
 }
 }else{
 tiltHead(X,Y,heave*.055,heave>0)
 s(-7,-18,['iuui','iuui','iuui','iuuii','ivvvvvvvi','.iaaffffi','...nsssn'])
 s(2,-14,['..iuui','..iuui','..iuui','iuuuui','iffaai','nssnn'])
 if(u>.8&&u<4.1)s(X-8,Y-4,['.h.','hlh','hhh','.b.'])
 let len=step(1.52,2.22),tail=step(2.98,3.44)
 if(len>tail){
 let cols=['#f44c56','#c26b39','#ffca56','#87cd80','#83b7e8','#a276ed']
 for(let i=0;i<6;i++){dyes[i]=cols[i];for(let j=R(24*tail);j<=R(24*len);j++){
 let v=j/24,xx=X+5+R(17*v-(i-2)*v*.8),yy=Y+4+R(17*v*v-v*3+sn(t*10+v*7)*v+i*(1-v*.48))
 p(xx,yy,2,3,i)
 }}
 if(len===1)s(26,-4,['..w..','w...w','.w...'])
 }
 }
 })
 return
}

if(['greet','talk','passItem','checkItem','teamLift','inspect','stop','yieldWay','decline','treat'].includes(k)){
 paintAt(0,0,(p,s)=>{
 const u=t%4.8,ramp=(a,b)=>Math.max(0,Math.min(1,(u-a)/(b-a))),pulse=(a,b,c,d)=>ramp(a,b)-ramp(c,d),R=Math.round
 const talk=k==='talk',lift=k==='teamLift',pass=k==='passItem',no=k==='decline',show=k==='inspect',check=k==='checkItem',halt=k==='stop',giveWay=k==='yieldWay',hi=k==='greet',med=k==='treat'
 let left=-14,right=14,faceRight=1,turn=0,front=false,nod=0,seat=0,duck=0,steps=0,steps2=0,near=[0,-10],far=[2,-11],other=[0,-10],other2=[2,-11]
 let carry=0,height=0
 function line(x,y,X,Y,c,r=1){const len=Math.max(1,Math.abs(X-x),Math.abs(Y-y));for(let j=0;j<=len;j++)p(R(x+(X-x)*j/len)-r,R(y+(Y-y)*j/len)-r,2*r+1,2*r+1,c)}
 function bubble(x,y,n){p(x-6,y,13,6,'n');p(x-5,y-1,11,8,'n');p(x-5,y,11,6,'w');p(x,y+6,2,2,'n');for(let j=0;j<3;j++)p(x-3+j*3,y+2+(n===j?0:1),1,1,'d')}
 function crate(x,y,w,h){p(x,y,w,h,'n');p(x+1,y+1,w-2,h-2,'t');p(x+1,y+1,w-2,h-4,'g');p(x+1,y+3,w-2,1,'t');p(x+R(w/2)-2,y+1,4,5,'w');p(x+2,y+h-4,4,2,'w')}
 function device(on){p(-5,-11,10,10,'n');p(-4,-10,8,7,'v');p(-3,-9,6,4,'i');p(-2,-8,4,2,on?'h':'g');p(-4,-4,8,2,'a');if(on)s(-2,-16,['....b','...bb','b.bb.','.bb..'])}
 if(hi){
 left=-25+R(10*ramp(0,1)+40*ramp(2.5,4.8));right=-left
 seat=-R(6*pulse(2.5,3.15,4.2,4.8))
 steps=u<1||u>2.5?sn(t*9):0;steps2=steps
 front=u<.55;nod=R(2*pulse(1.3,1.55,1.7,2))
 let wave=pulse(.55,1,2,2.5)
 near=[R(2+wave*(8+2*sn(t*14))),R(-10-14*wave)]
 other=[7,R(-10-12*pulse(1,1.35,2.3,2.7))]
 }else if(talk){
 let a=u<2.4?1:0;nod=!a?R(2*Math.max(0,sn((u-2.4)*6))):0
 near=a?[8,-15+R(2*sn(t*6))]:[2,-11];other=!a?[8,-15+R(2*sn(t*6))]:[2,-11]
 bubble(a?left:right,-51,Math.floor(t*5)%3)
 }else if(lift){
 carry=R(12*ramp(1.45,3.25));left=-20+carry;right=8+carry
 duck=R(5*(pulse(.05,.55,.85,1.35)+pulse(3.2,3.75,4,4.6)))
 height=R(10*pulse(.85,1.35,3.2,3.75));steps=height===10?sn(t*9):0;steps2=-steps
 const reach=pulse(.15,.65,3.95,4.45)
 near=other=[R(2+reach*4),R(-10+(8-height)*reach)];far=other2=[R(3+reach*6),near[1]]
 }else if(pass||no){
 let a=pulse(.3,1.4,2.3,3.5)
 near=[R(3+10*a),R(-10-4*a)];other=[R(3+10*a),near[1]]
 if(no){turn=u>1&&u<2.7?R(2*sn(t*10)):0;far=[R(7+2*sn(t*13)),-10-R(11*pulse(.8,1.2,2.6,3.2))]}
 }else if(check){
 let a=pulse(.4,1,2.8,3.4);near=[R(2+10*a),R(-10-5*a)]
 nod=R(2*pulse(1,1.4,2,2.6));near[1]+=R(5*a);other=[6,-14];if(u>2.7&&u<4)s(8,-32,['....w','...ww','w.ww.','.ww..'])
 }else if(show){
 left-=R(7*ramp(1,2));right-=R(6*ramp(1.9,2.6))
 steps=u>1&&u<2?sn(t*10):0;steps2=u>1.9&&u<2.6?sn(t*10):0
 near=[R(2+9*pulse(0,.4,1,1.6)),-11];other=[R(2+5*pulse(2,2.7,3.7,4.1)),-10]
 }else if(halt){
 right-=R(12*ramp(0,1.15));left-=R(5*ramp(.7,1.05))
 let a=pulse(.65,.94,3,4);turn=-R(3*a);near=[R(1+10*a),R(-10-10*a)];far=[8,-10-R(7*a)]
 steps2=u<1.15?sn(t*10):0;if(u>.7&&u<2)s(left-2,-51,['gg','gg','gg','..','gg'])
 }else if(giveWay){
 left=-20+R(10*ramp(0,.8))-R(5*ramp(3.7,4.7));right=29-R(58*ramp(1.1,3.65))
 seat=-R(6*pulse(.8,1.2,3.5,4));front=u>.85&&u<3.7;faceRight=u>3.7?-1:1
 steps=u<1||u>3.7?sn(t*10):0;steps2=u>1&&u<3.7?sn(t*10):0
 }else if(med){
 left=-10;right=9;duck=R(4*ramp(.1,.8));let a=pulse(.8,1.5,3.9,4.4)
 near=[R(1+10*a),R(-7-4*a)];other=[R(2+6*a),-11];other2=[7,-7]
 nod=R(2*pulse(2,2.5,3.4,4.2));p(left-6,-8,10,2,'t');p(left-6,-8,2,8,'m');p(left+2,-8,2,8,'m')
 }
 function person(X,dir,pal,bend,step,wrist,second,headX,headY){
 let Y=pal?0:seat,hip=-10+bend,top=-18+bend,lean=lift?R(bend*.65):0
 const color=pal?(med?'w':'j'):'u'
 function arm(w,back){
 let xx=X+dir*w[0],yy=Y+w[1],ex=X+dir*(R(w[0]*.44)-1),ey=Y+Math.max(top+2,R((top+w[1])*.5)+2)
 for(let i=0;i<2;i++){let c=i?(back?'d':color):'i',r=i?1:2;line(X+dir*lean,Y+top,ex,ey,c,r);line(ex,ey,xx,yy,c,r)}
 p(xx-1,yy-1,3,3,'s');p(xx-1,yy-1,3,2,'f')
 }
 for(let j of [-1,1]){
 let foot=X+dir*(R(j*step*4)+(med&&!pal?4:j*2)),knee=X+dir*(j+R(bend*.8)+R(j*step*2)),floor=Y-R(Math.max(0,j*step)*2)
 line(X+j,Y+hip,knee,Y-6,'i',2);line(knee,Y-6,foot,floor-2,'i',2)
 p(foot-2,floor-3,5,3,'n');p(foot-1,floor-3,3,2,'t')
 }
 arm(second,true)
 if(!pal)locks(p,s,X+dir*lean,Y+top-5,!front,false)
 p(X-4,Y+top-2,9,11,'i');p(X-3,Y+top-1,7,8,color);p(X-4,Y+hip,9,2,'m');p(X-2,Y+hip,2,2,'g')
 if(!pal){p(X-4,Y+hip,3,4,'t');p(X-3,Y+top,6,1,'g');portrait(p,s,X+headX+dir*lean,Y+top-8+headY,!front,false)}
 else{
 let y=Y+top-12+headY
 p(X-5,y,11,10,'m');p(X-6,y+2,12,6,'m');p(X-5,y+3,8,7,'f');p(X-4,y+5,1,2,'n');p(X-6,y,12,3,med?'w':'t');p(X-4,y-2,8,3,med?'w':'t');p(X-7,y+2,10,1,med?'a':'m')
 if(med){p(X-1,y-2,1,4,'p');p(X-2,y,3,1,'p')}
 }
 return ()=>arm(wrist,false)
 }
 function rejection(x){
 if(refusalIcon&&refusalIcon!=="cross")return
 if(!no||u<.8||u>3.38)return
 dyes.red='#f44c56'
 let y=-53+R(2*(1-stepIn()))
 function stepIn(){return ramp(.8,1.06)}
 for(let j=0;j<2;j++)for(let i=0;i<8;i++)for(let d of [-1,1]){
 let w=j?2:4;p(x+d*(i-3)-2+j,y+i-1+j,w,w,j?'red':'w')
 }}
 if(!preview){person(0,1,false,duck,steps,near,far,turn,nod)();rejection(0);return}
 if(show)device(u>3)
 if(check)crate(-4,-10,10,10)
 let own
 if(faceRight<0){const tr=C.getTransform();C.translate(2*(64+left),0);C.scale(-1,1)}
 own=person(left,1,false,duck,steps,near,far,turn,nod)
 own();rejection(left)
 if(faceRight<0)C.resetTransform()
 let partner=person(right,-1,true,lift?duck:0,steps2,other,other2,0,talk&&u<2.4?R(2*Math.max(0,sn(t*5))):0)
 if(lift)crate(-16+carry,-10-height,20,9)
 if(pass||no){let i=no?R(10-10*pulse(.2,1.35,2.35,3.5)):R(-10+10*ramp(.3,1.4)+10*ramp(2.3,3.5));crate(i-4,-19+R(Math.abs(i)*.4),8,7)}
 if(faceRight>0&&(lift||pass||no))own();partner()
 if(check&&u>1&&u<2.8)p(left+near[0]+1,near[1]-1,4,1,'f')
 if(halt&&u>1&&u<3)p(left+near[0],near[1]-4,2,5,'f')
 if(med&&u>1.7&&u<3.9){p(-3,-13,3,5,'w');p(-3,-12,3,1,'p')}
 })
 return
}

if(k==='sit'){
 paintAt(0,0,(p,s)=>{
  const breath=Math.round(sn(t*2)*.55),kick=Math.round(sn(t*3)*1.35)
  locks(p,s,0,-19+breath,false,false)
  p(-7,-17,14,10,'n');p(-6,-17,12,8,'u');p(-2,-16,4,5,'v');p(-2,-15,4,1,'g')
  p(-6,-10,12,2,'m');p(-1,-10,2,2,'g')
  for(const j of [-1,1]){
   let x=j*4,dy=Math.min(0,j*kick)
   p(x-3,-9,6,7,'n');p(x-2,-8,4,4,'u');p(x-2,-8,4,1,'v')
   s(x-3,-4+dy,['nmmmn.','nttttn','nnnnnn'])
   p(j*7-2,-16,5,8,'n');p(j*7-1,-15,3,6,'v')
   s(x-2,-12,['nnnnn','nvvvn','nfffn','nsssn','.nnn.'])
  }
  portrait(p,s,0,-22+breath,false,false)
 });return
}
if(moving){gait();return}
paintAt(0,0,(p,s)=>{
 const R=Math.round,b=R(sn(t*2)*.55),wave=R(sw*4),work=['invent','repair','drone'].includes(k)
 const y=nap?-20:work||eat||k==='read'?-25+b:-26+b
 locks(p,s,0,y+3,drink,false)
 for(let x of [-3,3]){p(x-2,-10,5,10,'n');p(x-1,-9,3,6,'u');s(x-2,-4,['nvvun','ntmmn','ntttn','nnnnn'])}
 p(-6,-20,12,13,'n');p(-5,-19,10,11,'u');p(-4,-18,8,1,'g');p(-5,-11,10,2,'m');p(-1,-11,2,2,'g');s(-7,-11,['ngggn','ntttn','nmttn','.nnn.'])
 function arm(j,x,Y){
 let ex=j*8,ey=-11
 for(let r of [2,1])for(let i=0;i<=12;i++){
 let f=i/6,h=f<1?j*5*(1-f)+ex*f:ex*(2-f)+x*(f-1),v=f<1?-17+6*f:ey*(2-f)+Y*(f-1)
 p(R(h)-r,R(v)-r,2*r+1,2*r+1,r===2?'n':j<0?'v':'u')}
 s(x-2,Y-1,['nfffn','nsssn','.nnn.'])
 }
 function table(){if(ctx.canvas.id==="insideArt"&&work)return;p(-15,-10,30,4,'n');p(-14,-9,28,2,'t');p(-14,-9,27,1,'g');for(let x of [-12,9]){p(x,-6,3,6,'n');p(x+1,-6,1,6,'m')}}
 if(nap){table();arm(-1,4,-12);arm(1,-4,-11);portrait(p,s,0,y,false,false);for(let i=0;i<2;i++)s(15+6*i,-38-6*i+b,['nnnn','..n.','.n..','nnnn']);return}
 portrait(p,s,0,y,drink,false)
 if(work){
 table();arm(-1,-5,-12)
 if(k==='drone'){drawSwift(C,64,47,.39,'fix',t,'right')}
 else if(k==='invent'){s(-5,-18,['..n.......','..n....nn.','.nnnnnnnn.','nvvaaaauun','nunnnnnnun','nunghhgnun','nunnnnnnun','.nnnnnnnn.'])
 if(t%5>1.6&&t%5<3.5)s(10,-48+b,['....g....','g..nnn..g','..ngwgn..','.ngwgggn.','.ngggggn.','..ngggn..','g..nan..g','...nnn...'])}
 else s(-5,-16,['nnnnnnnnnn','naavvvvvan','nvunnnuvvn','nvunanugvn','nuunnnuuun','nnnnnnnnnn'])
 let d=R(2*sn(8*t));arm(1,7+d,-15+d)
 s(4+d,-21+d,['.....n.n','....nana','....naan','...nann.','..nan...','.nan....','nnn.....'])
 }else if(eat){
 arm(-1,-5,-12);arm(1,9-wave,-13-wave)
 s(-7,-16,['..wwwwwww..','nwwwwwwwwwn','naaaaaaaaan','.nvvvvvvvn.','..nbbbbbn..','...nnnnn...'])
 for(let j=0;j<9;j++)p(5-wave+j,-17-wave+R(j*.45),1,1,'m')
 s(3-wave,-17-wave,['www','ww.'])
 }else if(drink){
 arm(-1,3+wave,-12-wave*2);arm(1,9,-13-wave)
 s(4+wave,-18-wave*2,wave>=3?['.nnn...','nwwann.','nwwwwan','.nwwwan','..naann','...nn..']:['nnnnnn','nwwwan','naaaann','nvvvnnn','nnnnnn'])
 }else if(k==='read'){
 arm(-1,-7,-12);arm(1,7,-12);s(-8,-18,['nnnnnn....nnnnnn','nwwwwwnnnnwwwww n'.replace(' ',''),'nwaaawwnnwwaaawn','nwwwwwwnnwwwwwwn','nwaaawwnnwwaaawn','nwwwwwwnnwwwwwwn','nttttttnnttttttn','.nnnnnnnnnnnnnn.'])
 if(sw>.15&&sw<.85)p(4-wave*2,-19,2,7,'a')
 }else if(trade){
 arm(-1,-6,-11);arm(1,9+wave,-14)
 s(7+wave,-19,['.nnn.','naaan','nanan','naaan','.nnn.']);s(-6,-51+b,['.nnnnnnnnnnn.','nwwwwwwwwwwwn','nwnnwnnwnnwwn','nwwwwwwwwwwwn','.nnnnnnwnnnn.','......nn.....'])
 }else{
 arm(-1,-4,-12);arm(1,4,-12);s(-5,-16,['.n......n.','nnnnnnnnnn','naannnnaan','nngnhhngnn','.nnnnnnnn.'])
 // Only the isolated pose preview owns a prop. Live drones belong to the fleet.
 if(preview&&k==="remote")drawSwift(C,64+26+wave,62-30-wave*2,.46,"rise",t,"right",sw)

 }
})
}
}

function navigation(host,api){
 const actor=api.actor
 const anchor=typeof host.sidebar==='string'?document.querySelector(host.sidebar):host.sidebar
 const parent=anchor||document.querySelector('[data-bird-sidebar],aside,#sidebar,.sidebar,[role=complementary],nav')||document.body
 const box=document.createElement('div');box.dataset.birdPanel=ID
 if(parent===document.body)box.style.cssText='position:fixed;right:12px;bottom:12px;z-index:2147483500;width:min(290px,92vw);max-height:88vh;overflow:auto'
 parent.appendChild(box)
 const dom=box.attachShadow({mode:'open'}),q=id=>dom.getElementById(id)
 dom.innerHTML=`<style>
 :host{display:block;min-width:0;color:#173b50;font:14px/1.55 system-ui,sans-serif}
 *{box-sizing:border-box}details{background:#eaf5ff;border:1px solid #b4d1e7;border-radius:14px;padding:12px;margin:8px 0}
 summary{cursor:pointer;font-weight:750;font-size:16px}button,select{font:inherit;padding:7px 9px;border:1px solid #b9d0db;color:inherit;background:white;border-radius:8px;cursor:pointer}
 button:hover,button[aria-pressed=true]{background:#156780;color:white}
 #live{font-size:13px;margin:8px 0;overflow-wrap:anywhere}.gridMenu{display:grid;grid-template-columns:repeat(auto-fit,minmax(84px,1fr));gap:5px}
 #menu button:first-child{background:#155d86;color:white}
 dialog{color:inherit;width:min(790px,96vw);max-height:90vh;padding:16px;border:none;border-radius:16px;background:#f3f8fa}
 dialog::backdrop{background:#142c4066}
 header{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}
 canvas{display:block;max-width:100%;margin:auto}#extra{margin-top:12px}small{color:#516c81}
 </style><details open><summary>好鸟物流·维修</summary><div id=live></div><div class=gridMenu id=menu></div>
 <small id=env></small></details>
 <dialog id=modal><header><b id=heading></b><button id=close>关闭 ×</button></header><div id=shop></div><div id=extra></div></dialog>`
 const dlg=q('modal'),extra=q('extra'),shop=q('shop')
 const residentList=()=>{
 const src=host.player?[host.player]:host.characters||host.residents||[]
 const unique=new Map()
 for(const r of src instanceof Map?src.values():Object.values(src)){
 const id=r.walletId||r.id||r.manifest?.id||r.name
 if(!id||id===ID||r.manifest?.cost?.money===0&&r.manifest?.cost?.sell_price===0||r.trades===false)continue
 unique.set(String(id),{id:String(id),name:r.name||r.manifest?.name||String(id),owner:roleIndex(id)??r.friendIndex??r.owner??([/维修师/,/厨师|早餐/,/牧师|农民/,/医生|教皇/,/发明家/,/规划/,/捣蛋/,/执法/,/音乐剧|歌手/,/小偷/,/杂货/].findIndex(re=>re.test(r.profession||r.role||r.name)))})}
 if(!unique.size&&!host.options?.wallet)unique.set('visitor',{id:'visitor',name:'试用居民'})
 return [...unique.values()]
 }
 let page,current='',raf,start=0,stopBars,tab=''
 const names={new:'居民下单',orders:'全部订单',status:'数值进度',wallet:'收支明细',analysis:'经营统计',gear:'设备耐久',manage:'工坊管理',pose:'动作预览'}
 const btn=(parent,name,fn)=>{const b=document.createElement('button');b.textContent=name;b.onclick=fn;parent.append(b);return b}
 function clear(){cancelAnimationFrame(raf);stopBars?.();stopBars=null;extra.replaceChildren();shop.hidden=true}
 function show(k){
 clear();tab=k;q('heading').textContent=title+' · '+names[k]
 if(!dlg.open)dlg.showModal()
 if(['new','orders','status','wallet','analysis'].includes(k)){
 const people=residentList()
 if(!people.length){extra.textContent='请先由社区提供当前居民账户';return}
 shop.hidden=false
 const key=JSON.stringify(people)
 if(key!==current){page=counter(shop,actor,people,k,host.places,!!host.player);current=key}
 else page.show(k)
 }else if(k==='gear'){
 const help=document.createElement('p');help.textContent='设备随社区角色同步。维修时选择居民下单 → 维修 → 已有设备。';extra.append(help)
 stopBars=gear.bars(extra,host.player?.walletId||host.player?.id)
 btn(extra,'去送修',()=>{show('new');const select=q('kind');if(select){select.value='维修';select.onchange()}})
 }else if(k==='manage'){
 extra.innerHTML='<p id=stock></p><div class=gridMenu id=manage></div><p id=reply></p>'
 function info(){let s=actor.state();q('stock').textContent='本周小发明 '+actor.service.sales().made+' 件 · 预计外销 '+actor.service.sales().expected+' 币 · 余额 '+s.money+' 币 · 零件 '+s.parts+' · 旧件 '+s.scrap+' · 研发 '+s.xp+' / 100 · 机队 '+s.drones.length+' / 5'}
 info()
 for(let [name,fn] of [['进货 20 件 · 5 币',()=>actor.restock()],['交换旧件',()=>{actor.event('交换旧件');return '已安排前往回收屋'}],['研发小发明',()=>{actor.event('小发明');return '已列入日程'}],['查看机队',()=>show('status')]]){
 btn(q('manage'),name,()=>{let v=fn();if(q('reply')){q('reply').textContent=v;info()}})}
 const p=document.createElement('p');p.textContent='无人机调度　';extra.append(p)
 for(let [mode,name] of [['auto','自动'],['normal','普通'],['fast','高耗能']]){
 const b=btn(p,name,()=>{actor.flightMode(mode);show('manage')});b.setAttribute('aria-pressed',String(actor.flightMode()===mode))}
 }else if(k==='pose'){
 extra.innerHTML='<canvas width=620 height=310></canvas><div id=poses class=gridMenu></div><p id=dirs></p>'
 const ctx=extra.querySelector('canvas').getContext('2d')
 let clip='cart',face='right',load=true
 function choose(id){clip=id;start=performance.now();for(let b of q('poses').children)b.setAttribute('aria-pressed',String(b.textContent===clips[id]));q('dirs').hidden=!['idle','walk','rush','cart','carry'].includes(id)}
 for(const [id,name] of Object.entries(clips))btn(q('poses'),name,()=>choose(id))
 for(const [id,name] of Object.entries({up:'背面',down:'正面',left:'朝左',right:'朝右'}))btn(q('dirs'),name,()=>face=id)
 btn(q('dirs'),'空车 / 满车',()=>load=!load)
 choose(clip)
 function frame(t){ctx.clearRect(0,0,620,310);let dx=clip==='cart'?(face==='left'?63:face==='right'?-63:0):0;renderActor(ctx,310+dx,260,200,clip,(t-start)/1000,q('dirs').hidden?'right':face,load,true);raf=requestAnimationFrame(frame)}
 raf=requestAnimationFrame(frame)
 }
 }
 for(const [id,name] of Object.entries(names))if(!host.player||!['manage','status','analysis'].includes(id))btn(q('menu'),host.player&&id==='orders'?'我的订单':name,()=>show(id))
 btn(q('menu'),'无人机动作',swiftStage)
 if(host.follow){btn(q('menu'),'跟随角色',()=>host.follow(ID));btn(q('menu'),'跟随无人机',()=>host.follow(ID,'drone'))}
 if(!host.onStep)btn(q('menu'),'推进 30 分钟',()=>{api.step();update()})
 q('env').textContent=host.options?.wallet?'社区钱包已接入':host.options?.storageKey?'本机自动保存 · 试用钱包':'本地试用钱包 · 存档由社区管理'
 q('close').onclick=()=>dlg.close();dlg.onclose=clear
 function update(){if(host.options?.storageKey&&!host.options.wallet)try{localStorage.setItem(host.options.storageKey,actor.service.save())}catch(e){q('env').textContent='本机存档失败'}let s=actor.state();q('live').textContent=s.action+' · '+s.money+' 币 · '+s.orders.length+' 单 · '+s.drones.length+' 架无人机'
 if(dlg.open&&!shop.hidden)page?.refresh()}
 update();const timer=setInterval(update,500)
 return {show,remove(){clearInterval(timer);clear();box.remove()}}
}

const active=new WeakMap();let fallback=null
function mount(host){
 if(fallback&&fallback!==host){active.get(fallback)?.remove();fallback=null}if(active.has(host))return active.get(host)
 const mode=host.scene&&host.THREE?'three':host.ctx?'canvas':'custom'

 const raw=Object.values(host.buildings||{}),matches=[/维修厂|维修铺|好鸟/,/早餐|食堂|餐馆/,/牧场|农场/,/医院|教堂|诊所/,/回收|修理铺/,/规划/,/河畔|公园|广场/,/执法|警/,/剧场|舞台/,/码头|港口/,/杂货/,/城郊|维修师住宅/].map((re,i)=>raw.find(b=>re.test(b.name||b.label||b.id))||raw.find(b=>b.slot===i)||(!raw[i]?.name?raw[i]:null))
 const actor=create({...host.options,locations:host.places||host.options?.locations||matches.map(b=>b?.name||b?.label),stock:host.stock||host.options?.stock,coords:host.options?.coords||(host.buildings&&((i)=>{const b=matches[i],p=b?.entrance||b;return Number.isFinite(p?.x)&&Number.isFinite(p?.y??p.z)?[p.x,p.y??p.z]:[100+i*40,120]}))}),point=state=>host.locate?.(state.location)??matches[actor.where()]?.entrance??host.position??(mode==='canvas'?{x:host.ctx.canvas.width/2,y:host.ctx.canvas.height*.8}:{x:0,y:0,z:0})
 const node=mode==='three'?model(host.THREE,host.height):null
 let alive=true,unsub,removeGear
 function paint(){
 if(!alive)return
 let state=actor.state(),p=point(state)
 if(node)node.position.set(p.x,p.y??0,p.z??0)
 else if(mode==='canvas')renderActor(host.ctx,p.x,p.y,host.height||62,host.motion?.(state)||caption(state),performance.now()/1000,p.face||'right',actor.trip()?.stage!==0&&!/空车/.test(state.action))
 else host.update?.(state,p)
 }
 const api={actor,node,paint,sync(minute){if(!Number.isSafeInteger(minute)||minute<0)throw Error('需要社区累计分钟');while(alive&&actor.state().minute+30<=minute)api.step();return actor.state()},step(){if(!alive)return;let snapshot=actor.step();if(mode!=='canvas')paint();host.changed?.(snapshot);return snapshot},remove(){if(!alive)return;alive=false;api.panel?.remove();removeGear?.();active.delete(host);if(typeof unsub==='function')unsub();if(node){host.scene.remove(node);node.userData.dispose()}host.despawn?.(ID)}}
 active.set(host,api)
 try{if(node)host.scene.add(node);if(mode==='custom')host.spawn?.(cfg,actor.state(),point(actor.state()));paint()
 removeGear=autoGear(host,actor);if(host.options?.storageKey&&!host.options.wallet){try{const raw=localStorage.getItem(host.options.storageKey);if(raw){actor.service.load(raw);paint()}}catch(e){console.warn(e)}}if(root.document?.body&&host.navigation!==false)api.panel=navigation(host,api);unsub=host.onClock?host.onClock(api.sync):host.onStep?.(api.step);return api}catch(e){api.remove();throw e}
}
function counter(host,actor,residents,initial='new',labels,personal=false){
 const api=actor.service,el=document.createElement('div')
 host.replaceChildren(el);el.className='birdShop'
 const $=id=>el.querySelector('#'+id),safe=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
 const clock=m=>'第'+(1+Math.floor(m/1440))+'天 '+String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(Math.floor(m%60)).padStart(2,'0')
 const points=labels||api.inspect().places,route=p=>p?.map(i=>points[i]).join(' → ')||'到店维修'
 const options=list=>list.map((v,i)=>'<option value="'+i+'">'+safe(v)+'</option>').join('')
 const people=residents.filter(r=>r.id!==api.ID)
 el.innerHTML=`<style>
.birdShop{font:14px/1.6 "Microsoft YaHei",sans-serif;color:#203f51;text-align:left}
.birdShop *{box-sizing:border-box}.birdShop button,.birdShop select,.birdShop input{font:inherit;color:inherit;background:white;border:1px solid #bfd2d9;border-radius:9px;padding:8px 11px;margin:0;max-width:100%;width:auto}
.birdShop button{cursor:pointer;font-weight:bold}.birdShop button.active,.birdShop #send{background:#16618c;color:white;border-color:#16618c}
.birdShop .row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:9px 0}.birdShop .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px}
.birdShop label{display:grid;gap:4px;font-size:13px}.birdShop label select,.birdShop label input{width:100%;font-size:15px}
.birdShop [hidden]{display:none!important}.birdShop section{border:1px solid #d5e1e3;background:white;border-radius:13px;padding:15px;margin:10px 0;overflow-wrap:anywhere}
.birdShop small{font-size:13px;color:#526b77}.birdShop b{font-size:16px}.birdShop #cost{background:#e4f3ef}.birdShop progress{width:100%;height:9px;accent-color:#248b85}.birdShop #send{width:100%;padding:12px}.birdShop #feedback{font-weight:bold;color:#106855}.birdShop button:disabled{opacity:.45}.birdShop .end{margin-left:auto}.birdShop #feed section{padding:12px}
</style>
<div class=row id=tabs><button data-k=new>居民下单</button><button data-k=orders>全部订单</button><button data-k=status>数值与进度</button><button data-k=wallet>收支明细</button></div>
<div class=row id=summary></div>
<form id=request>
<section><div class=grid><label>委托居民<select id=buyer></select></label><label>服务类型<select id=kind><option>正常单</option><option>急单</option><option>缓单</option><option>维修</option></select></label><label>物品名称<input maxlength=60 required id=item list=birdNames placeholder="例如 置物架、音箱"></label></div></section>
<section class=grid id=sendPart><label>从哪里取货<select id=from></select></label><label>送到哪里<select id=to></select></label><label>数量<input id=qty type=number min=1 max=5000 step=1 value=1 required></label><label>总重 kg（可修改）<input type=number step=.01 min=.01 id=kg required></label><label>申报总价（币）<input type=number min=0 step=.01 value=0 id=worth></label><label>保鲜小时（0 不限）<input type=number min=0 step=.1 value=0 id=life></label><label>包装<select id=fragile><option>普通</option><option>易碎</option></select></label><label>收件账户<select id=recipient><option value="">原货主</option></select></label><datalist id=birdNames></datalist><small id=estimate></small><label>搬运方式<select id=size><option>自动分配</option><option>大件，必须推车</option></select></label></section>
<section id=fixPart hidden><label>送修设备当前耐久（0–100）<input type=number min=0 max=100 id=durability value=60 required></label><label>选择已有设备<select id=knownTools></select></label><label>设备编号（合场绑定设备时填写）<input id=asset maxlength=60></label>请送至维修铺，修好后到店领取。</section>
<section class=grid><label>委托方式<select id=channel><option>远程下单</option><option>当面委托</option></select></label><label>委托情形<select id=context><option>普通委托</option><option>临时插单</option><option>私人请求</option><option>无偿请求</option><option>救命药品</option><option>医疗设备故障</option><option>自然灾害</option><option>公共设施抢修</option><option>执法紧急协助</option><option>生命危险</option></select></label></section><section id=cost></section><button id=send>确认预付并下单</button><p id=feedback role=status></p><canvas hidden id=declineStage width=128 height=76 style="width:min(100%,384px);margin:auto;background:#eaf4fa;image-rendering:pixelated"></canvas>
</form>
<div class=row id=filters><select id=scope><option>全部</option><option>处理中</option><option>已结束</option><option>待结算</option></select><input id=search placeholder="查单号、居民、物品或地点"></div>
<div class=row id=account>查看账户 <select id=wallet></select></div>
<div id=feed></div>`
 for(let v of people)$('recipient').add(new Option(v.name,v.id))
 $('buyer').innerHTML=options(people.map(r=>r.name));$('from').innerHTML=$('to').innerHTML=options(points)
 $('from').value=9;$('to').value=10
 if(personal){el.querySelector('[data-k=status]').hidden=true;el.querySelector('[data-k=orders]').textContent='我的订单';el.querySelector('[data-k=wallet]').textContent='我的收支'}
 const wallets=[{id:api.ID,name:'机械维修师'},...people,{id:'托管',name:'订单托管'}]
 $('wallet').innerHTML=options(wallets.map(r=>r.name))
 const who=id=>wallets.find(x=>x.id===id)?.name||id
 if(personal){$('wallet').value=1;$('wallet').disabled=true}
 function listTools(){
 const owner=people[+$('buyer').value]?.id
 $('knownTools').innerHTML='<option value="">手动填写设备</option>'+[...gear.all.values()].filter(e=>e.owner===owner).map(e=>'<option value="'+safe(e.id)+'">'+safe(e.name)+' · '+e.d+'%</option>').join('')
 $('knownTools').value=$('asset').value
 }
 $('knownTools').onchange=()=>{let e=gear.all.get($('knownTools').value);$('asset').value=e?.id||'';$('item').value=e?.name||'';$('durability').value=e?.d??60;calc()}
 $('buyer').onchange=()=>{$('asset').value='';listTools();calc()}
 $('birdNames').innerHTML=[...gear.weights.values()].map(w=>'<option value="'+safe(w.name)+'"></option>').join('')
 function estimate(){
 const v=gear.estimate($('item').value,$('qty').valueAsNumber)
 $('kg').value=v?v.total:''
 $('estimate').textContent=v?v.source+' · '+v.kg+' kg/件 × '+$('qty').value+(v.total>50?'，超过 50 kg，请拆单':'，请核实'):'未匹配，请填实称总重'
 }
 let tab,lock=false,token,shown
let refusalFrame
 function feedback(r){
 cancelAnimationFrame(refusalFrame)
 const canvas=$('declineStage')
 canvas.hidden=!r?.face
 if(!r?.face)return
 const g=canvas.getContext('2d'),start=performance.now()
 const icons={
 ill:['.ggggg.','ggggggg','gngggng','ggggggg','ggnnngg','gngggng','.ggggg.'],
 energy:['.......','nnnnnn.','nwwwwnn','nrwwwwn','nwwwwnn','nnnnnn.'],
 parts:['n.n..rr','nnn..rr','.n.....','..n.r.r','...n.r.','....r.r'],
 coin:['.yyy...','yyny...','ynyy...','yyy.r.r','.....r.','....r.r'],
 heavy:['nnnnn.r','yywyy.r','yywyy.r','yyyyy..','yyyyy.r','nnnnn..'],
 time:['.nnnnn.','nwwnwwn','nwwnwwn','nwwnnwn','nwwwwwn','nwwwwwn','.nnnnn.'],
 sleep:['nnnn...','..n....','.n.....','nnnn...','....nnn','.....n.','....nnn'],
 cloud:['..nnn..','.nnnnn.','nnnnnnn','..wwn..','.nnwnn.','..nn...'],
 list:['nnnnnnn','nwwwwwn','nwnnnwn','nwwwwwn','nwnnnwn','nwwwwwn','nnnnnnn']}
 function frame(now){
 const t=(now-start)/1000
 g.clearRect(0,0,128,76);renderActor(g,64,64,41,'decline',t,'right',true,true,false,r.icon)
 const rows=icons[r.icon]
 if(rows&&t>.75&&t<3.55){
 g.fillStyle='#213451';g.fillRect(43,6,13,12);g.fillRect(48,18,3,2)
 g.fillStyle='#fff8e5';g.fillRect(44,7,11,10)
 rows.forEach((line,y)=>[...line].forEach((c,x)=>{if(c!=='.'){g.fillStyle=({r:'#ed5045',n:'#20344b',w:'#fff8e5',y:'#ffb945',g:'#87cd80'})[c];g.fillRect(46+x,8+y,1,1)}}))
 }
 if(t<4.7&&!canvas.hidden&&canvas.isConnected)refusalFrame=requestAnimationFrame(frame)
 }
 frame(start)
 }
 function draft(){const mode=$('context').selectedIndex,r=people[+$('buyer').value];return {inPerson:!!$('channel').selectedIndex,extra:mode===1,privateRequest:mode===2||mode===3,unpaid:mode===3,emergency:mode>=4?$('context').value:null,qty:+$('qty').value,recipient:$('recipient').value,value:+$('worth').value,life:+$('life').value,fragile:!!$('fragile').selectedIndex,buyer:r.id,asset:$('kind').value==='维修'?$('asset').value.trim():undefined,owner:roleIndex(id)??r.friendIndex??r.owner,kind:$('kind').value,name:$('item').value.trim(),kg:$('kg').valueAsNumber,d:$('durability').valueAsNumber,large:!!$('size').selectedIndex,from:+$('from').value,to:+$('to').value,requestId:token}}
 function calc(){
 const fix=$('kind').value==='维修';$('fixPart').hidden=!fix;$('sendPart').hidden=fix;$('qty').disabled=fix;$('kg').disabled=fix;$('durability').disabled=!fix
 try{let o=draft(),q=api.quote({...o,name:o.name||'物品'}),ok=q.balance>=q.fee
 $('cost').innerHTML='<b>预付 '+q.fee+' 币</b>　余额 '+q.balance+' → '+(ok?+(q.balance-q.fee).toFixed(2):'余额不足')+'<br>'+q.method+'<br>'+clock(q.start)+' 接单　'+clock(q.due)+' 前完成<br><small>费用暂存，完工后转给维修师。逾期或延期差价原路退还。</small>'
 if(o.unpaid)$('cost').textContent='申请无偿服务 · 不预付费用';$('send').textContent=ok&&!o.unpaid?'确认预付并下单':'咨询委托 · 不扣款';$('send').disabled=lock||!o.name;shown=q.fee
 }catch(e){$('cost').textContent=e.message;shown=null;$('send').textContent='咨询委托 · 不扣款';$('send').disabled=!$('item').value||lock}
 }
 $('request').oninput=e=>{feedback(null);if(['item','qty'].includes(e.target.id))estimate();if(e.target.id==='kg')$('estimate').textContent='按手填总重计费';token=undefined;$('feedback').textContent='';calc()}
 $('kind').onchange=()=>{listTools();calc()}
 $('request').onsubmit=e=>{e.preventDefault();if(lock)return;lock=true
 try{token??=Date.now()+'-'+Math.random();let o=draft(),q;feedback(null);try{q=api.quote(o)}catch(e){if(shown!==null)throw e}if(q&&(q.fee!==shown||$('send').textContent.startsWith('咨询')&&!o.unpaid&&q.balance>=q.fee))throw Error('价格变化，请核对后重新提交')
 const id=api.submit(o);host.dispatchEvent(new CustomEvent('bird-order'));$('feedback').textContent=accepted(o)+'　已提交 #'+id+' · '+o.name+'，预付 '+q.fee+' 币。可在全部订单中跟踪。';$('item').value='';$('qty').value=1;estimate();token=undefined
  }catch(e){$('feedback').textContent=e.message;if(e.refusal){feedback(e.refusal);token=undefined;host.dispatchEvent(new CustomEvent('bird-refusal',{detail:e.refusal}))}}finally{lock=false;refresh()}}
 const meter=(n,v,m=100)=>'<section>'+safe(n)+'　<b>'+Math.round(v)+' / '+m+'</b><progress max="'+m+'" value="'+v+'"></progress></section>'
 function extras(j){
 let c=j.cargo,txt=c?safe(c.phase+' · '+c.holder+' · '+c.qty+' 件 · 申报 '+c.value+' 币'+(c.fragile?' · 易碎':'')+(c.expires?' · '+clock(c.expires)+' 到期':'')+(c.stock?'':' · 自备货物')):''
 if(j.eff)txt+='设备状态 '+j.eff.map(v=>v?'可用':'停用').join(' → ')
 if(!j.end){
 if(j.cancellable)txt+='<button data-order="'+j.id+'">取消</button>'
 if(!personal)for(let op of [...(j.cancellable?['拒单']:[]),...(c?['退回','丢失','破损']:[])])txt+=' <button data-order="'+j.id+'">'+op+'</button>'
 }
 return txt+'<br>'
}
$('feed').onclick=e=>{
 const b=e.target;if(b.hasAttribute('data-dismantle')){if(!personal)api.dismantle();refresh();return}if(!b.dataset.order||!confirm('确认'+b.textContent+' #'+b.dataset.order+'？'))return
 try{api.stopOrder(+b.dataset.order,b.textContent);refresh()}catch(err){alert(err.message)}
}
function analysis(){
 const a=api.sales(),b=a.last
 let out='<section><b>小发明 · 城市外销</b><br>第 '+a.week+' 周已制成 '+a.made+' 件，预计售出 '+a.quantity+' 件、收入 '+a.expected+' 币<br>每周日结束时按当周产量的 2/3 向下取整，每件 10 币，自有无人机分趟送达，整批签收后收款。<br>库存 '+a.stock+' 件（外销锁定 '+a.reserved+' 件） · 往周留存 '+a.surplus+' 件 <button data-dismantle '+(a.surplus<2?'disabled':'')+'>拆 2 件换 1 零件</button> · 累计售出 '+a.sold+' 件，到账 '+a.income+' 币'+(b?'<br>上周完工 '+b.made+' 件 · 外销 '+b.quantity+' 件 · '+(b.transport?'已送 '+b.delivered+' 件 · '+(a.flight===b.week?'飞行中':b.delivered<b.quantity?'等待派飞':b.quantity?'已返航':'无需派飞')+' · ':'')+(b.paid?'已收':'待收')+b.amount+' 币':'')+'</section><div class=grid>'
 for(let [key,title] of [['day','今天'],['week','本周'],['all','累计']]){
 const v=api.report(key),f=n=>+(n||0).toFixed(2)
 out+='<section><b>'+title+' · 净收支 '+v.net+' 币</b><br>运费 '+f(v.delivery)+'　维修 '+f(v.repair)+'　其他 '+f(v.other)+'<br>小发明完工 '+f(v.produced)+' 件 · 外销收入 '+v.exports+'<br>经营支出 '+f(v.cost)+'（采购 '+f(v.partsCost)+'）<br>生活支出 '+f(v.life)+'<br>完工 '+f(v.done)+' · 其中逾期 '+f(v.late)+' · 中止 '+f(v.failed)+'<br>人工 '+f(v.manual)+' 趟 · 空运 '+f(v.air)+' 趟<br>机队利用率 '+v.util+'%<progress value="'+v.util+'" max=100></progress><br>耗件 '+f(v.parts)+' · 经验 +'+f(v.xp)+'</section>'
 }
 const r=api.report()
 out+='</div><section>在单预付 '+r.escrow+' 币 · 待收 '+(r.pending+r.exportDue)+' 币 · 待赔 '+r.compensation+' 币</section><section><b>最近七天</b>'
 for(let [d,v] of Object.entries(api.days()).slice(-7))out+='<p>第 '+d+' 天　工作 '+v.work+' h　睡眠 '+v.sleep+' h　签收 / 维修 '+v.done+' 单</p><div style="background:#eee;height:10px"><div style="background:#176c89;height:10px;float:left;width:'+v.work/24*100+'%"></div><div style="background:#82c6af;height:10px;float:left;width:'+v.sleep/24*100+'%"></div></div>'
 return out+'</section><section><b>可用库存</b><br>'+(api.inventory().map(v=>safe(who(v.owner)+' · '+points[v.place]+' · '+v.name+' × '+v.qty)).join('<br>')||'未接入库存，按委托人自备货物登记')+'</section>'
}

 function refresh(){
 const s=actor.state(),x=api.inspect();if(personal)x.orders=x.orders.filter(j=>j.buyer===people[0].id);const open=x.orders.filter(j=>!j.end).length
 $('summary').textContent=(personal?'我的余额 '+api.amount(people[0].id):'维修师余额 '+s.money)+' 币　·　进行中 '+open+'　·　历史 '+(x.orders.length-open)+'　·　'+s.action
 if(tab==='new'){calc();return}
 let html=''
 if(tab==='analysis')html=analysis();else if(tab==='orders'){
 let scope=$('scope').selectedIndex,query=$('search').value.trim()
 html=x.orders.filter(j=>(!scope||scope===1&&!j.end||scope===2&&j.end||scope===3&&j.status==='待结算')&&('#'+j.id+' '+who(j.buyer)+j.name+route(j.path)).includes(query)).map(j=>`<section><div class=row><b>#${j.id}　${safe(j.name)}</b> ${safe(j.type)} <strong class=end>${safe(j.type==='合同'&&j.end&&j.status!=='待结算'&&j.fee>0?j.status+' · 已自动结款':j.status)} · ${j.fee} 币</strong></div>${safe(who(j.buyer))}　/　${safe(route(j.path))}<br>${safe(j.info)}<br>${extras(j)}<small>提交 ${clock(j.created)}　接单 ${clock(j.start)}　截止 ${clock(j.extendedUntil??j.due)}${j.end?'　交付 '+clock(j.end):''}</small><br>${j.paid!=null?'预付 '+j.paid+' 币　':''}${j.refund?'差额 '+j.refund+' 币　':''}${j.progress}%<progress value="${j.progress}" max=100></progress></section>`).join('')
 }else if(tab==='wallet'){
 let r=wallets[+$('wallet').value],list=x.ledger.filter(e=>e.id===r.id)
 const sum=sign=>+list.reduce((v,e)=>v+Math.max(0,sign*e.delta),0).toFixed(2)
 html='<section><b>余额 '+api.amount(r.id)+' 币</b>　收入 +'+sum(1)+'　支出 −'+sum(-1)+'</section>'+list.map(e=>'<section><b>'+(e.delta>0?'+':'')+e.delta+' 币</b>　'+safe(e.note)+'<br><small>'+clock(e.minute)+'　对方 '+safe(who(e.other))+'　余额 '+e.balance+'</small></section>').join('')
 }else{
 html='<section>'+(x.notice?'<small>最近交易提示 · '+safe(x.notice)+'</small><br>':'')+'飞行速度 '+x.speed.toFixed(1)+' km/h · 高耗能 '+(2*x.speed).toFixed(1)+' km/h · 载重 '+x.capacity.toFixed(1)+' kg<br><b>'+safe(s.action)+'</b>　'+safe(s.location)+'<br>连续工作 '+x.work+' 小时 · 本日进餐 '+x.meals+' / 1 · 睡眠 '+x.sleep+' 小时<br>零件 '+s.parts+' · 旧件 '+s.scrap+' · 再生 '+s.recycled+' · '+(x.supply?'补货 '+clock(x.supply):'暂无补货')+'<br>研发 ×'+x.boost+' · 试制 '+x.study+' / 2 · 逾期 '+x.late+' 单</section><section><b>小鸟胃 · 饱腹效率 ×'+x.satietyRate+'</b><br>每餐 '+x.mealPortion+' 份 · 饱腹 +'+x.mealSatiety+'（上限 100）<br>今日已吃 '+x.foodToday+' 份 · 每天 1 份午餐</section><div class=grid>'+[['健康值',s.Health],['体力值',s.Energy],['饱腹值',s.Satiety],['心情值',s.Mood],['饮水',x.water],['研发经验',s.xp],['机队规模',s.drones.length,5],['性能研发',s.performance]].map(a=>meter(...a)).join('')+'</div>'
 html+=x.air.map((d,i)=>'<section><b>无人机 '+(i+1)+'　'+d.status+'</b>　'+d.mode+'　电量 '+Math.round(d.battery)+'%　耐久 '+d.hp+'<br>累计 '+d.km+' km · 签收 '+d.count+' 趟 · 运费 '+d.income+' 币 · 检修 '+d.repairs+' 次<br>载货 '+d.load+' kg · '+(d.eta?'任务 '+(d.order?'#'+d.order:'午餐')+' · '+d.eta+' 分钟后返航完成':'约可飞 '+d.trips+' 趟（按每趟 10 电）')+(d.route?'<br>'+safe(d.cityWeek?'维修铺 → 大城市 → 维修铺':route(d.route))+'　航程 '+d.progress+'%':'')+'</section>').join('')
 html+='<section><b>资金 '+s.Money+' 币</b> · 合同累计到账 '+x.contractIncome+' 币（'+x.contractCount+' 单） · 医疗待还 '+x.medicalDebt+' 币<br>'+safe(x.contractNote||'')+'</section><section>居民好感度<br>'+x.people.slice(1).map((n,i)=>safe(n)+' '+x.friend[i+1]).join('　')+'</section><section>近期记录<br>'+x.history.map(a=>safe(a.join(' '))).join('<br>')+'</section>'
 }
 if(tab==='orders'){
 const refusals=api.refusals().filter(r=>!personal||r.buyer===people[0].id)
 if(refusals.length)html+='<section><b>最近未接委托 · 未扣款</b>'+refusals.slice(0,10).map(r=>'<p>'+safe(clock(r.minute)+' · '+who(r.buyer)+' · '+r.item+' · '+r.result+' · '+r.reason)+'</p>').join('')+'</section>'
 }
 if(html!==el.last){$('feed').innerHTML=html||'<section>暂无匹配记录</section>';el.last=html}
 }
 function show(k){feedback(null);tab=k;listTools();$('request').hidden=k!=='new';$('feed').hidden=k==='new';$('filters').hidden=k!=='orders';$('account').hidden=k!=='wallet';for(let b of $('tabs').children)b.classList.toggle('active',b.dataset.k===k);refresh()}
 $('tabs').onclick=e=>{if(e.target.dataset.k)show(e.target.dataset.k)}
 for(let id of ['search','scope','wallet'])$(id).oninput=refresh
 show(initial);return {show,refresh,fill(owner,e){show('new');$('buyer').value=people.findIndex(r=>r.id===owner);$('kind').value=e?'维修':'正常单';$('item').value=e?.name||'';$('asset').value=e?.id||'';$('durability').value=e?.d??60;$('feedback').textContent='';token=undefined;listTools();estimate();calc()}}
}



function residentPage(host,actor,resident,labels){
 const page=counter(host,actor,[resident],'new',labels,true)
 const timer=setInterval(page.refresh,500)
 return ()=>{clearInterval(timer);host.replaceChildren()}
}
const pkg=root.BirdMechanic={freightCatalog,groceryRows,dialogue,accepted,perceive,drawSwift,airClips,swiftStage,dockPose,caption,renderActor,clips,navigation,gear,residentPage,counter,cfg,create,draw,model,mount,wear:W,boxes}
function connect(host){if(host)mount(host)}
if(root.addEventListener)root.addEventListener('halfsky:host',e=>connect(e.detail))
const manual=root.document?.currentScript?.hasAttribute('data-manual')
function boot(){if(root.HalfSkyHost)connect(root.HalfSkyHost);else if(!manual&&!document.querySelector('[data-bird-panel]')){fallback={options:{minute:600}};pkg.preview=mount(fallback)}}
if(root.document){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot()}
if(root.dispatchEvent&&root.CustomEvent)root.dispatchEvent(new CustomEvent('halfsky:ready',{detail:pkg}))
})(globalThis);