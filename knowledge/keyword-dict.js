/**
 * 关键词词典：由 dream-symbols 自动派生别名表与类型/主题映射，
 * 额外维护停用词。新增象征只需改 dream-symbols.js。
 */
const symbols = require("./dream-symbols")

const ALIAS_MAP = {}
const TYPE_MAP = {}
const THEME_MAP = {}
const TERMS = []

symbols.forEach((item) => {
  const words = [item.word].concat(item.aliases || [])
  TYPE_MAP[item.word] = item.type
  THEME_MAP[item.word] = item.theme
  words.forEach((word) => {
    if (!word) return
    // 同一别名出现多次时，保留第一次（先出现的优先）
    if (!ALIAS_MAP[word]) ALIAS_MAP[word] = item.word
    TERMS.push(word)
  })
})

TERMS.sort((a, b) => b.length - a.length)

const MAX_TERM_LEN = TERMS.reduce((max, word) => Math.max(max, word.length), 0)

// 统计与抽取时忽略的高频无意义词（保留给后续扩展）
const STOP_WORDS = [
  "一个",
  "什么",
  "然后",
  "感觉",
  "好像",
  "我们",
  "时候",
  "地方",
  "东西",
  "但是",
  "因为",
  "所以",
  "还是",
  "已经",
  "一直",
  "有点"
]

const TYPE_LABELS = {
  scene: "意境",
  object: "物品",
  person: "人"
}

module.exports = {
  symbols,
  ALIAS_MAP,
  TYPE_MAP,
  THEME_MAP,
  TERMS,
  MAX_TERM_LEN,
  STOP_WORDS,
  TYPE_LABELS
}
