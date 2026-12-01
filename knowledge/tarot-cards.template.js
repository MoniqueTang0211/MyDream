/**
 * 韦特塔罗牌义填写模板（22 张大阿卡纳）
 *
 * 用法：
 *   1. 填完本文件后，把内容整段复制覆盖 knowledge/tarot-cards.js；
 *      或者保留本文件，在 services/tarot.service.js 顶部把
 *      require("../knowledge/tarot-cards") 改成本文件路径。
 *   2. 填完跑一次 `node scripts/check-tarot.js` 做结构校验与禁词扫描。
 *
 * 【代码实际会读取的字段】（其余字段只给你自己看 / 给未来 AI 阶段用）
 *   id         主键，已填好，不要改
 *   number     编号，已填好，不要改
 *   name       牌名，已填好（韦特标准译名）
 *   image      图片文件名（不含扩展名），默认等于 id，对应云存储 tarot/{id}.webp
 *   keywords   3 个标签，结果页展示
 *   light      正位 · 展示层，1–2 句，开放描述
 *   shadow     正位 · 需要留意的部分，1 句
 *   meanings.reversed.{keywords, light, shadow}  逆位（可选，不填则回落到正位）
 *
 * 【代码不会读取的字段】
 *   professional  知识层：元素 / 占星 / 符号 / 正逆位长文。
 *                 仅用于你自己查阅与未来 AI 阶段的 prompt 素材，不进页面。
 *
 * 【填写原则】（因为要过审，写的时候留意）
 *   - 不对结果做断言，用「常常关联」「也许」「可以试试」，不用「一定会」「预示」
 *   - 不出现 config/compliance.js 禁词表里的词
 *   - 涉及健康与极端情绪时，只描述感受，不给判断
 */

