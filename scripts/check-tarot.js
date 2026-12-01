/**
 * 塔罗知识库校验：node scripts/check-tarot.js
 * 检查结构完整性、id/编号唯一性、文案非空、视角表对齐、禁词。
 * 全部通过退出码 0，否则退出码 1。
 *
 * 填写 knowledge/tarot-cards.template.js 后、以及每次改动牌库后都跑一次。
 */
const fs = require("fs")
const path = require("path")

const ROOT = path.resolve(__dirname, "..")

function load(relPath, label) {
  try {
    return require(path.join(ROOT, relPath))
  } catch (error) {
    console.error(`无法加载 ${label}（${relPath}）：${error.message}`)
    process.exit(1)
  }
}

const cards = load("knowledge/tarot-cards.js", "牌库")
const angles = load("knowledge/tarot-angles.js", "视角表")
const topics = load("knowledge/tarot-topics.js", "问法表")
const { BANNED_WORDS } = require(path.join(ROOT, "config/compliance"))
const features = require(path.join(ROOT, "config/features"))

const EXPECTED_COUNT = 22
const issues = []
const warnings = []

function problem(message) {
  issues.push(message)
}

function warn(message) {
  warnings.push(message)
}

// ---------- 1. 数量与唯一性 ----------

if (!Array.isArray(cards)) {
  console.error("牌库必须导出数组")
  process.exit(1)
}

if (cards.length !== EXPECTED_COUNT) {
  warn(`牌库共 ${cards.length} 张，当前预期 ${EXPECTED_COUNT} 张（扩牌时同步修改本脚本的 EXPECTED_COUNT）`)
}

const seenId = {}
const seenNumber = {}
const seenImage = {}

cards.forEach((card, index) => {
  const at = `第 ${index + 1} 条（${card && card.id ? card.id : "无 id"}）`

  if (!card || typeof card !== "object") {
    problem(`${at}：不是对象`)
    return
  }
  if (!card.id || typeof card.id !== "string") problem(`${at}：缺少 id`)
  if (!card.number || typeof card.number !== "string") problem(`${at}：缺少 number`)
  if (!card.name || !String(card.name).trim()) problem(`${at}：name 为空`)

  if (card.id) {
    if (seenId[card.id]) problem(`${at}：id 重复（已出现在第 ${seenId[card.id]} 条）`)
    else seenId[card.id] = index + 1
  }
  if (card.number) {
    if (seenNumber[card.number]) problem(`${at}：number 重复（${card.number} 已被第 ${seenNumber[card.number]} 条占用）`)
    else seenNumber[card.number] = index + 1
  }

  // image 可选：不填则按 id 命名（tarot/{id}.webp），填了就必须唯一
  const imageKey = card.image ? String(card.image) : card.id
  if (imageKey) {
    if (seenImage[imageKey]) problem(`${at}：牌面图名重复（${imageKey}）`)
    else seenImage[imageKey] = index + 1
  }

  // ---------- 2. 展示层文案 ----------

  if (!Array.isArray(card.keywords) || card.keywords.filter(Boolean).length < 2) {
    problem(`${at}：keywords 至少填 2 个`)
  }
  if (!card.light || !String(card.light).trim()) problem(`${at}：light 为空（正位展示文案必填）`)
  if (!card.shadow || !String(card.shadow).trim()) problem(`${at}：shadow 为空（需要留意的一句必填）`)

  // ---------- 3. 逆位可选，填了就要完整 ----------

  const reversed = card.meanings && card.meanings.reversed
  // 逆位开关打开后，缺逆位牌义会静默回落到正位文案，表现为「有关键词没对应正文」
  if (features.tarotReversed && !reversed) {
    problem(`${at}：features.tarotReversed 已开启，但缺少 meanings.reversed`)
  }
  if (reversed) {
    if (!reversed.light || !String(reversed.light).trim()) problem(`${at}：meanings.reversed.light 为空`)
    if (!Array.isArray(reversed.keywords) || reversed.keywords.filter(Boolean).length < 2) {
      problem(`${at}：meanings.reversed.keywords 至少填 2 个`)
    }
    if (!reversed.shadow || !String(reversed.shadow).trim()) problem(`${at}：meanings.reversed.shadow 为空`)
  }

  // ---------- 4. 禁词 ----------

  const text = [
    card.name,
    (card.keywords || []).join(" "),
    card.light,
    card.shadow,
    reversed ? `${(reversed.keywords || []).join(" ")} ${reversed.light} ${reversed.shadow || ""}` : "",
    card.professional ? `${card.professional.uprightText || ""} ${card.professional.reversedText || ""}` : ""
  ]
    .filter(Boolean)
    .join(" ")

  BANNED_WORDS.forEach((word) => {
    if (text.indexOf(word) >= 0) problem(`${at}：命中禁词「${word}」`)
  })
})

// ---------- 5. 视角表对齐 ----------

Object.keys(angles || {}).forEach((cardId) => {
  if (!seenId[cardId]) problem(`视角表里有未知卡片 id「${cardId}」，牌库中不存在`)
})

const missingAngles = cards.filter((card) => card && card.id && !angles[card.id])
if (missingAngles.length) {
  warn(`${missingAngles.length} 张牌没有视角文案，会自动回落到 light：${missingAngles.map((c) => c.id).join("、")}`)
}

Object.keys(angles || {}).forEach((cardId) => {
  const entry = angles[cardId] || {}
  Object.keys(entry).forEach((topicId) => {
    const known = (topics.TOPICS || []).some((item) => item.id === topicId)
    if (!known && topicId !== "") {
      problem(`视角表 ${cardId}.${topicId}：问法 id 在 tarot-topics.js 中不存在`)
    }
  })
})

// ---------- 6. 图片配置自检 ----------

if (features.tarotImageEnabled && !features.cloudFileBase) {
  problem("features.tarotImageEnabled 已开启，但 cloudFileBase 为空，图片会全部加载失败")
}
if (features.tarotImageEnabled && features.cloudFileBase && String(features.cloudFileBase).indexOf("cloud://") !== 0) {
  problem(`features.cloudFileBase 必须以 cloud:// 开头，当前为「${features.cloudFileBase}」`)
}

// ---------- 7. 模板文件残留提醒 ----------

const templatePath = path.join(ROOT, "knowledge/tarot-cards.template.js")
if (fs.existsSync(templatePath)) {
  const template = require(templatePath)
  const emptyCount = (Array.isArray(template) ? template : []).filter((card) => !card.light || !card.shadow).length
  if (emptyCount === 0) {
    warn("tarot-cards.template.js 已全部填写完成，确认主牌库也同步后再删除模板，避免两份数据不一致")
  }
}

// ---------- 输出 ----------

warnings.forEach((item) => console.log(`提示：${item}`))

if (!issues.length) {
  console.log(`塔罗牌库校验通过：${cards.length} 张牌，${Object.keys(angles || {}).length} 条视角。`)
  process.exit(0)
}

console.error(`发现 ${issues.length} 个问题：`)
issues.forEach((item) => console.error(`  ${item}`))
process.exit(1)
