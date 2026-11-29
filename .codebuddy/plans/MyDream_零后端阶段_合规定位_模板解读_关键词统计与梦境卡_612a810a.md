---
name: MyDream 零后端阶段：合规定位、模板解读、关键词统计与梦境卡
overview: 在个人主体、500 用户、月成本 ≤¥100 的约束下，先不接后端与 AI：落地合规文案开关、塔罗娱乐化改造、知识库模板解读、梦境关键词统计、Canvas 模板梦境卡、只读示例广场，并把页面数据收敛到 services + local adapter，为后续 CloudBase 预留。
design:
  fontSystem:
    fontFamily: Noto Sans SC
    heading:
      size: 34px
      weight: 600
    subheading:
      size: 17px
      weight: 500
    body:
      size: 14px
      weight: 400
  colorSystem:
    primary:
      - "#17182F"
      - "#24204A"
      - "#6E6193"
      - "#B9AED1"
    background:
      - "#12152A"
      - "#17182F"
      - "#32344F"
      - "#45425F"
    text:
      - "#F7F4EC"
      - "#B4B1C4"
      - "#8A87A0"
      - "#282742"
    functional:
      - "#C7AF74"
      - "#D6C89D"
      - "#F7F3E8"
      - "#D98E8E"
      - "#8FB89B"
todos:
  - id: copy-config
    content: 新建 A/B 文案包与禁词表，改造塔罗、解梦、首页文案并加免责声明
    status: completed
  - id: knowledge-base
    content: 编写 22 张大阿卡纳牌库与约 120 条梦境象征词典，含同义词与位置解读
    status: completed
  - id: services-layer
    content: 用 [subagent:code-explorer] 复核 storage 调用点，建立 services 与 local adapter 并迁移页面数据访问
    status: completed
    dependencies:
      - copy-config
      - knowledge-base
  - id: tarot-flow
    content: 牌阵改一张/三张（看见/需要/可以尝试），抽牌落库，结果页多牌渲染
    status: completed
    dependencies:
      - services-layer
  - id: keyword-stats
    content: 实现关键词抽取归并与聚合，首页关键词卡与档案按词筛选
    status: completed
    dependencies:
      - services-layer
      - knowledge-base
  - id: dream-card
    content: 实现 Canvas 模板梦境卡、三套画风、周配额与保存相册
    status: completed
    dependencies:
      - services-layer
      - knowledge-base
  - id: square-docs
    content: 新增只读示例广场与隐私说明页，补合规、后端决策与素材审核文档
    status: completed
    dependencies:
      - copy-config
      - services-layer
  - id: regression
    content: 跑禁词扫描与全流程回归，检查旧数据迁移、Canvas 保存与真机适配
    status: completed
    dependencies:
      - tarot-flow
      - keyword-stats
      - dream-card
      - square-docs
---

## Product Overview
「梦境档案馆」微信小程序进入个人主体、零后端阶段。目标是在不接云开发、不调用大模型、月运行成本接近 0 的前提下，把产品做成可提审、可完整体验的版本：合规文案可控、塔罗娱乐化、解梦走本地知识库、关键词统计可用、每周可生成一张模板梦境卡、广场只读示例，并把页面数据收敛到服务层，为后续 CloudBase 与 AI 预留。

## Core Features
- 合规文案中枢：塔罗保留字样但全面娱乐化，牌阵改为「看见 / 需要 / 可以尝试」，建立禁词表与免责声明；文案支持一键切换为「意象卡」方案，应对审核驳回。
- 塔罗多牌：支持一张、三张两种抽取；抽牌结果落本地记录，结果页按位置逐张解释并给出综合提示，不再只传下标。
- 知识库解梦：以本地梦境象征库与规则模板生成摘要、主题、象征与解读，标记来源为 local；AI 服务保留接口但默认关闭。
- 关键词统计：从梦境文本抽取「意境 / 物品 / 人」，同义词归并，在首页最近梦境下方展示 Top 5 与出现次数，支持本周 / 本月 / 全部切换，点击进入档案筛选。
- 模板梦境卡：Canvas 合成 1080×1440 梦境卡，三套配色，展示标题、关键词、日期与品牌字样；每周 1 次配额，可保存到相册。
- 只读梦境广场：示例梦境列表，卡片明确标注「示例」，不开放发布、点赞、评论写入。
- 服务层收敛：页面不再直接读写 storage，统一经 services 与 local adapter，为云端切换保留同一套接口。
- 隐私说明：新增独立隐私页，说明本地存储、无上传、AI 未启用与数据清除方式。

