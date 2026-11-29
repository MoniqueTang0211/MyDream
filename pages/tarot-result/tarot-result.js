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

  drawAgain() {
    wx.navigateBack({
      fail: () => wx.reLaunch({ url: "/pages/tarot/tarot" })
    })
  },

  goHome() {
    wx.reLaunch({ url: "/pages/home/home" })
  }
})
