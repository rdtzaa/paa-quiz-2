<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useApp } from '../composables/useApp.js'

const { grid, state, applyTool } = useApp()

const canvasRef = ref(null)
let ctx = null
let cellSize = 0
let offsetX = 0
let offsetY = 0
let animFrame = null
let glowPhase = 0
let isDrawing = false

function resize() {
  const canvas = canvasRef.value
  if (!canvas) return
  const parent = canvas.parentElement
  const rect = parent.getBoundingClientRect()
  const dpr = window.devicePixelRatio || 1

  canvas.width = rect.width * dpr
  canvas.height = rect.height * dpr
  canvas.style.width = rect.width + 'px'
  canvas.style.height = rect.height + 'px'
  ctx = canvas.getContext('2d')
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

  const cellW = Math.floor(rect.width / grid.cols)
  const cellH = Math.floor(rect.height / grid.rows)
  cellSize = Math.min(cellW, cellH, 36)
  offsetX = Math.floor((rect.width - cellSize * grid.cols) / 2)
  offsetY = Math.floor((rect.height - cellSize * grid.rows) / 2)
}

function screenToGrid(clientX, clientY) {
  const rect = canvasRef.value.getBoundingClientRect()
  const x = Math.floor((clientX - rect.left - offsetX) / cellSize)
  const y = Math.floor((clientY - rect.top - offsetY) / cellSize)
  return { x, y }
}

function onMouseDown(e) {
  e.preventDefault()
  isDrawing = true
  const pos = screenToGrid(e.clientX, e.clientY)
  applyTool(pos.x, pos.y)
}

function onMouseMove(e) {
  if (!isDrawing) return
  const pos = screenToGrid(e.clientX, e.clientY)
  applyTool(pos.x, pos.y)
}

function onMouseUp() { isDrawing = false }

function onTouchStart(e) {
  e.preventDefault()
  isDrawing = true
  const t = e.touches[0]
  const pos = screenToGrid(t.clientX, t.clientY)
  applyTool(pos.x, pos.y)
}

function onTouchMove(e) {
  e.preventDefault()
  if (!isDrawing) return
  const t = e.touches[0]
  const pos = screenToGrid(t.clientX, t.clientY)
  applyTool(pos.x, pos.y)
}

function render() {
  if (!ctx) return
  const rect = canvasRef.value?.parentElement?.getBoundingClientRect()
  if (!rect) return
  const w = rect.width
  const h = rect.height
  const cs = cellSize

  glowPhase += 0.02

  // bg
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, w, h)

  // grid
  for (let y = 0; y < grid.rows; y++) {
    for (let x = 0; x < grid.cols; x++) {
      const px = offsetX + x * cs
      const py = offsetY + y * cs
      const cell = grid.getCell(x, y)

      if (cell.isObstacle) {
        const e = cell.elevation || 1
        const shade = 25 + e * 6
        ctx.fillStyle = `rgb(${shade},${shade},${shade})`
        ctx.fillRect(px, py, cs, cs)
        // Subtle top highlight
        ctx.fillStyle = `rgb(${shade + 15},${shade + 15},${shade + 15})`
        ctx.fillRect(px + 1, py + 1, cs - 2, 2)
      } else {
        const cost = cell.cost
        const t = (cost - 1) / 9
        const v = Math.round(10 + t * 15)
        ctx.fillStyle = `rgb(${v},${v},${v})`
        ctx.fillRect(px, py, cs, cs)
      }

      // line
      ctx.strokeStyle = 'rgba(255,255,255,0.04)'
      ctx.lineWidth = 0.5
      ctx.strokeRect(px, py, cs, cs)
    }
  }

  // cell
  if (state.visitedCells.size > 0) {
    const maxIdx = state.maxVisitedIndex || 1
    for (const [, v] of state.visitedCells) {
      const px = offsetX + v.x * cs
      const py = offsetY + v.y * cs
      const t = v.index / maxIdx

      const r = Math.round(30 + t * 40)
      const g = Math.round(80 + t * 10)
      const b = Math.round(180 - t * 40)
      const alpha = 0.45
      ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`
      ctx.fillRect(px + 1, py + 1, cs - 2, cs - 2)
    }
  }

  // path
  if (state.pathCells.length > 1) {
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = Math.max(2, cs * 0.2)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(offsetX + state.pathCells[0].x * cs + cs / 2, offsetY + state.pathCells[0].y * cs + cs / 2)
    for (let i = 1; i < state.pathCells.length; i++) {
      ctx.lineTo(offsetX + state.pathCells[i].x * cs + cs / 2, offsetY + state.pathCells[i].y * cs + cs / 2)
    }
    ctx.stroke()
  }

  // Start
  drawMarker(state.start.x, state.start.y, '#22c55e', 'S')
  // End
  drawMarker(state.end.x, state.end.y, '#ef4444', 'G')

  // Robot
  if (state.robotPos) {
    drawRobot(state.robotPos.x, state.robotPos.y)
  }

  animFrame = requestAnimationFrame(render)
}

function drawMarker(gx, gy, color, label) {
  const cs = cellSize
  const px = offsetX + gx * cs + cs / 2
  const py = offsetY + gy * cs + cs / 2
  const r = cs * 0.35

  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(px, py, r, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#fff'
  ctx.font = `bold ${Math.max(9, cs * 0.35)}px Inter, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(label, px, py + 1)
}

function drawRobot(gx, gy) {
  const cs = cellSize
  const px = offsetX + gx * cs + cs / 2
  const py = offsetY + gy * cs + cs / 2
  const r = cs * 0.3

  ctx.fillStyle = '#3b82f6'
  ctx.beginPath()
  ctx.arc(px, py, r, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#fff'
  ctx.font = `bold ${Math.max(8, cs * 0.3)}px Inter, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('→', px, py)
}

onMounted(() => {
  resize()
  render()
  window.addEventListener('resize', resize)
})

onUnmounted(() => {
  if (animFrame) cancelAnimationFrame(animFrame)
  window.removeEventListener('resize', resize)
})
</script>

<template>
  <canvas
    ref="canvasRef"
    class="canvas"
    @mousedown="onMouseDown"
    @mousemove="onMouseMove"
    @mouseup="onMouseUp"
    @mouseleave="onMouseUp"
    @touchstart.prevent="onTouchStart"
    @touchmove.prevent="onTouchMove"
    @touchend="onMouseUp"
  />
</template>

<style scoped>
.canvas {
  display: block;
  width: 100%;
  height: 100%;
  cursor: crosshair;
}
</style>
