# 好鸟物流·维修

过日子 · NACAA Workshop 2026/12

机械维修师兼无人机物流运营者，鸟类拟人。**好鸟物流·维修**是店铺和服务栏目名称。角色未命名。

[下载仓库 ZIP](https://github.com/ccharla818-netizen/Bird/archive/refs/heads/main.zip) · [角色文件夹](characters/bird/) · [接入说明](characters/bird/README.md) · [角色设定](机械维修师&无人机物流运营（鸟人）完整设定.md)

## 1.6.0 城市外销

每周日结束时，维修师向社区外的大城市出售当周完成的小发明。每件 15 币，售出件数为当周完工数乘以 2/3 后向下取整。未售出的成品留在库存，不并入下周的计算基数。购书、灵感和研发等级只影响经验。例：本周完成 10 件，售出 6 件，收入 90 币，留下 4 件。

独立试跑中点击「推进至周结」查看结算，合场时由社区时钟自动触发。

## 试跑

打开 [独立示例](characters/bird/index.html) 前请先下载解压。点击「填写周配单」后核对金额，再确认预付。推进时间，观察旧码头库存、签收、退款和经营统计。点击「使用电子秤 20 次」可测试自动送修。本示例使用本机存档，提供重置按钮。

## 给合场的同学

1. 下载并解压，打开 `characters/bird/index.html` 试跑。选「居民下单 → 维修 → 电子秤」，提交后可查看进度和收款。
2. 把 `characters/bird` 文件夹放到社区网页旁边，在页面底部加入以下脚本。

```html
<script src="./characters/bird/bird.js"></script>
```

脚本会自动添加 **好鸟物流·维修** 栏目。可以下单、查订单、看数值与账本、查看设备耐久、管理工坊和预览 20 个动作。没有侧栏时使用浮动入口。单独加载脚本可以在本地钱包试用，刷新重置。

3. 想让角色出现在自己的地图并使用社区时钟、居民、物品与钱包，请按[接口说明](characters/bird/README.md)提供 HalfSkyHost。已接入跟随功能的地图会多出跟随角色和无人机两个按钮。

## 给负责合并的程序

- 角色标识 `halfsky.mechanic`，只创建一次。用 [manifest.json](characters/bird/manifest.json) 查入口，[character.json](characters/bird/character.json) 查初始数据。
- 用 [bird.js](characters/bird/bird.js) 启动模拟，2D 动作内置，无前端依赖。不要把 JSON 快照单独当成运行脚本。
- 不生成模拟顾客或固定周配。合场时用同一个实例接收真实订单，统一钱包记账。不要另起第二份经营模拟。
- 仓库只包含本角色的接入包与示例，不包含其他同学的角色。
