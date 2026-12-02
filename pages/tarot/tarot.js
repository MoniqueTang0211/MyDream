const { tarot: tarotService } = require("../../services/index")
const copy = require("../../config/copy")

const CONNECT_DURATION = 5200
const SPREAD_SELECT_DELAY = 420
const NAVIGATE_DELAY = 260
const PARTICLE_DIRECTIONS = 8

// 抽牌页把整副牌铺开，参数集中在这里便于调扇形弧度
const FAN_MAX_ANGLE = 80
const FAN_CARD_WIDTH = 130
const FAN_CARD_HEIGHT = 230
const FAN_CARD_BOTTOM = 56
const FAN_CARD_ORIGIN = "center 190%"
const FAN_DELAY_STEP = 0.028

// 牌阵卡片里的牌面预览：一张单卡，三张微扇形
const PREVIEW_ANGLES = {
  1: [0],
  3: [-20, 0, 20]
}

function withPreview(spreads) {
  return spreads.map((spread) => {
    const angles = PREVIEW_ANGLES[spread.cards] || PREVIEW_ANGLES[1]
    return Object.assign({}, spread, {
      preview: angles.map((rotate, index) => ({ id: index, rotate }))
    })
  })
}

function createStars(count) {
  return Array.from({ length: count }).map((_, index) => ({
    id: index,
    size: Number((2 + Math.random() * 4).toFixed(1)),
    left: Number((Math.random() * 100).toFixed(2)),
    top: Number((Math.random() * 100).toFixed(2)),
    opacity: Number((0.18 + Math.random() * 0.62).toFixed(2)),
    delay: Number((Math.random() * 4).toFixed(2)),
    gold: Math.random() > 0.72,
    animated: index % 3 === 0
  }))
}

function createBurstParticles(count) {
  return Array.from({ length: count }).map((_, index) => ({
    id: index,
    dir: index % PARTICLE_DIRECTIONS,
    delay: Number((Math.random() * 0.35).toFixed(2)),
    size: Number((4 + Math.random() * 5).toFixed(1)),
    gold: Math.random() > 0.3
  }))
}

function createInflowParticles(count) {
  return Array.from({ length: count }).map((_, index) => ({
    id: index,
    dir: index % PARTICLE_DIRECTIONS,
    delay: Number((Math.random() * 0.8).toFixed(2)),
    size: Number((4 + Math.random() * 4).toFixed(1)),
    pink: Math.random() > 0.4
  }))
}

Page({
  data: {
    copy,
    state: "initial",
    activeSpread: "",
    selectedSpread: "",
    topic: "",
    topics: tarotService.TOPICS,
    spreads: withPreview(tarotService.SPREADS),
    stars: [],
    burstParticles: [],
    inflowParticles: [],
    fanCards: [],
    requiredCount: 1,
    selectedCount: 0
  },

  onLoad() {
    this._selectedCardIds = []
    this.setData({
      stars: createStars(28),
      burstParticles: createBurstParticles(45),
      inflowParticles: createInflowParticles(32)
    })
  },

  onShow() {
    this._navigating = false
    this._selectedCardIds = []

    if (this.data.state === "fanOut" && this.data.fanCards.length) {
      const fanCards = this.data.fanCards.map((card) => Object.assign({}, card, { selected: false }))
      this.setData({ fanCards, selectedCount: 0 })
    }
  },

  onUnload() {
    this.clearTimers()
  },

  clearTimers() {
    clearTimeout(this._connectTimer)
    clearTimeout(this._spreadTimer)
    clearTimeout(this._navTimer)
    this._connectTimer = null
    this._spreadTimer = null
    this._navTimer = null
  },

  onConnect() {
    if (this.data.state !== "initial") return
    clearTimeout(this._connectTimer)
    this.setData({ state: "connecting" })
    this._connectTimer = setTimeout(() => {
      this._connectTimer = null
      this.setData({ state: "spread" })
    }, CONNECT_DURATION)
  },

  onSkipConnect() {
    if (this.data.state !== "connecting") return
    clearTimeout(this._connectTimer)
    this._connectTimer = null
    this.setData({ state: "spread" })
  },

  onSelectTopic(event) {
    this.setData({ topic: event.currentTarget.dataset.id || "" })
  },

  onSelectSpread(event) {
    if (this.data.state !== "spread" || this._spreadTimer) return
    const spreadId = event.currentTarget.dataset.id
    this.setData({ activeSpread: spreadId })

    this._spreadTimer = setTimeout(() => {
      this._spreadTimer = null
      const spread = tarotService.SPREADS.find((item) => item.id === spreadId)
      this.setData({
        state: "fanOut",
        selectedSpread: spreadId,
        requiredCount: spread ? spread.cards : 1,
        selectedCount: 0,
        fanCards: this.buildFanCards(spreadId)
      })
    }, SPREAD_SELECT_DELAY)
  },

  /** 抽牌页铺开整副牌，扇形弧度由牌数均分 */
  buildFanCards(spreadId) {
    const dealt = tarotService.deck()
    const total = dealt.length
    const step = total > 1 ? FAN_MAX_ANGLE / (total - 1) : 0

    return dealt.map((item, index) => ({
      id: `${spreadId}-${index}`,
      cardId: item.cardId,
      selected: false,
      rotate: Number((-FAN_MAX_ANGLE / 2 + step * index).toFixed(2)),
      origin: FAN_CARD_ORIGIN,
      width: FAN_CARD_WIDTH,
      height: FAN_CARD_HEIGHT,
      bottom: FAN_CARD_BOTTOM,
      delay: Number((index * FAN_DELAY_STEP).toFixed(3)),
      zIndex: index + 1
    }))
  },

  onCardTap(event) {
    if (this._navigating || this.data.state !== "fanOut") return
    const index = Number(event.currentTarget.dataset.index)
    const fanCards = this.data.fanCards.slice()
    if (!fanCards[index] || fanCards[index].selected) return

    fanCards[index] = Object.assign({}, fanCards[index], { selected: true })
    this._selectedCardIds.push(fanCards[index].cardId)

    const selectedCount = this._selectedCardIds.length
    this.setData({ fanCards, selectedCount })

    if (selectedCount < this.data.requiredCount) return

    this._navigating = true
    this._navTimer = setTimeout(() => {
      this._navTimer = null
      const reading = tarotService.save({
        spreadId: this.data.selectedSpread,
        cardIds: this._selectedCardIds.slice(),
        topic: this.data.topic
      })
      wx.navigateTo({
        url: `/pages/tarot-result/tarot-result?id=${reading.id}`,
        complete: () => {
          this._navigating = false
        }
      })
    }, NAVIGATE_DELAY)
  },

  goBack() {
    this.clearTimers()
    wx.navigateBack({
      fail: () => wx.reLaunch({ url: "/pages/home/home" })
    })
  }
})
