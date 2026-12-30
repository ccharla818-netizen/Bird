# 好鸟物流·维修

过日子 · NACAA Workshop 2026/12

**1.9.0**　[合场规则](characters/bird/README.md) · [进货估重](characters/bird/进货估重.md) · [角色资料](characters/bird/docs/R007-机械维修师-数值统一表格.md)。旧版设定仅作创作记录，现行数值以1.9.0为准。

机械维修师兼无人机物流运营者，鸟类拟人。**好鸟物流·维修**是店铺和服务栏目名称。角色未命名。

[下载仓库 ZIP](https://github.com/ccharla818-netizen/Bird/archive/refs/heads/main.zip) · [角色文件夹](characters/bird/) · [接入说明](characters/bird/README.md) · [角色设定](机械维修师&无人机物流运营（鸟人）完整设定.md)

[单人像素 Demo](demo.html) · 下载后用浏览器打开。10 个互动动作中的临时搭档仅供预览。

![像素角色四面图](views.png)

[查看动作预览](characters/bird/actions.png) · [下载角色动作素材包](https://raw.githubusercontent.com/ccharla818-netizen/Bird/main/characters/bird/animations.zip)

素材包包含四向立绘、48 张序列图、1436 帧透明 PNG 和帧率配置。单帧尺寸为 128 × 76 像素，脚底锚点为 (64, 62)。

## 室内与无人机

打开仓库根目录的 `demo.html`，选择「跟随进屋」观察维修师一天的生活。住宅有两层，维修店的接待台旁有休息椅。查看房间不会暂停时间或改变日程。她进屋后，地图上只显示屋顶头像。

开局有一架无人机。点击「跟随无人机」查看实际配送，点击「无人机动作」预览四个朝向和 21 个动作。返航后无人机会停在店内。

[无人机动作说明](characters/bird/drone/) · [透明 PNG 序列图和帧参数](characters/bird/drone/sprites/)

![方块无人机四向图](characters/bird/drone/views.png)

## 1.7.0 像素角色与城外配送

每周日结束时，按当周小发明完工数的 2/3 向下取整备货，每件 10 币。自有无人机从维修铺送至城外交货点，整批签收后结算，返航前不能接单。每件按 0.5 kg、单程 3 km 计，超载分趟，急单优先。机队忙、缺电或需检修时排队等待。例：本周完成 10 件，送出 6 件，到账 60 币，余下 4 件留存，不并入下周基数。

独立试跑中点击「推进至周结」查看结算，合场时由社区时钟自动触发。

## 试跑

打开 [独立示例](characters/bird/index.html) 前请先下载解压。周一 10:00 自动生成周配单，签收后自动结款。推进时间，观察旧码头库存、签收、退款和经营统计。点击「使用电子秤 20 次」可测试自动送修。本示例使用本机存档，提供重置按钮。

## 给合场的同学

1. 下载并解压，打开 `characters/bird/index.html` 试跑。选「居民下单 → 维修 → 电子秤」，提交后可查看进度和收款。
2. 把 `characters/bird` 文件夹放到社区网页旁边，在页面底部加入以下脚本。

```html
<script src="./characters/bird/bird.js"></script>
```

脚本会自动添加 **好鸟物流·维修** 栏目。可以下单、查订单、看数值与账本、查看设备耐久、管理工坊和预览 28 个动作。没有侧栏时使用浮动入口。单独加载脚本可以在本地钱包试用，刷新重置。

3. 想让角色出现在自己的地图并使用社区时钟、居民、物品与钱包，请按[接口说明](characters/bird/README.md)提供 HalfSkyHost。已接入跟随功能的地图会多出跟随角色和无人机两个按钮。

## 给负责合并的程序

- 角色标识 `halfsky.mechanic`，只创建一次。用 [manifest.json](characters/bird/manifest.json) 查入口，[character.json](characters/bird/character.json) 查初始数据。
- 用 [bird.js](characters/bird/bird.js) 启动模拟，2D 动作内置，无前端依赖。不要把 JSON 快照单独当成运行脚本。
- 不生成模拟顾客或固定周配。合场时用同一个实例接收真实订单，统一钱包记账。不要另起第二份经营模拟。
- 仓库只包含本角色的接入包与示例，不包含其他同学的角色。
