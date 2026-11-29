Page({
  openArchive() {
    wx.navigateTo({ url: "/pages/archive/archive" })
  },

  openSquare() {
    wx.navigateTo({ url: "/pages/square/square" })
  },

  openPrivacy() {
    wx.navigateTo({ url: "/pages/privacy/privacy" })
  },

  showAbout() {
    wx.showModal({
      title: "关于梦境档案馆",
      content: "版本 0.1 · 本地原型\n所有梦境仅保存在本机，未接入账号、云同步与 AI。",
      showCancel: false,
      confirmText: "知道了"
    })
  },

  goBack() {
    wx.navigateBack({ fail: () => wx.reLaunch({ url: "/pages/home/home" }) })
  }
})
