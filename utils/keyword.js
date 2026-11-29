const dict = require("../knowledge/keyword-dict")
const date = require("./date")

/**
 * 最长匹配抽取：从文本中找出词典命中的象征词，并按类型归一。
 * 复杂度 O(文本长度 × 最长词长)，本地 500 条梦境量级可忽略。
 */
function extract(text) {
  if (!text) return []
  const source = String(text)
  const result = []
  const seen = {}

  let index = 0
  while (index < source.length) {
    const maxLen = Math.min(dict.MAX_TERM_LEN, source.length - index)
    let matched = ""
    for (let len = maxLen; len >= 1; len--) {
      const term = source.substr(index, len)
      if (dict.ALIAS_MAP[term]) {
        matched = term
        break
      }
    }

    if (!matched) {
      index += 1
      continue
    }

    const word = dict.ALIAS_MAP[matched]
    if (!seen[word]) {
      seen[word] = true
      result.push({
        word,
        type: dict.TYPE_MAP[word] || "scene"
      })
    }
    index += matched.length
  }

  return result
}

function getTheme(word) {
  return dict.THEME_MAP[word] || ""
}

/**
 * 按范围与类型聚合格关键词。
 * dreams 需包含 createdAt 与 keywords。
 */
function stats(dreams, options) {
  const opts = options || {}
  const range = opts.range || "all"
  const type = opts.type || "scene"
  const limit = opts.limit || 5
  const now = opts.now || Date.now()
  const from = date.rangeStart(range, now)

  const counts = {}
  ;(dreams || []).forEach((dream) => {
    if (from && (dream.createdAt || 0) < from) return
    ;(dream.keywords || []).forEach((item) => {
      if (!item || item.type !== type) return
      counts[item.word] = (counts[item.word] || 0) + 1
    })
  })

  return Object.keys(counts)
    .map((word) => ({ word, type, count: counts[word] }))
    .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word))
    .slice(0, limit)
}

/** 三类一起返回，供首页关键词卡使用 */
function statsByType(dreams, range, limit) {
  return {
    scene: stats(dreams, { range, type: "scene", limit }),
    object: stats(dreams, { range, type: "object", limit }),
    person: stats(dreams, { range, type: "person", limit })
  }
}

module.exports = {
  extract,
  getTheme,
  stats,
  statsByType
}
