# 好鸟物流·维修 · 1.7

[index.html](index.html) 是最小可运行示例。请下载完整目录后打开。单文件脚本 bird.js 包含运行规则、订单、设备插件、侧栏和 Canvas 动画。bird.glb 保留早期基础模型，bird.png 为像素角色预览，二维角色使用 renderActor。

## 自动挂载

在加载脚本前定义 window.HalfSkyHost。若仅需库模式，在 script 上加 data-manual，之后自己调用 BirdMechanic.mount(host)。重复传同一个 host 会复用原实例。可用 api.remove() 卸载。

```html
<aside id="services"></aside>
<script>
window.HalfSkyHost = {
  sidebar: '#services',
  characters: [{ id: 'resident-1', name: '试用居民', equipment: [
    { id: 'scale', name: '电子秤', durability: 65, weightKg: 0.5 }
  ] }],
  options: {minute: 600},
  onStep(fn) {
    // 仅用于试跑。合场换成社区每过 30 分钟调用一次 fn()
    const timer = setInterval(fn, 6000)
    return () => clearInterval(timer)
  }
}
</script>
<script src="./bird.js"></script>
<script>
const api = BirdMechanic.mount(HalfSkyHost)
</script>
```

- sidebar 接受 DOM 元素或选择器。也能自动识别 data-bird-sidebar、aside、#sidebar、.sidebar、导航栏。没有宿主时会挂载本地试用栏目，手动推进时间。没有真实账户时请勿把本地余额当成社区资金。
- 默认展示管理端。仅向当前居民提供服务时设置 host.player 为当前居民对象，显示本人订单与账本，隐藏店主管理。宿主须在可信端核实权限。没有需要接入的导航时设置 navigation:false。
- host.ctx 提供 2D Canvas，host.locate(地点名) 返回 {x,y,face}，脚底为锚点。每帧在地图绘制后调用 api.paint()。可以用 host.motion(state) 返回 walk、cart 等动作键。自行绘制可用 BirdMechanic.renderActor(ctx,x,y,高度,动作键,秒数,方向,是否载货)，方向为 up/down/left/right。动作表见 character.json。提供 scene 和 THREE 时使用基础 3D 模型，或使用 host.spawn、update、despawn 接管显示。
- host.follow(id,target) 可选，target 为 drone 时跟随无人机，否则跟随角色。host.places 为按 character.json 地点编号排列的显示名。地图寻路及镜头由社区负责。不要开启潮阶港专用的 live 模式。
- api.panel.show('new') 打开下单页。其他面板键为 orders、status、wallet、gear、manage、pose。api.actor.state() 取快照，api.actor.service.inspect() 取详细订单、机队、库存和交易数据。

## 交易与交付

```js
const service = api.actor.service
const job = { buyer:'resident-1', kind:'正常单', name:'书籍', kg:2,
  from:9, to:10, large:false, requestId:'town-1' }
const quote = service.quote(job)
const orderId = service.submit(job)
```

- 订单类型为正常单、急单、缓单、外卖或维修。维修示例为 {buyer:'resident-1',kind:'维修',name:'电子秤',asset:'resident-1:scale',d:65,requestId:'town-2'}。每单用新的 requestId，重试沿用原编号。设备编号为账户 ID 加冒号加设备 ID。下单页可直接选设备。
- options.wallet.balance(id) 返回余额。账户包含 halfsky.mechanic、托管（初始 0）、大城市、居民和商户。options.wallet.commit({key,rows,note}) 校验并一次性提交所有 [付款人,收款人,金额]，同步返回 true 后可立即查到账，拒绝返回 false。同 key 只记一次。示例见联调测试.cjs。未接钱包时使用本地试用账户。
- options.authorize(buyer) 和 options.asset(buyer,asset) 分别核实身份和设备权属，后者返回 {d:最新耐久}。options.offer(item,buyer) 返回 {seller,price}，可报价普通餐、高级餐、书籍、饮料、音乐节目、治疗。无报价跳过。options.approveRecycle(tx) 确认旧件交换。options.onSettle(receipt) 接收订单交付回执，无需再次收款。
- 先预付到托管，签收后结清，差额退回。拒付时保留待结算记录。新增业务可以用 service.transfer(from,to,amount,note,key)。真实多人场景需要宿主管理会话、授权、持久化与网络同步。请在权威端运行一份模拟，异步后端需自行适配，不能直接传 Promise。
- 运行 node 联调测试.cjs 可验证转账、重复请求及拒付重试。

## 设备与估重