## Visual Requirements
- 沿用「安静、神秘、温暖」的梦境档案馆风格与现有设计 token，不新增高饱和色。
- 新增关键词卡、梦境卡预览、只读广场、隐私页四个界面，保持与现有卡片、按钮、导航一致。
- 梦境卡需有明确的画风层级：深靛渐变底、月亮与星点、留白排版、统一水印，避免模板感过重。


## Tech Stack
- 客户端：微信原生小程序（WXML / WXSS / JS），基础库 3.7.9，`navigationStyle: custom`，不引入组件库与 npm。
- 数据：`wx.storage` 本地存储，无网络请求、无云开发。
- 图像：Canvas 2D（`type="2d"`）+ `wx.canvasToTempFilePath` + `wx.saveImageToPhotosAlbum`。
- 知识库：本地 JS 模块（22 张大阿卡纳、约 120 条梦境象征、关键词词典），随包加载，不依赖网络。
- 校验：Node 脚本扫描源码禁词，手动执行，不进入构建链。

## Implementation Approach
以「合规优先、零外部依赖」为主线，先建立文案与知识两个纯数据层，再建立服务层收敛页面访问，最后做三个新界面。

关键决策：
1. **文案与内容分离**：`config/copy.js` 提供 B（保留塔罗）与 A（意象卡）两套文案包，通过 `features.copyPack` 切换；知识库文案同样不含预测性表述。审核驳回时只改一个常量，不动页面。
2. **导航从「传 JSON」改为「传 id」**：梦与塔罗结果落本地记录，页面用 `?id=` 读取。解决 URL 超长、结果页不可刷新、多牌无法传参三个问题，也是接后端时最平滑的形态。
3. **解梦在读时生成但落库**：创建梦境时由 `insight.service` 用知识库生成并写入 `summary/themes/symbols/reading/source`，结果页只读；老数据缺失时按需补算，避免每次进入重复计算。
4. **关键词抽取在保存时完成**：与解梦同一次知识库调用内完成，结果存 `keywords`；统计只做聚合，不重复分词。词典采用最长匹配 + 同义词表，复杂度 O(文本长度 × 词长上限)，500 条梦境量级可忽略。
5. **本地配额**：以 ISO 周键记录 `dreamCardQuota`，每周 1 次。明确这是原型级限制，前端可绕过，接后端后改服务端校验；UI 必须显示下次可用时间。
6. **Canvas 不依赖外部图片**：首版用渐变、圆、星点、文字绘制三套模板，避免等待素材；`assets/dream-card/` 预留图层挂载点，后续用户画好母题后按 `drawImage` 叠加，不改页面结构。
7. **塔罗牌义集中到知识库**：牌名、关键词、正位解读放在 `knowledge/tarot-cards.js`，`tarot-result` 只负责渲染位置与文案，后续加逆位或换牌阵不需要动页面。
8. **不引入自定义组件**：关键词卡只在首页使用，档案页通过 `?keyword=` 接收筛选，避免 `styleIsolation` 与 token 继承带来的额外成本。

性能与可靠性：
- 知识库体积控制在 60KB 内；页面按需 `require`，不做全量预加载。
- 梦境列表上限 500，聚合统计单次遍历；关键词去重使用 `Map`，避免 O(n²)。
- Canvas 导出使用 `pixelRatio` 上限 2、JPEG 质量 0.92；导出失败与相册授权拒绝均有降级提示。
- storage 读写包一层 try/catch，配额超限或数据损坏时回退到空列表并提示，不白屏。