module.exports = [
  {
    // ↓ 这是一条填好的示例，照着写即可
    id: "fool",
    number: "0",
    name: "愚者",
    image: "fool",
    keywords: ["开始", "好奇", "轻盈"],
    light: "像刚迈出第一步的人，行李不多，路却很长。此刻也许适合允许自己不够准备好。",
    shadow: "轻盈不等于没有方向，出发前可以只确认一件小事：这一步是不是自己真想走的。",
    professional: {
      element: "风",
      planet: "天王星",
      symbols: ["悬崖", "白犬", "白色玫瑰", "行囊"],
      uprightText: "（正位长文，可留空）",
      reversedText: "（逆位长文，可留空）"
    },
    meanings: {
      reversed: {
        keywords: ["冲动", "迟疑", "散漫"],
        light: "（逆位展示层，1–2 句，可留空）",
        shadow: "（逆位需要留意的一句，可留空）"
      }
    }
  },

  {
    id: "magician",
    number: "I",
    name: "魔术师",
    image: "magician",
    keywords: ["", "", ""],
    light: "",
    shadow: "",
    professional: { element: "", planet: "", symbols: [], uprightText: "", reversedText: "" }
  },
  {
    id: "high-priestess",
    number: "II",
    name: "女祭司",
    image: "high-priestess",
    keywords: ["", "", ""],
    light: "",
    shadow: "",
    professional: { element: "", planet: "", symbols: [], uprightText: "", reversedText: "" }
  },
  {
    id: "empress",
    number: "III",
    name: "皇后",
    image: "empress",
    keywords: ["", "", ""],
    light: "",
    shadow: "",
    professional: { element: "", planet: "", symbols: [], uprightText: "", reversedText: "" }
  },
  {
    id: "emperor",
    number: "IV",
    name: "皇帝",
    image: "emperor",
    keywords: ["", "", ""],
    light: "",
    shadow: "",
    professional: { element: "", planet: "", symbols: [], uprightText: "", reversedText: "" }
  },
  {
    id: "hierophant",
    number: "V",
    name: "教皇",
    image: "hierophant",
    keywords: ["", "", ""],
    light: "",
    shadow: "",
    professional: { element: "", planet: "", symbols: [], uprightText: "", reversedText: "" }
  },
  {
    id: "lovers",
    number: "VI",
    name: "恋人",
    image: "lovers",
    keywords: ["", "", ""],
    light: "",
    shadow: "",
    professional: { element: "", planet: "", symbols: [], uprightText: "", reversedText: "" }
  },
  {
    id: "chariot",
    number: "VII",
    name: "战车",
    image: "chariot",
    keywords: ["", "", ""],
    light: "",
    shadow: "",
    professional: { element: "", planet: "", symbols: [], uprightText: "", reversedText: "" }
  },
  {
    id: "strength",
    number: "VIII",
    name: "力量",
    image: "strength",
    keywords: ["", "", ""],
    light: "",
    shadow: "",
    professional: { element: "", planet: "", symbols: [], uprightText: "", reversedText: "" }
  },
  {
    id: "hermit",
    number: "IX",
    name: "隐者",
    image: "hermit",
    keywords: ["", "", ""],
    light: "",
    shadow: "",
    professional: { element: "", planet: "", symbols: [], uprightText: "", reversedText: "" }
  },
  {
    id: "wheel",
    number: "X",
    name: "命运之轮",
    image: "wheel",
    keywords: ["", "", ""],
    light: "",
    shadow: "",
    professional: { element: "", planet: "", symbols: [], uprightText: "", reversedText: "" }
  },
  {
    id: "justice",
    number: "XI",
    name: "正义",
    image: "justice",
    keywords: ["", "", ""],
    light: "",
    shadow: "",
    professional: { element: "", planet: "", symbols: [], uprightText: "", reversedText: "" }
  },
  {
    id: "hanged-man",
    number: "XII",
    name: "倒吊人",
    image: "hanged-man",
    keywords: ["", "", ""],
    light: "",
    shadow: "",
    professional: { element: "", planet: "", symbols: [], uprightText: "", reversedText: "" }
  },
  {
    id: "death",
    number: "XIII",
    name: "死神",
    image: "death",
    keywords: ["", "", ""],
    light: "",
    shadow: "",
    professional: { element: "", planet: "", symbols: [], uprightText: "", reversedText: "" }
  },
  {
    id: "temperance",
    number: "XIV",
    name: "节制",
    image: "temperance",
    keywords: ["", "", ""],
    light: "",
    shadow: "",
    professional: { element: "", planet: "", symbols: [], uprightText: "", reversedText: "" }
  },
  {
    id: "devil",
    number: "XV",
    name: "恶魔",
    image: "devil",
    keywords: ["", "", ""],
    light: "",
    shadow: "",
    professional: { element: "", planet: "", symbols: [], uprightText: "", reversedText: "" }
  },
  {
    id: "tower",
    number: "XVI",
    name: "塔",
    image: "tower",
    keywords: ["", "", ""],
    light: "",
    shadow: "",
    professional: { element: "", planet: "", symbols: [], uprightText: "", reversedText: "" }
  },
  {
    id: "star",
    number: "XVII",
    name: "星星",
    image: "star",
    keywords: ["", "", ""],
    light: "",
    shadow: "",
    professional: { element: "", planet: "", symbols: [], uprightText: "", reversedText: "" }
  },
  {
    id: "moon",
    number: "XVIII",
    name: "月亮",
    image: "moon",
    keywords: ["", "", ""],
    light: "",
    shadow: "",
    professional: { element: "", planet: "", symbols: [], uprightText: "", reversedText: "" }
  },
  {
    id: "sun",
    number: "XIX",
    name: "太阳",
    image: "sun",
    keywords: ["", "", ""],
    light: "",
    shadow: "",
    professional: { element: "", planet: "", symbols: [], uprightText: "", reversedText: "" }
  },
  {
    id: "judgement",
    number: "XX",
    name: "审判",
    image: "judgement",
    keywords: ["", "", ""],
    light: "",
    shadow: "",
    professional: { element: "", planet: "", symbols: [], uprightText: "", reversedText: "" }
  },
  {
    id: "world",
    number: "XXI",
    name: "世界",
    image: "world",
    keywords: ["", "", ""],
    light: "",
    shadow: "",
    professional: { element: "", planet: "", symbols: [], uprightText: "", reversedText: "" }
  }
]
