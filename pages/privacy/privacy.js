const { data: dataService } = require("../../services/index")
const copy = require("../../config/copy")

Page({
  data: {
    copy
  },

  clearData() {
    wx.showModal({
      title: "清除本地数据",
      content: "将删除本机保存的梦境、抽牌记录、梦境卡配额、闹钟设置，以及广场发布、关注与私信记录，删除后无法恢复。",
      confirmText: "清除",
      confirmColor: "#D98E8E",
      success: (result) => {
        if (!result.confirm) return
        dataService.clearLocal()
        wx.showToast({ title: "已清除本地数据", icon: "success" })
      }
    })
  },

  goBack() {
    wx.navigateBack({ fail: () => wx.reLaunch({ url: "/pages/home/home" }) })
  }
})
