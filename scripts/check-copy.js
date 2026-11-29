/**
 * 合规禁词扫描：node scripts/check-copy.js
 * 扫描 pages/、knowledge/、data/、services/ 中的文本，命中禁词则退出码 1。
 * config/ 目录跳过（词表与免责声明本身包含这些词）。
 */
const fs = require("fs")
const path = require("path")
const { BANNED_WORDS } = require("../config/compliance")

const ROOT = path.resolve(__dirname, "..")
const TARGETS = ["pages", "knowledge", "data", "services"]
const EXTENSIONS = [".js", ".wxml", ".wxss", ".json"]

function walk(dir, files) {
  if (!fs.existsSync(dir)) return
  fs.readdirSync(dir).forEach((name) => {
    const fullPath = path.join(dir, name)
    const stat = fs.statSync(fullPath)
    if (stat.isDirectory()) {
      walk(fullPath, files)
      return
    }
    if (EXTENSIONS.indexOf(path.extname(fullPath)) >= 0) files.push(fullPath)
  })
}

const files = []
TARGETS.forEach((target) => walk(path.join(ROOT, target), files))

const hits = []

files.forEach((file) => {
  const content = fs.readFileSync(file, "utf8")
  BANNED_WORDS.forEach((word) => {
    let index = content.indexOf(word)
    while (index >= 0) {
      const before = content.slice(0, index)
      const line = before.split("\n").length
      hits.push({
        file: path.relative(ROOT, file),
        line,
        word
      })
      index = content.indexOf(word, index + word.length)
    }
  })
})

if (hits.length === 0) {
  console.log(`合规扫描通过：${files.length} 个文件，未发现禁词。`)
  process.exit(0)
}

console.error(`发现 ${hits.length} 处禁词：`)
hits.forEach((hit) => {
  console.error(`  ${hit.file}:${hit.line}  ${hit.word}`)
})
process.exit(1)