## Implementation Notes
- 老数据兼容：现有 `dreams` 只有 `{id,date,title,mood,summary}`，adapter 读取时补齐 `content/tags/visibility/createdAt/readingSource`，`date` 解析失败则回退当前时间，保证列表不崩。
- 现有三处 `wx.getStorageSync("dreams")`（home、archive、dream-record）与两处 JSON 传参（home、archive）必须同批替换，否则会出现「结果页拿不到 id」。
- 禁词扫描只扫 `pages/`、`knowledge/`、`data/`，跳过 `config/compliance.js` 自身词表；扫描命中即退出码非 0，便于手动回归。
- Canvas 自定义字体在小程序内不可靠，统一使用 `sans-serif` 回退；品牌字重靠字号与字距体现，不依赖字体文件。
- 广场示例数据必须集中在 `data/square-samples.js`，页面不写死，避免后续接真实数据时大面积改动。
- 不修改 `app.wxss` 的既有 token，仅在页面 wxss 追加新块；新增颜色一律复用变量。

## Architecture Design
```mermaid
flowchart TB
  P["pages/*（home / record / result / archive / tarot / tarot-result / square / dream-card / privacy）"] --> S["services（dream / insight / tarot / keyword / card / quota / ai）"]
  S --> A["adapters/local.adapter（wx.storage）"]
  S --> K["knowledge（dream-symbols / tarot-cards / keyword-dict）"]
  S --> C["config（copy / features / compliance）"]
  P --> C
  A --> L[("storage: dreams / tarotReadings / dreamCardQuota")]
  S -. 未来替换 .-> CB["adapters/cloudbase.adapter"]
```

## Directory Structure
```
MyDream/
├── app.json                                  # [MODIFY] 注册 square、dream-card、privacy 三页
├── config/
│   ├── copy.js                               # [NEW] A/B 两套文案包，按 key 取文案，默认 B
│   ├── features.js                           # [NEW] ai=false、aiImage=false、squareMode=readonly、copyPack=B
│   └── compliance.js                         # [NEW] 禁词表、免责声明、敏感主题关怀文案
├── knowledge/
│   ├── tarot-cards.js                        # [NEW] 22 张大阿卡纳：id/编号/符号/名/关键词/正位解读
│   ├── dream-symbols.js                      # [NEW] 约 120 条象征：意境/物品/人、别名、主题、解读
│   └── keyword-dict.js                       # [NEW] 同义词映射、停用词、类型归属
├── utils/
│   ├── date.js                               # [NEW] 日期格式化、ISO 周键、相对时间
│   └── keyword.js                            # [NEW] 最长匹配抽取、归一、词频聚合
├── services/
│   ├── index.js                              # [NEW] 组装 service 单例，页面唯一入口
│   ├── dream.service.js                      # [NEW] 增删查、归一化、按关键词筛选
│   ├── insight.service.js                    # [NEW] 规则模板生成摘要/主题/象征/解读
│   ├── tarot.service.js                      # [NEW] 牌阵定义、抽牌、读取记录
│   ├── keyword.service.js                    # [NEW] 抽取、统计（range/type/limit）
│   ├── card.service.js                       # [NEW] 梦境卡图层配置、关键词选取
│   ├── quota.service.js                      # [NEW] 周配额校验与下次可用时间
│   └── ai.service.js                         # [NEW] 空实现，enabled=false，预留 interpretDream/readTarot
├── adapters/
│   └── local.adapter.js                      # [NEW] storage 封装、键名常量、容错、旧数据迁移
├── data/
│   └── square-samples.js                     # [NEW] 8 条示例梦境，含匿名昵称/情绪/摘要/计数
├── pages/
│   ├── home/home.js|wxml|wxss                # [MODIFY] 数据走 service；新增关键词卡；广场跳转
│   ├── dream-record/                         # [MODIFY] 走 service 创建；补齐字段；解读说明
│   ├── dream-result/                         # [MODIFY] 按 id 读取；渲染知识库解读；加生成梦境卡入口
│   ├── archive/                              # [MODIFY] 走 service；支持 keyword 筛选与空态
│   ├── tarot/                                # [MODIFY] 牌阵改一张/三张；文案走 copy；抽牌落库
│   ├── tarot-result/                         # [MODIFY] 多牌渲染、位置标签、综合提示、免责
│   ├── square/                               # [NEW] 只读示例广场：列表、示例徽标、空态
│   ├── dream-card/                           # [NEW] Canvas 预览、三套配色、生成、保存、配额提示
│   ├── privacy/                              # [NEW] 隐私与数据说明、清除本地数据
│   └── profile/                              # [MODIFY] 菜单接入隐私页、广场、数据清除
├── assets/dream-card/README.md               # [NEW] 后续插画母题的尺寸、格式、命名规范
├── scripts/check-copy.js                     # [NEW] 禁词扫描脚本
└── docs/
    ├── 01-首版原型与视觉规范.md               # [MODIFY] 同步新页面与文案策略
    ├── 02-架构演进附录.md                     # [MODIFY] 更新服务层落地状态与迁移点
    ├── 03-合规与后端决策.md                   # [NEW] 个人主体边界、文案方案、成本模型、AI 开关
    └── 04-素材与审核清单.md                   # [NEW] CC0 音频来源、插画授权、提审检查项
```

