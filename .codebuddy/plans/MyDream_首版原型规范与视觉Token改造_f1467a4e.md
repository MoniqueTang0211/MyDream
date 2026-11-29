---
name: MyDream 首版原型规范与视觉Token改造
overview: 为现有微信原生小程序原型产出一份首版页面结构与视觉规范文档，并把规范落地为全局设计 token 与公共组件样式（7 个页面去重、去硬编码色值），不改业务逻辑；同时在文档中预留可切换后端架构、AI 知识库+大模型方案及后续页面落地步骤。
design:
  styleKeywords:
    - 梦境档案馆
    - 深靛雾紫
    - 安静神秘温暖
    - 克制留白
    - 微光质感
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
  - id: spec-doc
    content: 编写首版原型规范文档：信息架构、页面清单与流程、视觉规范、落地步骤、验收清单
    status: completed
  - id: style-audit
    content: 用 [subagent:code-explorer] 盘点 7 页硬编码色值与重复样式，输出 token 映射表
    status: completed
  - id: design-tokens
    content: 在 app.wxss 定义颜色/字号/间距/圆角 token 与公共类，修正 tabbar 安全区
    status: completed
    dependencies:
      - spec-doc
      - style-audit
  - id: page-refactor
    content: 7 个页面 wxss 改用 var() 并删除重复类，保持 js 与 wxml 不变
    status: completed
    dependencies:
      - design-tokens
  - id: arch-appendix
    content: 编写架构附录：services 抽象层、数据模型、云开发/自建后端对比、知识库+大模型、合规
    status: completed
    dependencies:
      - spec-doc
  - id: verify
    content: 三机型预览校验，跑 lints 并输出真机检查结论与待调整项
    status: completed
    dependencies:
      - page-refactor
      - arch-appendix
---

## Product Overview
面向微信小程序的「梦境档案馆」：以梦境记录 + 娱乐向解读为核心，塔罗抽牌为第二入口，后续扩展闹钟、助眠冥想音乐与梦境广场社群。当前阶段不接 AI 与后端，重心是把首版原型的页面结构、交互流程与视觉体系统一沉淀下来，供后续页面与工程架构复用。

## Core Features
- **首版范围界定**：V1 覆盖首页、梦境记录、解读结果、梦境档案、塔罗抽牌、塔罗结果、我的、闹钟设置、助眠音乐、梦境广场。其中闹钟/音乐先出静态可点击原型，梦境广场由外部（ojo）产出视觉后再接入，本轮仅定义结构、视觉约束与接入参数。
- **信息架构与流程**：明确 5 区导航（首页 / 梦境 / 广场 / 塔罗 / 我的）与中央记梦按钮的推荐结构、各页跳转关系、返回路径、当前 4 tab 到 5 tab 的迁移说明。
- **页面级规范**：每页列出目标、区块顺序、字段与校验、状态（默认/加载/空/异常/超限）、按钮走向与文案。
- **视觉规范**：深靛蓝与雾紫为主的「安静、神秘、温暖」梦境档案馆风格；暖白正文、浅金与淡紫强调；给出色板、字阶、8pt 间距栅格、圆角与阴影层级、卡片/按钮/标签/输入/导航/底栏/空态规格、星空与月亮插画的克制用法、动效时长与降级方案。
- **视觉落地**：把规范写进全局样式 token 与公共类，7 个现有页面去重、去硬编码色值，页面观感保持一致，业务逻辑与数据结构不变。
- **可用性校验**：给出微信开发者工具多机型预览与真机检查清单（安全区、对比度、字号、横滑、动效可跳过）。
- **架构预留**：文档附 services 抽象层约定、数据模型草案、微信云开发与自建后端两条路线对比及迁移点、知识库保底 + 大模型增强的 AI 分层方案、隐私与合规要点。


## Tech Stack
- 客户端：微信原生小程序（WXML / WXSS / JS），基础库 3.7.9，`navigationStyle: custom`，不使用第三方组件库
- 样式体系：WXSS + CSS 自定义属性（token）+ rpx 8pt 栅格
- 字体：本地 Noto Sans SC（`assets/fonts/noto-sans-sc-medium.js`，`wx.loadFontFace` 注册 `viewpage0-9`，OFL 授权已具备）
- 数据层：本轮维持 `wx.storage` 假数据不变；后续经 `services/` 抽象层切换云开发或自建后端

