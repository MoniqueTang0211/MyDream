/**
 * 隐私授权封装（相册写入等隐私接口调用前必须先完成）。
 *
 * 使用方式：
 * 1. 页面 onLoad 中调用 register(handler) 注册弹窗回调；
 * 2. 调用隐私接口前 await ensure()；
 * 3. 页面 onUnload 中调用 unregister()。
 *
 * 基础库 < 2.32.3 或未开启 __usePrivacyCheck__ 时直接放行，
 * 由系统相册授权兜底，不会阻断旧版本用户。
 */

function isSupported() {
  return typeof wx !== "undefined" && typeof wx.requirePrivacyAuthorize === "function"
}

/**
 * 注册「需要隐私授权」的弹窗回调。
 * handler 收到 resolve，必须在用户点击同意/拒绝的事件处理中同步调用。
 */
let currentHandler = null

function register(handler) {
  if (!isSupported() || typeof wx.onNeedPrivacyAuthorization !== "function") return
  unregister()
  currentHandler = handler
  wx.onNeedPrivacyAuthorization(handler)
}

function unregister() {
  if (currentHandler && typeof wx.offNeedPrivacyAuthorization === "function") {
    wx.offNeedPrivacyAuthorization(currentHandler)
  }
  currentHandler = null
}

/**
 * 确认隐私授权。
 * 已同意过 -> 直接 success；未同意 -> 触发 register 的弹窗回调。
 */
function ensure() {
  return new Promise((resolve, reject) => {
    if (!isSupported()) {
      resolve({ supported: false })
      return
    }

    wx.requirePrivacyAuthorize({
      success: () => resolve({ supported: true, authorized: true }),
      fail: (error) => reject(error || { errMsg: "privacy authorize failed" })
    })
  })
}

module.exports = {
  isSupported,
  register,
  unregister,
  ensure
}
