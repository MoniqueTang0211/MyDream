const { square: squareService } = require("../../services/index")
const copy = require("../../config/copy")

const MOODS = ["平静", "喜悦", "困惑", "焦虑", "恐惧", "温柔"]

Page({
  data: {
    copy,
    posts: [],
    stats: { posts: 0, likes: 0, authors: 0, comments: 0 },
    sorts: [
      { id: "latest", label: "最新" },
      { id: "liked", label: "共鸣最多" },
      { id: "favorite", label: "收藏最多" }
    ],
    sort: "latest",
    moods: [{ id: "all", label: "全部" }].concat(
      MOODS.map((mood) => ({ id: mood, label: mood }))
    ),
    mood: "all",
    keyword: "",
    resultCount: 0,
    focusId: "",

    publishVisible: false,
    publishTitle: "",
    publishContent: "",
    publishLength: 0,
    publishMood: "平静",
    publishMoods: MOODS,
    publishAnonymous: true,

    commentVisible: false,
    commentPostId: "",
    commentPost: null,
    commentAnchor: "",
    commentDraft: "",

    messageVisible: false,
    messagePostId: "",
    messageAuthor: "",
    messagePostTitle: "",
    messageThread: [],
    messageCanSend: true,
    messageStatus: "",
    messageAnchor: "",
    messageDraft: ""
  },

  onLoad(options) {
    this.refresh()

    const query = options || {}
    if (query.postId) this.focusPost(query.postId)
    if (query.publish === "1") this.setData({ publishVisible: true })
    if (query.message === "1" && query.authorId) this.openMessageByAuthor(query.authorId)
  },

  onShow() {
    this.syncFollowStates()
  },

  onUnload() {
    if (this.searchTimer) clearTimeout(this.searchTimer)
    if (this.scrollTimer) clearTimeout(this.scrollTimer)
    if (this.focusTimer) clearTimeout(this.focusTimer)
  },

  /** 从旅人主页返回时同步关注状态，避免按钮显示过期 */
  syncFollowStates() {
    if (!this.data.posts.length) return
    const followed = squareService.followedAuthorIds()
    const posts = this.data.posts.map((post) =>
      Object.assign({}, post, { following: followed.indexOf(post.authorId) >= 0 })
    )
    this.setData({ posts })
  },

  /** 从旅人主页点进某条梦时，滚动并短暂高亮 */
  focusPost(postId) {
    const exists = this.data.posts.some((post) => post.id === postId)
    if (!exists) return

    this.setData({ focusId: postId })
    this.scrollTimer = setTimeout(() => {
      wx.pageScrollTo({
        selector: `.post-card-${postId}`,
        duration: 320,
        fail: () => {}
      })
    }, 80)
    this.focusTimer = setTimeout(() => this.setData({ focusId: "" }), 2800)
  },

  refresh() {
    const { sort, mood, keyword } = this.data
    const posts = squareService.list({ sort, mood, keyword })
    this.setData({
      posts,
      resultCount: posts.length,
      stats: squareService.stats()
    })
  },

  goBack() {
    wx.navigateBack({ fail: () => wx.reLaunch({ url: "/pages/home/home" }) })
  },

  noop() {},

  /* ---------- 筛选 ---------- */

  switchSort(event) {
    const sort = event.currentTarget.dataset.id
    if (sort === this.data.sort) return
    this.setData({ sort })
    this.refresh()
  },

  switchMood(event) {
    const mood = event.currentTarget.dataset.id
    if (mood === this.data.mood) return
    this.setData({ mood })
    this.refresh()
  },

  onSearchInput(event) {
    this.setData({ keyword: event.detail.value })
    if (this.searchTimer) clearTimeout(this.searchTimer)
    this.searchTimer = setTimeout(() => this.refresh(), 180)
  },

  clearSearch() {
    if (this.searchTimer) clearTimeout(this.searchTimer)
    this.setData({ keyword: "" })
    this.refresh()
  },

  toggleExpand(event) {
    const id = event.currentTarget.dataset.id
    const index = this.data.posts.findIndex((item) => item.id === id)
    if (index < 0) return
    this.setData({ [`posts[${index}].expanded`]: !this.data.posts[index].expanded })
  },

  /** 把服务返回的最新帖子同步到列表与评论面板，避免整页重排 */
  syncPost(post) {
    if (!post) return
    const index = this.data.posts.findIndex((item) => item.id === post.id)
    if (index < 0) return

    const patch = {}
    ;["likes", "liked", "favorites", "favorited", "shares", "comments", "commentCount", "long"].forEach(
      (key) => {
        if (post[key] !== undefined) patch[`posts[${index}].${key}`] = post[key]
      }
    )
    this.setData(patch)

    if (this.data.commentPostId === post.id) this.setData({ commentPost: post })
  },

  /* ---------- 收藏 / 点赞 / 转发 ---------- */

  toggleFavorite(event) {
    const post = squareService.toggleFavorite(event.currentTarget.dataset.id)
    if (!post) return
    this.syncPost(post)
  },

  toggleLike(event) {
    const post = squareService.toggleLike(event.currentTarget.dataset.id)
    if (!post) return
    this.syncPost(post)
  },

  /* ---------- 旅人主页 / 关注 ---------- */

  openAuthor(event) {
    const authorId = event.currentTarget.dataset.author
    if (!authorId) return
    wx.navigateTo({
      url: `/pages/square-profile/square-profile?authorId=${encodeURIComponent(authorId)}`
    })
  },

  toggleFollowAuthor(event) {
    const authorId = event.currentTarget.dataset.author
    const result = squareService.toggleFollow(authorId)
    if (!result.ok) {
      wx.showToast({ title: result.message, icon: "none" })
      return
    }

    const posts = this.data.posts.map((post) =>
      post.authorId === authorId
        ? Object.assign({}, post, { following: result.following })
        : post
    )
    this.setData({ posts })
    wx.showToast({
      title: result.following ? "已关注" : "已取消关注",
      icon: "none"
    })
  },

  onShareAppMessage(res) {
    let title = "梦境广场 · 来读一读别人的梦"
    const id = res && res.target && res.target.dataset ? res.target.dataset.id : ""

    if (id) {
      const post = squareService.markShare(id)
      if (post) {
        this.syncPost(post)
        title = post.title
          ? `一个梦：${post.title}`
          : `一个梦：${String(post.content || "").slice(0, 18)}`
      }
    }

    return { title, path: "/pages/square/square" }
  },

  /* ---------- 评论 ---------- */

  openComment(event) {
    const id = event.currentTarget.dataset.id
    const post = this.data.posts.find((item) => item.id === id)
    if (!post) return
    const comments = post.comments || []
    this.setData({
      commentVisible: true,
      commentPostId: id,
      commentPost: post,
      commentAnchor: comments.length ? `c-${comments[comments.length - 1].id}` : "",
      commentDraft: ""
    })
  },

  closeComment() {
    this.setData({ commentVisible: false })
  },

  onCommentInput(event) {
    this.setData({ commentDraft: event.detail.value })
  },

  sendComment() {
    const result = squareService.addComment(
      this.data.commentPostId,
      this.data.commentDraft
    )
    if (!result.ok) {
      wx.showToast({ title: result.message, icon: "none" })
      return
    }
    this.setData({ commentDraft: "", commentAnchor: `c-${result.commentId}` })
    this.syncPost(result.post)
  },

  /* ---------- 发布 ---------- */

  openPublish() {
    this.setData({ publishVisible: true })
  },

  closePublish() {
    this.setData({ publishVisible: false })
  },

  onPublishTitle(event) {
    this.setData({ publishTitle: event.detail.value })
  },

  onPublishContent(event) {
    const value = event.detail.value
    this.setData({ publishContent: value, publishLength: value.length })
  },

  selectPublishMood(event) {
    this.setData({ publishMood: event.currentTarget.dataset.mood })
  },

  toggleAnonymous() {
    this.setData({ publishAnonymous: !this.data.publishAnonymous })
  },

  submitPublish() {
    const result = squareService.create({
      title: this.data.publishTitle,
      content: this.data.publishContent,
      mood: this.data.publishMood,
      anonymous: this.data.publishAnonymous
    })

    if (!result.ok) {
      wx.showToast({ title: result.message, icon: "none" })
      return
    }

    this.setData({
      publishVisible: false,
      publishTitle: "",
      publishContent: "",
      publishLength: 0,
      publishMood: "平静",
      publishAnonymous: true,
      sort: "latest",
      mood: "all",
      keyword: ""
    })
    this.refresh()
    wx.showToast({ title: "梦已经留在广场", icon: "none" })
  },

  /* ---------- 私信 ---------- */

  openMessage(event) {
    this.openMessageById(event.currentTarget.dataset.id)
  },

  openMessageByAuthor(authorId) {
    const post = squareService
      .list({})
      .find((item) => item.authorId === authorId && !item.isMine)
    if (post) this.openMessageById(post.id)
  },

  openMessageById(postId) {
    const state = squareService.messageState(postId)
    if (!state.ok) {
      wx.showToast({ title: state.message, icon: "none" })
      return
    }

    const thread = state.thread
    this.setData({
      messageVisible: true,
      messagePostId: state.postId,
      messageAuthor: state.author,
      messagePostTitle: state.postTitle,
      messageThread: thread,
      messageCanSend: state.canSend,
      messageStatus: state.statusText,
      messageAnchor: thread.length ? `m-${thread[thread.length - 1].id}` : "",
      messageDraft: ""
    })
  },

  closeMessage() {
    this.setData({ messageVisible: false })
  },

  onMessageInput(event) {
    this.setData({ messageDraft: event.detail.value })
  },

  sendMessage() {
    const result = squareService.sendMessage({
      postId: this.data.messagePostId,
      content: this.data.messageDraft
    })

    if (!result.ok) {
      wx.showToast({ title: result.message, icon: "none" })
      return
    }

    const thread = result.state.thread
    this.setData({
      messageDraft: "",
      messageThread: thread,
      messageCanSend: result.state.canSend,
      messageStatus: result.state.statusText,
      messageAnchor: thread.length ? `m-${thread[thread.length - 1].id}` : ""
    })
  }
})