## Implementation Approach
**文档先行、样式后置改代码**。先产出一份可执行的首版规范文档（信息架构、页面级字段与状态、视觉 token 表、落地步骤、验收清单），再据此把规范落到 `app.wxss` 的全局变量与公共类，最后逐页把 wxss 的硬编码值替换为 `var()` 并删除重复定义。

关键决策与理由：
1. **用「保留旧类名 + 只改声明」的方式做样式改造**。现有 wxml 中 `primary-button`、`app-page`、`nav`、`back` 等类名被 7 个页面复用，保留类名、仅把声明收敛到 `app.wxss` 并改用 token，可做到零 wxml 改动、零业务影响，改造面可控。
2. **CSS 变量挂在 `page` 选择器上，而非 `:root`**。WXSS 不支持 `:root`，`page {}` 中的自定义属性可被同页节点继承；因此把颜色、圆角、间距、字号、动效时长统一声明在 `app.wxss` 的 `page` 中。未来引入自定义组件时需注意样式隔离，组件内不能直接读取页面变量，需通过 `styleIsolation: 'apply-shared'` 或显式传值，此点写入文档。
3. **不抽自定义组件**。当前 7 页结构差异大、塔罗页与样式强耦合（12KB wxss、动画状态类），过早组件化会带来 `usingComponents` 与样式隔离风险。先用全局公共类统一，等页面与流程稳定后在文档登记的 `components/` 规划中再抽。
4. **命名冲突需要显式拆分**。`.mood` 在首页是只读标签、在记录页是可选中情绪块，语义不同；规范中拆为 `.ui-tag`（只读）与 `.ui-chip`（可选中），仅做必要 wxml class 合并，其余页面不动。
5. **底栏安全区修正**。当前 `bottom: -32rpx` + `padding-bottom: calc(32rpx + env(safe-area-inset-bottom))` 属负偏移与安全区混用，真机存在内容被裁切风险；改为 `bottom: 0` + `padding-bottom: calc(16rpx + env(safe-area-inset-bottom))`，页面底部留白统一为 `calc(var(--tabbar-h) + 24rpx)`。
6. **状态栏高度暂不引 JS**。现有 `.status-safe { height: 72rpx }` 固定值，改成读取 `wx.getWindowInfo().statusBarHeight` 需逐页改 JS（超出「不改逻辑」边界），本轮只抽为 `--safe-top` token 并列入真机检查与后续待办。

性能与可靠性：token 化不增加运行时开销，反而减少重复 CSS（塔罗页 12KB 等样式体积可下降）；低端安卓对 `backdrop-filter`、`filter: drop-shadow` 与大量 `box-shadow` 动画支持较弱，规范中要求动效只走 `transform/opacity`，底栏保持 `rgba(...,.96)` 不透明兜底；塔罗 10.5 秒开场动画保留但抽为 `--dur-ritual` 变量并登记「可跳过」为待优化项。

## Architecture Design
本轮只改样式层与文档，架构主体不变：

```mermaid
flowchart LR
  P["pages/*（7 页，wxml/js 不变）"] --> G["app.wxss（token + 公共类）"]
  P --> L["pages/*.wxss（仅 var 引用）"]
  D["docs/01 原型规范"] --> G
  D --> A["docs/02 架构演进附录"]
  A --> S["services 抽象层（后续）"]
  S --> C1["localAdapter（wx.storage）"]
  S --> C2["cloudbaseAdapter（云函数）"]
  S --> C3["httpAdapter（自建 Node）"]
```

后续架构约定（仅写入文档，不建目录）：
- 页面 → `services/`（领域方法，如 `dreamService.create/getList`）→ `adapters/`（local / cloudbase / http）→ 实现
- AI 调用：`aiService.interpretDream` / `aiService.readTarot`，先查本地知识库（梦境象征、78 张牌义 JSON）拼装保底文案，再经后端代理调用大模型做个性化改写；密钥只存在于云函数或服务端环境变量
- 数据模型草案：`Dream { id, userId, title, content, mood, tags, visibility, createdAt }`、`DreamInsight { dreamId, summary, themes[], reading, source }`、`TarotReading { id, spreadId, cards[], question, reading, createdAt }`、`User { openid, nickname, avatar }`、`Interaction { targetType, targetId, type, userId }`

