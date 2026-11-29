/**
 * 22 张大阿卡纳（娱乐化命名，全部为开放描述式文案）
 * 供 tarot.service 抽牌与 tarot-result 渲染使用。
 * 字段：
 *  - light：牌面倾向，描述"常常关联"而非断言
 *  - shadow：需要留意的部分（不做恐吓）
 *  - keywords：3 个词，用于结果页标签
 */
module.exports = [
  {
    id: "fool",
    number: "0",
    name: "愚者",
    symbol: "◇",
    keywords: ["开始", "好奇", "轻盈"],
    light: "像刚迈出第一步的人，行李不多，路却很长。此刻也许适合允许自己不够准备好。",
    shadow: "轻盈不等于没有方向，出发前可以只确认一件小事：这一步是不是自己真想走的。"
  },
  {
    id: "magician",
    number: "I",
    name: "术士",
    symbol: "✦",
    keywords: ["行动", "表达", "创造"],
    light: "手边已经有一些可以用的东西，也许不必等更多条件，先做一个小版本。",
    shadow: "把想法说清楚，比把话说漂亮更重要。"
  },
  {
    id: "high-priestess",
    number: "II",
    name: "女祭司",
    symbol: "☾",
    keywords: ["直觉", "安静", "内在"],
    light: "答案可能已经在心里，只是还没被听见。给自己一段不被打扰的时间。",
    shadow: "安静太久也会变成回避，必要时把感受说给信任的人听。"
  },
  {
    id: "empress",
    number: "III",
    name: "皇后",
    symbol: "❀",
    keywords: ["滋养", "丰盛", "照顾"],
    light: "先照顾好自己的身体与情绪，再去处理需要你的人和事。",
    shadow: "照顾别人之前，留意自己是不是已经透支。"
  },
  {
    id: "emperor",
    number: "IV",
    name: "皇帝",
    symbol: "♜",
    keywords: ["秩序", "边界", "稳定"],
    light: "给混乱的部分定一个简单规则，哪怕只是今天先做一件固定的小事。",
    shadow: "规则是为了让人安心，不是为了把感受关在门外。"
  },
  {
    id: "hierophant",
    number: "V",
    name: "导师",
    symbol: "⌂",
    keywords: ["学习", "传统", "规则"],
    light: "有些经验值得参考，找一个走过这条路的人聊聊，可能会省下一些力气。",
    shadow: "参考不等于照搬，你的处境仍然需要自己的判断。"
  },
  {
    id: "lovers",
    number: "VI",
    name: "恋人",
    symbol: "∞",
    keywords: ["选择", "连接", "诚实"],
    light: "这张牌常常关联真心的选择，也许可以先问自己：我真正想要的是哪一边。",
    shadow: "关系里的诚实，也包括对自己诚实。"
  },
  {
    id: "chariot",
    number: "VII",
    name: "战车",
    symbol: "✧",
    keywords: ["方向", "前进", "掌控"],
    light: "把注意力收回到可以掌控的部分，一次只推进一件事。",
    shadow: "速度不是唯一指标，方向错了，越快越累。"
  },
  {
    id: "strength",
    number: "VIII",
    name: "力量",
    symbol: "◎",
    keywords: ["勇气", "耐心", "温柔"],
    light: "真正的力量可能不是硬撑，而是允许自己慢一点，仍然继续。",
    shadow: "不必把所有情绪都压下去，它们也需要出口。"
  },
  {
    id: "hermit",
    number: "IX",
    name: "隐者",
    symbol: "☼",
    keywords: ["独处", "整理", "内在"],
    light: "减少一点外界的噪音，答案会更清楚地从自己心里浮现。",
    shadow: "独处是整理，不是消失；需要连接时记得回来。"
  },
  {
    id: "wheel",
    number: "X",
    name: "轮转",
    symbol: "◐",
    keywords: ["变化", "循环", "时机"],
    light: "有些阶段正在结束，有些正在开始。此刻能做的，也许只是接受变化本身。",
    shadow: "不必把一切变化都归因于运气，你仍然有可以选择的动作。"
  },
  {
    id: "justice",
    number: "XI",
    name: "天平",
    symbol: "⚖",
    keywords: ["平衡", "公平", "判断"],
    light: "把事实和情绪分开看，答案会更清楚一些。",
    shadow: "对自己也使用同一套标准，别只对别人公平。"
  },
  {
    id: "hanged-man",
    number: "XII",
    name: "倒悬者",
    symbol: "⌬",
    keywords: ["暂停", "换视角", "等待"],
    light: "暂时停下来不是退步，换个角度，可能会看到之前忽略的部分。",
    shadow: "等待需要期限，别让暂停变成无限期的搁置。"
  },
  {
    id: "death",
    number: "XIII",
    name: "转化",
    symbol: "✦",
    keywords: ["结束", "放手", "更新"],
    light: "某个阶段也许正在收尾。结束不是失败，是给新的部分腾出位置。",
    shadow: "放手需要时间，不必逼自己立刻释怀。"
  },
  {
    id: "temperance",
    number: "XIV",
    name: "调和",
    symbol: "◑",
    keywords: ["节奏", "平衡", "疗愈"],
    light: "把生活的比例调一调：多一点休息，少一点消耗。",
    shadow: "平衡不是平均分配，而是此刻真正需要什么。"
  },
  {
    id: "devil",
    number: "XV",
    name: "束缚",
    symbol: "♾",
    keywords: ["习惯", "依赖", "界限"],
    light: "有些反复出现的模式，也许值得被看见，而不是继续自动运行。",
    shadow: "看见束缚本身，就是松动的开始；不必一次挣脱全部。"
  },
  {
    id: "tower",
    number: "XVI",
    name: "断裂",
    symbol: "⌁",
    keywords: ["突变", "松动", "重建"],
    light: "原本稳定的东西出现了裂缝，短期会不舒服，但也让新的结构有机会出现。",
    shadow: "先照顾情绪，再处理问题，顺序反了会更累。"
  },
  {
    id: "star",
    number: "XVII",
    name: "星星",
    symbol: "✧",
    keywords: ["希望", "安静", "信任"],
    light: "不必急着证明什么。给自己留一点安静的空间，慢慢来也可以。",
    shadow: "希望不是空等，做一件很小的、朝前的动作。"
  },
  {
    id: "moon",
    number: "XVIII",
    name: "月亮",
    symbol: "☾",
    keywords: ["模糊", "直觉", "潜意识"],
    light: "看不清并不等于危险，先感受情绪与直觉传来的线索。",
    shadow: "在信息不足时，尽量避免做不可逆的决定。"
  },
  {
    id: "sun",
    number: "XIX",
    name: "太阳",
    symbol: "☀",
    keywords: ["清晰", "生命力", "敞开"],
    light: "把心里真正的想法说出来，也做一件让自己轻快的小事。",
    shadow: "明亮的时候也允许自己有阴影，不必一直保持状态。"
  },
  {
    id: "judgement",
    number: "XX",
    name: "觉醒",
    symbol: "✧",
    keywords: ["回顾", "决定", "出发"],
    light: "回头看一段经历，也许能看到当时没看懂的部分。",
    shadow: "复盘是为了往前走，不是为了反复责怪自己。"
  },
  {
    id: "world",
    number: "XXI",
    name: "世界",
    symbol: "○",
    keywords: ["完成", "整合", "循环"],
    light: "一个阶段正在收束，把走过的路整理一下，再决定下一步。",
    shadow: "完成不必完美，告一段落也算数。"
  }
]
