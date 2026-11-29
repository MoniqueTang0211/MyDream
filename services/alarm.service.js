/**
 * 睡前闹钟设置：只在本地保存偏好，不注册系统闹钟。
 * 页面通过 service 读写，避免直接接触 storage。
 */
const adapter = require("../adapters/local.adapter")

function get() {
  return adapter.readAlarm()
}

function save(input) {
  return adapter.writeAlarm(input)
}

module.exports = {
  get,
  save
}
