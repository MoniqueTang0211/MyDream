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

  // ---------- 云开发 ----------
  // 环境 ID：开发者工具「云开发」控制台 → 设置 → 环境设置 里复制
  cloudEnv: "",
  // 云存储文件 ID 前缀：从控制台任意一张图的 fileID 里截取 cloud://envId.bucketId 这一段
  cloudFileBase: "",
  // 牌面图开关：为 true 且上面两项都填了才会去加载图片，否则回退到字符符号
  tarotImageEnabled: false,

  // 塔罗逆位：牌库 22 张 meanings.reversed 已补齐，结果页有倒转样式与「逆位」角标。
  // 逆位时正文取 meanings.reversed.light，不再套用按正位撰写的视角表（见 services/tarot.service.js）。
  tarotReversed: true,

  // 广场：只读示例，不开放真实发布/点赞/评论写入
  squareMode: "readonly",

  // 助眠音乐：个人主体阶段仅前台播放
  backgroundAudio: false,

  // 梦境卡：每周可生成次数（本地原型级限制）
  dreamCardWeeklyQuota: 1
}