## Implementation Notes (Execution Details)
- **改动边界**：仅改 `app.wxss` 与 7 个 `pages/*/*.wxss`，外加新增 `docs/`；不新增页面、不改 `app.json`、不改任何 `.js`/`.wxml`（`.mood` 语义拆分的必要 class 合并除外）。
- **色值口径**：以现有视觉为准抽取 token，不重新调色，避免「规范文档与页面观感不一致」；现有硬编码值（#17182F、#24204A、#F7F4EC、#F7F3E8、#C7AF74、#D6C89D、#B9AED1、#282742，以及 `rgba(247,244,236,.5/.56/.64/.68/.72)` 等透明度阶）逐一映射，并在文档中给出「旧值 → token」对照表。
- **透明色处理**：CSS 变量无法稳定复用带 alpha 的 `rgba()` 于所有场景，规范中区分「实色 token」与「以 `color-mix` 不可用的替代方案：预置 3 档透明度 token（text-2/text-3/line）」。
- **圆角与尺寸统一**：现有 16/18/22/24/26/28/29/30/48rpx 混用，收敛为 `--radius-xs 8rpx / s 16rpx / m 24rpx / l 32rpx / xl 48rpx / pill 999rpx`；按钮统一 92rpx 高、卡片内边距 32rpx、页面左右边距 32rpx。
- **字号**：正文 24–28rpx、次要 20–22rpx、标题 30–34rpx、Hero 68rpx，保留现有层级，不放大以免真机溢出。
- **动效**：`--dur-fast 160ms / --dur-base 260ms / --dur-slow 420ms`，塔罗仪式动效单独 `--dur-ritual`；页面内动效只允许 `transform`、`opacity`。
- **回归校验**：改完逐页在开发者工具跑 iPhone SE、iPhone 14 Pro、安卓各一遍，检查横滑卡片宽度（686rpx 容器 / 430rpx 卡片）、tabbar 遮挡、输入框聚焦滚动、长文案换行；用 `read_lints` 确认无样式/JS 诊断。
- **素材与许可**：`reference/塔罗牌抽取小程序-mobile.html` 与 RecorDream 仅作思路参考，不复用代码与素材；如后续引入牌面图，先核验授权并在文档登记来源。


## 设计定位
「梦境档案馆」：安静、神秘、温暖。深靛蓝夜色为底，雾紫卡片分层，暖白承载正文，浅金与淡紫只做点睛。信息密度克制，靠留白、字号层级与细腻渐层建立高级感，避免满屏发光与装饰。

## 视觉与布局
- 单列流式布局，左右安全边距 32rpx；首屏「问候 + 记梦主卡 + 最近梦境横滑 + 塔罗入口」，纵向区块间距 32–40rpx。
- 卡片：圆角 24–32rpx、1–2rpx 低透明度描边、深紫渐变填充；重要卡片（记梦、牌面）允许一层柔光与月亮/星点元素，其余保持素净。
- 底栏：4/5 栏等分，当前项暖白高亮 + 顶部细金线，其余 44% 透明度；中央记梦按钮做凸起圆形，作为主行动点。
- 塔罗页保留仪式感：星点、扇形发牌与抽牌动效，但控制在 3 秒内可交互，10.5 秒开场统一收敛并提供跳过。

## 字体与文字
Noto Sans SC 为主，标题中等字重（500–600），正文常规；中文标题字距 2rpx，英文小标签字距 4rpx 全大写式点缀。正文行高 1.6–1.8，解读类长文 46–52rpx 行高保证可读。

## 交互与适配
点击态统一为轻微压暗 + 缩放 0.98；页面进入用 240ms 淡入上移。所有关键操作有即时反馈（toast/按钮态），空态用月亮插画 + 一句温和文案 + 引导按钮。适配 rpx，底栏与状态栏预留安全区，横滑区域提供渐隐边缘提示。

### SubAgent
- **code-explorer**
  - Purpose: 全量盘点 7 个页面 wxss 中的硬编码色值、重复类定义（`.status-safe`/`.nav`/`.back`/`.nav-title`/`.nav-space`/`.primary-button`/`.secondary-button`/`.mood`）与尺寸写法差异，形成可核对的「旧值 → token」映射表
  - Expected outcome: 输出按页面分组的硬编码清单、重复定义清单与冲突类清单（含 `.mood` 语义冲突），作为 `app.wxss` token 设计与逐页替换的唯一依据，保证改造无遗漏、无视觉漂移
