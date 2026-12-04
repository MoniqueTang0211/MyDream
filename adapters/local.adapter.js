/**
 * 本地存储适配器：唯一直接访问 wx.storage 的地方。
 * 后续切换 CloudBase 时，实现同名接口即可，页面与 service 不动。
 */
const STORAGE_KEYS = {
  dreams: "dreams",
  readings: "tarotReadings",
  quota: "dreamCardQuota",
  alarm: "alarm",
  squarePosts: "squarePosts",
  squareMessages: "squareMessages",
  squareFollows: "squareFollows",
  squareProfile: "squareProfile"
}

const MAX_DREAMS = 500
const MAX_READINGS = 100
const MAX_SQUARE_POSTS = 300
const MAX_SQUARE_MESSAGES = 500
const MAX_SQUARE_FOLLOWS = 500

function safeGet(key, fallback) {
  try {
    const value = wx.getStorageSync(key)
    if (value === "" || value === undefined || value === null) return fallback
    return value
  } catch (error) {
    console.error(`[storage] read ${key} failed`, error)
    return fallback
  }
}

function safeSet(key, value) {
  try {
    wx.setStorageSync(key, value)
    return true
  } catch (error) {
    console.error(`[storage] write ${key} failed`, error)
    return false
  }
}

function truncate(text, length) {
  const source = String(text || "").trim()
  if (source.length <= length) return source
  return `${source.slice(0, length)}…`
}

/** 兼容旧数据里的 "11 月 23 日" / "刚刚" */
function parseLegacyDate(value) {
  if (!value || typeof value !== "string") return 0
  // "刚刚" 无法还原具体时间，交给 id 时间戳或当前时间兜底，避免每次读取都变新
  if (value.indexOf("刚刚") >= 0) return 0
  const matched = value.match(/(\d{1,2})\s*月\s*(\d{1,2})\s*日/)
  if (!matched) return 0

  const now = new Date()
  let year = now.getFullYear()
  let time = new Date(year, Number(matched[1]) - 1, Number(matched[2])).getTime()
  if (time > Date.now() + 24 * 60 * 60 * 1000) {
    year -= 1
    time = new Date(year, Number(matched[1]) - 1, Number(matched[2])).getTime()
  }
  return time
}

function normalizeKeywordList(list) {
  if (!Array.isArray(list)) return []
  const seen = {}
  return list
    .filter((item) => item && item.word)
    .filter((item) => {
      if (seen[item.word]) return false
      seen[item.word] = true
      return true
    })
    .slice(0, 12)
    .map((item) => ({
      word: String(item.word),
      type: item.type === "object" || item.type === "person" ? item.type : "scene"
    }))
}

function normalizeDream(raw) {
  const source = raw || {}
  const content = source.content || source.summary || ""
  const legacyId = typeof source.id === "number" ? source.id : 0
  const createdAt = source.createdAt ||
    parseLegacyDate(source.date) ||
    (legacyId > 1000000000000 ? legacyId : Date.now())

  return {
    id: source.id || `dream_${createdAt}_${Math.random().toString(36).slice(2, 6)}`,
    title: source.title || "未命名梦境",
    content,
    summary: source.summary || truncate(content, 48),
    mood: source.mood || "平静",
    tags: Array.isArray(source.tags) ? source.tags.slice(0, 6) : [],
    visibility: source.visibility || "private",
    createdAt,
    updatedAt: source.updatedAt || createdAt,
    themes: Array.isArray(source.themes) ? source.themes.slice(0, 3) : [],
    symbols: Array.isArray(source.symbols) ? source.symbols.slice(0, 5) : [],
    reading: source.reading || "",
    readingSource: source.readingSource || "",
    keywords: normalizeKeywordList(source.keywords)
  }
}

function readDreams() {
  const raw = safeGet(STORAGE_KEYS.dreams, [])
  if (!Array.isArray(raw)) return []

  return raw
    .map(normalizeDream)
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, MAX_DREAMS)
}

function writeDreams(list) {
  const safeList = Array.isArray(list) ? list.slice(0, MAX_DREAMS) : []
  return safeSet(STORAGE_KEYS.dreams, safeList)
}

