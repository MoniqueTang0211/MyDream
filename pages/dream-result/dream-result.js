const { dream: dreamService } = require("../../services/index")
const copy = require("../../config/copy")

Page({
  data: {
    copy,
    dream: null,
    hasDream: false
  },

  onLoad(options) {
    // 只按 id 读取：入口都带 id，缺 id 时展示空态而不是猜测最近一条
    const dream = options && options.id ? dreamService.ensureReading(options.id) : null

    this.setData({
      dream,
      hasDream: !!dream
    })
  },

  openCard() {
    if (!this.data.dream) return
    wx.navigateTo({ url: `/pages/dream-card/dream-card?id=${this.data.dream.id}` })
  },

  recordAgain() {
    wx.redirectTo({ url: "/pages/dream-record/dream-record" })
  },

  goHome() {
    wx.reLaunch({ url: "/pages/home/home" })
  }
})
