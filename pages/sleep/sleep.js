const SCENES = [
  { id: "all", name: "全部" },
  { id: "rain", name: "雨夜" },
  { id: "forest", name: "森林" },
  { id: "sea", name: "海浪" },
  { id: "fire", name: "壁炉" },
  { id: "noise", name: "白噪音" }
]

const TRACKS = [
  { id: "rain-window", name: "雨夜的窗", scene: "rain", duration: "32:00", plays: "1.2k", tone: "indigo" },
  { id: "rain-roof", name: "屋檐下的雨", scene: "rain", duration: "45:00", plays: "864", tone: "mist" },
  { id: "forest-moss", name: "苔藓与溪流", scene: "forest", duration: "28:00", plays: "1.5k", tone: "forest" },
  { id: "sea-moon", name: "月光下的海", scene: "sea", duration: "38:00", plays: "2.1k", tone: "sea" },
  { id: "fire-night", name: "壁炉与旧书", scene: "fire", duration: "26:00", plays: "640", tone: "ember" },
  { id: "noise-white", name: "安静的白噪音", scene: "noise", duration: "60:00", plays: "3.4k", tone: "night" }
]

const TIMERS = [
  { value: 0, label: "关闭" },
  { value: 15, label: "15 分钟" },
  { value: 30, label: "30 分钟" },
  { value: 60, label: "60 分钟" }
]

function formatRemaining(seconds) {
  const minutes = Math.floor(seconds / 60)
  const rest = seconds % 60
  return `${minutes}:${String(rest).padStart(2, "0")}`
}

Page({
  data: {
    scenes: SCENES,
    scene: "all",
    visibleTracks: TRACKS,
    currentId: TRACKS[0].id,
    currentTrack: TRACKS[0],
    playing: false,
    progress: 0,
    timers: TIMERS,
    timer: 0,
    remaining: 0,
    timerLabel: "未设定时"
  },

  onUnload() {
    this.stopTicker()
  },

  onHide() {
    this.stopTicker()
    if (this.data.playing) this.setData({ playing: false })
  },

  selectScene(event) {
    const scene = event.currentTarget.dataset.id
    const visibleTracks = scene === "all"
      ? TRACKS
      : TRACKS.filter((track) => track.scene === scene)
    this.setData({ scene, visibleTracks })
  },

  selectTrack(event) {
    const id = event.currentTarget.dataset.id
    const currentTrack = TRACKS.find((track) => track.id === id)
    if (!currentTrack) return

    this.setData({
      currentId: id,
      currentTrack,
      progress: 0,
      playing: true
    })
    this.startTicker()
  },

  togglePlay() {
    if (this.data.playing) {
      this.stopTicker()
      this.setData({ playing: false })
      return
    }

    this.setData({ playing: true })
    this.startTicker()
  },

  onSeek(event) {
    this.setData({ progress: event.detail.value })
  },

  setTimer(event) {
    const timer = Number(event.currentTarget.dataset.value)
    const remaining = timer > 0 ? timer * 60 : 0
    this.setData({
      timer,
      remaining,
      timerLabel: timer > 0 ? `剩余 ${formatRemaining(remaining)}` : "未设定时"
    })
  },

  startTicker() {
    this.stopTicker()
    this._ticker = setInterval(() => this.tick(), 1000)
  },

  stopTicker() {
    if (this._ticker) {
      clearInterval(this._ticker)
      this._ticker = null
    }
  },

  tick() {
    const patch = {
      progress: this.data.progress + 0.5 >= 100 ? 0 : Number((this.data.progress + 0.5).toFixed(1))
    }

    if (this.data.timer > 0) {
      const remaining = this.data.remaining - 1
      if (remaining <= 0) {
        this.stopTicker()
        this.setData({
          playing: false,
          progress: 0,
          timer: 0,
          remaining: 0,
          timerLabel: "未设定时"
        })
        wx.showToast({ title: "定时结束，晚安", icon: "none" })
        return
      }
      patch.remaining = remaining
      patch.timerLabel = `剩余 ${formatRemaining(remaining)}`
    }

    this.setData(patch)
  },

  goBack() {
    wx.navigateBack({ fail: () => wx.reLaunch({ url: "/pages/home/home" }) })
  }
})
