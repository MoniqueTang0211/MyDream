const { square: squareService } = require("../../services/index")

Page({
  data: {
    profile: null,
    posts: [],
    missing: false
  },

  onLoad(options) {
    this.authorId = (options && options.authorId) || "me"
  },

  onShow() {
    this.refresh()
  },

  refresh() {
    const profile = squareService.authorProfile(this.authorId)
    if (!profile) {
      this.setData({ profile: null, posts: [], missing: true })
      return
    }

    this.setData({
      profile,
      posts: squareService.authorPosts(this.authorId),
      missing: false
    })
  },

  toggleFollow() {
    const result = squareService.toggleFollow(this.authorId)
    if (!result.ok) {
      wx.showToast({ title: result.message, icon: "none" })
      return
    }

    wx.showToast({
      title: result.following ? "已关注" : "已取消关注",
      icon: "none"
    })
    this.refresh()
  },

  openMessage() {
    if (!this.data.profile || this.data.profile.isMine) return
    wx.navigateTo({
      url: `/pages/square/square?authorId=${encodeURIComponent(this.authorId)}&message=1`
    })
  },

  openPublish() {
    wx.navigateTo({ url: "/pages/square/square?publish=1" })
  },

  openPost(event) {
    const id = event.currentTarget.dataset.id
    const post = this.data.posts.find((item) => item.id === id)
    if (!post) return

    if (post.visibility === "private") {
      wx.showToast({ title: "私密梦境只在主页展示", icon: "none" })
      return
    }
    if (post.reviewStatus === "rejected") {
      wx.showToast({ title: "该梦未通过审核", icon: "none" })
      return
    }

    wx.navigateTo({
      url: `/pages/square/square?postId=${encodeURIComponent(id)}`
    })
  },

  goSquare() {
    wx.navigateTo({ url: "/pages/square/square" })
  },

  goBack() {
    wx.navigateBack({ fail: () => wx.reLaunch({ url: "/pages/square/square" }) })
  }
})