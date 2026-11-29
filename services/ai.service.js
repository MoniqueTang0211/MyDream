/**
 * AI 服务占位：个人主体阶段默认关闭（features.aiEnabled = false）。
 * 未来接入云函数 aiProxy 时，只需在这里替换实现，页面与 insight/tarot 不用改。
 * 约束：密钥只能存在于云函数或服务端，禁止写入小程序。
 */
const features = require("../config/features")

function disabledError(method) {
  const error = new Error(`AI 能力未启用：${method}`)
  error.code = "AI_DISABLED"
  return error
}

module.exports = {
  enabled: !!features.aiEnabled,

  interpretDream() {
    return Promise.reject(disabledError("interpretDream"))
  },

  readTarot() {
    return Promise.reject(disabledError("readTarot"))
  }
}
