const { dream: dreamService } = require("../../services/index")
const copy = require("../../config/copy")

Page({
  data: {
    copy,
    dreams: [],
    keyword: "",
    empty: false
  },

  onLoad(options) {
    this.setData({
      keyword: options && options.keyword ? decodeURIComponent(options.keyword) : ""
    })
  },

  onShow() {
    this.load()
  },

  load(keyword) {
    const activeKeyword = keyword === undefined ? this.data.keyword : keyword
    const dreams = dreamService.list({ keyword: activeKeyword })
    this.setData({
      dreams,
      keyword: activeKeyword,
      empty: dreams.length === 0
    })
  },

  clearKeyword() {
    this.load("")
  },

  openResult(event) {
    const id = event.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/dream-result/dream-result?id=${id}` })
  },

  openRecord() {
    wx.navigateTo({ url: "/pages/dream-record/dream-record" })
  },

  goBack() {
    wx.navigateBack({ fail: () => wx.reLaunch({ url: "/pages/home/home" }) })
  }
})
