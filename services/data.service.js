/**
 * 本地数据管理：隐私页的「清除本地数据」走这里。
 */
const adapter = require("../adapters/local.adapter")

function clearLocal() {
  return adapter.clearLocalData()
}

module.exports = {
  clearLocal
}
