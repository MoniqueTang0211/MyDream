/**
 * 塔罗服务：牌阵定义、随机抽牌、结果落库。
 * 牌义来自 knowledge/tarot-cards.js，全部为开放描述式文案。
 */
const cards = require("../knowledge/tarot-cards")
const copy = require("../config/copy")
const adapter = require("../adapters/local.adapter")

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

/** 发牌：只决定本次可能抽到的牌，不落库 */
function deal(spreadId) {
  const spread = getSpread(spreadId)
  return shuffle(cards)
    .slice(0, spread.cards)
    .map((card, index) => ({
      cardId: card.id,
      position: index,
      positionLabel: spread.positions[index] || `第 ${index + 1} 张`
    }))
}

function getCard(cardId) {
  return CARD_MAP[cardId] || null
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

/** 保存一次抽牌结果，返回可直接进入结果页的 reading */
function save(input) {
  const source = input || {}
  const spread = getSpread(source.spreadId)
  const cardIds = Array.isArray(source.cardIds) ? source.cardIds.slice(0, spread.cards) : []

  const selectedCards = cardIds.map((cardId, index) => ({
    cardId,
    position: index,
    positionLabel: spread.positions[index] || `第 ${index + 1} 张`
  }))

  const reading = {
    id: `reading_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    spreadId: spread.id,
    cards: selectedCards,
    summary: buildSummary(spread, selectedCards),
    createdAt: Date.now()
  }

  adapter.writeReadings([reading].concat(adapter.readReadings()))
  return reading
}

function get(id) {
  if (!id) return null
  return adapter.readReadings().find((item) => String(item.id) === String(id)) || null
}

/** 把 reading 展开成页面需要的牌面信息 */
function detail(reading) {
  if (!reading) return null
  const spread = getSpread(reading.spreadId)
  return {
    id: reading.id,
    spreadId: reading.spreadId,
    spreadName: spread.name,
    createdAt: reading.createdAt,
    summary: reading.summary,
    cards: reading.cards.map((item) => {
      const card = getCard(item.cardId)
      return Object.assign({}, item, card ? {
        number: card.number,
        name: card.name,
        symbol: card.symbol,
        keywords: card.keywords,
        light: card.light,
        shadow: card.shadow
      } : {
        name: "未知牌面",
        symbol: "◇",
        keywords: [],
        light: "",
        shadow: ""
      })
    })
  }
}

module.exports = {
  SPREADS,
  deal,
  save,
  get,
  detail,
  getCard
}