function normalizeReading(raw) {
  const source = raw || {}
  const createdAt = source.createdAt || Date.now()
  return {
    id: source.id || `reading_${createdAt}`,
    spreadId: source.spreadId || "one",
    cards: Array.isArray(source.cards)
      ? source.cards.map((card, index) => ({
          cardId: card.cardId,
          position: card.position || index,
          positionLabel: card.positionLabel || `第 ${index + 1} 张`
        }))
      : [],
    summary: source.summary || "",
    createdAt
  }
}

function readReadings() {
  const raw = safeGet(STORAGE_KEYS.readings, [])
  if (!Array.isArray(raw)) return []
  return raw
    .map(normalizeReading)
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, MAX_READINGS)
}

function writeReadings(list) {
  const safeList = Array.isArray(list) ? list.slice(0, MAX_READINGS) : []
  return safeSet(STORAGE_KEYS.readings, safeList)
}

function readQuota() {
  const raw = safeGet(STORAGE_KEYS.quota, null)
  if (!raw || typeof raw !== "object") return null
  return {
    weekKey: raw.weekKey || "",
    used: Number(raw.used) || 0
  }
}

function writeQuota(quota) {
  return safeSet(STORAGE_KEYS.quota, {
    weekKey: quota.weekKey || "",
    used: Number(quota.used) || 0
  })
}

const DEFAULT_ALARM = {
  bedTime: "23:00",
  wakeTime: "07:30",
  selectedDays: [true, true, true, true, true, false, false],
  ringtone: "rain",
  smartWake: true
}

function normalizeAlarm(raw) {
  const source = raw && typeof raw === "object" ? raw : {}
  return {
    bedTime: typeof source.bedTime === "string" ? source.bedTime : DEFAULT_ALARM.bedTime,
    wakeTime: typeof source.wakeTime === "string" ? source.wakeTime : DEFAULT_ALARM.wakeTime,
    selectedDays:
      Array.isArray(source.selectedDays) && source.selectedDays.length === 7
        ? source.selectedDays.map(Boolean)
        : DEFAULT_ALARM.selectedDays.slice(),
    ringtone: source.ringtone || DEFAULT_ALARM.ringtone,
    smartWake:
      typeof source.smartWake === "boolean" ? source.smartWake : DEFAULT_ALARM.smartWake
  }
}

function readAlarm() {
  return normalizeAlarm(safeGet(STORAGE_KEYS.alarm, null))
}

function writeAlarm(alarm) {
  return safeSet(STORAGE_KEYS.alarm, normalizeAlarm(alarm))
}

/* ---------- 梦境广场 ---------- */

const DEFAULT_SQUARE_PROFILE = {
  id: "me",
  name: "梦境旅人",
  initial: "梦"
}

function normalizeSquareComment(raw, postId, index) {
  const source = raw || {}
  const createdAt = Number(source.createdAt) || Date.now()
  return {
    id: source.id || `sc_${postId}_${createdAt}_${index}`,
    name: source.name || "匿名旅人",
    initial: source.initial || "梦",
    content: String(source.content || "").trim(),
    createdAt,
    isMine: !!source.isMine
  }
}

function normalizeSquarePost(raw) {
  const source = raw || {}
  const createdAt = Number(source.createdAt) || Date.now()
  const comments = Array.isArray(source.comments) ? source.comments : []
  const visibility = ["public", "followers", "private"].indexOf(source.visibility) >= 0
    ? source.visibility
    : "public"
  const reviewStatus = ["pending", "approved", "rejected"].indexOf(source.reviewStatus) >= 0
    ? source.reviewStatus
    : "approved"

  return {
    id: source.id || `post_${createdAt}_${Math.random().toString(36).slice(2, 6)}`,
    authorId: source.authorId || "guest",
    authorName: source.authorName || "匿名旅人",
    initial: source.initial || "梦",
    avatarTone: Math.min(5, Math.max(0, Number(source.avatarTone) || 0)),
    title: String(source.title || "").trim(),
    content: String(source.content || source.summary || "").trim(),
    mood: source.mood || "平静",
    createdAt,
    visibility,
    reviewStatus,
    reviewReason: String(source.reviewReason || "").trim(),
    likes: Math.max(0, Number(source.likes) || 0),
    liked: !!source.liked,
    favorites: Math.max(0, Number(source.favorites) || 0),
    favorited: !!source.favorited,
    shares: Math.max(0, Number(source.shares) || 0),
    isSample: !!source.isSample,
    isMine: !!source.isMine,
    comments: comments
      .filter((item) => item && item.content)
      .slice(-100)
      .map((item, index) => normalizeSquareComment(item, source.id || createdAt, index))
  }
}