## Key Code Structures
```js
// 领域对象（storage 与后续云端共用同一形态）
Dream = {
  id, title, content, mood, tags: [], visibility: 'private',
  createdAt, updatedAt,
  summary, themes: [], symbols: [],
  reading, readingSource: 'local', keywords: [{ type: 'scene'|'object'|'person', word }]
}
TarotReading = { id, spreadId: 'one'|'three', createdAt, cards: [{ cardId, position, positionLabel }], summary }

// services/index.js 对外契约
{
  dream: { list, get, create, remove },
  insight: { build(dream) },          // { summary, themes, symbols, reading, source }
  tarot: { listSpreads, draw, get },
  keyword: { extract(text), stats({ range, type, limit }) },
  card: { buildSpec(dream), consumeQuota() },
  ai: { enabled: false, interpretDream(), readTarot() }
}
```


## 设计定位
延续「梦境档案馆」：深靛夜色、雾紫分层、暖白正文、浅金点睛。新增界面不追求装饰，靠留白、字号层级与细腻渐层建立高级感。

## 新增界面
- 首页关键词卡：位于最近梦境下方，标题「梦境关键词」+ 范围切换（本周/本月/全部）+ 三 tab（意境/物品/人）。每个词以胶囊展示，右侧附次数，Top 5 两列排布；点击进入档案并带筛选条件，无数据时显示一句平静说明。
- 梦境卡页：顶部导航「梦境卡」，中部 3:4 预览（宽 600rpx），底部三套配色横向切换（夜海/云端/森林）；主按钮「生成梦境卡」，次按钮「保存到相册」；顶部小字显示本周剩余次数与下次可用时间；预览右下角保留 `Dream Archive` 水印与「AI 未启用，模板合成」说明。
- 只读广场：标题「梦境广场」+ 说明「以下为示例内容，暂不开放发布」；单列卡片，每条含匿名昵称、时间、摘要、情绪标签与「示例」徽标；不提供点赞/评论按压态，仅展示计数。
- 隐私页：分段长文，标题层级清晰，末尾提供「清除本地梦境数据」次按钮与确认弹窗。

## 交互与适配
- 页面进入 240ms 淡入上移；关键词切换仅做透明度过渡，不做位移动画。
- 生成梦境卡时按钮进入 loading 态并禁用，完成后预览轻微上浮；失败给出可重试提示。
- 所有新页面复用 `.app-page` `.nav` `.primary-button` `.ui-chip` `.ui-tag`，底部留白使用 `--page-bottom`。

## Agent Extensions
### SubAgent
- **code-explorer**
  - Purpose: 在服务层改造前复核全部 `wx.getStorageSync` / `wx.setStorageSync` / JSON 传参调用点，确认无遗漏页面与旧字段依赖。
  - Expected outcome: 输出按页面分组的调用点清单与迁移顺序，作为 local adapter 与页面改造的唯一依据。
