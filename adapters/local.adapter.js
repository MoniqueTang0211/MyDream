/**
 * 本地存储适配器：唯一直接访问 wx.storage 的地方。
 * 后续切换 CloudBase 时，实现同名接口即可，页面与 service 不动。
 */
const STORAGE_KEYS = {
  dreams: "dreams",
  readings: "tarotReadings",
  quota: "dreamCardQuota",
  alarm: "alarm"
}

const MAX_DREAMS = 500
const MAX_READINGS = 100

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

/** 分层解读归一化：结构不完整时返回 null，由 service 侧按需重建，避免页面白屏 */
function normalizeInterpretation(raw) {
  const source = raw && typeof raw === "object" ? raw : null
  if (!source || !Array.isArray(source.cards)) return null

  const cards = source.cards
    .filter((item) => item && typeof item === "object")
    .map((item, index) => ({
      positionLabel: String(item.positionLabel || `第 ${index + 1} 张`),
      cardId: String(item.cardId || ""),
      name: String(item.name || ""),
      keywords: Array.isArray(item.keywords) ? item.keywords.slice(0, 3).map(String) : [],
      text: String(item.text || ""),
      caution: String(item.caution || "")
    }))

  if (!cards.length) return null

  return {
    lead: String(source.lead || ""),
    cards,
    closing: String(source.closing || "")
  }
}

function normalizeReading(raw) {
  const source = raw || {}
  const createdAt = source.createdAt || Date.now()
  return {
    id: source.id || `reading_${createdAt}`,
    spreadId: source.spreadId || "one",
    topic: String(source.topic || ""),
    cards: Array.isArray(source.cards)
      ? source.cards.map((card, index) => ({
          cardId: card.cardId,
          position: card.position || index,
          positionLabel: card.positionLabel || `第 ${index + 1} 张`,
          reversed: !!card.reversed
        }))
      : [],
    summary: source.summary || "",
    reading: normalizeInterpretation(source.reading),
    readingSource: source.readingSource === "ai" ? "ai" : "local",
    readingVersion: Number(source.readingVersion) || 1,
    readingKey: String(source.readingKey || ""),
    readingAt: Number(source.readingAt) || createdAt,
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
  clearLocalData,
  normalizeDream
}
