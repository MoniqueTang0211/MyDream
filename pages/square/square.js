const { square: squareService } = require("../../services/index")
const copy = require("../../config/copy")
const guard = require("../../utils/text-guard")

const MOODS = ["平静", "喜悦", "困惑", "焦虑", "恐惧", "温柔"]

const VISIBILITY_OPTIONS = [
  { id: "public", label: "公开", note: "所有旅人可见，会出现在梦境广场" },
  { id: "followers", label: "仅粉丝可见", note: "只有关注你的人能看到" },
  { id: "private", label: "私密", note: "所有人不可见，只保存在你的主页" }
]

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
    visibilityOptions: VISIBILITY_OPTIONS,
    publishVisibility: "public",
    publishVisibilityLabel: "公开",
    publishCheck: null,

    commentVisible: false,
    commentPostId: "",
    commentPost: null,
    commentAnchor: "",
    commentDraft: "",
    commentCheck: null,

    messageVisible: false,
    messagePostId: "",
    messageAuthor: "",
    messagePostTitle: "",
    messageThread: [],
    messageCanSend: true,
    messageStatus: "",
    messageAnchor: "",
    messageDraft: "",
    messageCheck: null
  },

  onLoad(options) {
    this.refresh()

    const query = options || {}
    if (query.postId) this.focusPost(query.postId)
    if (query.publish === "1") this.openPublish()
    if (query.message === "1" && query.authorId) this.openMessageByAuthor(query.authorId)
  },

  onShow() {
    this.syncFollowStates()
  },

  onUnload() {
    if (this.searchTimer) clearTimeout(this.searchTimer)
    if (this.scrollTimer) clearTimeout(this.scrollTimer)
    if (this.focusTimer) clearTimeout(this.focusTimer)
    if (this.reviewTimer) clearTimeout(this.reviewTimer)
  },

  /** 从旅人主页返回时同步关注状态；关注关系变化时刷新，带出仅粉丝可见的梦 */
  syncFollowStates() {
    const followed = squareService.followedAuthorIds()
    const followKey = followed.slice().sort().join("|")
    const changed = this.followKey !== undefined && this.followKey !== followKey
    this.followKey = followKey

    if (changed) {
      this.refresh()
      return
    }
    if (!this.data.posts.length) return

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

  openMyProfile() {
    wx.navigateTo({ url: "/pages/square-profile/square-profile?authorId=me" })
  },

  /** 把命中结果整理成一句可直接展示的提示 */
  sensitiveMessage(check, action) {
    const first = check && check.hits && check.hits[0]
    if (!first) return `内容包含敏感词，请修改后再${action}。`
    return `${first.positionLabel}附近含「${first.word}」（${first.categoryLabel}），请修改后再${action}。`
  },

  buildPublishCheck(titleCheck, contentCheck) {
    const hits = []
    titleCheck.hits.forEach((hit) => {
      hits.push({
        key: `t-${hit.index}`,
        field: "标题",
        position: hit.positionLabel,
        word: hit.word,
        categoryLabel: hit.categoryLabel
      })
    })
    contentCheck.hits.forEach((hit) => {
      hits.push({
        key: `c-${hit.index}`,
        field: "正文",
        position: hit.positionLabel,
        word: hit.word,
        categoryLabel: hit.categoryLabel
      })
    })

    const first = hits[0]
    return {
      total: titleCheck.total + contentCheck.total,
      hits: hits.slice(0, 6),
      contentSegments: contentCheck.segments,
      message: first
        ? `${first.field}${first.position}附近含「${first.word}」（${first.categoryLabel}），请修改后再发布。`
        : ""
    }
  },

  /** 本地模拟后台审核：延迟刷新，让「审核中」变为审核结果 */
  scheduleReview(postId, visibility) {
    if (this.reviewTimer) clearTimeout(this.reviewTimer)
    this.reviewTimer = setTimeout(() => {
      this.refresh()
      const post = squareService.get(postId)
      if (!post) return
      if (post.reviewStatus === "rejected") {
        wx.showToast({ title: "内容未通过审核，请修改后重发", icon: "none" })
        return
      }
      if (post.reviewStatus === "approved") {
        wx.showToast({
          title: visibility === "private" ? "审核通过 · 可在主页查看" : "审核通过，已展示",
          icon: "none"
        })
      }
    }, squareService.reviewDelay + 400)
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
    ;[
      "likes",
      "liked",
      "favorites",
      "favorited",
      "shares",
      "comments",
      "commentCount",
      "long",
      "visibility",
      "visibilityLabel",
      "reviewStatus",
      "reviewLabel"
    ].forEach(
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

    this.refresh()
    this.followKey = squareService.followedAuthorIds().slice().sort().join("|")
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
      commentDraft: "",
      commentCheck: null
    })
  },

  closeComment() {
    this.setData({ commentVisible: false })
  },

  onCommentInput(event) {
    const patch = { commentDraft: event.detail.value }
    if (this.data.commentCheck) patch.commentCheck = null
    this.setData(patch)
  },

  sendComment() {
    const check = guard.scan(this.data.commentDraft)
    if (!check.ok) {
      this.setData({
        commentCheck: { message: this.sensitiveMessage(check, "发送") }
      })
      return
    }
    this.setData({ commentCheck: null })

    const result = squareService.addComment(
      this.data.commentPostId,
      this.data.commentDraft
    )
    if (!result.ok) {
      if (result.code === "SENSITIVE" && result.check) {
        this.setData({
          commentCheck: { message: this.sensitiveMessage(result.check, "发送") }
        })
        return
      }
      wx.showToast({ title: result.message, icon: "none" })
      return
    }
    this.setData({ commentDraft: "", commentAnchor: `c-${result.commentId}` })
    this.syncPost(result.post)
  },

  /* ---------- 发布 ---------- */

  openPublish() {
    this.setData({ publishVisible: true, publishCheck: null })
  },

  closePublish() {
    this.setData({ publishVisible: false })
  },

  onPublishTitle(event) {
    const patch = { publishTitle: event.detail.value }
    if (this.data.publishCheck) patch.publishCheck = null
    this.setData(patch)
  },

  onPublishContent(event) {
    const value = event.detail.value
    const patch = { publishContent: value, publishLength: value.length }
    if (this.data.publishCheck) patch.publishCheck = null
    this.setData(patch)
  },

  selectPublishMood(event) {
    this.setData({ publishMood: event.currentTarget.dataset.mood })
  },

  selectVisibility(event) {
    const id = event.currentTarget.dataset.id
    const option = this.data.visibilityOptions.find((item) => item.id === id)
    if (!option) return
    this.setData({
      publishVisibility: option.id,
      publishVisibilityLabel: option.label
    })
  },

  toggleAnonymous() {
    this.setData({ publishAnonymous: !this.data.publishAnonymous })
  },

  submitPublish() {
    const titleCheck = guard.scan(this.data.publishTitle)
    const contentCheck = guard.scan(this.data.publishContent)
    if (!titleCheck.ok || !contentCheck.ok) {
      this.setData({
        publishCheck: this.buildPublishCheck(titleCheck, contentCheck)
      })
      return
    }
    this.setData({ publishCheck: null })

    const visibility = this.data.publishVisibility
    const result = squareService.create({
      title: this.data.publishTitle,
      content: this.data.publishContent,
      mood: this.data.publishMood,
      anonymous: this.data.publishAnonymous,
      visibility
    })

    if (!result.ok) {
      if (result.code === "SENSITIVE" && result.check) {
        this.setData({
          publishCheck: this.buildPublishCheck(
            result.check.title || guard.scan(""),
            result.check.content || guard.scan("")
          )
        })
        return
      }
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
      publishVisibility: "public",
      publishVisibilityLabel: "公开",
      publishCheck: null,
      sort: "latest",
      mood: "all",
      keyword: ""
    })
    this.refresh()
    this.scheduleReview(result.post.id, visibility)
    wx.showToast({
      title: visibility === "private" ? "已提交审核 · 私密可见" : "已提交审核，通过后展示",
      icon: "none"
    })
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
      messageDraft: "",
      messageCheck: null
    })
  },

  closeMessage() {
    this.setData({ messageVisible: false })
  },

  onMessageInput(event) {
    const patch = { messageDraft: event.detail.value }
    if (this.data.messageCheck) patch.messageCheck = null
    this.setData(patch)
  },

  sendMessage() {
    if (!this.data.messageCanSend) {
      wx.showToast({ title: "等对方回复后可以继续发送", icon: "none" })
      return
    }

    const check = guard.scan(this.data.messageDraft)
    if (!check.ok) {
      this.setData({
        messageCheck: { message: this.sensitiveMessage(check, "发送") }
      })
      return
    }
    this.setData({ messageCheck: null })

    const result = squareService.sendMessage({
      postId: this.data.messagePostId,
      content: this.data.messageDraft
    })

    if (!result.ok) {
      if (result.code === "SENSITIVE" && result.check) {
        this.setData({
          messageCheck: { message: this.sensitiveMessage(result.check, "发送") }
        })
        return
      }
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