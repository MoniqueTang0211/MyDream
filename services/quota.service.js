/**
 * 梦境卡周配额（原型级，前端本地校验，可被绕过）。
 * 接后端后改为服务端校验，页面逻辑不变。
 */
const features = require("../config/features")
const adapter = require("../adapters/local.adapter")
const date = require("../utils/date")

function getStatus(now) {
  const current = now || Date.now()
  const key = date.weekKey(current)
  const limit = features.dreamCardWeeklyQuota || 1
  const record = adapter.readQuota()

  const used = record && record.weekKey === key ? Math.min(record.used, limit) : 0
  const remaining = Math.max(0, limit - used)

  return {
    allowed: remaining > 0,
    used,
    limit,
    remaining,
    nextAvailable: date.formatDate(date.nextWeekStart(current))
  }
}

function consume(now) {
  const status = getStatus(now)
  if (!status.allowed) return status

  adapter.writeQuota({
    weekKey: date.weekKey(now),
    used: status.used + 1
  })

  return getStatus(now)
}

module.exports = {
  getStatus,
  consume
}
