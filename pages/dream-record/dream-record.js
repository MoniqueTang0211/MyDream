const { dream: dreamService } = require("../../services/index")
const copy = require("../../config/copy")

Page({
  data: {
    copy,
    title: "",
    content: "",
    mood: "平静",
    moods: ["平静", "喜悦", "困惑", "焦虑", "恐惧"]
  },

  setTitle(event) {
    this.setData({ title: event.detail.value })
  },

  setContent(event) {
    this.setData({ content: event.detail.value })
  },

  setMood(event) {
    this.setData({ mood: event.currentTarget.dataset.mood })
  },

  saveDream() {
    const content = this.data.content.trim()
    if (!content) {
      wx.showToast({ title: "先写下一点梦境片段", icon: "none" })
      return
    }

    const dream = dreamService.create({
      title: this.data.title,
      content,
      mood: this.data.mood
    })

    // 用 redirectTo 替换记录页，返回即回到上一级，避免重复提交同一段梦
    wx.redirectTo({ url: `/pages/dream-result/dream-result?id=${dream.id}` })
  },

  goBack() {
    wx.navigateBack({ fail: () => wx.reLaunch({ url: "/pages/home/home" }) })
  }
})
