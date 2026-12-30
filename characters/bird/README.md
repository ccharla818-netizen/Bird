# 好鸟物流·维修　1.9.0

R007 机械维修师。下载目录后打开 [index.html](index.html)。合场只加载一次 [bird.js](bird.js)，由宿主推进时间。单人商户余额、药水试价与建站验收仅供测试。

- [三张能力卡与角色资料](docs/R007-机械维修师-数值统一表格.md)　[进货估重与运费](进货估重.md)
- 初始200币，健康、体力、饱腹和心情100，对其他居民好感50。感知2格，同场景呼救5格，面谈0.5格，交接0.25格。
- 打开「杂货铺周进货」，修改目标、实有、重量，授权后周一10点起按缺口自动下单。签收回填实有，可再改库存模拟下周消耗。
- 分身药水由 R008 报价，演示暂用12币。22点到店，余额超过80且预留午餐费才买一瓶。回家后每件用30分钟，单晚最多6件。每周自运外销当周产量的三分之二，向下取整，每件10币。
- R006 堂食蛋炒饭7币，吃完饱腹加74、体力加4。R009 可委托修理推车。无耐久的设备不自动改写。R001 可提交救命药品急件。

## 合场接入

在 HalfSkyHost.options 或 BirdMechanic.create(options) 传入以下回调。沿用 wallet.balance、wallet.commit 双向记账，宿主将内部 halfsky.mechanic 账户映射到 R007-mechanic。真实钱包由宿主初始化，读档不重复充值。

    groceryStock(week) {
      return { authorized: true, freightPaid: false, rows: [
        { name: '书籍', target: 10, shelf: 2, warehouse: 2, personal: 2, weightKg: 0.5 },
        { name: '木靠背椅', target: 1, shelf: 0, large: true }
      ] }
    }

R008 目前在 weeklyOrder 中周日自行扣固定运费并进仓。切换前保持只试算。由店主确认能采购的清单、停用原固定扣费与直接入库，再传 authorized 为 true、freightPaid 为 false。可用 BirdMechanic.groceryRows(data) 读 inventory、state.warehouse、state.personalWarehouse，用 actor.service.freight(rows) 只读报价。onRestocked(receipt) 按 receipt.id 去重入库，onPartialDelivery(receipt) 按 signedKg 与 returnedKg 核对。货款由店主另付。

offer(item) 返回 seller、price、stock、done，药水还可传 visible。商家在 done 扣库存。观看节目付 R010-performer。规划师验收后调用 actor.service.station({id, price, accepted:true})，共享钱包需提供 verifyStation 核验，付给 R003-planner。验收号不可复用。宿主负责位置、可达性、救援核验和设备回写。执行前用 perceive 检查。

运行 本目录各 .cjs 文件。已做模拟测试，未在11人统一场景验收。

## 素材

单帧128×76。人物脚底 (64,62)，朝下、左、右、上，每行8帧。人物各动作帧率见框架素材 frames.json。无人机锚点 (64,33)，每行16帧，四向各一行，8帧/秒。
