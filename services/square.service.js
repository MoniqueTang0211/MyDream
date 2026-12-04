/**
 * 梦境广场领域服务：帖子、互动（收藏 / 点赞 / 评论 / 转发）与私信。
 * 当前为零后端本地实现，数据经 adapter 落本地存储；页面不直接读写 storage。
 * 私信规则：陌生网友能给同一位帖主发送 1 条私信，帖主回复前不能再发。
 * 接入真实社区后，只需让 adapter 提供同名读写接口并在服务端再校验一次该规则。
 */
const adapter = require("../adapters/local.adapter")
const seeds = require("../data/square-samples")
const authorMetas = require("../data/square-authors")
const guard = require("../utils/text-guard")

const CURRENT_ID = "me"
const ANONYMOUS_NAME = "匿名旅人"
const ANONYMOUS_INITIAL = "梦"
const REVIEW_DELAY = 3000
const VISIBILITIES = ["public", "followers", "private"]

function pad2(value) {
  return value < 10 ? `0${value}` : String(value)
}

/** 刚刚 / 12 分钟前 / 3 小时前 / 昨天 23:41 / 11 月 24 日 */
function timeLabel(timestamp) {
  const ts = Number(timestamp) || 0
  if (!ts) return "刚刚"

  const now = new Date()
  const diff = Date.now() - ts
  const minute = 60 * 1000
  const hour = 60 * minute
  const day = 24 * hour

  if (diff < minute) return "刚刚"
  if (diff < hour) return `${Math.floor(diff / minute)} 分钟前`

  const date = new Date(ts)
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  if (ts >= todayStart) return `${Math.floor(diff / hour)} 小时前`
  if (ts >= todayStart - day) return `昨天 ${pad2(date.getHours())}:${pad2(date.getMinutes())}`
  if (date.getFullYear() === now.getFullYear()) {
    return `${date.getMonth() + 1} 月 ${date.getDate()} 日`
  }
  return `${date.getFullYear()} 年 ${date.getMonth() + 1} 月 ${date.getDate()} 日`
}

function buildSeedPosts() {
  const now = Date.now()
  return seeds.map((seed, index) => ({
    id: seed.id,
    authorId: `guest_${seed.id}`,
    authorName: seed.nickname,
    initial: seed.initial,
    avatarTone: typeof seed.avatarTone === "number" ? seed.avatarTone : index % 6,
    title: seed.title || "",
    content: seed.content,
    mood: seed.mood,
    createdAt: now - (seed.ago || 60) * 60 * 1000,
    visibility: "public",
    reviewStatus: "approved",
    reviewReason: "",
    likes: seed.likes || 0,
    favorites: seed.favorites || 0,
    shares: seed.shares || 0,
    isSample: true,
    comments: (seed.comments || []).map((comment, i) => ({
      id: `${seed.id}_c${i + 1}`,
      name: comment.name,
      initial: comment.initial,
      content: comment.content,
      createdAt: now - (comment.ago || 30) * 60 * 1000,
      isMine: false
    }))
  }))
}

/** 第一次进入广场时播种示例内容，之后与用户发布的梦一起存在本机。 */
function ensureSeeded() {
  const existing = adapter.readSquarePosts()
  if (existing.length) return existing

  const seeded = buildSeedPosts()
  adapter.writeSquarePosts(seeded)
  return adapter.readSquarePosts()
}

function decorateComment(comment) {
  return Object.assign({}, comment, {
    timeLabel: timeLabel(comment.createdAt)
  })
}

/** 模拟后台审核：待审帖子超过 REVIEW_DELAY 后再次做合规检查并给出结果 */
function settleReviews() {
  const posts = ensureSeeded()
  const now = Date.now()
  let changed = false

  posts.forEach((post) => {
    if (post.reviewStatus !== "pending") return
    if (now - post.createdAt < REVIEW_DELAY) return

    const check = guard.scan(`${post.title}\n${post.content}`)
    post.reviewStatus = check.ok ? "approved" : "rejected"
    post.reviewReason = check.ok ? "" : `含敏感词：${check.summary}`
    changed = true
  })

  if (changed) adapter.writeSquarePosts(posts)
  return posts
}

