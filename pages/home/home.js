const { dream: dreamService } = require("../../services/index")
const copy = require("../../config/copy")

Page({
  data: {
    copy,
    recentDreams: [],
    hasDreams: false,
    ranges: [
      { id: "week", label: "本周" },
      { id: "month", label: "本月" },
      { id: "all", label: "全部" }
    ],
    range: "week",
    keywordTabs: [
      { id: "scene", name: "意境" },
      { id: "object", name: "物品" },
      { id: "person", name: "人" }
    ],
    activeType: "scene",
    keywordList: []
  },

  onShow() {
    this.refresh()
  },

  refresh() {
    const dreams = dreamService.list()
    this.setData({
      recentDreams: dreams.slice(0, 5),
      hasDreams: dreams.length > 0
    })
    this.loadKeywords(this.data.range, this.data.activeType)
  },

  loadKeywords(range, type) {
    const stats = dreamService.statsByType(range, 5)
    this.setData({
      keywordList: stats[type] || []
    })
  },

  switchRange(event) {
    const range = event.currentTarget.dataset.id
    this.setData({ range })
    this.loadKeywords(range, this.data.activeType)
  },

  switchKeywordType(event) {
    const activeType = event.currentTarget.dataset.id
    this.setData({ activeType })
    this.loadKeywords(this.data.range, activeType)
  },

  openArchiveByKeyword(event) {
    const word = event.currentTarget.dataset.word
    wx.navigateTo({ url: `/pages/archive/archive?keyword=${encodeURIComponent(word)}` })
  },

  openRecord() {
    wx.navigateTo({ url: "/pages/dream-record/dream-record" })
  },

  openResult(event) {
    const id = event.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/dream-result/dream-result?id=${id}` })
  },

  openArchive() {
    wx.navigateTo({ url: "/pages/archive/archive" })
  },

  openTarot() {
    wx.navigateTo({ url: "/pages/tarot/tarot" })
  },

  openAlarm() {
    wx.navigateTo({ url: "/pages/alarm/alarm" })
  },

  openSleep() {
    wx.navigateTo({ url: "/pages/sleep/sleep" })
  },

  openSquare() {
    wx.navigateTo({ url: "/pages/square/square" })
  },

  openProfile() {
    wx.navigateTo({ url: "/pages/profile/profile" })
  }
})
