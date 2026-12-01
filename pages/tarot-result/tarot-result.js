const { tarot: tarotService } = require("../../services/index")
const copy = require("../../config/copy")

Page({
  data: {
    copy,
    reading: null,
    hasReading: false
  },

  onLoad(options) {
    const raw = options && options.id ? tarotService.get(options.id) : null
    this.setData({
      reading: raw ? tarotService.detail(raw) : null,
      hasReading: !!raw
    })
  },

  /** 图片加载失败时清空该张的 image，回退到符号展示 */
  onCardImageError(event) {
    const index = Number(event.currentTarget.dataset.index)
    const cards = (this.data.reading && this.data.reading.cards) || []
    if (!cards[index]) return
    this.setData({
      [`reading.cards[${index}].image`]: ""
    })
  },

  drawAgain() {
    wx.navigateBack({
      fail: () => wx.reLaunch({ url: "/pages/tarot/tarot" })
    })
  },

  goHome() {
    wx.reLaunch({ url: "/pages/home/home" })
  }
})
