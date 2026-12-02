/**
 * 梦境广场初始示例：全部为虚构内容，首次进入广场时写入本地存储，之后可正常点赞 / 收藏 / 评论。
 * 时间用「多少分钟前」描述，播种时换算成时间戳，避免示例日期越放越旧。
 * 不含任何真实用户数据。
 */
module.exports = [
  {
    id: "s1",
    nickname: "夜航的鲸",
    initial: "鲸",
    avatarTone: 0,
    mood: "平静",
    title: "没有桨的小船",
    content:
      "梦见自己坐在一艘没有桨的小船上，海面很平，远处有一盏灯一直亮着。醒了以后，那种安静还留在房间里，像有人替我关小了世界的音量。",
    likes: 128,
    favorites: 46,
    shares: 9,
    ago: 1080,
    comments: [
      {
        name: "听潮的人",
        initial: "潮",
        content: "我也梦过类似的海，醒来第一反应是深呼吸。",
        ago: 920
      },
      {
        name: "晚风慢慢",
        initial: "风",
        content: "没有桨也没关系，海会把你送到该去的地方。",
        ago: 700
      }
    ]
  },
  {
    id: "s2",
    nickname: "云端散步",
    initial: "云",
    avatarTone: 1,
    mood: "喜悦",
    title: "云上的小房子",
    content:
      "楼梯一直通向云层，越往上走越安静，最后看见一间很小的房子，门口放着一双干净的鞋。我在门口站了很久，没好意思进去。",
    likes: 96,
    favorites: 38,
    shares: 6,
    ago: 1520,
    comments: [
      {
        name: "把风收好",
        initial: "风",
        content: "那双鞋是给谁留的呢？这个细节好温柔。",
        ago: 1400
      }
    ]
  },
  {
    id: "s3",
    nickname: "旧书店",
    initial: "书",
    avatarTone: 2,
    mood: "困惑",
    title: "桥下的书店",
    content:
      "在一座陌生城市里找一家书店，地图上的路一直在变，最后是一家开在桥下的小店。店主没抬头，只说了一句：你要找的那本，在第二层。",
    likes: 74,
    favorites: 25,
    shares: 3,
    ago: 2860,
    comments: [
      {
        name: "慢慢找",
        initial: "慢",
        content: "第二层是不是我们一直不肯翻的那一层。",
        ago: 2700
      },
      {
        name: "纸页边",
        initial: "页",
        content: "桥下的书店，听起来像心里留的一个位置。",
        ago: 2500
      }
    ]
  },
  {
    id: "s4",
    nickname: "雨声收集者",
    initial: "雨",
    avatarTone: 3,
    mood: "焦虑",
    title: "少一根伞骨的伞",
    content:
      "窗外下很大的雨，我在屋里找一把伞，找到的每一把都少了一根伞骨。最后还是出门了，雨落在肩上，竟然没有想象中冷。",
    likes: 63,
    favorites: 19,
    shares: 4,
    ago: 3020,
    comments: [
      {
        name: "屋檐下",
        initial: "檐",
        content: "我最近也总觉得自己准备得不够，但好像也能走过去。",
        ago: 2800
      }
    ]
  },
  {
    id: "s5",
    nickname: "月亮邮差",
    initial: "月",
    avatarTone: 4,
    mood: "喜悦",
    title: "寄给月亮的信",
    content:
      "梦见把一封信投进一个很旧的邮筒，抬头看见月亮低得像挂在树梢上。信上没有写地址，只写了今晚的日期。",
    likes: 152,
    favorites: 57,
    shares: 12,
    ago: 4300,
    comments: [
      {
        name: "收信人",
        initial: "信",
        content: "不用地址的信，大概都会被月亮收到。",
        ago: 4100
      },
      {
        name: "树梢上",
        initial: "梢",
        content: "今晚抬头看了一眼，月亮真的有点低。",
        ago: 3900
      }
    ]
  },
  {
    id: "s6",
    nickname: "缓慢的鸟",
    initial: "鸟",
    avatarTone: 5,
    mood: "平静",
    title: "低飞的森林",
    content:
      "飞过一片没有边界的森林，飞得很低，能看见树顶上的光一点点亮起来。没有目的地，也不觉得着急。",
    likes: 88,
    favorites: 31,
    shares: 5,
    ago: 5700,
    comments: [
      {
        name: "天亮以前",
        initial: "晨",
        content: "低飞才能看见光是怎么一点点来的。",
        ago: 5500
      }
    ]
  },
  {
    id: "s7",
    nickname: "空白页",
    initial: "页",
    avatarTone: 2,
    mood: "恐惧",
    title: "空白的桌面",
    content:
      "站在一间很亮的教室里，所有人都在写同一张卷子，只有我的桌面是空的。我想开口问，又怕声音太大。",
    likes: 41,
    favorites: 12,
    shares: 2,
    ago: 7200,
    comments: [
      {
        name: "同班同学",
        initial: "同",
        content: "这种梦我做过好多次，醒来会想抱抱当时的自己。",
        ago: 6900
      }
    ]
  },
  {
    id: "s8",
    nickname: "海边的门",
    initial: "门",
    avatarTone: 0,
    mood: "困惑",
    title: "沙滩上的门",
    content:
      "沙滩上立着一扇门，推开之后还是沙滩，但风向变了。我站在门口试了几次，每次风都从不同的地方来。",
    likes: 109,
    favorites: 42,
    shares: 8,
    ago: 8600,
    comments: [
      {
        name: "拾贝的人",
        initial: "贝",
        content: "推开门世界没变，但你已经不是原来的你了。",
        ago: 8300
      }
    ]
  }
]