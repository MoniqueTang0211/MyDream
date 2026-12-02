/**
 * 塔罗服务：牌阵定义、随机抽牌、分层解读、结果落库。
 * 牌义来自 knowledge/tarot-cards.js（事实层，不随问法变化）
 * 问法视角来自 knowledge/tarot-topics.js（连接句）+ tarot-angles.js（卡片侧面）
 * 全部文案为开放描述式，不做断言。
 */
const cards = require("../knowledge/tarot-cards")
const angles = require("../knowledge/tarot-angles")
const topicLib = require("../knowledge/tarot-topics")
const tarotImages = require("../knowledge/tarot-images")
const copy = require("../config/copy")
const features = require("../config/features")
const adapter = require("../adapters/local.adapter")

// 模板/契约版本：AI 阶段改动结构时递增，便于重跑与回滚
const READING_VERSION = 1

const CARD_MAP = {}
cards.forEach((card) => {
  CARD_MAP[card.id] = card
})

const SPREADS = [
  {
    id: "one",
    name: copy.tarot.spreadOne,
    desc: copy.tarot.spreadOneDesc,
    cards: 1,
    positions: ["此刻"]
  },
  {
    id: "three",
    name: copy.tarot.spreadThree,
    desc: copy.tarot.spreadThreeDesc,
    cards: 3,
    positions: ["看见", "需要", "可以尝试"]
  }
]

function getSpread(spreadId) {
  return SPREADS.find((item) => item.id === spreadId) || SPREADS[0]
}

function getTopic(topicId) {
  return topicLib.getTopic(topicId)
}

function shuffle(list) {
  const result = list.slice()
  for (let index = result.length - 1; index > 0; index--) {
    const random = Math.floor(Math.random() * (index + 1))
    const temp = result[index]
    result[index] = result[random]
    result[random] = temp
  }
  return result
}

/**
 * 是否逆位：开关关闭时恒为 false。
 * 开启后仍需补牌义与页面倒转样式，否则展示与文案会不一致。
 */
function resolveReversed() {
  if (!features.tarotReversed) return false
  return Math.random() < 0.5
}

/** 发牌：只决定本次可能抽到的牌，不落库 */
function deal(spreadId) {
  const spread = getSpread(spreadId)
  return shuffle(cards)
    .slice(0, spread.cards)
    .map((card, index) => ({
      cardId: card.id,
      position: index,
      positionLabel: spread.positions[index] || `第 ${index + 1} 张`,
      reversed: resolveReversed()
    }))
}

/**
 * 整副牌：抽牌页要把全部牌面扇形铺开，让用户自己挑。
 * 只暴露 id，不把牌义带到页面数据里。
 */
function deck() {
  return shuffle(cards).map((card) => ({ cardId: card.id }))
}

function getCard(cardId) {
  return CARD_MAP[cardId] || null
}

/** 取牌义：逆位分支已就绪，牌库补齐 meanings 后自动生效 */
function getMeaning(card, reversed) {
  const reversedMeaning = card.meanings && card.meanings.reversed
  if (reversed && reversedMeaning) {
    return {
      keywords: reversedMeaning.keywords || card.keywords,
      light: reversedMeaning.light || card.light,
      shadow: reversedMeaning.shadow || card.shadow
    }
  }
  return {
    keywords: card.keywords,
    light: card.light,
    shadow: card.shadow
  }
}

function buildSummary(spread, selectedCards) {
  const names = selectedCards
    .map((item) => (CARD_MAP[item.cardId] ? CARD_MAP[item.cardId].name : ""))
    .filter(Boolean)
  const keywords = []
  selectedCards.forEach((item) => {
    const card = CARD_MAP[item.cardId]
    if (!card) return
    card.keywords.forEach((word) => {
      if (keywords.indexOf(word) < 0) keywords.push(word)
    })
  })

  return `这次抽到「${names.join("」「")}」。这些意象围绕 ${keywords.slice(0, 4).join("、")} 展开，先看看哪一句最贴近你此刻的状态，不必急着得出结论。`
}

/**
 * 分层解读（纯函数：同输入必然同输出）
 * 便于单张牌阵离线固化，也让 AI 阶段的缓存键有稳定口径。
 * 返回结构与未来 AI 版本一致：
 *   lead / cards[{ positionLabel, cardId, name, keywords, text, caution }] / closing
 * 其中 text 与 closing 属表达层（AI 阶段由模型改写），
 * name / keywords / caution 属事实层，始终由知识库提供。
 */
