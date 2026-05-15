import { reactive, ref } from 'vue'
import { Grid } from '../lib/grid.js'
import { dijkstra } from '../lib/algorithms/dijkstra.js'
import { astar } from '../lib/algorithms/astar.js'
import { bfs } from '../lib/algorithms/bfs.js'
import { dfs } from '../lib/algorithms/dfs.js'
import { generateMaze, generateWarehouse, generateCity, generateRandom, generateTerrain } from '../lib/presets.js'

const COLS = 35
const ROWS = 22

const grid = reactive(new Grid(COLS, ROWS))

const state = reactive({
  start: { x: 1, y: 1 },
  end: { x: COLS - 2, y: ROWS - 2 },
  currentView: '2d',
  currentAlgorithm: 'astar',
  speed: 6,
  isRunning: false,
  currentTool: 'wall',
  brushSize: 1,
  costValue: 5,
  elevationValue: 3,
  // Visualization
  visitedCells: new Map(),
  pathCells: [],
  robotPos: null,
  maxVisitedIndex: 0,
  // Stats
  stats: { algo: '—', nodes: '—', length: '—', cost: '—', time: '—' },
  // Comparison
  comparisonResults: [],
  showComparison: false,
  // Notification
  notification: { msg: '', type: 'info', show: false },
})

const cancelToken = ref({ cancelled: false })

const algorithms = {
  dijkstra: { fn: dijkstra, label: 'Dijkstra' },
  astar: { fn: astar, label: 'A*' },
  bfs: { fn: bfs, label: 'BFS' },
  dfs: { fn: dfs, label: 'DFS' },
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

function clearVisualization() {
  state.visitedCells = new Map()
  state.pathCells = []
  state.robotPos = null
  state.maxVisitedIndex = 0
  state.stats = { algo: '—', nodes: '—', length: '—', cost: '—', time: '—' }
}

function clearAll() {
  cancelToken.value.cancelled = true
  state.isRunning = false
  grid.clear()
  clearVisualization()
}

function loadPreset(name) {
  clearAll()
  switch (name) {
    case 'maze': generateMaze(grid); break
    case 'warehouse': generateWarehouse(grid); break
    case 'city': generateCity(grid); break
    case 'random': generateRandom(grid); break
    case 'terrain': generateTerrain(grid); break
  }
  state.start = { x: 1, y: 1 }
  state.end = { x: COLS - 2, y: ROWS - 2 }
  grid.setObstacle(state.start.x, state.start.y, false)
  grid.setObstacle(state.end.x, state.end.y, false)
}

async function runAlgorithm() {
  if (state.isRunning) {
    cancelToken.value.cancelled = true
    state.isRunning = false
    return
  }

  clearVisualization()
  state.isRunning = true
  cancelToken.value = { cancelled: false }

  if (!grid.isWalkable(state.start.x, state.start.y)) grid.setObstacle(state.start.x, state.start.y, false)
  if (!grid.isWalkable(state.end.x, state.end.y)) grid.setObstacle(state.end.x, state.end.y, false)

  const algo = algorithms[state.currentAlgorithm]
  const startTime = performance.now()
  const result = algo.fn(grid, state.start, state.end)
  const endTime = performance.now()

  result.executionTime = (endTime - startTime).toFixed(2)
  result.algorithmName = algo.label

  const batchSize = Math.max(1, Math.floor(state.speed * 1.5))
  const visitDelay = Math.max(1, Math.round(80 / state.speed))

  for (let i = 0; i < result.visitedOrder.length; i += batchSize) {
    if (cancelToken.value.cancelled) { state.isRunning = false; return }
    for (let j = i; j < Math.min(i + batchSize, result.visitedOrder.length); j++) {
      const v = result.visitedOrder[j]
      state.visitedCells.set(`${v.x},${v.y}`, { x: v.x, y: v.y, index: j })
      state.maxVisitedIndex = j
    }
    state.stats.nodes = Math.min(i + batchSize, result.visitedOrder.length)
    await delay(visitDelay)
  }

  // Animate path
  if (result.found) {
    const pathDelay = Math.max(5, Math.round(60 / state.speed))
    for (let i = 0; i < result.path.length; i++) {
      if (cancelToken.value.cancelled) { state.isRunning = false; return }
      state.pathCells = result.path.slice(0, i + 1)
      await delay(pathDelay)
    }

    const robotDelay = Math.max(10, Math.round(80 / state.speed))
    for (let i = 0; i < result.path.length; i++) {
      if (cancelToken.value.cancelled) { state.isRunning = false; return }
      state.robotPos = { x: result.path[i].x, y: result.path[i].y }
      await delay(robotDelay)
    }
  } else {
    showNotification('No path found! The goal is unreachable.', 'error')
  }

  state.stats = {
    algo: result.algorithmName,
    nodes: result.nodesExplored,
    length: result.found ? result.path.length : '—',
    cost: result.found ? result.totalCost.toFixed(2) : '—',
    time: result.executionTime + 'ms',
  }
  state.isRunning = false
}

function compareAll() {
  if (state.isRunning) return
  clearVisualization()
  state.comparisonResults = []

  for (const [key, algo] of Object.entries(algorithms)) {
    const startTime = performance.now()
    const result = algo.fn(grid, state.start, state.end)
    const endTime = performance.now()
    result.executionTime = (endTime - startTime).toFixed(2)
    result.algorithmName = algo.label
    state.comparisonResults.push(result)
  }

  state.comparisonResults.sort((a, b) => {
    if (!a.found && !b.found) return 0
    if (!a.found) return 1
    if (!b.found) return -1
    return a.totalCost - b.totalCost
  })

  state.showComparison = true
}

function applyTool(cx, cy) {
  const half = Math.floor(state.brushSize / 2)
  for (let dy = -half; dy <= half; dy++) {
    for (let dx = -half; dx <= half; dx++) {
      const x = cx + dx, y = cy + dy
      if (!grid.isValid(x, y)) continue
      if (x === state.start.x && y === state.start.y) continue
      if (x === state.end.x && y === state.end.y) continue

      switch (state.currentTool) {
        case 'wall':
          grid.setObstacle(x, y, true)
          grid.setElevation(x, y, state.elevationValue)
          break
        case 'cost':
          grid.setObstacle(x, y, false)
          grid.setCost(x, y, state.costValue)
          break
        case 'elevation':
          grid.setElevation(x, y, state.elevationValue)
          break
        case 'eraser':
          grid.setObstacle(x, y, false)
          grid.setCost(x, y, 1)
          grid.setElevation(x, y, 0)
          break
        case 'start':
          state.start = { x: cx, y: cy }
          return
        case 'end':
          state.end = { x: cx, y: cy }
          return
      }
    }
  }
}

function showNotification(msg, type = 'info') {
  state.notification = { msg, type, show: true }
  setTimeout(() => { state.notification.show = false }, 3000)
}

export function useApp() {
  return {
    grid,
    state,
    cancelToken,
    clearVisualization,
    clearAll,
    loadPreset,
    runAlgorithm,
    compareAll,
    applyTool,
    showNotification,
    COLS,
    ROWS,
  }
}
