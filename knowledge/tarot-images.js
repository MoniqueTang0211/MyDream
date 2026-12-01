/**
 * 牌面图地址：由「云存储前缀 + 固定路径」拼出来，不需要逐张登记 fileID。
 *
 * 配置步骤：
 *   1. 云开发控制台 → 存储 → 新建目录 tarot，上传 {cardId}.webp
 *      cardId 取 tarot-cards.js 的 id，例如 fool.webp / high-priestess.webp
 *   2. 控制台任取一张图，复制它的 fileID，形如：
 *      cloud://mydream-3gk8.6d79-mydream-3gk8/tarot/fool.webp
 *      截取前半段 cloud://mydream-3gk8.6d79-mydream-3gk8 填入
 *      config/features.js 的 cloudFileBase
 *   3. 把 features.tarotImageEnabled 改为 true
 *
 * 未配置或未开启时返回空串，页面自动回退到 tarot-cards.js 的 symbol 字符，
 * 因此本地开发、断网、图片 404 都不会白屏。
 */
const features = require("../config/features")

const IMAGE_DIR = "tarot"
const IMAGE_EXT = "webp"

function enabled() {
  return !!features.tarotImageEnabled && !!features.cloudFileBase
}

function getImage(cardId) {
  if (!enabled() || !cardId) return ""
  const base = String(features.cloudFileBase).replace(/\/+$/, "")
  return `${base}/${IMAGE_DIR}/${cardId}.${IMAGE_EXT}`
}

module.exports = {
  IMAGE_DIR,
  IMAGE_EXT,
  enabled,
  getImage
}
