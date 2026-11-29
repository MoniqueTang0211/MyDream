const notoSansScMedium = require("./assets/fonts/noto-sans-sc-medium")

App({
  onLaunch() {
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
