const samples = require("../../data/square-samples")
const copy = require("../../config/copy")

Page({
  data: {
    copy,
    samples: samples.slice(),
    sort: "latest",
    sorts: [
      { id: "latest", label: "最新" },
      { id: "liked", label: "共鸣最多" }
    ]
  },

  onLoad() {
    this.applySort("latest")
  },

  switchSort(event) {
    const sort = event.currentTarget.dataset.id
    this.applySort(sort)
  },

  applySort(sort) {
    const list = samples.slice()
    if (sort === "liked") list.sort((a, b) => b.likes - a.likes)
    this.setData({ sort, samples: list })
  },

  openSample() {
    wx.showToast({ title: "示例内容暂不可打开", icon: "none" })
  },

  goBack() {
    wx.navigateBack({ fail: () => wx.reLaunch({ url: "/pages/home/home" }) })
  }
})
