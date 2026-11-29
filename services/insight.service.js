/**
 * 本地解读服务：知识库 + 规则模板，不调用任何网络与模型。
 * 返回结构与未来 AI 版本保持一致，便于切换。
 */
const dict = require("../knowledge/keyword-dict")
const compliance = require("../config/compliance")
const keywordUtil = require("../utils/keyword")

const SYMBOL_MAP = {}
dict.symbols.forEach((item) => {
  SYMBOL_MAP[item.word] = item
})

const MOOD_CLOSING = {
  平静: "这个梦没有催促你做什么，也许只是提醒你保持现在的节奏。",
  喜悦: "梦里的轻快感值得被记住，也许可以想想是什么让你有这种感觉。",
  困惑: "线索暂时连不起来也没关系，先把它放在这里，过几天再看。",
  焦虑: "梦里有些紧张，也许现实里也有一件悬着的事，先照顾当下的感受。",
  恐惧: "梦里的害怕是真实的感受，但它不一定指向现实，先让自己回到安全的环境。"
}

function truncate(text, length) {
  const source = String(text || "").trim().replace(/\s+/g, " ")
  if (source.length <= length) return source
  return `${source.slice(0, length)}…`
}

function hasCareWord(text) {
  return compliance.CARE_WORDS.some((word) => text.indexOf(word) >= 0)
}

function build(input) {
  const source = input || {}
  const title = source.title || ""
  const content = source.content || ""
  const mood = source.mood || "平静"
  const text = `${title} ${content}`
  const keywords = keywordUtil.extract(text)

  if (hasCareWord(text)) {
    return {
      summary: truncate(content, 60),
      themes: ["照顾自己"],
      symbols: [],
      reading: compliance.CARE_MESSAGE,
      readingSource: "local",
      keywords,
      care: true
    }
  }

  const entries = keywords.slice(0, 4).map((item) => ({
    word: item.word,
    type: item.type,
    theme: keywordUtil.getTheme(item.word),
    reading: (SYMBOL_MAP[item.word] && SYMBOL_MAP[item.word].reading) || ""
  }))

  const themes = []
  entries.forEach((item) => {
    if (item.theme && themes.indexOf(item.theme) < 0) themes.push(item.theme)
  })
  if (!themes.length) themes.push(mood)

  const closing = MOOD_CLOSING[mood] || MOOD_CLOSING["平静"]
  let reading = ""

  if (entries.length) {
    const words = entries.slice(0, 3).map((item) => `「${item.word}」`).join("、")
    const lines = entries
      .slice(0, 3)
      .filter((item) => item.reading)
      .map((item) => item.reading)
      .join("")
    reading = `这段梦里出现了 ${words}。${lines}${closing}`
  } else {
    reading = `这段梦还没有形成清晰的意象，先记下醒来时的情绪：${mood}。${closing}`
  }

  return {
    summary: truncate(content, 60),
    themes: themes.slice(0, 3),
    symbols: entries.slice(0, 5).map((item) => item.word),
    reading,
    readingSource: "local",
    keywords,
    care: false
  }
}

module.exports = {
  build
}