function interpret(spread, selectedCards, topicId) {
  const topic = getTopic(topicId)
  const multi = spread.cards > 1

  const cardsOut = selectedCards.map((item) => {
    const card = getCard(item.cardId)
    if (!card) {
      return {
        positionLabel: item.positionLabel,
        cardId: item.cardId,
        name: "未知牌面",
        keywords: [],
        reversed: !!item.reversed,
        text: "",
        caution: ""
      }
    }

    const meaning = getMeaning(card, item.reversed)
    const hint = topic.hints[item.positionLabel] || ""
    const cardAngles = angles[card.id] || {}
    // 视角表按正位撰写，逆位时套用会出现「关键词说冲动、正文说轻盈」的矛盾，
    // 因此逆位直接使用 meanings.reversed.light，只有正位才取问法视角。
    const angle = item.reversed ? meaning.light : (cardAngles[topic.id] || meaning.light)

    return {
      positionLabel: item.positionLabel,
      cardId: card.id,
      name: card.name,
      keywords: meaning.keywords.slice(0, 3),
      reversed: !!item.reversed,
      text: `${hint}${angle}`,
      caution: meaning.shadow
    }
  })

  const lead = multi
    ? `${topic.lead}三张牌按「${spread.positions.join(" / ")}」排开，不必把它当成三段结论。`
    : topic.lead

  const words = []
  cardsOut.forEach((item) => {
    item.keywords.forEach((word) => {
      if (words.indexOf(word) < 0) words.push(word)
    })
  })
  const wordLine = words.length
    ? `这次浮现的词是${words.slice(0, 3).map((word) => `「${word}」`).join("")}。`
    : ""

  return {
    lead,
    cards: cardsOut,
    closing: `${wordLine}${topic.closing}`
  }
}

/** 缓存/预生成键：AI 阶段的服务端缓存与离线固化共用同一口径 */
function makeReadingKey(spreadId, topicId, cardIds) {
  return `${spreadId}:${topicId || "none"}:${cardIds.join("+")}`
}

/** 保存一次抽牌结果，返回可直接进入结果页的 reading */
function save(input) {
  const source = input || {}
  const spread = getSpread(source.spreadId)
  const cardIds = Array.isArray(source.cardIds) ? source.cardIds.slice(0, spread.cards) : []
  const topic = getTopic(source.topic)
  const now = Date.now()

  const selectedCards = cardIds.map((cardId, index) => ({
    cardId,
    position: index,
    positionLabel: spread.positions[index] || `第 ${index + 1} 张`,
    reversed: resolveReversed()
  }))

  const reading = {
    id: `reading_${now}_${Math.random().toString(36).slice(2, 6)}`,
    spreadId: spread.id,
    topic: topic.id,
    cards: selectedCards,
    summary: buildSummary(spread, selectedCards),
    reading: interpret(spread, selectedCards, topic.id),
    // AI 阶段只改这一处与 reading：成功则写 ai，失败保持 local
    readingSource: "local",
    readingVersion: READING_VERSION,
    readingKey: makeReadingKey(spread.id, topic.id, cardIds),
    readingAt: now,
    createdAt: now
  }

  adapter.writeReadings([reading].concat(adapter.readReadings()))
  return reading
}

function get(id) {
  if (!id) return null
  return adapter.readReadings().find((item) => String(item.id) === String(id)) || null
}

/**
 * 补逆位标记：旧版本写入的分层解读没有 reversed 字段，
 * 展示时按 reading.cards 的同一索引补齐，避免历史记录缺角标。
 */
function withReversed(interpretation, readingCards) {
  if (!interpretation) return interpretation
  const source = (readingCards || []).slice()
  return Object.assign({}, interpretation, {
    cards: (interpretation.cards || []).map((item, index) =>
      Object.assign({}, item, {
        reversed:
          item.reversed === undefined
            ? !!(source[index] && source[index].reversed)
            : !!item.reversed
      })
    )
  })
}

/** 把 reading 展开成页面需要的牌面信息 */
function detail(reading) {
  if (!reading) return null

  const spread = getSpread(reading.spreadId)
  const topic = getTopic(reading.topic)

  const cardsOut = reading.cards.map((item) => {
    const card = getCard(item.cardId)
    if (!card) {
      return Object.assign({}, item, {
        name: "未知牌面",
        symbol: "◇",
        keywords: [],
        light: "",
        shadow: ""
      })
    }
    const meaning = getMeaning(card, item.reversed)
    return Object.assign({}, item, {
      reversed: !!item.reversed,
      number: card.number,
      name: card.name,
      // symbol 只在图片缺失/加载失败时出现，新牌库可以不填
      symbol: card.symbol || "◇",
      // 未配置云存储时为空串，页面回退到符号展示；image 字段可覆盖默认命名
      image: tarotImages.getImage(card.image || card.id),
      keywords: meaning.keywords,
      light: meaning.light,
      shadow: meaning.shadow
    })
  })

  return {
    id: reading.id,
    spreadId: reading.spreadId,
    spreadName: spread.name,
    topic: topic.id,
    // 「随心测」的 id 为空串，仍要把名字带到结果页，方便看出这次用的是哪种问法
    topicName: topic.name,
    createdAt: reading.createdAt,
    summary: reading.summary,
    // 老数据没有分层解读时按需生成，仅用于展示，不回写存储
    interpretation: withReversed(
      reading.reading || interpret(spread, reading.cards, reading.topic),
      reading.cards
    ),
    readingSource: reading.readingSource || "local",
    cards: cardsOut
  }
}

module.exports = {
  SPREADS,
  TOPICS: topicLib.TOPICS,
  READING_VERSION,
  deal,
  deck,
  save,
  get,
  detail,
  interpret,
  getCard,
  makeReadingKey
}
