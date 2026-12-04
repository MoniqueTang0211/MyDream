/**
 * 广场 UGC 敏感词表与检测规则。
 * 说明：
 * - 本文件位于 config/，合规禁词扫描脚本会跳过，不会影响页面文案检查。
 * - 词表为本地演示用，覆盖辱骂、色情低俗、暴力、赌博诈骗、毒品、违法交易与联系方式。
 * - 接入真实社区前，应以服务端内容安全接口为准，本地词表只做提交前提示。
 */

const SENSITIVE_GROUPS = [
  {
    id: "abuse",
    label: "辱骂攻击",
    words: [
      "傻逼",
      "傻b",
      "煞笔",
      "沙比",
      "脑残",
      "智障",
      "废物",
      "去死",
      "滚蛋",
      "草泥马",
      "他妈的",
      "狗东西",
      "贱人",
      "婊子",
      "fuck",
      "shit"
    ]
  },
  {
    id: "sexual",
    label: "色情低俗",
    words: [
      "色情",
      "裸聊",
      "裸照",
      "约炮",
      "一夜情",
      "黄片",
      "成人视频",
      "性交易",
      "嫖娼",
      "卖淫"
    ]
  },
  {
    id: "violence",
    label: "暴力血腥",
    words: ["虐杀", "血腥", "砍死", "恐怖袭击", "炸弹制作"]
  },
  {
    id: "gambling",
    label: "赌博诈骗",
    words: ["赌博", "博彩", "赌场", "下注", "六合彩", "刷单", "诈骗", "洗钱", "高利贷", "杀猪盘"]
  },
  {
    id: "drugs",
    label: "毒品违禁",
    words: ["毒品", "冰毒", "海洛因", "大麻", "摇头丸", "吸毒", "贩毒"]
  },
  {
    id: "illegal",
    label: "违法交易",
    words: ["代孕", "卖肾", "假证", "办证", "迷药", "枪支", "弹药", "走私"]
  }
]

const SENSITIVE_PATTERNS = [
  {
    id: "phone",
    label: "手机号",
    pattern: "1[3-9]\\d{9}"
  },
  {
    id: "url",
    label: "外部链接",
    pattern: "(https?://|www\\.)[^\\s，。；！？]+"
  },
  {
    id: "contact",
    label: "联系方式",
    pattern: "(加|联系|私聊)\\s*(微信|wechat|vx|qq)"
  },
  {
    id: "qq",
    label: "联系方式",
    pattern: "(qq|QQ)\\s*[:：]?\\s*\\d{5,12}"
  }
]

module.exports = {
  SENSITIVE_GROUPS,
  SENSITIVE_PATTERNS
}