/** 广场信息流可见性：自己的帖子可看到审核中与仅粉丝内容，私密只在主页可见 */
function canSeeInFeed(post, follows) {
  if (post.isMine) {
    return post.visibility !== "private" && post.reviewStatus !== "rejected"
  }
  if (post.reviewStatus !== "approved") return false
  if (post.visibility === "private") return false
  if (post.visibility === "followers" && follows.indexOf(post.authorId) < 0) return false
  return true
}

function canSeeOnProfile(post, follows, isMine) {
  if (isMine) return true
  return canSeeInFeed(post, follows)
}

function decorate(post, follows) {
  const comments = (post.comments || []).map(decorateComment)
  const followed = follows || []
  const visibilityLabel =
    post.visibility === "private" ? "私密" : post.visibility === "followers" ? "仅粉丝" : ""
  const reviewLabel =
    post.reviewStatus === "pending"
      ? "审核中"
      : post.reviewStatus === "rejected"
        ? "未通过"
        : ""

  return Object.assign({}, post, {
    comments,
    commentCount: comments.length,
    timeLabel: timeLabel(post.createdAt),
    long: String(post.content || "").length > 88,
    following: followed.indexOf(post.authorId) >= 0,
    visibilityLabel,
    reviewLabel
  })
}

function list(options) {
  const opts = options || {}
  const mood = opts.mood || "all"
  const keyword = String(opts.keyword || "").trim().toLowerCase()
  settleReviews()
  const follows = adapter.readSquareFollows()
  let posts = ensureSeeded()
    .slice()
    .filter((post) => canSeeInFeed(post, follows))

  if (mood !== "all") posts = posts.filter((post) => post.mood === mood)

  if (keyword) {
    posts = posts.filter((post) => {
      const haystack = `${post.title} ${post.content} ${post.authorName}`.toLowerCase()
      if (haystack.indexOf(keyword) >= 0) return true
      return (post.comments || []).some(
        (comment) => String(comment.content || "").toLowerCase().indexOf(keyword) >= 0
      )
    })
  }

  const sort = opts.sort || "latest"
  if (sort === "liked") {
    posts.sort((a, b) => b.likes - a.likes || b.createdAt - a.createdAt)
  } else if (sort === "favorite") {
    posts.sort((a, b) => b.favorites - a.favorites || b.createdAt - a.createdAt)
  } else {
    posts.sort((a, b) => b.createdAt - a.createdAt)
  }

  return posts.map((post) => decorate(post, follows))
}

function get(id) {
  if (!id) return null
  settleReviews()
  const post = ensureSeeded().find((item) => String(item.id) === String(id))
  if (!post) return null

  const follows = adapter.readSquareFollows()
  if (!post.isMine && !canSeeInFeed(post, follows)) return null
  return decorate(post, follows)
}

function stats() {
  const posts = settleReviews().filter(
    (post) => post.reviewStatus === "approved" && post.visibility === "public"
  )
  const authors = {}
  posts.forEach((post) => {
    authors[post.authorId] = true
  })

  return {
    posts: posts.length,
    likes: posts.reduce((sum, post) => sum + post.likes, 0),
    comments: posts.reduce((sum, post) => sum + (post.comments || []).length, 0),
    authors: Object.keys(authors).length
  }
}

function create(input) {
  const source = input || {}
  const content = String(source.content || "").trim()
  const title = String(source.title || "").trim().slice(0, 20)

  if (!content) return { ok: false, message: "先写下一段梦再发布" }
  if (content.length > 500) return { ok: false, message: "梦的片段最多 500 个字" }

  const titleCheck = guard.scan(title)
  const contentCheck = guard.scan(content)
  if (!titleCheck.ok || !contentCheck.ok) {
    return {
      ok: false,
      code: "SENSITIVE",
      message: "内容包含敏感词，请修改后再发布",
      check: { title: titleCheck, content: contentCheck }
    }
  }

  const profile = adapter.readSquareProfile()
  const anonymous = source.anonymous !== false
  const visibility = VISIBILITIES.indexOf(source.visibility) >= 0 ? source.visibility : "public"
  const now = Date.now()
  const post = {
    id: `post_${now}_${Math.random().toString(36).slice(2, 6)}`,
    authorId: CURRENT_ID,
    authorName: anonymous ? ANONYMOUS_NAME : profile.name,
    initial: anonymous ? ANONYMOUS_INITIAL : profile.initial,
    avatarTone: Math.floor(Math.random() * 6),
    title,
    content,
    mood: source.mood || "平静",
    createdAt: now,
    visibility,
    reviewStatus: "pending",
    reviewReason: "",
    likes: 0,
    favorites: 0,
    shares: 0,
    isSample: false,
    isMine: true,
    comments: []
  }

  adapter.writeSquarePosts([post].concat(ensureSeeded()))
  return { ok: true, post: decorate(post, []) }
}