角色表用 host.characters 或 residents，可为数组、Map 或对象。账户优先使用 walletId，其次 id。equipment、tools、devices 为设备；items 可标记 repairable:true。消耗品设 consumable:true。动态加入通过 onCharacterAdded(callback) 或轮询发现。自带耐久的设备由原系统磨损，其他工具通过 onItemUsed(callback) 发送 {owner,id,count:1} 扣点。设备对象须可写。没有耐久时默认 100 点。仅按名称提供的同类设备共用一条耐久。

估重优先使用 weightKg、massKg、weightG 或带 weightUnit 的 weight。可以用 BirdMechanic.gear.add('石锤',2.4) 录入单位千克，用 BirdMechanic.gear.estimate('石锤',3) 查询。内置估值可手改，未知物品手填总重。
## 1.5 合场参数

独立示例仅有维修师和测试账户。第一天按周一计算，正常单首重 3.5 币，续重 0.5 币/kg。签约账户每周一从 9 号旧码头至 10 号杂货铺可提交一笔「合同」。按正常总价乘 0.75 后向下取整。临时补货按普通订单计价。

```js
const stock = [{owner:"shop",place:9,name:"书籍",qty:30,weightKg:0.5}]
const actor = BirdMechanic.create({
  stock, minute:600, grocer:"shop", autoRepair:["shop"]
})
const service = actor.service
const order = service.submit({
  buyer:"shop", recipient:"shop", name:"书籍", kind:"合同",
  qty:10, kg:5, from:9, to:10, value:12, fragile:false,
  life:0, requestId:"week1-books"
})
```

- 使用 mount 时，复用返回对象的 actor。上例参数可放在 host.options。host.stock 也可直接传同一个可写数组。库存按货主、地点和名称区分，每种只有一行。weightKg 是单件重量，kg 是总重量。下单预留数量，签收增加收件人库存。未传 stock 时仅登记自备货物。stockOwners 可指定严格核查库存的账户名单，名单以外仍会扣减匹配到的库存。
- life 为保鲜小时，0 不限。value 是申报总价，fragile 为易碎标记，large 为必须人工送货。service.stopOrder(id, 原因) 支持开工前取消、拒单，以及货运退回、丢失、破损、过期。退回恢复原仓，损失退运费并按申报价赔付。退回是直接登记退库，未模拟返程。余额不足时赔付挂账重试。多人环境由社区验证身份、货值和异常事件，客户端不能作为支付凭证。
- autoRepair 只填写同意自动付费的居民账户。低于 75 提醒，低于 50 且余额足够自动提交，低于 25 在同类订单中优先。beforeItemUse(callback) 在宿主扣耐久前调用，收到 false 需阻止操作。也可直接读取 gear.all.get(id).locked 和 efficiency。请勿绕开锁直接修改设备。
- host.buildings 支持按名称匹配地点或提供 slot 和 entrance。默认地点序号依次为维修铺、早餐店、牧场、疗愈教堂、回收屋、规划所、河畔公园、执法所、剧场、旧码头、杂货铺、城郊住宅。可提供 host.places 和 options.coords(i) 返回二维坐标。每坐标单位按 5 米估距。真实路网由社区负责，live 模式读取 actor.trip() 并在到达时调用 actor.arrive(id, place, stage, minute)，先 0 取货再 1 交货。每步调用 advanceAir(1) 至 advanceAir(30) 推进飞行。
- host.onClock(callback) 推送从第一天零点开始的累计分钟，按 30 分钟推进。与 onStep 二选一。options.nearby() 返回附近居民的好感序号。options.requestDoctor 接收求医通知。未对接的服务不会自动创建其他角色。
- service.save() 输出 JSON 字符串，service.load(raw) 恢复本角色。外部钱包须由宿主同步存储并通过 options.validateSnapshot(session,serial) 确认，独立示例用本机 localStorage。请由社区统一保存其他角色、路网位置和经济数据，避免单独回滚交易。
- service.report('day' | 'week' | 'all') 汇总实收、支出、在单金额与作息。工作和睡眠按半小时统计，机队按飞行分钟统计。剩余趟数按每趟 10 电和普通模式估算。用 node 业务测试.cjs 验证周配、库存、存档、赔付和维修锁。

## 1.7 城市外销

每周日结束时，按当周小发明完工数的 2/3 向下取整备货，每件 10 币。自有无人机从维修铺送至城外交货点，整批签收后结算，返航前不能接单。每件按 0.5 kg、单程 3 km 计，超载分趟，急单优先。机队忙、缺电或需检修时排队等待。例：本周完成 10 件，送出 6 件，到账 60 币，余下 4 件留存，不并入下周基数。

