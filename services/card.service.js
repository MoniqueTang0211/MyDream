/**
 * 梦境卡模板：Canvas 绘制所需的配色与母题配置。
 * 画布内不能用 CSS 变量，因此色值以数据形式集中在这里。
 * 后续接入手绘母题时，在 template.assets 中登记图片路径即可。
 */
const { formatDate } = require("../utils/date")

const TEMPLATES = [
  {
    id: "night-sea",
    name: "夜海",
    motif: "waves",
    assets: [],
    palette: {
      top: "#1E2452",
      mid: "#1A1B3A",
      bottom: "#0C0E20",
      glow: "rgba(147,133,192,0.30)",
      moon: "#F4F0E8",
      text: "#F7F4EC",
      sub: "rgba(247,244,236,0.62)",
      accent: "#C7AF74",
      chip: "rgba(247,244,236,0.10)",
      chipBorder: "rgba(199,175,116,0.35)",
      line: "rgba(247,244,236,0.16)"
    }
  },
  {
    id: "cloud",
    name: "云端",
    motif: "clouds",
    assets: [],
    palette: {
      top: "#2E2757",
      mid: "#221F45",
      bottom: "#121228",
      glow: "rgba(185,174,209,0.32)",
      moon: "#F7F3E8",
      text: "#F7F4EC",
      sub: "rgba(247,244,236,0.60)",
      accent: "#D6C89D",
      chip: "rgba(247,244,236,0.09)",
      chipBorder: "rgba(185,174,209,0.32)",
      line: "rgba(247,244,236,0.14)"
    }
  },
  {
    id: "forest",
    name: "森林",
    motif: "trees",
    assets: [],
    palette: {
      top: "#1D2F35",
      mid: "#16242E",
      bottom: "#0C131E",
      glow: "rgba(143,184,155,0.20)",
      moon: "#F1EEE2",
      text: "#F7F4EC",
      sub: "rgba(247,244,236,0.58)",
      accent: "#C7AF74",
      chip: "rgba(247,244,236,0.08)",
      chipBorder: "rgba(199,175,116,0.30)",
      line: "rgba(247,244,236,0.12)"
    }
  }
]

function getTemplate(templateId) {
  return TEMPLATES.find((item) => item.id === templateId) || TEMPLATES[0]
}

function hashSeed(value) {
  const source = String(value || "")
  let hash = 2166136261
  for (let index = 0; index < source.length; index++) {
    hash ^= source.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return Math.abs(hash)
}

function buildSpec(dream, templateId) {
  const source = dream || {}
  const keywords = (source.keywords || [])
    .slice(0, 3)
    .map((item) => item.word)
    .filter(Boolean)

  return {
    title: source.title || "未命名梦境",
    dateLabel: formatDate(source.createdAt || Date.now()),
    keywords,
    template: getTemplate(templateId),
    seed: hashSeed(source.id || source.title || "dream")
  }
}

module.exports = {
  TEMPLATES,
  getTemplate,
  buildSpec
}