function mutatePost(id, updater) {
  const posts = ensureSeeded()
  const index = posts.findIndex((item) => String(item.id) === String(id))
  if (index < 0) return null

  const next = updater(posts[index])
  posts[index] = next
  adapter.writeSquarePosts(posts)
  return decorate(next, adapter.readSquareFollows())
}

function toggleLike(id) {
  return mutatePost(id, (post) => {
    const liked = !post.liked
    return Object.assign({}, post, {
      liked,
      likes: Math.max(0, post.likes + (liked ? 1 : -1))
    })
  })
}

function toggleFavorite(id) {
  return mutatePost(id, (post) => {
    const favorited = !post.favorited
    return Object.assign({}, post, {
      favorited,
      favorites: Math.max(0, post.favorites + (favorited ? 1 : -1))
    })
  })
}

function markShare(id) {
  return mutatePost(id, (post) => Object.assign({}, post, { shares: post.shares + 1 }))
}

function addComment(id, content) {
  const text = String(content || "").trim()
  if (!text) return { ok: false, message: "写下一句话再发送" }
  if (text.length > 80) return { ok: false, message: "留言最多 80 个字" }

  const check = guard.scan(text)
  if (!check.ok) {
    return {
      ok: false,
      code: "SENSITIVE",
      message: "留言包含敏感词，请修改后再发送",
      check
    }
  }

  const profile = adapter.readSquareProfile()
  const createdAt = Date.now()
  const commentId = `sc_${createdAt}_${Math.random().toString(36).slice(2, 6)}`

  const post = mutatePost(id, (item) =>
    Object.assign({}, item, {
      comments: item.comments.concat({
        id: commentId,
        name: profile.name,
        initial: profile.initial,
        content: text,
        createdAt,
        isMine: true
      })
    })
  )

  if (!post) return { ok: false, message: "这条梦已经不在了" }
  return { ok: true, post, commentId }
}

/** 与某位帖主之间的全部私信（跨帖子合并，规则按「人」生效） */
function threadOf(authorId) {
  return adapter
    .readSquareMessages()
    .filter(
      (message) =>
        (message.fromId === CURRENT_ID && message.toId === authorId) ||
        (message.toId === CURRENT_ID && message.fromId === authorId)
    )
    .map((message) =>
      Object.assign({}, message, {
        mine: message.fromId === CURRENT_ID,
        timeLabel: timeLabel(message.createdAt)
      })
    )
}

function messageState(postId) {
  const post = get(postId)
  if (!post) return { ok: false, message: "这条梦已经不在了" }
  if (post.isMine) return { ok: false, message: "这是你自己发布的梦" }

  const thread = threadOf(post.authorId)
  const last = thread[thread.length - 1]
  const canSend = !last || !last.mine
  let statusText = "给对方写一条私信吧，对方回复前只能发送一条。"
  if (thread.length && canSend) statusText = "对方已经回复，可以继续发送。"
  if (thread.length && !canSend) statusText = "已发送 1 条，等对方回复后可以继续。"

  return {
    ok: true,
    postId: post.id,
    postTitle: post.title,
    authorId: post.authorId,
    author: post.authorName,
    thread,
    canSend,
    statusText
  }
}

function sendMessage(input) {
  const source = input || {}
  const state = messageState(source.postId)
  if (!state.ok) return state
  if (!state.canSend) {
    return { ok: false, blocked: true, message: "等对方回复后可以继续发送" }
  }

  const text = String(source.content || "").trim()
  if (!text) return { ok: false, message: "先写下一句话" }
  if (text.length > 100) return { ok: false, message: "私信最多 100 个字" }

  const check = guard.scan(text)
  if (!check.ok) {
    return {
      ok: false,
      code: "SENSITIVE",
      message: "私信包含敏感词，请修改后再发送",
      check
    }
  }

  const profile = adapter.readSquareProfile()
  const message = {
    id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    postId: state.postId,
    postTitle: state.postTitle,
    fromId: CURRENT_ID,
    fromName: profile.name,
    toId: state.authorId,
    toName: state.author,
    content: text,
    createdAt: Date.now()
  }

  adapter.writeSquareMessages(adapter.readSquareMessages().concat(message))
  return { ok: true, state: messageState(state.postId) }
}