service.sales() 返回当周产量、预计销量与收入、库存及上周结算。report().exports 只统计已收款项。社区钱包需为「大城市」提供采购余额，拒付时锁定对应成品，后续沿用原周次交易编号重试。旧存档自更新后开始统计，不根据研发经验补算。

## 合同自动结款和社区属性

完整地图 demo.html 使用原有每周 20 kg 试跑批次，合同运费 9 币。独立库存示例 index.html 使用每周 10 本书，合同运费 4 币。

合场时在 host.options 指定签约账户和已经授权的真实进货计划。每周一 10:00 起检查，余额或库存不足时周一内自动重试。整批签收成功后从托管转入维修师账户。钱包暂时拒付时显示待结算，后续时间推进自动重试。请保留钱包交易编号去重和库存快照校验。

```js
host.options.grocer = 'shop'
host.options.weeklyOrder = week => ordersByWeek[week] ?? null
// 第 1 周清单示例 {name:'书籍', qty:10, kg:5}
// 返回 null 表示本周无进货。未提供计划时仍可通过 service.submit 提交真实合同单。
```

actor.state() 与 actor.service.inspect() 同时提供 Health、Energy、Satiety、Mood、Money、Affinity。前四项满值 100，资金非负，好感度为按正式编号记录的 0–100 数值表，每人初始 30。旧字段保留。contractIncome 和 contractCount 表示累计已收合同款和已结单数，均在 service.inspect() 中读取。

### 小鸟胃

每天 14:30 买一整份午餐，可延至 16:30 前。offer(item,buyer,1) 返回整份价格和可选 stock，成交调用 done(1)。无赊餐。初始饱腹 100，单人每 30 分钟 −1，午餐 +48（普通基础 24 × 2），体力 +15。09:00 清零餐数，饱腹不重置。

## 居民委托判断

手动下单不显示合同。签约社区使用 weeklyOrder，普通临时补货单独收费。service.quote 只估价，service.submit 成功返回单号，拒绝时抛出的错误含 refusal 对象。读取 result、reason、icon 和 face 决定显示方式。相同请求请复用 requestId，修改后再生成新编号。service.refusals() 可查最近 100 条，未接单的改期请求需重新提交。内置表单会派发 bird-refusal 事件。

- 可选提交字段有 inPerson（当面）、privateRequest（私人）、extra（插单）、unpaid（无偿请求）、cargoId（区分同名货物）、deadline（社区绝对分钟）。无唯一编号时按同一居民、名称和路线判断重复。
- service.incident(居民ID, '偷窃') 或 '恶作剧' 登记事件。service.incident(居民ID, '欠款', 金额) 更新欠款，清零表示还清。也可提供 options.debt(id)、reachable(from,to)、friendIndex(id) 和 nowMinute()。
- 使用共享钱包时须由 options.verifyEmergency(order) 返回 true 才能批准 emergency。可选值为救命药品、医疗设备故障、自然灾害、公共设施抢修、执法紧急协助、生命危险。单人试跑可直接演示。

## 经营与调度补充规则

- 低于 30 币仍优先购买普通午餐。单人演示允许紧急治疗先记账，健康恢复至 30 后每次还款保留至少 10 币。合场使用共享钱包时，医生须通过 allowCredit({key,from,to,fee}) 明确返回 true，未获确认继续候诊。
- 同一居民的同一物品与路线遇到有情绪或关系影响的拒单后，通常等待 60 分钟，午休 30 分钟，恶作剧 120 分钟。休闲活动已结束可提前重试。紧急求助单独核实。小修最低体力 30，中修和大修 50。指定截止时间按社区累计分钟填写，日程每 30 分钟决策一次。
- 已托管的周合同遇到阻碍可延期至原截止后 24 小时。候诊时设备正常可自动发出适合空运的小件，强风暂停新起飞，雨天普通配送航速降低 15%。未交付退回运费，单人演示的混合批次按已签收重量占比分账。合场接入实体库存时按整批交接。可通过 onContractDelay({id,buyer,until}) 接收延期提醒。
- 每天最多完成 3 件试制。每周按产量的三分之二向下取整外销，每件 10 币。经营统计里可以把 2 件往周留存拆回 1 个零件，本周新作和外销预留不参与拆解。

## 1.8.0 合场接口

R007 对应 mechanic。设备有剩余次数时全额产出，归零停用。perceive({sameFloor:true,blocked:false,distance:6}) 判断感知，第二参数 true 要求一格内。地图方提供距离、遮挡及楼层。03:00 至 09:00 只接受核验救援，接入钱包时由 verifyEmergency 核验。普通餐预留默认 6 币，可用 mealPrice 指定，后续采用普通餐报价。