function readSquarePosts() {
  const raw = safeGet(STORAGE_KEYS.squarePosts, [])
  if (!Array.isArray(raw)) return []
  return raw
    .map(normalizeSquarePost)
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, MAX_SQUARE_POSTS)
}

function writeSquarePosts(list) {
  const safeList = Array.isArray(list) ? list.slice(0, MAX_SQUARE_POSTS) : []
  return safeSet(STORAGE_KEYS.squarePosts, safeList)
}

function normalizeSquareMessage(raw) {
  const source = raw || {}
  const createdAt = Number(source.createdAt) || Date.now()
  return {
    id: source.id || `msg_${createdAt}_${Math.random().toString(36).slice(2, 6)}`,
    postId: String(source.postId || ""),
    postTitle: String(source.postTitle || ""),
    fromId: source.fromId || DEFAULT_SQUARE_PROFILE.id,
    fromName: source.fromName || DEFAULT_SQUARE_PROFILE.name,
    toId: source.toId || "guest",
    toName: source.toName || "匿名旅人",
    content: String(source.content || "").trim(),
    createdAt
  }
}

function readSquareMessages() {
  const raw = safeGet(STORAGE_KEYS.squareMessages, [])
  if (!Array.isArray(raw)) return []
  return raw
    .filter((item) => item && item.content)
    .map(normalizeSquareMessage)
    .sort((a, b) => a.createdAt - b.createdAt)
}

function writeSquareMessages(list) {
  const safeList = Array.isArray(list) ? list.slice(-MAX_SQUARE_MESSAGES) : []
  return safeSet(STORAGE_KEYS.squareMessages, safeList)
}

function readSquareFollows() {
  const raw = safeGet(STORAGE_KEYS.squareFollows, [])
  if (!Array.isArray(raw)) return []

  const result = []
  raw.forEach((id) => {
    if (typeof id !== "string" || !id) return
    if (result.indexOf(id) >= 0) return
    result.push(id)
  })
  return result.slice(0, MAX_SQUARE_FOLLOWS)
}

function writeSquareFollows(list) {
  const source = Array.isArray(list) ? list : []
  const result = []
  source.forEach((id) => {
    if (typeof id !== "string" || !id) return
    if (result.indexOf(id) >= 0) return
    result.push(id)
  })
  return safeSet(STORAGE_KEYS.squareFollows, result.slice(0, MAX_SQUARE_FOLLOWS))
}

function normalizeSquareProfile(raw) {
  const source = raw && typeof raw === "object" ? raw : {}
  return {
    id: DEFAULT_SQUARE_PROFILE.id,
    name: String(source.name || "").trim() || DEFAULT_SQUARE_PROFILE.name,
    initial: String(source.initial || "").trim() || DEFAULT_SQUARE_PROFILE.initial
  }
}

function readSquareProfile() {
  return normalizeSquareProfile(safeGet(STORAGE_KEYS.squareProfile, null))
}

function writeSquareProfile(profile) {
  return safeSet(STORAGE_KEYS.squareProfile, normalizeSquareProfile(profile))
}

function clearLocalData() {
  const removed = []
  Object.keys(STORAGE_KEYS).forEach((name) => {
    try {
      wx.removeStorageSync(STORAGE_KEYS[name])
      removed.push(name)
    } catch (error) {
      console.error(`[storage] remove ${STORAGE_KEYS[name]} failed`, error)
    }
  })
  return removed
}

module.exports = {
  STORAGE_KEYS,
  readDreams,
  writeDreams,
  readReadings,
  writeReadings,
  readQuota,
  writeQuota,
  readAlarm,
  writeAlarm,
  readSquarePosts,
  writeSquarePosts,
  readSquareMessages,
  writeSquareMessages,
  readSquareFollows,
  writeSquareFollows,
  readSquareProfile,
  writeSquareProfile,
  clearLocalData,
  normalizeDream
}
