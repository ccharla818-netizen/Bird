(function(root){
'use strict'
if(root.BirdMechanic)return
const ID='halfsky.mechanic',cfg={id:ID,version:'1.6.0',serviceTitle:'好鸟物流·维修',role:'机械维修师兼无人机物流运营者',entry:'bird.js',sprite:'bird.png',model:'bird.glb',anchor:'feet',height:1.7,stepMinutes:30,spawn:'城郊住宅',initial:{money:100,energy:100,health:100,mood:80,parts:30,drones:1}}
const priv={};
(function(root){
  const presets={烤箱:[2,'次'],灶具:[1,'次'],农业机械:[4,'次'],医疗设备:[2,'次'],对讲机:[3,'天'],音响:[5,'场'],冰柜:[4,'天'],家电:[1,'天'],规划设备:[2,'天']}
  function num(x){if(!Number.isFinite(x)||x<0)throw RangeError('需要非负数');return x}
  function efficiency(d){return d>=100&&Number.isFinite(d)?1:1-Math.cos(num(d)*Math.PI/200)}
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
function create(opts={}){if(opts.wallet)opts={...opts,samples:false,weekly:false}
 const TownWear=W,render=()=>{}
const cap=x=>Math.min(100,Math.max(0,x)),rnd=n=>Math.abs(Math.sin(n*1267.1)*8173)%1
// 地点、居民、角色交集
const places=['维修铺','早餐店','牧场','疗愈教堂','回收屋','规划所','河畔公园','执法所','剧场','旧码头','杂货铺','城郊住宅'].map((v,i)=>opts.locations?.[i]||v)
const people=['机械维修师','早餐店老板','牧师','疗愈师','发明家奶奶','规划师','特殊访客','执法者','音乐剧演员','小偷','杂货铺老板']
const jobs=['小发明','检修烤箱','修灌溉泵','配送急药','交换旧件','配送图纸','干扰面板','找回零件','听音乐','偷走零件','寄送杂货']
const desc=['鸟类拟人 · 兼营无人机物流','为她备餐，请她修烤箱、送早点。','兼营农田，托她检修灌溉泵。','在教堂提供治疗，托她为居民急送药品。','交流机械改造，每天首次交流增加 2 经验。','委托她把图纸送往执法所。','弄乱调度面板，暂停两个营业步。','协助追回失窃的零件，也会送修对讲机。','午休为她演奏，委托她调整音箱。','趁人不注意拿走两件库存，可找执法者。','每周签约补货，按正常运费七五折取整。晚上出售研发书籍，也会送修冰柜。']
const colors=['#b26ac7','#ed784d','#70934d','#6884cd','#a87958','#367c86','#d84446','#385981','#d35787','#50475e','#eb9d36','#b86b49']
const xy=i=>[[80,108],[244,108],[410,108],[663,108],[80,266],[244,266],[410,266],[663,266],[80,420],[663,420],[410,420],[244,420]][i]
const road=i=>opts.coords?opts.coords(i):[xy(i)[0],xy(i)[1]+33]
const pretty=c=>c.startsWith('聊天')?'与'+people[+c.slice(2)]+'聊天':c;let S,sel=0,running=false,dt=0,prev=0,anim=0,was=true
const tick=()=>S.n%48,day=()=>1+Math.floor(S.n/48),hour=()=>String(tick()>>1).padStart(2,'0')+(tick()%2?':30':':00'),log=x=>S.log.unshift([day(),hour(),x]),F=()=>(1-Math.exp(-.04*S.perf))/(1-Math.exp(-4)),V=()=>10+10*F(),M=()=>5+5*F()
const bot=()=>({d:100,b:100,f:null})
const orders={'外卖':[1,10,1],'自用午餐':[1,0,1],'寄送杂货':[10,5,4],'配送急药':[3,11,2],'配送图纸':[5,7,3],'配送早餐':[1,2,4]}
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
function weekly(){
 if(!S.weekly||!S.items.length||S.weekDay>day())return
 let j=order('每周进货','合同',null,S.items)
 S.weekDay=day()+7;S.weekID=j.id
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
function init(){S={scrap:0,recycled:0,birds:0,workN:0,indoor:0,thirst:0,breakUntil:0,doctor:0,owed:0,claims:0,rain:false,gear:Object.keys(TownWear.presets).map((name,i)=>TownWear.attach('demo'+i,[1,1,2,3,7,8,10,10,5][i],name)),mode:'auto',burst:0,n:opts.minute===undefined?18:Math.max(0,Math.floor(opts.minute/30)),e:100,h:100,m:80,b:50,w:50,p:30,k:Infinity,x:0,perf:0,bots:[bot()],friend:people.map(()=>30),loc:0,old:0,a:'起床 · 准备出门',q:[],todo:[],supply:0,lock:0,lost:0,log:[],fixed:0,sent:0,money:100,weekly:!!opts.weekly,weekDay:1,weekEarn:0,weekCount:0,items:opts.live?[...packed(8,false,true),...packed(12,true)]:packed(20,false,true),meals:0,costs:{meal:0,drink:0,book:0,show:0,clinic:0},earn:0,repIncome:0,partsSpent:0,spent:0,late:0,id:0,sleep:0,lastSleep:0,lunch:0,dinner:0,book:false,study:0,drink:false,history:[],auto:!!opts.samples,buy:true};dt=sel=0;daily();render()}
function daily(){weekly();if(!S.auto)return
let i=day()-1;order(['寄送杂货','配送图纸','配送早餐'][i%3],'正常单');order(Object.keys(repair)[i%5],'正常单');if(i%3===0)order('调试音箱','缓单')}
function order(c,type,r,items,path){if(orders[c])path=endpoints(c,path)
let t=tick(),urgent=c==='外卖'||type==='急单',start=urgent||open(t)?S.n:S.n-t+(t<20?20:68)
let end=start-start%48+48
let j={created:S.n*30,id:++S.id,c,type:urgent?'急单':type,start,due:urgent?start+4:type==='缓单'?start+336:end,path,state:'',mass:orders[c]?.[2]||0}
if(repair[c]){j.fix=spec(r??repair[c][1]);j.price=j.fix.fee}
else{record(j,items||packed(j.mass));j.price=fare(j.mass,j.type,c==='外卖',night(t))}
let price=j.price
if(S.n<S.breakUntil&&!urgent&&type!=='合同'){j.start=Math.max(start,S.breakUntil);j.due=type==='缓单'?j.start+336:j.start-j.start%48+48;j.state='暂停接单'}S.q.push(j);log('#'+j.id+' '+c+(j.weight?' '+j.weight+'kg':'')+' · '+j.type+' ¥'+price+'，'+stamp(j.start)+' 接单，'+stamp(j.due)+' 到期'+(j.fix?' · '+summary(j.fix):''));return j}
function add(c,type,r){
let msg=''
if(c==='主角'){sel=0;render();return}
if(orders[c]||repair[c]){order(c,type||(c==='配送急药'?'急单':'正常单'),r);msg=S.log[0][2]}
else if(c==='补货'){
if(S.supply)msg='已订购，'+stamp(S.supply)+' 到货'
else if(S.money<5)msg='余额不足 5 元'
else{S.supply=S.n-tick()+66;try{transfer(ID,'大城市',5,'采购 20 个零件')}catch(e){S.supply=0;log(e.message);return}S.partsSpent+=5;msg='向大城市订购 20 件零件，−¥5，'+stamp(S.supply)+' 到货'}}
else if(c==='干扰面板'){S.lock=2;S.m=cap(S.m-10);msg='面板受扰，需 2 步复位'}
else if(c==='偷走零件'){let z=Math.min(2,S.p);if(z)S.m=cap(S.m-10);S.lost+=z;S.p-=z;msg='失窃 '+z+' 件零件'}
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
S.q.splice(S.q.indexOf(j),1);let end=j.at??((S.n+1)*30),late=end>j.due*30
let [factor,aff]=rating(end-j.due*30,j.c==='外卖',j.type==='急单',j.defer,j.loss)
j.price=cash(j.price*factor)
if(j.loss){S.claims=cash(S.claims+j.value);}
S.m=cap(S.m+(late||j.loss?-8:j.fix?.parts===4?5:1))
if(j.stop&&j.type==='合同')weeks.delete(Math.floor(j.created/10080));if(j.stop){j.price=0;aff=j.loss?aff:0;late=false}
const tool=gear.all.get(j.device);if(tool){tool.locked=false;if(!j.stop)tool.repair(j.fix.after)}
if(j.cargo)handover(j,j.loss||(j.stop?'退回':'已签收'),j.loss||places[j.path[j.stop?0:1]])
if(j.stop)bucket().failed++;else{bucket().done++;if(late)bucket().late++}
if(j.fix&&!j.stop){let key=j.deviceName||j.c;if(!seenTools.has(key)){seenTools.add(key);xp(2);log('首次拆解 '+key+' · 经验 +2')}salvage(j.fix.parts);xp(({1:1,2:2,4:3})[j.fix.parts]);if(j.device){let item=S.gear.find(x=>x.id===j.device);if(item)item.d=j.fix.after}}

release(j,end);settleRecord(j,end,late);S.earn+=j.price;if(late)S.late++;if(j.type==='合同'){S.weekEarn+=j.price;S.weekCount++};if(j.fix)S.repIncome+=j.price;for(let k of ["earn","money","repIncome","weekEarn"])S[k]=cash(S[k])
let id=j.owner??j.path?.[1]??orders[j.c]?.[1]??repair[j.c][0];if(id>0&&id<people.length)S.friend[id]=cap(S.friend[id]+aff)
if(!j.stop){if(orders[j.c])S.sent++;else S.fixed++}
let a='#'+j.id+' '+j.c+(j.path?' '+places[j.path[0]]+'→'+places[j.path[1]]:'')+' · '+(j.stop&&!j.loss?j.stop:j.loss?j.loss+'赔 ¥'+j.value:late?'逾期 '+(end-j.due*30)+' 分':j.defer?'延期九折':'准时')+' · 好感 '+(aff>0?'+':'')+aff+' +¥'+j.price+' · '+(j.weight?j.weight+'kg · 空运 '+j.air+' 趟 / 亲送 '+j.ground+' 趟':j.method)
S.history.unshift(hm(end)+' '+a);S.log.unshift([1+Math.floor(end/1440),hm(end).split(" ")[1],a])}
function delivered(j){if(j.cargo?.expires&&j.cargo.expires<=(j.at??(S.n+1)*30)){stopOrder(j.id,"过期",true);return}if(j.loads.length){delete j.at;j.state='分批待送'}else finish(j)}
const hm=min=>stamp(Math.floor(min/30)).slice(0,-2)+String(min%60).padStart(2,'0')
function route(j,fast=false){
 const [from,to]=j.path, mass=j.loads?.[0]?.m??j.mass
 const pts=[0,from,to,0].map(road)
 const legs=pts.slice(1).map(([x,y],i)=>Math.hypot(x-pts[i][0],y-pts[i][1])*5)
 const speed=15*V()*(fast?2:1),[a,b,r]=legs.map(m=>Math.ceil(m/speed))
 const L=legs.reduce((a,b)=>a+b),sign=a+4+b+2
 return {from,to,mass,L,legs,a,b,r,sign,t:sign+r,fast,cost:Math.ceil((L/500+mass*2)*(fast?1.5:1)),wear:fast?4:2}
}
function pending(){return S.q.filter(j=>orders[j.c]&&(!S.breakUntil||S.n>=S.breakUntil||j.type==="急单"||j.type==="合同")&&j.start<=S.n&&!j.loads[0]?.land&&!j.hand&&j.state!=='在途'&&(open(tick())||j.type==='急单'||j.due<=S.n-tick()+(tick()<18?0:48))).sort((a,b)=>(b.type==='急单')-(a.type==='急单')||a.due-b.due||a.id-b.id)}
function launch(j,d,min,self=false){if(S.check&&d===S.bots[0])return false
 if(S.service?.d===d||d.readyAt>min||j.loads?.[0]?.land||d.f||d.d<30)return false
 let f=route(j),hot=!self&&(S.mode==='fast'||S.mode==='auto'&&j.type==='急单'&&(pending().length>1||j.due*30-min-f.sign<30||S.burst>min))
 if(hot){let h=route(j,true);if(d.b>=h.cost+10)f=h}
 if(d.b<f.cost+10)return false
 if(!self){j.loads.shift();j.trips++;j.air++;j.mass=total(j.loads)}j.method=f.fast?'高耗能':'普通飞行';j.state='在途'
 d.f={...f,age:0,j,self};d.b-=f.cost;d.d-=f.wear;spendEnergy(2);S.dispatched=true;if(d.d<30){S.m=cap(S.m-5);log('无人机故障 · 情绪 −5')}
 S.log.unshift([1+Math.floor(min/1440),hm(min).split(' ')[1],j.method+' · '+j.c+' '+f.mass+'kg · '+(f.L/1000).toFixed(2)+' km，'+f.sign+' 分签收 / '+f.t+' 分返航，电 −'+f.cost+'，耐久 −'+f.wear])
 return true
}
function dispatch(j,self=false){
 if(S.bots.some(d=>launch(j,d,S.n*30,self))){S.a=self?'无人机取午餐':'派飞 · '+j.c;return true}
 if(self)return false
 let [a,b]=j.path,dist=(i,k)=>road(i).reduce((n,v,h)=>n+Math.abs(v-road(k)[h]),0)
 if(S.e<20){rest('体力低 · 暂缓配送');return true}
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
 if(j.total>0){spendEnergy(j.cart?8:5);j.total--}
 return
 }let [a,b]=j.path;let remain=j.pickSteps-(j.total-j.hand);if(remain===1){S.loc=a;handover(j,'运输中','维修师')}if(j.hand===1)S.loc=b;S.a=(remain>0?(j.cart?'空车取货':j.type==='急单'?'赶路取货':'步行取货'):j.method)+' · '+j.c;S.work=true;spendEnergy(j.cart?8:5);if(!--j.hand){delivered(j)}}
function assign(min){
 if(S.blocked||S.e<2)return
 let q=pending()
 if(q.filter(j=>j.type==='急单').length>=2)S.burst=min+60
 for(let d of S.bots){if(S.e<2||!q.length)break;if(launch(q[0],d,min))q.shift()}
}
let flown=0;function fleet(until=30){
 if(!flown)for(let d of S.bots)d.trace=[]
 for(;flown<until;flown++){let i=flown
 let min=(S.n-1)*30+i
 if(i){S.n--;assign(min);S.n++}
 for(let d of S.bots){
 let f=d.f;d.trace.push(f?{...f}:null)
 if(f){
 bucket().busy++;f.age++
 if(!f.aborted&&!f.self&&f.age===f.a+4)handover(f.j,'运输中','无人机 '+(1+S.bots.indexOf(d)))
 if(!f.aborted&&f.age===f.sign){if(f.self){S.lunch=2;log('午饭已送到，免配送费')}else{f.j.at=min+1;delivered(f.j);bucket().air++;d.count=(d.count||0)+1;d.income=cash((d.income||0)+f.j.price)}}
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
function salesView(){
 const v=inventions(),quantity=Math.floor(v.made*2/3)
 const reserved=v.batches.reduce((n,b)=>n+(b.paid?0:b.quantity),0)
 return {week:week()+1,made:v.made,quantity,expected:quantity*15,unitPrice:15,
 stock:v.stock,reserved,available:v.stock-reserved,sold:v.sold,income:v.income,
 last:v.batches.length?{...v.batches[v.batches.length-1]}:null}
}
function settleExports(minute){
 const v=inventions()
 for(const b of v.batches){
  if(b.paid)continue
  try{
   pay([['大城市',ID,b.amount]],'小发明外销 · 第 '+b.week+' 周 · '+b.quantity+' 件 × 15 币',session+'-exports-'+b.week,minute)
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
 v.batches.push({week:S.n/336,made:v.made,quantity,amount:15*quantity,paid:quantity===0})
 v.made=0
 settleExports(S.n*30-1)
}


function develop(){
const vStock=inventions();vStock.made++;vStock.stock++;bucket().produced=(bucket().produced||0)+1
let v=(S.book&&S.dinner>=4?10:5)+(S.inspired?2:0);S.inspired=false
if(S.perf<100){xp(v);if(S.x>=100)log('研发已满 · 等待补充零件')}
else v=0
S.m+=5;log('小发明完成 · 经验 +'+v)}
function rest(a){S.a=a;S.e+=4;S.m+=2;if(/看云|观鸟/.test(a)){S.loc=6;S.m+=2;if(++S.birds===2){S.inspired=true;log('观察飞鸟满 1 小时 · 下一次发明 +2 经验')}}}
function mealTier(){return S.money>200?'餐馆 · >18 币':S.money>=80?'日常 · 5–18 币':'节省 · 两天一餐'}
function canEat(){return S.money>=80||(S.lastMeal==null||S.n-S.lastMeal>=96)}
function eat(){
 if(!S.takeout&&!canEat()){S.a='喝水充饥';S.w+=32;return}
 const tier=mealTier();if(!S.takeout&&!buy(S.money>200?'高级餐':'普通餐')){S.a='未购餐 · 喝水';S.w+=32;return}S.takeout=false;S.lastMeal=S.n;S.meals++;S.b+=24;S.e+=15;S.a+=' · '+tier;log('已用餐')
}
function music(){if(S.money<80||!buy('音乐节目'))return rest('安静休息');S.a='听音乐剧演员的节目';S.e+=4;S.m+=6}
function meet(){if(S.meetDay!==dayForNight()){S.meetDay=dayForNight();xp(2);log('与发明家交流 · 经验 +2')}}




function study(){if(S.m<30)return rest('看云观鸟');S.work=true;S.ind=true;S.a='设计与试制小发明';if(S.study){S.study=0;develop()}else{S.study=1;spendEnergy(5);S.p--;S.k--;log("试制小发明 · 零件 −1")}}
function job(j){
if(!orders[j.c])S.loc=0
if(orders[j.c])return dispatch(j)
if(!j.left){let {steps:l,e,parts:p,k}=j.fix
if(S.p<p){j.state='缺件';if(j.type==='正常单'&&!j.defer){j.defer=true;j.due+=48;log('#'+j.id+' 缺件，延期至次日结束')}return}
if(j.state==='缺件')j.state='';if(S.e<50){rest('恢复体力再修');return}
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
if(S.m<15&&!S.broken){S.broken=true;S.breakUntil=S.n+4;log('情绪低谷 · 非紧急订单暂停 2 小时')}
if(S.m>=15)S.broken=false
if(S.n<S.breakUntil&&!urgent)return rest('看云观鸟')
if(S.m<30&&!urgent&&working)return rest('看云观鸟')
if(S.m<40&&!urgent&&working&&!S.drink){if(!buy('饮料')){S.drink=true;S.w+=32;S.a='店内喝水';return}S.loc=1;S.a='早餐店买喜欢的饮料';S.w+=32;S.m+=10;S.drink=true;return}


if(t===18&&!urgent){S.loc=11;S.a='洗漱、准备出门';return}
if(t===19&&!urgent){S.loc=0;spendEnergy(3);S.a='步行去维修铺';return}
if(working)S.loc=0



if((working||urgent)&&S.lock){S.lock--;S.a='复位面板';return};if(working&&S.check&&!S.bots[0].f){S.check=false;if(mend(S.bots[0]))return;log('首机无需维修或资源不足')}
if(t>=29&&(!urgent||S.lunch===2)&&S.lunch!==3){
if(!canEat()&&S.lunch===0){eat();S.lunch=3;return}if(S.lunch===0&&S.e<60){if(dispatch({c:'自用午餐',path:endpoints('自用午餐'),mass:1},true)){S.lunch=1;return}
let broken=S.bots.find(d=>!d.f&&d.d<30);if(broken&&mend(broken))return;if(t<40){rest('等无人机空闲或充电');return}}
if(S.lunch!==1){S.loc=S.lunch===2?0:1;S.a=S.lunch===2?'店内吃自送外卖':'早餐店吃午餐';eat();S.lunch=3;log(S.a+' · 30 分钟');return}}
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
if(!S.todo.length&&t===26&&opts.nearby){let i=opts.nearby();if(people[i]&&i){S.chat=i;S.a='打招呼';return}}
let c=S.todo.shift()
if(c==='交换旧件'){S.loc=4;S.a=recycle()?'交换旧件':'未交换旧件';return}
if(c==='找回零件'){S.p+=S.lost;S.lost=0}
if(c?.startsWith('聊天')){let i=+c.slice(2);if(i===4)meet();S.friend[i]=cap(S.friend[i]+3);S.m+=4}
if(c==='听音乐')return music()
if(c==='看云'||c==='观鸟'||S.m<30)return rest('看云休息')
if(c&&c!=='小发明'){S.a=pretty(c);log(S.a);return}
if(c&&S.e>=50&&S.x<100&&S.p&&S.k>=1)return study()
if(c)S.todo.unshift(c)
if(!S.rain&&(t===35||S.m<60&&tick()%2===0))return rest('看云观鸟');return rest(t===20?'开店巡检':t===43?'清点工具、关店':'店门口发呆')}
if(S.dinner<4){
if(S.dinner===0){S.loc=1;S.takeout=canEat()&&buy(S.money>200?'高级餐':'普通餐');S.a=S.takeout?'下班 · 早餐店打包晚餐':'下班 · 准备喝水充饥'}
if(S.dinner===1){S.loc=10;S.a='逛杂货铺';let found=dayForNight()%2===1;S.readTonight=false;S.book=found&&S.buy&&S.money>=40&&buy('书籍');if(S.book)S.m=cap(S.m+5);if(S.book)S.a+=' · 买到书';log(found?(S.book?'买到机械书，今晚经验翻倍':'发现书籍，未购买'):'今晚没有新书')}
if(S.dinner===2){S.loc=11;S.a=S.book?'带着新书步行回家':'步行回家';spendEnergy(3)}
if(S.dinner===3){S.loc=11;S.a='在家吃晚饭';eat();if(S.a!=='喝水充饥')S.w+=32}
log(S.a);S.dinner++;return}
S.loc=11
if(t===6&&S.m>60&&S.p&&S.e>=50&&rnd(day()+73)<.2){S.a='灵感突现 · 补画草图';xp(1);return}
if(night(t)){S.a='睡眠';S.e+=Math.round((S.sleep+1)*25/3)-Math.round(S.sleep*25/3);S.sleep++;return}
if(S.book&&!S.readTonight){S.a='在家读新书';S.readTonight=true;return}
if(S.m>=30&&(S.study||S.x<100&&t<=4&&t%2===0&&S.p>0&&S.k>=1&&S.e>=50&&S.m>=30))return study()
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
function heal(amount){if(!Number.isFinite(amount)||amount<=0||!buy('治疗'))return;S.h=cap(S.h+amount);S.wait=false;S.a='已接受治疗';log('医生回复 · 健康 '+S.h)}
function endDay(){
 let sleep=S.sleep>=12?3:S.sleep>=8?-2:S.sleep>=4?-5:-10
 let food=-4*Math.max(0,2-S.meals)
 S.h=S.h===0?0:cap(S.h+sleep+food);log('健康结算 · 睡眠 '+sleep+'，漏餐 '+food+'，实际用餐 '+S.meals+' 次')
 if(S.rain)S.m=cap(S.m-1)
 S.birds=0;S.woken=false
 for(let item of S.gear)wearItem(item,'天',1)
}
function next(){shopApi.retry();monitor();let partStart=S.p;bucket().available+=30*S.bots.length;S.money=amount(ID);S.log.length=Math.min(100,S.log.length);S.history.length=Math.min(50,S.history.length);
S.old=S.loc;S.b=cap(S.b-1);S.w=cap(S.w-2);S.dispatched=false;S.work=false;S.ind=false;let halted=emergency();S.blocked=halted||S.lock>0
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
if(!halted)assemble();if(!halted&&S.p<=10&&!S.supply&&S.money>=5)add('补货')
bucket().parts+=Math.max(0,partStart-S.p);if(S.work||S.dispatched)bucket().work+=.5;if(S.a==='睡眠')bucket().sleep+=.5;if(S.dispatched&&/发呆|巡检/.test(S.a))S.a='遥控派飞';if(S.a!==S.lastAction){log(S.a);S.lastAction=S.a}S.n++;flown=0;if(!opts.live)fleet()
if(S.n%336===0)closeSalesWeek()
if(tick()===18){endDay()
S.lastSleep=S.sleep;S.a=S.h<30?healthState():'起床 · 新的一天';log('09:00 起床 · 实睡 '+S.sleep/2+' 小时，恢复额度 '+Math.round(S.sleep*25/3))
S.sleep=S.lunch=S.dinner=0;S.drink=false;S.book=false;S.k=Infinity;S.meals=0
if(S.supply&&S.supply<=S.n){S.supply=0;S.p+=20;log('大城市发货抵达 · 零件 +20');assemble();for(let j of S.q)if(j.state==='缺件')j.state=''}
daily()}
if(!S.skip)render()}
function wearItem(it,unit,n){
 if(S.q.some(j=>j.device===it.id))return
 Object.assign(it,TownWear.wear(it,unit,n))
}
 const closed=[],journal=[],accounts=new Map([['托管',0],['系统',1000000],['大城市',1000000]]),requests=new Map()
for(const [name,balance] of Object.entries(opts.initialBalances||{}))accounts.set(name,balance);const balances=opts.wallet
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
 receipts.set(key,signature)
 if(!balances)for(const [id,d] of net){let v=cash(amount(id)+d);if(id===ID)S.money=v;else accounts.set(id,v)}
 S.money=amount(ID)
 for(const [id,delta] of net)if(delta)journal.unshift({id,delta,note,minute,balance:amount(id),key,other:[...net.keys()].filter(k=>k!==id).join(' / ')})
 if(net.get(ID)<0)S.spent=cash(S.spent-net.get(ID))
 return true
}
function transfer(from,to,n,note,key){return pay([[from,to,n]],note,key)}
function buy(item){
 try{
 const offer=opts.offer?.(item,ID)
 if(offer&&['音乐节目','书籍','饮料'].includes(item)&&amount(ID)-offer.price<5)throw Error('保留 5 币采购金');if(!offer)throw Error('暂无报价')
 transfer(ID,offer.seller,offer.price,item);offer.done?.();return true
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
 catch(e){dues.set(j.id,{j,end});S.notice='订单 #'+j.id+' 待结算 · '+e.message;log(S.notice);return}
 if(j.stop)return;try{opts.onSettle?.({buyer:j.buyer,path:j.path,order:j.id,fee:j.price,asset:j.device,scrap:j.fix?.parts||0,after:j.fix?.after,late:end>j.due*30,minute:end})}catch(e){log('交付回执异常 · '+e.message)}
}
function quote(o){
 if(!o||typeof o.buyer!=='string'||!o.buyer.trim()||[ID,'托管','系统','大城市'].includes(o.buyer)||!o.name?.trim()||o.name.length>60)throw Error('请填写委托人和物品名称')
 if(opts.authorize&&!opts.authorize(o.buyer))throw Error('请使用本人的居民账户');let fix=o.kind==='维修',urgent=['外卖','急单'].includes(o.kind)
 if(o.kind==='合同'&&(!opts.grocer||opts.grocer!==o.buyer||o.from!==9||o.to!==10||day()%7!==1||weeks.has(week())))throw Error('限签约账户，每周一旧码头至杂货铺一次');if(!fix&&!['合同','外卖','急单','正常单','缓单'].includes(o.kind))throw Error('未知业务')
 if(fix&&(!Number.isInteger(o.d)||o.d<0||o.d>=100))throw Error('请填 0–99 的设备耐久')
 if(!fix&&!o.kg)throw Error('请输入物品名估重，或手填总重');if(!fix&&!(Number.isFinite(o.kg)&&o.kg>0&&o.kg<=50))throw Error('每单重量需大于 0 且不超过 50 kg')
 let path=fix?null:endpoints('寄送杂货',[o.from,o.to]),x=fix?spec(o.d):null
 let fee=fix?x.fee:fare(o.kg,urgent?'急单':o.kind,o.kind==='外卖',night(tick()))
 let start=urgent||open(tick())?S.n:S.n-tick()+(tick()<20?20:68)
 if(!fix)cargo(o);if(!urgent&&S.n<S.breakUntil)start=Math.max(start,S.breakUntil);let due=urgent?start+4:o.kind==='缓单'?start+336:start-start%48+48
 return {fee,path,due:due*30,start:start*30,balance:amount(o.buyer),method:fix?x.name+' · '+x.steps*30+' 分钟 · '+x.parts+' 个零件':o.large||o.kg>M()?'推车亲送':'无人机优先，忙时人工配送'}
}
function submit(o){
 const key=o.buyer+'|'+o.requestId
 if(opts.authorize&&!opts.authorize(o.buyer))throw Error('未获委托人授权');if(o.requestId&&requests.has(key))return requests.get(key)
 const q=quote(o),fix=o.kind==='维修'
 if(fix&&!o.asset){const matches=[...gear.all.values()].filter(e=>e.owner===o.buyer&&e.name===o.name.trim());if(matches.length>1)throw Error('请选择具体设备');if(matches.length)o={...o,asset:matches[0].id}}
 if(fix&&o.asset&&gear.all.has(o.asset)){const e=gear.all.get(o.asset);if(e.locked||e.owner!==o.buyer||e.d!==o.d)throw Error('设备归属或耐久已变化')}if(fix&&opts.asset){let asset=opts.asset(o.buyer,o.asset);if(!asset||asset.d!==o.d)throw Error('请核实设备归属和最新耐久')}
 if(fix&&o.asset&&gear.all.has(o.asset)&&gear.all.get(o.asset).name!==o.name.trim())throw Error('设备名称不匹配');if(o.asset&&S.q.some(j=>j.device===o.asset))throw Error('该设备已送修')
 const parcel=fix?null:cargo(o)
 transfer(o.buyer,'托管',q.fee,'预付 #'+(S.id+1)+' '+o.name)
 const j=fix?order('检修冰柜','正常单',o.d):order(o.kind==='外卖'?'外卖':'寄送杂货',o.kind,undefined,packed(o.kg,!!o.large),q.path)
 j.buyer=o.buyer;j.deviceName=o.name.trim();j.paid=q.fee;j.price=q.fee
 if(parcel){j.cargo=parcel.data;if(parcel.src)parcel.src.qty-=parcel.data.qty;if(o.kind==='合同')weeks.add(week())}
 if(fix&&gear.all.has(o.asset))gear.all.get(o.asset).locked=true
 if(fix)j.device=o.asset||'resident-'+j.id
 if(Number.isInteger(o.owner)&&o.owner>0&&o.owner<people.length)j.owner=o.owner
 if(o.requestId)requests.set(key,j.id)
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
 return {cargo:j.cargo&&{...j.cargo},eff:j.fix?[W.efficiency(j.fix.r),W.efficiency(j.fix.after)]:null,cancellable:!j.trips&&!j.left&&!j.stop,id:j.id,buyer:j.buyer||'演示',name:j.deviceName||j.c,type:j.fix?'维修':j.c==='外卖'?'外卖':j.type,path:j.path,weight:j.weight,fee:j.price,paid:j.paid,created:j.created,start:j.start*30,due:j.due*30,status,progress:Math.min(99,Math.round(100*p)),info:j.fix?j.fix.name+' · 耐久 '+j.fix.r+' → '+j.fix.after+' · '+j.fix.parts+' 个零件 · '+j.fix.steps*30+' 分钟':j.weight+' kg · 空运 '+j.air+' 趟 / 人工 '+j.ground+' 趟 · 尚待发出 '+j.loads.length+' 批'}
}
function settleRecord(j,end,late){
 const refund=cash((j.paid??j.price)-j.price)
 closed.unshift({...detail(j),progress:100,refund,end,status:j.stop||j.loss|| (late?'逾期交付':j.defer?'延期交付':'已完成')})
}
function inspect(){
 return {speed:V()*.9,capacity:M(),notice:S.notice,orders:S.q.map(detail).concat(closed.map(j=>dues.has(j.id)?{...j,status:'待结算'}:j)),ledger:journal.map(e=>({...e})),history:S.log.slice(0,50),hunger:S.b,water:S.w,meals:S.meals,sleep:S.sleep/2,work:S.workN/2,friend:S.friend.slice(),people,places,boost:S.book?2:1,study:S.study,supply:S.supply*30,earned:S.earn,spent:S.spent,late:S.late,air:S.bots.map(d=>({km:(d.km||0).toFixed(2),count:d.count||0,repairs:d.repairs||0,income:d.income||0,load:d.f&&!d.f.aborted&&d.f.age>=d.f.a+4&&d.f.age<d.f.sign?d.f.mass:0,order:d.f?.j.id,eta:d.f?d.f.t-d.f.age:0,trips:Math.max(0,Math.min(Math.ceil((d.d-29)/2),Math.floor((d.b-10)/10))),battery:d.b,hp:d.d,route:d.f?[d.f.from,d.f.to]:null,progress:d.f?Math.floor(100*d.f.age/d.f.t):0,mode:d.f?.fast?'高耗能':'普通',status:d.f?(d.f.age>=d.f.sign?'返航':d.f.age<d.f.a+4?'取货':'送货'):d.d<30?'停飞':d.b<100?'充电':'待命'}))}
}
const warehouse=opts.stock||[], weeks=new Set(), records={},seenTools=new Set()
function bucket(n=day()){return records[n]??={work:0,sleep:0,manual:0,air:0,busy:0,available:0,xp:0,parts:0,done:0,late:0,failed:0}}
const week=()=>Math.floor((day()-1)/7)
function cargo(o){
 const qty=o.qty??1, value=o.value??0,life=o.life??0
 if(!Number.isInteger(qty)||qty<1||qty>5000||!Number.isFinite(value)||value<0||cash(value)!==value||!Number.isFinite(life)||life<0)throw Error('检查件数、申报总价和保鲜时长')
 const src=warehouse.find(i=>i.place===o.from&&i.name===o.name.trim()&&i.owner===o.buyer)
 if(src?.weightKg&&Math.abs(src.weightKg*qty-o.kg)>.009)throw Error('库存实重为 '+(src.weightKg*qty).toFixed(2)+' kg，请核实');if((opts.stock&&!src&&(!opts.stockOwners||opts.stockOwners.includes(o.buyer)))||(src&&(!Number.isInteger(src.qty)||src.qty<qty)))throw Error('取货地可用库存不足')
 return {src,data:{id:session+'-'+(S.id+1),name:o.name.trim(),owner:o.buyer,toOwner:o.recipient||o.buyer,qty,kg:o.kg,unitKg:o.kg/qty,value,from:o.from,to:o.to,holder:places[o.from],fragile:!!o.fragile,air:!o.large&&o.kg<=M(),expires:life?S.n*30+life*60:null,phase:'已预留',stock:!!src}}
}
function handover(j,phase,holder){
 const c=j.cargo;if(!c||c.final)return
 c.phase=phase;c.holder=holder
 if(!['已签收','退回','丢失','破损','过期'].includes(phase))return
 c.final=true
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
 let r={exports:0,exportDue:salesView().reserved*15,delivery:0,repair:0,other:0,compensation:cash([...dues.values()].reduce((n,v)=>n+(v.j.loss?v.j.value:0),0)),cost:0,life:0,partsCost:0,pending:cash([...dues.values()].reduce((n,v)=>n+v.j.price,0)),escrow:cash(S.q.reduce((n,j)=>n+(j.paid||0),0))}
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
 return JSON.stringify({version:15,S,session,serial,flown,trip,closed,journal,accounts:[...accounts],weeks:[...weeks],requests:[...requests],receipts:[...receipts],dues:[...dues],warehouse,records,seen:[...seenTools],tools:[...gear.all.values()].filter(e=>opts.autoRepair?.includes(e.owner)||S.q.some(j=>j.device===e.id)).map(e=>[e.id,e.current])},(k,v)=>k==='trace'?undefined:v)
}
function load(raw){
 const a=JSON.parse(raw);if(a.version!==15||!a.S?.bots?.length||!Array.isArray(a.S.q)||!a.journal)throw Error('存档版本不符')
 if(opts.wallet&&!opts.validateSnapshot?.(a.session,a.serial))throw Error('请先同步社区钱包和库存快照')
 for(const e of gear.all.values())if(S.q.some(j=>j.device===e.id))e.locked=false
 if(!a.S.inventions&&!opts.wallet&&!Object.hasOwn(opts.initialBalances||{},'大城市'))a.accounts.push(['大城市',1000000]);S=a.S;S.k=Infinity;session=a.session;serial=a.serial;flown=a.flown;trip=a.trip
 for(let [arr,data] of [[closed,a.closed],[journal,a.journal],[warehouse,a.warehouse]]){arr.length=0;for(let v of data)arr.push(v)}
 for(let [m,data] of [[accounts,a.accounts],[requests,a.requests],[receipts,a.receipts],[dues,a.dues]]){m.clear();for(let [k,v] of data)m.set(k,v)}
 weeks.clear();a.weeks.forEach(w=>weeks.add(w));seenTools.clear();a.seen.forEach(v=>seenTools.add(v))
 for(let k in records)delete records[k];Object.assign(records,a.records)
 for(let [id,n] of a.tools)gear.all.get(id)?.restore(n)
 for(let j of S.q){let e=gear.all.get(j.device);if(e)e.locked=true}
 for(let d of S.bots){d.trace=[];if(d.f&&!d.f.self)d.f.j=S.q.find(j=>j.id===d.f.j.id)||d.f.j}
 if(S.service)S.service.d=S.bots[S.service.slot]
 return state()
}


const shopApi={sales:salesView,save,load,report,stopOrder,inventory:()=>warehouse.map(i=>({...i})),days:()=>JSON.parse(JSON.stringify(records)),amount,transfer,submit,inspect,quote,ID,buy,retry(){settleExports(S.n*30);for(let {j,end} of [...dues.values()])release(j,end)}}







 init()
 if(opts.wallet)S.money=amount(ID);S.gear=[]
 function state(){if(opts.wallet)S.money=amount(ID);return {id:ID,minute:S.n*30,location:places[S.loc],action:S.a,book:S.book,energy:S.e,mood:S.m,health:S.h,money:S.money,parts:S.p,scrap:S.scrap,recycled:S.recycled,xp:S.x,performance:S.perf,drones:S.bots.map(d=>({charge:d.b,durability:d.d,flying:!!d.f})),waitingForDoctor:!!S.wait,orders:S.q.map(j=>({asset:j.device,id:j.id,name:j.deviceName||j.c,path:j.path,weight:j.weight,fee:j.price,status:j.state,due:j.due*30})),last:S.log.slice(0,4).map(r=>r.slice())}}
 return {restock(){add('补货');return S.log[0][2]},flightMode(mode){if(['fast','normal','auto'].includes(mode))S.mode=mode;return S.mode},service:shopApi,state,recycle,trip:()=>trip&&({...trip}),arrive,advanceAir:fleet,air:()=>S.bots.map(d=>d.f),where:()=>S.loc,traces:()=>S.bots.map(d=>d.trace),food:()=>S.b,injure(){S.h=Math.max(1,S.h-30)},treat(){S.wait=false;S.h=Math.min(100,S.h+10)},step(){next();return state()},heal(n){if(S.wait)heal(n);return state()},
 delivery(kg,kind='正常单',large=false,path){if(opts.wallet)throw Error('请使用 service.submit 提交付费订单');if(!(Number.isFinite(kg)&&kg>0&&kg<=50&&['正常单','急单','缓单','外卖'].includes(kind)))throw Error('检查订单类型和重量');return order(kind==='外卖'?'外卖':large?'杂货铺进货':'寄送杂货',kind,undefined,packed(kg,large),path).id},
 repairItem(item){if(opts.wallet)throw Error('请使用 service.submit 提交付费订单');if(!item||!Number.isFinite(item.d)||item.d<0||item.d>=100||!item.id||S.q.some(j=>j.device===item.id))throw Error('设备无须送修或已在维修')
 S.gear=S.gear.filter(i=>i.id!==item.id);S.gear.push({...item})
 const j=order('检修冰柜','正常单',item.d);j.device=item.id;j.owner=Number.isInteger(item.owner)?item.owner:0;j.deviceName=String(item.name);return j.id},
 event(name){if(name==='雨天'||name==='晴天')S.rain=name==='雨天';if(['干扰面板','偷走零件','小发明','看云','听音乐','找回零件','交换旧件'].includes(name))add(name);return state()}}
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
 const defaults={电子秤:.5,锅具:1.5,平底锅:1.2,锅铲:.12,菜刀:.35,鱼竿:.35,采集篮:.45,背包:.7,味觉笔记本:.2,外卖:.6,蛋炒饭:.45,蔬菜汤:.4,烤鱼:.65,蘑菇浓汤:.45,肉类盖饭:.5,招牌饭:.55,鸡蛋:.06,大米:1,牛奶:.25,羊奶:.25,面粉:1,调料:.1,蘑菇:.25,鱼:1,蔬菜:.5,肉:.5,糖果:.008,书籍:.35,机械零件:.25,对讲机:.3,扳手:.35,冰箱:45,冰柜:35,烤箱:12,微波炉:12,手推车:9,椅子:5,架子:6,电视机:8,音响:3,手机:.2,笔记本电脑:1.6,台灯:1,毛巾:.2,肥皂:.1,闹钟:.4,鞋子:.6,帽子:.2,小蛋糕:.4,书:.35,水泵:8,灌溉泵:10,电脑:3,礼包:.5,南瓜:2}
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
 if(!Number.isFinite(store[field])){if(!Object.isExtensible(store))store={};store[field]=max}
 let entry={id,name,owner,max,native:!!slot||orig!=null,unit:slot?'批':'点',get current(){return store[field]},get d(){return Math.min(100,Math.floor(100*Math.max(0,this.current)/max))},use(n=1){if(this.locked||!Number.isInteger(n)||n<1||this.current<n)return false;store[field]-=n;return true},restore(n){store[field]=n},get efficiency(){return this.locked?0:W.efficiency(this.d)},repair(d){store[field]=Math.round(max*Math.min(100,Math.max(0,d))/100)}}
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
 const {title,bar}=nodes.get(e.id);title.textContent=(owner?'':e.owner+' · ')+e.name+'　'+e.current+' / '+e.max+' '+e.unit+(e.locked?' · 送修锁定':e.d===0?' · 停用':e.d<75?' · 建议检修':'')+' · 效率 '+Math.round(100*e.efficiency)+'%';bar.max=e.max;bar.value=e.current;bar.style.accentColor=e.d<30?'#d36341':'#269582'
 }}
 update();const timer=setInterval(update,500);return ()=>{clearInterval(timer);for(let n of nodes.values())n.bar.parentNode.remove()}
 }
 return {all,scan,bars,weights,add,estimate(name,count=1){let d=weights.get(norm(name));return d&&Number.isInteger(count)&&count>0?{...d,total:Math.ceil(d.kg*count*100-1e-8)/100}:null}}
}
const gear=createGear()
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

const clips={cart:'推车送大件',carry:'双手抱箱',walk:'步行',rush:'小跑赶路',repair:'维修设备',drone:'检修无人机',remote:'遥控派飞',invent:'拼装小发明',sky:'发呆观鸟',nap:'打盹',sleep:'睡觉',eat:'端碗吃饭',drink:'喝水',listen:'听音乐剧',greet:'打招呼',talk:'聊天',read:'翻书',sick:'身体不适',stretch:'起床伸懒腰',trade:'交换旧件'}
const title='好鸟物流·维修'
function caption(s){
 const a=s.action
 return /空车/.test(a)?'cart':/自修无人机/.test(a)?'drone':/昏睡|午休/.test(a)?'nap':/医院|医生|昏迷/.test(a)?'sick':/起床|洗漱/.test(a)?'stretch':/交换旧件/.test(a)?'trade':/打招呼/.test(a)?'greet':/聊天/.test(a)?'talk':/赶路/.test(a)?'rush':/推车/.test(a)?'cart':/亲送/.test(a)?'carry':/检修|维修|清点|巡检/.test(a)?'repair':/小发明/.test(a)?'invent':/喝水|饮料/.test(a)?'drink':/吃|用餐/.test(a)?'eat':/音乐/.test(a)?'listen':/读书|读新书/.test(a)?'read':/睡眠/.test(a)?'sleep':/休息/.test(a)?'nap':/步行/.test(a)?'walk':/无人机|派飞/.test(a)?'remote':'sky'
}
function renderActor(ctx,x,y,height,k='sky',t=0,face='right',loaded=true){
 const preview=true
 const C=ctx,I='#233550',B='#2662ce',D='#163e88',A='#56baff',F='#fffbe6',S='#ffdbad',Y='#f7ab42',R='#d96947',M='#427e77',tau=2*Math.PI,sn=Math.sin
function shape(c,s=I,w=2){if(c){C.fillStyle=c;C.fill()}if(s){C.lineWidth=w;C.strokeStyle=s;C.stroke()}}
function rect(x,y,w,h,c,r=2,s=I,l=2){C.beginPath();C.roundRect(x,y,w,h,r);shape(c,s,l)}
function el(x,y,w,h,c,s=I,l=2){C.beginPath();C.ellipse(x,y,w,h,0,0,tau);shape(c,s,l)}
function line(c,w,...v){C.beginPath();C.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)C.lineTo(v[i],v[i+1]);shape(null,c,w)}
function path(d,c,s=I,w=2){let p=new Path2D(d);if(c){C.fillStyle=c;C.fill(p)}if(s){C.strokeStyle=s;C.lineWidth=w;C.stroke(p)}}
function local(x,y,k,fn,r=0){C.save();C.translate(x,y);C.scale(k,k);C.rotate(r);fn();C.restore()}
function str(t,x,y,n,c=I){C.fillStyle=c;C.font='bold '+n+'px "Microsoft YaHei",sans-serif';C.textAlign='center';C.textBaseline='middle';C.fillText(t,x,y)}
function cargo(x,y,k){local(x,y,k,()=>{rect(-15,-13,30,26,'#d99250');rect(-15,-13,30,6,'#f5c27c');rect(-3,-13,6,13,'#fff2bc',0,null);line(I,2,-10,8,-5,8)})}
function uav(t,parcel){
 for(let a of [-1,1]){line(I,4,0,0,17*a,-6);rect(17*a-4,-11,8,9,B);el(a*17,-12,11,2,'#bdf5ff',I,1);line(I,1.8,17*a-10*sn(31*t),-12,17*a+10*sn(31*t),-12);line(I,2,7*a,1,11*a,9,14*a,9)}
 if(parcel)cargo(0,13,.73)
 rect(-14,-7,28,14,F,7);rect(-9,-4,18,9,D,4,null);el(4,0,2,2,'#60f8ff',null);el(-4,0,2,2,'#60f8ff',null)
}
function girl(k,t,face='right',loaded=true,still=false){
 if(face==='left')return local(0,0,1,()=>{C.scale(-1,1);girl(k,t,'right',loaded,still)})
 if(still)t=0
 const b=sn(2.5*t),q=sn(5*t),co=Math.cos,side=['walk','rush','cart','carry','sky','drink','greet','talk'].includes(k),work=['repair','drone','invent'].includes(k),moving=['walk','rush','cart','carry'].includes(k),run=k==='rush',a=t*(run?12:k==='cart'?6.5:8),f=sn(a),sick=k==='sick',sleep=k==='sleep',nap=k==='nap',up=k==='sky',listen=k==='listen',eat=k==='eat',drink=k==='drink',read=k==='read',trade=k==='trade',stretch=k==='stretch',u=(1-co(t*1.25))/2,reach=stretch?Math.min(1,u*1.24):0,sw=(1-co(t*3))/2,bl=t%4.1<.135
 const cloth='#527bb1',shade='#304f80',boot='#9d5433',milk='#ffe9bd'
 const smooth=v=>{v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)}
 const sip=smooth(sw*1.28),idea=smooth((t%5-1.55)/.62)*(1-smooth((t%5-3)/.75))
 function limb(x,y,e,h,v,w,d=10,color=cloth){
  line(I,d+3,x,y,e,h,v,w);line(color,d,x,y,e,h,v,w)
 }
 function hand(x,y,r=4.45){el(x,y,r,r,S,I,1.65)}
 function arm(x,y,e,h,v,w,c=cloth){
  limb(x,y,e,h,v,w,9,c)
  let ang=Math.atan2(w-h,v-e)
  local(v,w,1,()=>rect(-8,-5.2,5,10.4,shade,1,I,1.1),ang)
  hand(v,w)
 }
 function ear(x,y,left){
 C.save();C.translate(x,y);C.scale(left,1);C.rotate(sick||nap||sleep?.65:up?-.37:.09*b)
 path('M0 7 Q-4 -5 16 -20 Q18 -14 13 -7 L20 -10 Q20 -4 12 0 L17 0 Q12 10 0 7Z',F)
 path('M2 5 L13 -11 L8 -1 L15 -4 L7 5Z','#90d6ff',null)
 el(2,6,2.6,2.6,Y,I,1.25);C.restore()
 }
 function head(x,y,r,profile=side){
 local(x,y,1,()=>{
 let dip=work||read||eat||listen?2.3:stretch?-2.7*reach:0
 let skin=sick?'#95cd86':S
 el(-12,-23,13,11,D);line(Y,4,-21,-21,-5,-27)
 el(0,-3,24,24,B)
 if(profile){
 path('M-13 -13 Q14 -25 20 -6 L20 3 L24 7 L21 9 Q21 21 7 21 L-8 18 Q-15 13 -13 -13Z',skin)
 path('M-18 15 Q-30 5 -22 -13 Q-13 -31 9 -25 Q21 -22 24 -7 Q16 -7 11 -14 L10 -6 Q4 -6 3 -9 L-5 7 L-10 4 L-10 17Z',B)
 }else{
 rect(-21,-16,42,37,skin,15)
 path('M-22 7 Q-30 -26 -2 -27 Q22 -28 23 2 Q13 0 8 -12 Q6 -5 -5 -3 L-3 -10 Q-10 -2 -17 0 L-18 12Z',B)
 }
 path('M-19 -10 Q-14 -24 4 -22 Q-9 -19 -13 -13Z',A,null)
 line('#82cdff',3,10,-20,14,-17)
 for(let j of profile?[1]:[-1,1]){
 let X=profile?12:j*9
 if(!sick)el(profile?7:j*14,11.7,3.4,1.45,'#eea08b',null)
 local(X,6+dip,1,()=>{
 if(trade)path('M-4 1 Q0 -4 4 1',null,I,2)
 else if(sick){line(I,1.8,-3,-1,3,1);line(I,1.5,-4,-5,3,-7)}
 else if(bl||sleep||nap||listen||stretch||drink&&sw>.7||eat&&sw>.88)path('M-4 0 Q0 4 4 0',null,I,1.8)
 else{let h=work||read?2.6:3.35;el(0,.4,2.65,h,I,null);line(I,1.95,-3.45,1-h,3.45,.8-h);el(.9,-.7,.8,.8,F,null)}
 })
 }
 local(profile?17:0,14+dip*.63,1,()=>{
 if(sick)path('M-7 3 Q-5 -2 -2 0 Q0 1 2 -1 Q5 -3 7 3',null,I,1.8)
 else if(k==='talk'||eat&&sw>.79)el(0,0,2.4,1+2.4*Math.abs(sn(t*10)),'#9a4551',I,1.3)
 else if(listen||up)path('M-2.8 -.6 Q0 1.9 2.8 -.6',null,I,1.55)
 else line(I,1.65,-2,0,2,0)
 })
 if(profile)ear(-9,4,-1)
 else for(let j of [-1,1])ear(j*20,3,j)
 if(listen){
 path('M-23 4 C-28 -37 28 -37 23 4',null,I,5)
 for(let j of [-1,1])rect(j*22-5,-3,10,18,Y,4)
 }
 if(sick){path('M15 -8 Q8 4 15 4 Q22 4 15 -8','#68cfff',I,1.1);for(let i=0;i<3;i++)line('#487665',1,-15+3*i,0,-15+3*i,4)}
 },r)
 }
 function speech(x,y){
 local(x,y,1,()=>{path('M-13 -10 H13 Q20 -10 20 -3 V3 Q20 10 13 10 H-5 L-13 16 L-11 10 Q-20 10 -20 3 V-3 Q-20 -10 -13 -10Z',F,I,1.6)
 for(let i=-1;i<=1;i++)el(i*7,-Math.max(0,sn(5*t-i)),1.7,1.7,I,null)})
 }
 function desk(y){for(let j of [-1,1])rect(j*33-4,y,8,-y,boot);rect(-46,y,92,8,'#e4a367',3);line('#ffe2a3',1.6,-42,y+2,42,y+2)}
 function zz(x,y){for(let i=0;i<2;i++)str(i?'z':'Z',x+i*9,y-12*i+2*b,12-i*2,D)}
 el(0,1,nap||sleep?57:26,4,'#153d5833',null)
 if(sleep){
 rect(-69,-53,8,53,'#a96845',3);rect(-69,-17,138,13,boot);rect(60,-30,9,30,boot)
 rect(-64,-28,126,14,milk,6)
 rect(-63,-47,55,25,F,10)
 local(-31,-51,.94,()=>head(0,0,-.44,false))
 local(0,-1.3*b,1,()=>{
 path('M-14 -46 Q7 -56 27 -45 Q49 -46 58 -32 V-14 H-17 Q-23 -24 -14 -46Z','#699fd7')
 for(let i of [3,25,47])str('✦',i,-29+4*sn(i),10,F)
 path('M-19 -47 Q-13 -50 -5 -49 L-10 -14 H-22Z','#d3f4f9')
 hand(-16,-43)})
 zz(-2,-76);return}
 if(nap){
 rect(-36,-46,7,46,boot);rect(-32,-19,40,6,boot);rect(-24,-35,37,17,shade,6);for(let i of [-9,6]){rect(i-5,-24,11,20,cloth);rect(i-5,-10,15,10,boot,3)}rect(-25,-55,43,29,cloth,12);desk(-36)
 arm(-23,-51,-28,-46,16,-44,shade);arm(18,-52,26,-40,-11,-40);line('#84abd2',2,-4,-41,17,-41)
 local(-3,-63+.7*b,.96,()=>head(0,0,.32,false))
 zz(34,-74);return}
 let bob=run?-1.8+2.35*co(2*a):moving?-2.2*Math.abs(f):.75*b-4*reach,lean=k==='cart'?6:run?4:k==='carry'?-3:work?3:0
 if(moving&&(face==='up'||face==='down')){
 const back=face==='up',push=k==='cart',box=k==='carry',step=still?0:f
 function trolley(){
 local(0,back?-39:14,1,()=>{
 for(let j of [-1,1]){rect(j*23-4,-11,8,12,I,3);line(A,2,j*23-2,-7+step*2,j*23+2,-7+step*2)}
 path('M-30 -8 L-25 -22 H25 L30 -8Z','#9fcedb')
 rect(-30,-9,60,6,shade)
 if(back){rect(-36,-27,72,18,'#a4ccda',3);line(shade,2,-34,-19,34,-19)}
 if(loaded){if(back){cargo(-18,-43,1.24);cargo(18,-43,1.24);cargo(0,-71,1)}else{cargo(0,-29,1.56);cargo(1,-55,.75)}}
 })
 }
 if(back&&push)trolley()
 if(back&&box)local(0,-40+bob,1,()=>{C.scale(1.77,1.15);cargo(0,0,1)})
 for(let j of [-1,1]){
 let dz=step*j*(back?-1:1),foot=-6+dz*4-(still?0:Math.max(0,j*co(a))*(run?11:5))
 limb(j*7,-30+bob,j*(8+(run?2:1)*dz),-18+dz*4+bob,j*9,foot,11,shade)
 rect(j*9-6,foot-4,12,10,boot,3);line(I,2,j*9-5,foot+5,j*9+5,foot+5)
 }
 local(0,bob,1,()=>{
 rect(-16,-56,32,34,cloth,8)
 for(let j of [-1,1]){line('#a1c4eb',4,j*10,-54,j*8,-41);el(8*j,-42,2,2,Y)}
 rect(-17,-31,34,6,'#77482e');rect(back?8:-19,-30,11,13,'#b66a36')
 if(!back){path('M-8 -55 H8 L0 -46Z',F);rect(-7,-40,14,7,shade)}
 if(push&&!back)trolley()
 if(box&&!back)cargo(0,-35,1.29)
 if(push){for(let j of [-1,1])line(I,4,20*j,-34,back?32*j:24*j,back?-51:0);if(!back){line(I,6,-23,-34,23,-34);line(A,2,-22,-34,22,-34)}}
 for(let j of [-1,1]){
 let v=j*step*(back?1:-1)
 if(push||box)arm(j*14,-48,j*24,-39,j*(push?20:18),push?-34:-29)
 else arm(j*14,-47,j*(19+2*v),-34+4*v,j*(run?15:19),-22+(run?10:5)*v-(run?8:0))
 }
 if(!back)head(0,-80,step*.028,false)
 else{
 el(0,-82,24,25,B)
 for(let j of [-1,1])ear(j*20, -76,j)
 path('M-12 -75 Q-18 -59 -9 -47 Q0 -36 '+(11+4*step)+' -45 Q6 -54 12 -75Z',D)
 line(A,2,-7,-68,-6,-56,-3,-50)
 rect(-11,-78,22,6,Y,3)
 el(0,-99,14,12,B);path('M-10 -101 Q-6 -110 5 -106',null,A,3)
 }
 })
 return
 }
 if(k==='cart'){
 for(let x of [49,99])local(x,-7,1,()=>{el(0,0,7,7,I);line(F,2,-5,0,5,0);el(0,0,2,2,Y,null)},t*9)
 line(I,6,28,-45,36,-45,44,-16,109,-16);line(A,2.5,28,-45,36,-45,44,-16,109,-16)
 if(loaded){cargo(74,-41,1.72);cargo(71,-77,1);line('#92583e',2,88,-62,88,-22)}
 }
 for(let j of [-1,1]){
 if(run){
 // Touchdown, support, push-off, heel recovery and knee drive.
 const keys=[[13,-6,10,-19,-.12],[3,-6,9,-18,0],[-8,-6,4,-17,.13],[-17,-9,-5,-18,.52],[-23,-17,-10,-23,.99],[-18,-25,-4,-21,1.28],[-6,-22,7,-20,1.03],[6,-16,14,-23,.5],[15,-12,16,-24,.09],[18,-9,13,-22,-.19]]
 const z=((a/(2*Math.PI)+(j<0?.5:0))%1)*10,i=Math.floor(z)
 let [x,y,kx,ky,r]=keys[i].map((v,m)=>v+(keys[(i+1)%10][m]-v)*(z-i))
 limb(0,-30+bob,kx,ky+bob*.65,x,y,11,j<0?shade:'#446797')
 local(x,y,1,()=>{rect(-6,-5,16,10,boot,4);line(I,2.4,-5,4,9,4);line(milk,1,0,-2,4,-2)},r)
 continue
 }
 let stride=j*f,raise=moving?Math.max(0,j*co(a)):0
 let x=moving?stride*(run?21:k==='walk'?15:11):j*8,y=-6-raise*(run?16:7)
 let knee=moving?x*.52+raise*(run?17:9)+2:j*8
 limb(j*(moving?3:7),-30+bob,knee,-18-raise*(run?8:3)+bob,x,y,11,j===-1?shade:'#446797')
 local(x,y,1,()=>{rect(-6,-6,17,11,boot,4);line(I,2.6,-5,4,10,4);line(milk,1,0,-3,4,-3)},moving?raise*.6:0)
 }
 local(lean,bob,1,()=>{
 let tilt=stretch?-.18*reach:work?.1+.05*q:listen?.14+.105*b:eat?.15+.06*sw:read?.14:sick?.12:up?-.04-.39*Math.min(1,Math.max(0,(1-co(t*1.18))*.77-.21))+.036*b:drink?-.23*sw:k==='carry'?.13:run?.11:k==='talk'?.08*q:0
 if(eat||read)tilt=0
 if(drink)tilt=-.16*sw
 if(k==='invent')tilt-=.18*idea
 let hx=run?5:side?1:work?3:0,hy=-80+(work||read||eat||sick?5:listen?3:0)+(up?-2:0)+(eat?1.4*sw:0)-(k==='invent'?3*idea:0)
 local(-13,-83,1,()=>path('M0 0 Q-13 13 -12 32 Q-13 50 -22 56 L-11 54 L-11 60 Q7 50 6 33 L12 10Z',D),moving?.23+.12*f:.05*b)
 if(k==='carry')arm(8,-49,23,-36,35,-32,shade)
 function swing(j){
 let angle=.32+.96*j*co(a+.72),fore=angle-1.65
 let x=j<0?3:-3,ex=x-17*sn(angle),ey=-48+17*co(angle)
 arm(x,-48,ex,ey,ex-16*sn(fore),ey+16*co(fore),j<0?shade:cloth)
 }
 if(run)swing(-1)
 if(k==='walk')arm(1,-48,5-10*f,-36,7-18*f,-25,shade)
 if(k==='cart')arm(7,-49,17,-40,30,-45-bob,shade)
 let w=side?12:16
 rect(-w,-56,w*2,34,cloth,8)
 path('M-9 -56 H10 L1 -45Z',F)
 for(let j of [-1,1]){line('#9ccced',4,j*(w-5),-54,j*(w-7),-43);el(j*(w-7),-43,1.8,1.8,Y,null)}
 rect(-6,-41,13,8,'#244e82',1);line('#96c8d9',1,-4,-39,4,-39)
 rect(-w-1,-31,w*2+2,6,'#71452e');rect(-3,-31,7,6,Y,1)
 line(I,3,-w,-36,-w,-24);el(-w,-36,3,3,'#bcd2df',I,1)
 rect(-w-5,-30,11,14,'#ba6b37');line('#ffd388',2,-w-3,-27,-w+4,-27)
 if(stretch)for(let j of [-1,1]){
 let rad=.33+1.98*reach,ex=j*(13+20*sn(rad)),ey=-48+20*co(rad),wx=ex+j*20*sn(rad+.23*reach),wy=ey+20*co(rad+.23*reach)
 arm(j*13,-49,ex,ey,wx,wy)
 }
 head(hx,hy,tilt)
 if(stretch&&reach>.76){
 let r=.33+1.98*reach
 for(let j of [-1,1])hand(j*(13+20*sn(r)+20*sn(r+.23*reach)),-48+20*co(r)+20*co(r+.23*reach))
 }
 if(run)swing(1)
 else if(k==='walk')arm(-5,-49,-7+15*f,-36,-4+22*f,-25-5*f)
 else if(k==='cart')arm(-5,-49,6,-37-bob,23,-45-bob)
 else if(k==='carry'){
 cargo(23,-40,1.13);arm(-6,-48,1,-27,20,-25);hand(39,-32)
 }else if(work){
 desk(-28-bob)
 local(0,-28-bob,1,()=>{
 if(k==='drone')local(0,-10,.82,()=>uav(0,false))
 else if(k==='invent'){rect(-14,-9,28,9,M);line(I,2,-7,-9,-5,-19,7,-19,10,-10);el(0,-15,6,6,Y);el(0,-15,2,2,I)}
 else{rect(-16,-12,32,12,'#839eac');str('⚙',0,-8,18,I)}
 let twist=sn(t*8)*(k==='invent'?1-idea:1)
 arm(-14,-20,-25,-7,-14,-8)
 let vx=16+twist*2,vy=-17+q*2
 arm(14,-20,28,-8,vx,vy)
 local(8,-9,1,()=>{line(I,5,0,0,13,-15);line('#bdd3db',2,0,0,13,-15);el(13,-15,4,4,'#abc7d3',I,1.5);line(F,2,13,-15,16,-18)},.22*twist)
 hand(vx,vy)
 })
 if(k==='invent'){
 C.save();C.globalAlpha*=idea
 local(32,-101-13*idea+b,.52+.18*idea,()=>{
 el(0,-2,19,19,'#ffcf4940',null)
 for(let i=-1;i<=1;i++){C.save();C.rotate(i*1.1);line('#e59114',2,0,-14,0,-14-4*idea);C.restore()}
 path('M-5 9 C-5 4 -11 4 -11 -3 A11 11 0 1 1 11 -3 C11 4 5 4 5 9Z','#ffdd48')
 line(F,2,-6,-5,-4,-8);line('#995516',1.4,-3,0,0,5,3,0);rect(-5,8,10,6,A)});C.restore()}
 }else if(eat){
 arm(-13,-48,-23,-33,-6,-29)
 let x=7-7*sw,y=-39-18*sw
 arm(14,-48,27,-31-8*sw,x+11,y+6)
 line(I,2,x,y,x+20,y+8);line(I,1.6,x,y+2,x+20,y+13)
 if(sn(3*t)>0)el(x,y,4,3,F,I,1)
 el(-3,-38,14,5,F);path('M-19 -38 H13 Q11 -25 3 -25 H-9 Q-17 -25 -19 -38Z','#8ac8e7')
 line(F,2,-16,-34,10,-34);line(I,3,-9,-24,3,-24);hand(-13,-28)
 }else if(drink){
 let x=15+5.5*sip,y=-44-25*sip,r=-.89*smooth((sw-.47)/.53)
 local(x,y,1,()=>{rect(12,4,10,10,null,4);rect(0,0,15,18,'#78d1cc',3);line(F,2,1,2,14,2)},r)
 arm(-5,-48,8+3*sip,-31-10*sip,x+4*co(r)-11*sn(r),y+4*sn(r)+11*co(r))
 }else if(listen){
 for(let j of [-1,1]){arm(13*j,-48,32*j,-52,24*j-b*2,-73+j*(3+2*b));str('♪',j*42,-82+j*8+4*q,15,D)}
 }else if(sick){
 arm(-14,-48,-21,-32,6,-35);arm(14,-48,19,-29,-4,-30)
 }else if(read){
 const turn=smooth((t%3.6-1.5)/1.15),lift=sn(Math.PI*turn),px=17*co(Math.PI*turn)
 arm(-14,-48,-26,-30,-18,-38,shade)
 arm(14,-48,26,-30,18,-38)
 local(0,-41,1,()=>{
 path('M-20 -10 L0 -5 L20 -10 V10 L0 14 L-20 10Z','#a74e36')
 // Page rises from the inside of the spine, behind both covers.
 path('M0 -5 Q'+(px*.55+9*lift)+' '+(-7-10*lift)+' '+px+' '+(-10-11*lift)+' Q'+(px-6*lift)+' -9 0 7Z',milk,I,1.25)
 path('M-19 -11 Q-7 -11 0 -6 Q7 -11 19 -11 L19 -8 L0 -3 L-19 -8Z',F,I,1.2)
 path('M-20 -8 L0 -3 L20 -8 V10 L0 14 L-20 10Z','#aa5946')
 line('#f7bd75',2,0,-2,0,12);line(milk,1.5,6,0,15,-2)
 hand(-19,5);hand(19,5)
 })
 }else if(trade||k==='remote'){
 let y=read?-43:trade?-35-2*q:-38
 for(let j of [-1,1])arm(j*14,-48,j*23,-29,j*15,y)
 local(0,y,1,()=>{
 if(trade){rect(-15,-7,30,15,'#af794a');str('⚙',0,-1,18,F);speech(45,-72+b*2)}
 if(k==='remote'){rect(-15,-7,30,15,I,5);line(I,2,-10,-6,-14,-14);rect(-7,-4,14,8,A);for(let j of [-1,1])el(j*11,q,2,2,Y,null)}
 })
 if(k==='remote'&&preview)local(49,-88+6*b,.82,()=>uav(t,true))
 }else if(up){
 arm(-6,-49,-19,-37,-13,-29)
 C.save();C.globalAlpha=Math.min(1,Math.max(0,(1-co(t*1.18))-.22));for(let i of [0,1]){let x=39+i*17+7*b,y=-115+i*10+3*b;line(I,2,x,y-3-2*q,x+6,y,x+12,y-3-2*q)}C.restore()
 }else if(k==='greet'){
 arm(-5,-48,22,-49,32+6*sn(t*9),-68+3*q);line(Y,2,42,-72,47,-75);line(Y,2,43,-68,50,-67)
 }else if(k==='talk'){
 arm(-6,-49,4,-33,22+3*q,-37-6*b);speech(45,-99+2*b)
 }
 })
}


 ctx.save();ctx.translate(x,y);ctx.scale(height/114,height/114);ctx.lineCap=ctx.lineJoin='round'
 girl(k,t,face,loaded);ctx.restore()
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
 unique.set(String(id),{id:String(id),name:r.name||r.manifest?.name||String(id),owner:r.friendIndex??r.owner??([/维修师/,/厨师|早餐/,/牧师|农民/,/医生|教皇/,/发明家/,/规划/,/捣蛋/,/执法/,/音乐剧|歌手/,/小偷/,/杂货/].findIndex(re=>re.test(r.profession||r.role||r.name)))})}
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
 function choose(id){clip=id;start=performance.now();for(let b of q('poses').children)b.setAttribute('aria-pressed',String(b.textContent===clips[id]));q('dirs').hidden=!['walk','rush','cart','carry'].includes(id)}
 for(const [id,name] of Object.entries(clips))btn(q('poses'),name,()=>choose(id))
 for(const [id,name] of Object.entries({up:'背面',down:'正面',left:'朝左',right:'朝右'}))btn(q('dirs'),name,()=>face=id)
 btn(q('dirs'),'空车 / 满车',()=>load=!load)
 choose(clip)
 function frame(t){ctx.clearRect(0,0,620,310);let dx=clip==='cart'?(face==='left'?63:face==='right'?-63:0):0;renderActor(ctx,310+dx,260,200,clip,(t-start)/1000,q('dirs').hidden?'right':face,load);raf=requestAnimationFrame(frame)}
 raf=requestAnimationFrame(frame)
 }
 }
 for(const [id,name] of Object.entries(names))if(!host.player||!['manage','status','analysis'].includes(id))btn(q('menu'),host.player&&id==='orders'?'我的订单':name,()=>show(id))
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
<section><div class=grid><label>委托居民<select id=buyer></select></label><label>服务类型<select id=kind><option>正常单</option><option>急单</option><option>缓单</option><option>外卖</option><option>维修</option><option>合同</option></select></label><label>物品名称<input maxlength=60 required id=item list=birdNames placeholder="例如 置物架、音箱"></label></div></section>
<section class=grid id=sendPart><label>从哪里取货<select id=from></select></label><label>送到哪里<select id=to></select></label><label>数量<input id=qty type=number min=1 max=5000 step=1 value=1 required></label><label>总重 kg（可修改）<input type=number step=.01 min=.01 max=50 id=kg required></label><label>申报总价（币）<input type=number min=0 step=.01 value=0 id=worth></label><label>保鲜小时（0 不限）<input type=number min=0 step=.1 value=0 id=life></label><label>包装<select id=fragile><option>普通</option><option>易碎</option></select></label><label>收件账户<select id=recipient><option value="">原货主</option></select></label><datalist id=birdNames></datalist><small id=estimate></small><label>搬运方式<select id=size><option>自动分配</option><option>大件，必须推车</option></select></label></section>
<section id=fixPart hidden><label>送修设备当前耐久（0–99）<input type=number min=0 max=99 id=durability value=60 required></label><label>选择已有设备<select id=knownTools></select></label><label>设备编号（合场绑定设备时填写）<input id=asset maxlength=60></label>请送至维修铺，修好后到店领取。</section>
<section id=cost></section><button id=send>确认预付并下单</button><p id=feedback role=status></p>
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
 function draft(){const r=people[+$('buyer').value];return {qty:+$('qty').value,recipient:$('recipient').value,value:+$('worth').value,life:+$('life').value,fragile:!!$('fragile').selectedIndex,buyer:r.id,asset:$('kind').value==='维修'?$('asset').value.trim():undefined,owner:r.owner,kind:$('kind').value,name:$('item').value.trim(),kg:$('kg').valueAsNumber,d:$('durability').valueAsNumber,large:!!$('size').selectedIndex,from:+$('from').value,to:+$('to').value,requestId:token}}
 function calc(){
 const fix=$('kind').value==='维修';$('fixPart').hidden=!fix;$('sendPart').hidden=fix;$('qty').disabled=fix;$('kg').disabled=fix;$('durability').disabled=!fix
 try{let o=draft(),q=api.quote({...o,name:o.name||'物品'}),ok=q.balance>=q.fee
 $('cost').innerHTML='<b>预付 '+q.fee+' 币</b>　余额 '+q.balance+' → '+(ok?+(q.balance-q.fee).toFixed(2):'余额不足')+'<br>'+q.method+'<br>'+clock(q.start)+' 接单　'+clock(q.due)+' 前完成<br><small>费用暂存，完工后转给维修师。逾期或延期差价原路退还。</small>'
 $('send').disabled=lock||!ok||!o.name;shown=q.fee
 }catch(e){$('cost').textContent=e.message;$('send').disabled=true}
 }
 $('request').oninput=e=>{if(['item','qty'].includes(e.target.id))estimate();if(e.target.id==='kg')$('estimate').textContent='按手填总重计费';token=undefined;$('feedback').textContent='';calc()}
 $('kind').onchange=()=>{listTools();if($('kind').value==='合同'){$('from').value=9;$('to').value=10}if($('kind').value==='外卖')$('from').value=1;calc()}
 $('request').onsubmit=e=>{e.preventDefault();if(lock)return;lock=true
 try{token??=Date.now()+'-'+Math.random();let o=draft(),q=api.quote(o);if(q.fee!==shown)throw Error('价格变化，请核对后重新提交')
 const id=api.submit(o);host.dispatchEvent(new CustomEvent('bird-order'));$('feedback').textContent='已提交 #'+id+' · '+o.name+'，预付 '+q.fee+' 币。可在全部订单中跟踪。';$('item').value='';$('qty').value=1;estimate();token=undefined
 }catch(e){$('feedback').textContent=e.message}finally{lock=false;refresh()}}
 const meter=(n,v,m=100)=>'<section>'+safe(n)+'　<b>'+Math.round(v)+' / '+m+'</b><progress max="'+m+'" value="'+v+'"></progress></section>'
 function extras(j){
 let c=j.cargo,txt=c?safe(c.phase+' · '+c.holder+' · '+c.qty+' 件 · 申报 '+c.value+' 币'+(c.fragile?' · 易碎':'')+(c.expires?' · '+clock(c.expires)+' 到期':'')+(c.stock?'':' · 自备货物')):''
 if(j.eff)txt+='设备效率 '+j.eff.map(v=>Math.round(v*100)+'%').join(' → ')
 if(!j.end){
 if(j.cancellable)txt+='<button data-order="'+j.id+'">取消</button>'
 if(!personal)for(let op of [...(j.cancellable?['拒单']:[]),...(c?['退回','丢失','破损']:[])])txt+=' <button data-order="'+j.id+'">'+op+'</button>'
 }
 return txt+'<br>'
}
$('feed').onclick=e=>{
 const b=e.target;if(!b.dataset.order||!confirm('确认'+b.textContent+' #'+b.dataset.order+'？'))return
 try{api.stopOrder(+b.dataset.order,b.textContent);refresh()}catch(err){alert(err.message)}
}
function analysis(){
 const a=api.sales(),b=a.last
 let out='<section><b>小发明 · 城市外销</b><br>第 '+a.week+' 周已制成 '+a.made+' 件，预计售出 '+a.quantity+' 件、收入 '+a.expected+' 币<br>每周日结束时按当周产量的 2/3 向下取整，每件 15 币。<br>库存 '+a.stock+' 件（待收款 '+a.reserved+' 件） · 累计售出 '+a.sold+' 件，到账 '+a.income+' 币'+(b?'<br>上周完工 '+b.made+' 件 · 外销 '+b.quantity+' 件 · '+(b.paid?'已收':'待收')+b.amount+' 币':'')+'</section><div class=grid>'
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
 html=x.orders.filter(j=>(!scope||scope===1&&!j.end||scope===2&&j.end||scope===3&&j.status==='待结算')&&('#'+j.id+' '+who(j.buyer)+j.name+route(j.path)).includes(query)).map(j=>`<section><div class=row><b>#${j.id}　${safe(j.name)}</b> ${safe(j.type)} <strong class=end>${safe(j.status)} · ${j.fee} 币</strong></div>${safe(who(j.buyer))}　/　${safe(route(j.path))}<br>${safe(j.info)}<br>${extras(j)}<small>提交 ${clock(j.created)}　接单 ${clock(j.start)}　截止 ${clock(j.due)}${j.end?'　交付 '+clock(j.end):''}</small><br>${j.paid!=null?'预付 '+j.paid+' 币　':''}${j.refund?'差额 '+j.refund+' 币　':''}${j.progress}%<progress value="${j.progress}" max=100></progress></section>`).join('')
 }else if(tab==='wallet'){
 let r=wallets[+$('wallet').value],list=x.ledger.filter(e=>e.id===r.id)
 const sum=sign=>+list.reduce((v,e)=>v+Math.max(0,sign*e.delta),0).toFixed(2)
 html='<section><b>余额 '+api.amount(r.id)+' 币</b>　收入 +'+sum(1)+'　支出 −'+sum(-1)+'</section>'+list.map(e=>'<section><b>'+(e.delta>0?'+':'')+e.delta+' 币</b>　'+safe(e.note)+'<br><small>'+clock(e.minute)+'　对方 '+safe(who(e.other))+'　余额 '+e.balance+'</small></section>').join('')
 }else{
 html='<section>'+(x.notice?'<small>最近交易提示 · '+safe(x.notice)+'</small><br>':'')+'飞行速度 '+x.speed.toFixed(1)+' km/h · 高耗能 '+(2*x.speed).toFixed(1)+' km/h · 载重 '+x.capacity.toFixed(1)+' kg<br><b>'+safe(s.action)+'</b>　'+safe(s.location)+'<br>连续工作 '+x.work+' 小时 · 本日进餐 '+x.meals+' / 2 · 睡眠 '+x.sleep+' 小时<br>零件 '+s.parts+' · 旧件 '+s.scrap+' · 再生 '+s.recycled+' · '+(x.supply?'补货 '+clock(x.supply):'暂无补货')+'<br>研发 ×'+x.boost+' · 试制 '+x.study+' / 2 · 逾期 '+x.late+' 单</section><div class=grid>'+[['体力',s.energy],['健康',s.health],['情绪',s.mood],['饱腹',x.hunger],['饮水',x.water],['研发经验',s.xp],['机队规模',s.drones.length,5],['性能研发',s.performance]].map(a=>meter(...a)).join('')+'</div>'
 html+=x.air.map((d,i)=>'<section><b>无人机 '+(i+1)+'　'+d.status+'</b>　'+d.mode+'　电量 '+Math.round(d.battery)+'%　耐久 '+d.hp+'<br>累计 '+d.km+' km · 签收 '+d.count+' 趟 · 运费 '+d.income+' 币 · 检修 '+d.repairs+' 次<br>载货 '+d.load+' kg · '+(d.eta?'任务 '+(d.order?'#'+d.order:'午餐')+' · '+d.eta+' 分钟后返航完成':'约可飞 '+d.trips+' 趟（按每趟 10 电）')+(d.route?'<br>'+safe(route(d.route))+'　航程 '+d.progress+'%':'')+'</section>').join('')
 html+='<section>居民好感度<br>'+x.people.slice(1).map((n,i)=>safe(n)+' '+x.friend[i+1]).join('　')+'</section><section>近期记录<br>'+x.history.map(a=>safe(a.join(' '))).join('<br>')+'</section>'
 }
 if(html!==el.last){$('feed').innerHTML=html||'<section>暂无匹配记录</section>';el.last=html}
 }
 function show(k){tab=k;listTools();$('request').hidden=k!=='new';$('feed').hidden=k==='new';$('filters').hidden=k!=='orders';$('account').hidden=k!=='wallet';for(let b of $('tabs').children)b.classList.toggle('active',b.dataset.k===k);refresh()}
 $('tabs').onclick=e=>{if(e.target.dataset.k)show(e.target.dataset.k)}
 for(let id of ['search','scope','wallet'])$(id).oninput=refresh
 show(initial);return {show,refresh,fill(owner,e){show('new');$('buyer').value=people.findIndex(r=>r.id===owner);$('kind').value=e?'维修':'正常单';$('item').value=e?.name||'';$('asset').value=e?.id||'';$('durability').value=e?.d??60;$('feedback').textContent='';token=undefined;listTools();estimate();calc()}}
}



function residentPage(host,actor,resident,labels){
 const page=counter(host,actor,[resident],'new',labels,true)
 const timer=setInterval(page.refresh,500)
 return ()=>{clearInterval(timer);host.replaceChildren()}
}
const pkg=root.BirdMechanic={caption,renderActor,clips,navigation,gear,residentPage,counter,cfg,create,draw,model,mount,wear:W,boxes}
function connect(host){if(host)mount(host)}
if(root.addEventListener)root.addEventListener('halfsky:host',e=>connect(e.detail))
const manual=root.document?.currentScript?.hasAttribute('data-manual')
function boot(){if(root.HalfSkyHost)connect(root.HalfSkyHost);else if(!manual&&!document.querySelector('[data-bird-panel]')){fallback={options:{minute:600}};pkg.preview=mount(fallback)}}
if(root.document){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot()}
if(root.dispatchEvent&&root.CustomEvent)root.dispatchEvent(new CustomEvent('halfsky:ready',{detail:pkg}))
})(globalThis);
