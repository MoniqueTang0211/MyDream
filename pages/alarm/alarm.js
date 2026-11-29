const { alarm: alarmService } = require("../../services/index")

const RINGTONES = [
  { id: "rain", name: "细雨", note: "持续的雨声，适合慢慢入睡" },
  { id: "bowl", name: "颂钵", note: "低频共鸣，把身体放沉" },
  { id: "dawn", name: "晨光", note: "由弱渐强的柔和铃声" }
]

Page({
  data: {
    bedTime: "23:00",
    wakeTime: "07:30",
    weekdays: ["一", "二", "三", "四", "五", "六", "日"],
    selectedDays: [true, true, true, true, true, false, false],
    ringtones: RINGTONES,
    ringtone: "rain",
    smartWake: true
  },

  onLoad() {
    const saved = alarmService.get()
    this.setData({
      bedTime: saved.bedTime,
      wakeTime: saved.wakeTime,
      selectedDays: saved.selectedDays,
      ringtone: saved.ringtone,
      smartWake: saved.smartWake
    })
  },

  onUnload() {
    clearTimeout(this._backTimer)
  },

  onBedTime(event) {
    this.setData({ bedTime: event.detail.value })
  },

  onWakeTime(event) {
    this.setData({ wakeTime: event.detail.value })
  },

  toggleDay(event) {
    const index = Number(event.currentTarget.dataset.index)
    const selectedDays = this.data.selectedDays.slice()
    selectedDays[index] = !selectedDays[index]
    this.setData({ selectedDays })
  },

  selectRingtone(event) {
    this.setData({ ringtone: event.currentTarget.dataset.id })
  },

  toggleSmartWake(event) {
    this.setData({ smartWake: event.detail.value })
  },

  saveAlarm() {
    if (!this.data.selectedDays.some(Boolean)) {
      wx.showToast({ title: "至少选择一天", icon: "none" })
      return
    }

    alarmService.save({
      bedTime: this.data.bedTime,
      wakeTime: this.data.wakeTime,
      selectedDays: this.data.selectedDays,
      ringtone: this.data.ringtone,
      smartWake: this.data.smartWake
    })

    wx.showToast({ title: "已保存", icon: "success" })
    this._backTimer = setTimeout(() => {
      this._backTimer = null
      wx.navigateBack({ fail: () => wx.reLaunch({ url: "/pages/home/home" }) })
    }, 700)
  },

  goBack() {
    wx.navigateBack({ fail: () => wx.reLaunch({ url: "/pages/home/home" }) })
  }
})
