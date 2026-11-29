/**
 * 关键词服务：抽取、聚合、按类型统计。
 * 首页与档案页只通过这里拿数据，不直接读 storage。
 */
const adapter = require("../adapters/local.adapter")
const keywordUtil = require("../utils/keyword")

function stats(options) {
  return keywordUtil.stats(adapter.readDreams(), options)
}

function statsByType(range, limit) {
  return keywordUtil.statsByType(adapter.readDreams(), range, limit)
}

module.exports = {
  extract: keywordUtil.extract,
  stats,
  statsByType
}
