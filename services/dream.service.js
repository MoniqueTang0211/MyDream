/**
 * 梦境领域服务：页面唯一入口，内部走 adapter。
 * 解读在创建时生成并落库，结果页只读。
 */
const adapter = require("../adapters/local.adapter")
const insight = require("./insight.service")
const keywordUtil = require("../utils/keyword")
const { formatDate } = require("../utils/date")

function withLabel(dream) {
  return Object.assign({}, dream, {
    dateLabel: formatDate(dream.createdAt)
  })
}

function list(options) {
  const opts = options || {}
  let dreams = adapter.readDreams()

  if (opts.keyword || opts.type) {
    dreams = dreams.filter((dream) =>
      (dream.keywords || []).some(
        (item) =>
          (!opts.keyword || item.word === opts.keyword) &&
          (!opts.type || item.type === opts.type)
      )
    )
  }

  return dreams.map(withLabel)
}

function get(id) {
  if (!id) return null
  const dream = adapter.readDreams().find((item) => String(item.id) === String(id))
  return dream ? withLabel(dream) : null
}

function create(input) {
  const source = input || {}
  const content = String(source.content || "").trim()
  const title = String(source.title || "").trim() || "未命名梦境"
  const now = Date.now()

  const base = {
    // 同一毫秒连续创建也不会撞 id
    id: `dream_${now}_${Math.random().toString(36).slice(2, 6)}`,
    title,
    content,
    mood: source.mood || "平静",
    tags: Array.isArray(source.tags) ? source.tags : [],
    visibility: "private",
    createdAt: now,
    updatedAt: now
  }

  const built = insight.build(base)
  const dream = Object.assign({}, base, built, {
    keywords: built.keywords || keywordUtil.extract(`${title} ${content}`)
  })
  delete dream.care

  adapter.writeDreams([dream].concat(adapter.readDreams()))
  return withLabel(dream)
}

function remove(id) {
  const dreams = adapter.readDreams().filter((item) => String(item.id) !== String(id))
  adapter.writeDreams(dreams)
  return dreams.length
}

/** 老数据补齐解读：进入结果页时按需调用一次并落库 */
function ensureReading(id) {
  const dream = get(id)
  if (!dream) return null
  if (dream.reading) return dream

  const built = insight.build(dream)
  const raw = Object.assign({}, dream, built, {
    keywords: (dream.keywords && dream.keywords.length) ? dream.keywords : built.keywords,
    updatedAt: Date.now()
  })
  delete raw.care
  delete raw.dateLabel

  const listWithout = adapter.readDreams().filter((item) => String(item.id) !== String(id))
  adapter.writeDreams([raw].concat(listWithout))
  return withLabel(raw)
}

function stats(options) {
  return keywordUtil.stats(adapter.readDreams(), options)
}

function statsByType(range, limit) {
  return keywordUtil.statsByType(adapter.readDreams(), range, limit)
}

module.exports = {
  list,
  get,
  create,
  remove,
  ensureReading,
  stats,
  statsByType
}
