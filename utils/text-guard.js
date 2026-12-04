/**
 * 文本合规检测：返回命中的敏感词、类别与精确位置，供页面标注修改。
 * 词表放在 config/，本文件只做匹配与分段，不包含具体词。
 */
const { SENSITIVE_GROUPS, SENSITIVE_PATTERNS } = require("../config/sensitive-words")
const { BANNED_WORDS } = require("../config/compliance")

function escapeRegExp(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

const entries = []
const seen = {}

function addWord(word, category, categoryLabel) {
  const text = String(word || "").trim()
  if (!text) return

  const key = text.toLowerCase()
  if (seen[key]) return
  seen[key] = true
  entries.push({ word: text, key, category, categoryLabel })
}

SENSITIVE_GROUPS.forEach((group) => {
  group.words.forEach((word) => addWord(word, group.id, group.label))
})
BANNED_WORDS.forEach((word) => addWord(word, "platform", "平台合规"))

entries.sort((a, b) => b.word.length - a.word.length)

const wordMap = {}
entries.forEach((entry) => {
  wordMap[entry.key] = entry
})

const wordRegex = entries.length
  ? new RegExp(entries.map((entry) => escapeRegExp(entry.word)).join("|"), "gi")
  : null

const patternEntries = SENSITIVE_PATTERNS.map((item) => {
  try {
    return Object.assign({}, item, {
      regex: new RegExp(item.pattern, "gi")
    })
  } catch (error) {
    return null
  }
}).filter(Boolean)

function makeHit(source, index, word, category, categoryLabel) {
  const before = source.slice(0, index)
  const line = before.split("\n").length
  const lineStart = before.lastIndexOf("\n") + 1
  const column = index - lineStart + 1

  return {
    index,
    end: index + word.length,
    length: word.length,
    word,
    category,
    categoryLabel,
    line,
    column,
    positionLabel: line > 1 ? `第 ${line} 行第 ${column} 个字` : `第 ${column} 个字`
  }
}

function dedupe(hits) {
  const sorted = hits.slice().sort((a, b) => a.index - b.index || b.length - a.length)
  const result = []
  let lastEnd = -1

  sorted.forEach((hit) => {
    if (hit.index < lastEnd) return
    result.push(hit)
    lastEnd = hit.end
  })

  return result
}

function buildSegments(source, hits) {
  const segments = []
  let cursor = 0

  hits.forEach((hit) => {
    if (hit.index > cursor) {
      segments.push({
        key: `s${segments.length}`,
        text: source.slice(cursor, hit.index),
        hit: false
      })
    }
    segments.push({
      key: `s${segments.length}`,
      text: source.slice(hit.index, hit.end),
      hit: true,
      label: hit.categoryLabel
    })
    cursor = hit.end
  })

  if (cursor < source.length) {
    segments.push({
      key: `s${segments.length}`,
      text: source.slice(cursor),
      hit: false
    })
  }

  return segments
}

function emptyResult() {
  return {
    ok: true,
    hits: [],
    total: 0,
    segments: [],
    summary: ""
  }
}

function scan(input) {
  const source = String(input || "")
  if (!source.trim()) return emptyResult()

  const hits = []

  if (wordRegex) {
    wordRegex.lastIndex = 0
    let match = wordRegex.exec(source)
    while (match) {
      const entry = wordMap[match[0].toLowerCase()]
      if (entry) {
        hits.push(makeHit(source, match.index, match[0], entry.category, entry.categoryLabel))
      }
      if (wordRegex.lastIndex === match.index) wordRegex.lastIndex += 1
      match = wordRegex.exec(source)
    }
  }

  patternEntries.forEach((entry) => {
    entry.regex.lastIndex = 0
    let match = entry.regex.exec(source)
    while (match) {
      if (match[0]) {
        hits.push(makeHit(source, match.index, match[0], entry.id, entry.label))
      }
      if (entry.regex.lastIndex === match.index) entry.regex.lastIndex += 1
      match = entry.regex.exec(source)
    }
  })

  const unique = dedupe(hits)
  if (!unique.length) return emptyResult()

  return {
    ok: false,
    hits: unique.slice(0, 20),
    total: unique.length,
    segments: buildSegments(source, unique),
    summary: unique
      .slice(0, 3)
      .map((hit) => `「${hit.word}」`)
      .join("、")
  }
}

module.exports = {
  scan
}