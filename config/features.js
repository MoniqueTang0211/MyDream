/**
 * 功能开关：所有"暂不开放"的能力集中在这里，提审前只改这个文件。
 * 说明见 docs/03-合规与后端决策.md
 */
module.exports = {
  // 文案包：'B' 保留塔罗字样（当前），'A' 全面改为意象卡（审核驳回时切换）
  copyPack: "B",

  // AI 能力：个人主体阶段关闭，接口保留
  aiEnabled: false,
  aiImageEnabled: false,

  // 广场：本地论坛模式（发布 / 互动 / 私信均写本地存储）；接后端后改为 "cloud"
  squareMode: "local",

  // 助眠音乐：个人主体阶段仅前台播放
  backgroundAudio: false,

  // 梦境卡：每周可生成次数（本地原型级限制）
  dreamCardWeeklyQuota: 1
}
