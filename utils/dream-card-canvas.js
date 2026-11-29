/**
 * 梦境卡 Canvas 绘制：纯函数，便于后续加图层或换模板。
 * 画布坐标固定 1080 × 1440，导出时 1:1 输出。
 */
const WIDTH = 1080
const HEIGHT = 1440

function createRandom(seed) {
  let state = (seed || 1) % 2147483647
  if (state <= 0) state += 2147483646
  return function random() {
    state = (state * 16807) % 2147483647
    return (state - 1) / 2147483646
  }
}

function roundRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2)
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + width - r, y)
  ctx.quadraticCurveTo(x + width, y, x + width, y + r)
  ctx.lineTo(x + width, y + height - r)
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height)
  ctx.lineTo(x + r, y + height)
  ctx.quadraticCurveTo(x, y + height, x, y + height - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

function wrapText(ctx, text, maxWidth, maxLines) {
  const source = String(text || "")
  const lines = []
  let current = ""

  for (let index = 0; index < source.length; index++) {
    const next = current + source[index]
    if (ctx.measureText(next).width > maxWidth && current) {
      lines.push(current)
      current = source[index]
      if (lines.length === maxLines) break
    } else {
      current = next
    }
  }

  if (lines.length < maxLines && current) lines.push(current)

  if (lines.length === maxLines) {
    const joined = lines.join("")
    if (joined.length < source.length) {
      let last = lines[maxLines - 1]
      while (ctx.measureText(`${last}…`).width > maxWidth && last.length > 1) {
        last = last.slice(0, -1)
      }
      lines[maxLines - 1] = `${last}…`
    }
  }

  return lines
}

function drawSpacedText(ctx, text, x, y, letterSpacing) {
  let cursor = x
  for (let index = 0; index < text.length; index++) {
    const char = text[index]
    ctx.fillText(char, cursor, y)
    cursor += ctx.measureText(char).width + letterSpacing
  }
}

function drawMotif(ctx, motif, palette) {
  ctx.save()
  ctx.strokeStyle = palette.line
  ctx.fillStyle = palette.line
  ctx.lineWidth = 2

  if (motif === "waves") {
    for (let line = 0; line < 3; line++) {
      const y = 1130 + line * 50
      ctx.globalAlpha = 0.22 - line * 0.05
      ctx.beginPath()
      ctx.moveTo(60, y)
      ctx.quadraticCurveTo(300, y - 26, 540, y)
      ctx.quadraticCurveTo(780, y + 26, 1020, y)
      ctx.stroke()
    }
  } else if (motif === "clouds") {
    const clouds = [
      { x: 180, y: 1080, rx: 220, ry: 54 },
      { x: 620, y: 1140, rx: 260, ry: 60 },
      { x: 360, y: 1200, rx: 180, ry: 44 }
    ]
    clouds.forEach((cloud, index) => {
      ctx.globalAlpha = 0.16 - index * 0.03
      ctx.beginPath()
      ctx.ellipse(cloud.x, cloud.y, cloud.rx, cloud.ry, 0, 0, Math.PI * 2)
      ctx.fill()
    })
  } else if (motif === "trees") {
    const trees = [
      { x: 150, h: 240 },
      { x: 300, h: 330 },
      { x: 470, h: 270 },
      { x: 640, h: 360 },
      { x: 810, h: 260 },
      { x: 950, h: 300 }
    ]
    trees.forEach((tree, index) => {
      ctx.globalAlpha = 0.16 - (index % 3) * 0.03
      ctx.beginPath()
      ctx.moveTo(tree.x, 1260)
      ctx.lineTo(tree.x - 62, 1260)
      ctx.lineTo(tree.x, 1260 - tree.h)
      ctx.lineTo(tree.x + 62, 1260)
      ctx.closePath()
      ctx.fill()
    })
  }

  ctx.restore()
}

/**
 * 预加载模板登记的插画图层。
 * 无素材时返回空对象，页面无需等待；单张图片失败只跳过该层，不阻断生成。
 */
function loadAssets(canvas, spec) {
  const names = (spec && spec.template && spec.template.assets) || []
  if (!canvas || !names.length) return Promise.resolve({})

  return Promise.all(
    names.map(
      (name) =>
        new Promise((resolve) => {
          const image = canvas.createImage()
          image.onload = () => resolve({ name, image })
          image.onerror = () => resolve(null)
          image.src = `/assets/dream-card/${name}.png`
        })
    )
  ).then((results) => {
    const map = {}
    results.forEach((item) => {
      if (item) map[item.name] = item.image
    })
    return map
  })
}

function draw(ctx, spec, images) {
  const palette = spec.template.palette
  ctx.clearRect(0, 0, WIDTH, HEIGHT)

  const background = ctx.createLinearGradient(0, 0, 0, HEIGHT)
  background.addColorStop(0, palette.top)
  background.addColorStop(0.56, palette.mid)
  background.addColorStop(1, palette.bottom)
  ctx.fillStyle = background
  ctx.fillRect(0, 0, WIDTH, HEIGHT)

  const glow = ctx.createRadialGradient(770, 250, 30, 770, 250, 620)
  glow.addColorStop(0, palette.glow)
  glow.addColorStop(1, "rgba(0,0,0,0)")
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, WIDTH, HEIGHT)

  // 月亮
  ctx.save()
  ctx.beginPath()
  ctx.arc(820, 236, 86, 0, Math.PI * 2)
  ctx.closePath()
  ctx.shadowColor = "rgba(244,240,232,0.35)"
  ctx.shadowBlur = 60
  ctx.fillStyle = palette.moon
  ctx.fill()
  ctx.restore()

  ctx.save()
  ctx.beginPath()
  ctx.arc(820, 236, 86, 0, Math.PI * 2)
  ctx.clip()
  const moonShade = ctx.createRadialGradient(792, 206, 8, 820, 236, 110)
  moonShade.addColorStop(0, "rgba(255,255,255,0.92)")
  moonShade.addColorStop(0.62, "rgba(244,240,232,0.96)")
  moonShade.addColorStop(1, "rgba(206,196,178,0.92)")
  ctx.fillStyle = moonShade
  ctx.fillRect(730, 146, 180, 180)
  ctx.restore()

  // 星点（同一梦境每次生成位置一致）
  const random = createRandom(spec.seed)
  for (let index = 0; index < 46; index++) {
    const x = random() * WIDTH
    const y = random() * HEIGHT * 0.82
    const radius = 0.8 + random() * 2.2
    ctx.globalAlpha = 0.12 + random() * 0.5
    ctx.fillStyle = index % 7 === 0 ? palette.accent : "#FFFFFF"
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1

  drawMotif(ctx, spec.template.motif, palette)

  // 预留插画图层：按模板登记的 assets 顺序叠加，全部位于文字之下
  if (images) {
    ;(spec.template.assets || []).forEach((name) => {
      const image = images[name]
      if (!image) return
      ctx.drawImage(image, 0, 0, WIDTH, HEIGHT)
    })
  }

  // 顶部标签与日期
  ctx.fillStyle = palette.sub
  ctx.font = "400 26px sans-serif"
  ctx.textAlign = "left"
  drawSpacedText(ctx, "DREAM ARCHIVE", 90, 148, 9)
  ctx.font = "400 28px sans-serif"
  ctx.textAlign = "right"
  ctx.fillText(spec.dateLabel, WIDTH - 90, 148)
  ctx.textAlign = "left"

  // 标题
  ctx.fillStyle = palette.text
  ctx.font = "600 72px sans-serif"
  const titleLines = wrapText(ctx, spec.title, 880, 2)
  titleLines.forEach((line, index) => {
    ctx.fillText(line, 90, 306 + index * 96)
  })

  const contentTop = 306 + titleLines.length * 96

  ctx.strokeStyle = palette.line
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(90, contentTop + 18)
  ctx.lineTo(300, contentTop + 18)
  ctx.stroke()

  // 关键词胶囊
  let chipX = 90
  let chipY = contentTop + 72
  ctx.font = "400 32px sans-serif"
  ;(spec.keywords || []).forEach((word) => {
    const width = ctx.measureText(word).width + 56
    if (chipX + width > WIDTH - 90) {
      chipX = 90
      chipY += 84
    }
    roundRect(ctx, chipX, chipY, width, 64, 32)
    ctx.fillStyle = palette.chip
    ctx.fill()
    ctx.strokeStyle = palette.chipBorder
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.fillStyle = palette.sub
    ctx.fillText(word, chipX + 28, chipY + 42)
    chipX += width + 24
  })

  // 底部文案
  ctx.fillStyle = palette.sub
  ctx.font = "400 30px sans-serif"
  ctx.fillText("记下它，梦就有了形状。", 90, 1186)

  ctx.strokeStyle = palette.line
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(90, 1272)
  ctx.lineTo(WIDTH - 90, 1272)
  ctx.stroke()

  ctx.globalAlpha = 0.72
  ctx.font = "400 24px sans-serif"
  ctx.fillStyle = palette.sub
  ctx.fillText("模板合成 · AI 未启用", 90, 1332)
  ctx.textAlign = "right"
  ctx.fillText("Dream Archive", WIDTH - 90, 1332)
  ctx.textAlign = "left"
  ctx.globalAlpha = 1
}

module.exports = {
  WIDTH,
  HEIGHT,
  loadAssets,
  draw
}
