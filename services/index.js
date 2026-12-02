/**
 * 服务入口：页面只 require 这里。
 * 当前全部走 local adapter；未来切换云开发时替换 adapter 实现即可。
 */
module.exports = {
  dream: require("./dream.service"),
  insight: require("./insight.service"),
  tarot: require("./tarot.service"),
  keyword: require("./keyword.service"),
  card: require("./card.service"),
  quota: require("./quota.service"),
  alarm: require("./alarm.service"),
  square: require("./square.service"),
  data: require("./data.service"),
  ai: require("./ai.service")
}
