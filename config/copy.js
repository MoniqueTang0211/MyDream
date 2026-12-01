/**
 * 文案中枢：B = 保留塔罗字样（默认），A = 全面改为意象卡。
 * 切换方式：修改 config/features.js 的 copyPack，页面无需改动。
 * 任何解读类文案都必须是非预测性的。
 */
const { DISCLAIMER } = require("./compliance")
const { copyPack } = require("./features")

const shared = {
  brand: {
    archive: "Dream Archive",
    journal: "梦境日记"
  },
  home: {
    kicker: "今晚，你想带走什么梦？",
    greetHello: "你好，",
    greetName: "梦境旅人",
    recordCardTitle: "昨晚你梦见了什么？",
    recordNote: "记录片段，把梦留下来",
    recordCta: "开始记录梦境",
    recent: "最近梦境",
    viewAll: "查看全部",
    keywordTitle: "梦境关键词",
    squareTitle: "梦境广场",
    squareNote: "看看别人的梦",
    tabTarot: "塔罗"
  },
  dream: {
    recordNav: "记录梦境",
    titleLabel: "梦境标题",
    titlePlaceholder: "给今晚的梦起个名字",
    contentLabel: "梦境内容",
    contentPlaceholder: "醒来时还记得什么？人物、地点、声音、颜色……",
    moodLabel: "此刻的情绪",
    saveAndRead: "保存并回看",
    resultNav: "梦境回看",
    summaryLabel: "梦境片段",
    readingTitle: "梦境里的线索",
    themeLabel: "也许的主题",
    sourceLocal: "由本地知识库整理",
    cardCta: "生成梦境卡",
    recordAgain: "再记录一个梦",
    backHome: "回到首页",
    emptyNote: "还没有梦境记录，醒来后写下一句就好。",
    emptyCta: "记录第一个梦"
  },
  square: {
    title: "梦境广场",
    intro: "以下为示例内容，暂不开放发布、点赞与评论。",
    badge: "示例"
  },
  privacy: {
    title: "隐私与数据"
  },
  disclaimer: DISCLAIMER
}

const packs = {
  B: {
    home: {
      tarotTitle: "塔罗测测",
      tarotNote: "抽一张牌，看看此刻的自己",
      tabTarot: "塔罗"
    },
    tarot: {
      nav: "塔罗测测",
      headingInitial: "塔罗测测",
      headingSpread: "选择你的牌阵",
      headingFan: "触碰你感应到的牌",
      connect: "与宇宙建立连接",
      connecting: "正在与宇宙建立连接…",
      skip: "跳过连接",
      spreadOne: "一张",
      spreadOneDesc: "一个当下的提醒",
      spreadThree: "三张",
      spreadThreeDesc: "看见、需要、可以尝试",
      hintOne: "选择一张牌，查看这次的提醒",
      hintThree: "按顺序选择 3 张牌",
      resultNav: "塔罗结果",
      resultTitle: "这次抽到的牌",
      reversedTag: "逆位",
      again: "再抽一次",
      home: "返回首页",
      notice: "塔罗结果属于娱乐与自我探索。"
    }
  },
  A: {
    home: {
      tarotTitle: "今日意象",
      tarotNote: "抽一张意象卡，看看此刻的自己",
      tabTarot: "意象"
    },
    tarot: {
      nav: "今日意象",
      headingInitial: "今日意象",
      headingSpread: "选择抽取方式",
      headingFan: "触碰你感应到的意象",
      connect: "静一静，开始抽取",
      connecting: "正在安静下来…",
      skip: "跳过",
      spreadOne: "一张",
      spreadOneDesc: "一个当下的提醒",
      spreadThree: "三张",
      spreadThreeDesc: "看见、需要、可以尝试",
      hintOne: "选择一张意象卡，查看这次的提醒",
      hintThree: "按顺序选择 3 张意象卡",
      resultNav: "意象结果",
      resultTitle: "这次抽到的意象",
      reversedTag: "倒置",
      again: "再抽一次",
      home: "返回首页",
      notice: "意象卡属于娱乐与自我探索。"
    }
  }
}

// 两套包共用、不需要按 copyPack 分叉的塔罗文案
const tarotShared = {
  topicLabel: "这次想聊",
  closingTitle: "可以带走的一句",
  sourceLocal: "由本地知识库整理",
  sourceAi: "由 AI 辅助表达 · 仅供娱乐与自我探索"
}

const pack = packs[copyPack] || packs.B

module.exports = Object.assign({}, shared, {
  home: Object.assign({}, shared.home, pack.home),
  tarot: Object.assign({}, tarotShared, pack.tarot)
})
