const notoSansScMedium = require("./assets/fonts/noto-sans-sc-medium")
const features = require("./config/features")

App({
  onLaunch() {
    // 云开发：未配置环境 ID 时直接跳过，保持纯本地可用
    if (features.cloudEnv && wx.cloud) {
      wx.cloud.init({
        env: features.cloudEnv,
        traceUser: true
      })
    }

    wx.loadFontFace({
      family: "viewpage0-9",
      source: `url("data:font/woff;base64,${notoSansScMedium}")`,
      global: true,
      desc: { weight: "500" },
      fail(error) {
        console.error("Failed to load bundled viewpage0-9 font", error)
      }
    })
  }
})
