const { dream: dreamService, card: cardService, quota: quotaService } = require("../../services/index")
const copy = require("../../config/copy")
const canvasRender = require("../../utils/dream-card-canvas")
const privacy = require("../../utils/privacy")

Page({
  data: {
    copy,
    dream: null,
    templates: cardService.TEMPLATES.map((item) => ({ id: item.id, name: item.name })),
    templateId: "night-sea",
    quota: { allowed: false, remaining: 0, nextAvailable: "" },
    quotaLabel: "",
    generated: false,
    generating: false,
    privacyVisible: false
  },

  onLoad(options) {
    this.setupPrivacy()

    const id = options && options.id
    const dream = id ? dreamService.get(id) : dreamService.list()[0]

    if (!dream) {
      wx.showToast({ title: "先记录一个梦", icon: "none" })
      setTimeout(() => {
        wx.navigateBack({ fail: () => wx.reLaunch({ url: "/pages/home/home" }) })
      }, 800)
      return
    }

    this.setData({
      dream,
      quota: quotaService.getStatus()
    }, () => this.refreshQuotaLabel())
  },

  onShow() {
    // 从相册授权设置页返回时，配额与生成态需要重新对齐
    this.setData({ quota: quotaService.getStatus() }, () => this.refreshQuotaLabel())
  },

  onReady() {
    this._canvasRetry = 0
    this._unloaded = false
    this.initCanvas()
  },

  onUnload() {
    this._unloaded = true
    clearTimeout(this._canvasTimer)
    this._canvasTimer = null
    privacy.unregister()
    this._privacyResolve = null
  },

  /** 保存到相册属于隐私接口，需要先注册「需要授权」时的弹窗回调 */
  setupPrivacy() {
    privacy.register((resolve) => {
      this._privacyResolve = resolve
      this.setData({ privacyVisible: true })
    })
  },

  agreePrivacy() {
    this.setData({ privacyVisible: false })
    if (!this._privacyResolve) return
    this._privacyResolve({ buttonId: "agree-btn", event: "agree" })
    this._privacyResolve = null
  },

  disagreePrivacy() {
    this.setData({ privacyVisible: false })
    if (!this._privacyResolve) return
    this._privacyResolve({ event: "disagree" })
    this._privacyResolve = null
  },

  refreshQuotaLabel() {
    const quota = this.data.quota
    const label = quota.allowed
      ? `本周还可生成 ${quota.remaining} 次`
      : `下次可用：${quota.nextAvailable}`
    this.setData({ quotaLabel: label })
  },

  initCanvas() {
    const query = wx.createSelectorQuery().in(this)
    query
      .select("#dreamCanvas")
      .fields({ node: true, size: true })
      .exec((result) => {
        const info = result && result[0]
        if (!info || !info.node) {
          if (this._unloaded) return
          this._canvasRetry = (this._canvasRetry || 0) + 1
          if (this._canvasRetry > 10) {
            wx.showToast({ title: "画布初始化失败，请重进", icon: "none" })
            return
          }
          this._canvasTimer = setTimeout(() => this.initCanvas(), 200)
          return
        }

        this._canvasRetry = 0
        const canvas = info.node
        canvas.width = canvasRender.WIDTH
        canvas.height = canvasRender.HEIGHT
        this._canvas = canvas
        this._ctx = canvas.getContext("2d")
        this.refreshAssets().then(() => this.render())
      })
  },

  /** 预加载当前模板登记的插画图层；无素材时立即返回 */
  refreshAssets() {
    if (!this._canvas || !this.data.dream) return Promise.resolve()
    const spec = cardService.buildSpec(this.data.dream, this.data.templateId)
    const assets = spec.template.assets || []

    if (!assets.length) {
      this._images = null
      return Promise.resolve()
    }

    return canvasRender.loadAssets(this._canvas, spec).then((images) => {
      this._images = images
    })
  },

  render() {
    if (!this._ctx || !this.data.dream) return
    const spec = cardService.buildSpec(this.data.dream, this.data.templateId)
    canvasRender.draw(this._ctx, spec, this._images)
  },

  switchTemplate(event) {
    const templateId = event.currentTarget.dataset.id
    if (!templateId || templateId === this.data.templateId) return

    this.setData({ templateId })
    this.refreshAssets().then(() => {
      this.render()
      if (this._sessionConsumed) {
        this.exportCard(false)
      } else {
        this.setData({ generated: false })
      }
    })
  },

  generateCard() {
    const quota = quotaService.getStatus()
    if (!quota.allowed) {
      wx.showToast({ title: `下次可用：${quota.nextAvailable}`, icon: "none" })
      return
    }
    if (this.data.generating) return

    if (!this._canvas) {
      wx.showToast({ title: "画布还在准备，请稍候", icon: "none" })
      return
    }

    this.setData({ generating: true })
    this.refreshAssets().then(() => {
      this.render()
      this.exportCard(true)
    })
  },

  exportCard(consume) {
    if (!this._canvas) {
      this.setData({ generating: false })
      wx.showToast({ title: "画布还没准备好", icon: "none" })
      return
    }

    wx.canvasToTempFilePath({
      canvas: this._canvas,
      x: 0,
      y: 0,
      width: canvasRender.WIDTH,
      height: canvasRender.HEIGHT,
      destWidth: canvasRender.WIDTH,
      destHeight: canvasRender.HEIGHT,
      fileType: "jpg",
      quality: 0.92,
      success: (result) => {
        this._tempFilePath = result.tempFilePath

        if (!consume) {
          this.setData({ generated: true })
          return
        }

        const nextQuota = quotaService.consume()
        this._sessionConsumed = true
        this.setData({
          quota: nextQuota,
          generated: true,
          generating: false
        }, () => this.refreshQuotaLabel())
        wx.showToast({ title: "梦境卡已生成", icon: "success" })
      },
      fail: (error) => {
        console.error("canvas export failed", error)
        this.setData({ generating: false })
        wx.showToast({ title: "生成失败，请重试", icon: "none" })
      }
    })
  },

  saveToAlbum() {
    if (!this._tempFilePath) {
      wx.showToast({ title: "先点一次生成", icon: "none" })
      return
    }

    // 隐私授权通过后再调用相册写入，避免直接失败
    privacy
      .ensure()
      .then(() => this.doSaveToAlbum())
      .catch((error) => {
        const message = (error && error.errMsg) || ""
        if (message.indexOf("cancel") >= 0 || message.indexOf("disagree") >= 0) {
          wx.showToast({ title: "未同意隐私指引", icon: "none" })
          return
        }
        console.error("privacy authorize failed", error)
        wx.showToast({ title: "请先同意隐私指引", icon: "none" })
      })
  },

  doSaveToAlbum() {
    wx.saveImageToPhotosAlbum({
      filePath: this._tempFilePath,
      success: () => {
        wx.showToast({ title: "已保存到相册", icon: "success" })
      },
      fail: (error) => {
        const message = (error && error.errMsg) || ""
        if (message.indexOf("auth") >= 0 || message.indexOf("deny") >= 0) {
          wx.showModal({
            title: "需要相册权限",
            content: "请在设置中允许保存图片到相册。",
            confirmText: "去设置",
            success: (result) => {
              if (result.confirm) wx.openSetting()
            }
          })
          return
        }
        if (message.indexOf("cancel") >= 0) return
        wx.showToast({ title: "保存失败，请重试", icon: "none" })
      }
    })
  },

  noop() {},

  goBack() {
    wx.navigateBack({ fail: () => wx.reLaunch({ url: "/pages/home/home" }) })
  }
})