/** 当前设备已关注的旅人 id 列表 */
function followedAuthorIds() {
  return adapter.readSquareFollows()
}

function authorPosts(authorId) {
  const id = String(authorId || CURRENT_ID)
  const isMine = id === CURRENT_ID
  const follows = adapter.readSquareFollows()
  return settleReviews()
    .filter((post) => post.authorId === id && canSeeOnProfile(post, follows, isMine))
    .map((post) => decorate(post, follows))
}

/**
 * 旅人主页聚合：帖子数、关注、粉丝、转评赞与情绪分布。
 * 示例旅人的关注/粉丝数来自 data/square-authors.js；关注后粉丝数 +1。
 * 本机用户（me）的粉丝数在零后端阶段固定为 0，关注数来自真实关注记录。
 */
function authorProfile(authorId) {
  const id = String(authorId || CURRENT_ID)
  const isMine = id === CURRENT_ID
  const allPosts = settleReviews().filter((post) => post.authorId === id)
  if (!isMine && !allPosts.length) return null

  const meta = authorMetas[id] || {}
  const me = adapter.readSquareProfile()
  const follows = adapter.readSquareFollows()
  const following = follows.indexOf(id) >= 0
  const posts = isMine
    ? allPosts
    : allPosts.filter((post) => canSeeOnProfile(post, follows, false))
  const first = allPosts[0] || {}

  const totalLikes = posts.reduce((sum, post) => sum + post.likes, 0)
  const totalComments = posts.reduce((sum, post) => sum + (post.comments || []).length, 0)
  const totalShares = posts.reduce((sum, post) => sum + post.shares, 0)

  const moodMap = {}
  posts.forEach((post) => {
    moodMap[post.mood] = (moodMap[post.mood] || 0) + 1
  })
  const moods = Object.keys(moodMap)
    .map((label) => ({ label, count: moodMap[label] }))
    .sort((a, b) => b.count - a.count)

  return {
    id,
    name: isMine ? me.name : first.authorName || "匿名旅人",
    initial: isMine ? me.initial : first.initial || "梦",
    avatarTone: typeof first.avatarTone === "number" ? first.avatarTone : 1,
    bio: isMine ? "在夜里收集片段，也愿意读别人的梦。" : meta.bio || "把梦留在广场的人。",
    location: isMine ? "这台设备" : meta.location || "",
    isSample: !isMine && allPosts.some((post) => post.isSample),
    isMine,
    following,
    followers: isMine ? 0 : Math.max(0, Number(meta.followers) || 0) + (following ? 1 : 0),
    followingCount: isMine ? follows.length : Math.max(0, Number(meta.following) || 0),
    postCount: posts.length,
    totalLikes,
    totalComments,
    totalShares,
    totalInteractions: totalLikes + totalComments + totalShares,
    moods
  }
}

function toggleFollow(authorId) {
  const id = String(authorId || "")
  if (!id) return { ok: false, message: "没有找到这位旅人" }
  if (id === CURRENT_ID) return { ok: false, message: "不能关注自己" }

  const exists = ensureSeeded().some((post) => post.authorId === id)
  if (!exists) return { ok: false, message: "没有找到这位旅人" }

  const follows = adapter.readSquareFollows()
  const index = follows.indexOf(id)
  let following = false
  if (index >= 0) {
    follows.splice(index, 1)
  } else {
    follows.push(id)
    following = true
  }

  adapter.writeSquareFollows(follows)
  return { ok: true, following, followingCount: follows.length }
}

module.exports = {
  list,
  get,
  stats,
  create,
  toggleLike,
  toggleFavorite,
  markShare,
  addComment,
  messageState,
  sendMessage,
  followedAuthorIds,
  authorPosts,
  authorProfile,
  toggleFollow,
  reviewDelay: REVIEW_DELAY
}