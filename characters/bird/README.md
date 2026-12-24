# 好鸟物流·维修 · 1.4

[index.html](index.html) 是最小可运行示例。请下载完整目录后打开。单文件脚本 bird.js 包含运行规则、订单、设备插件、侧栏和 Canvas 动画。bird.glb 和 bird.png 是早期基础模型和静态占位，当前二维角色使用 renderActor。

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
