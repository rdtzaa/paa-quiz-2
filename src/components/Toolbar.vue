<script setup>
import { useApp } from '../composables/useApp.js'

const { state, runAlgorithm, compareAll, clearVisualization, clearAll } = useApp()
</script>

<template>
  <header class="toolbar">
    <div class="logo">
      <span class="logo-icon">⬡</span>
      <span class="logo-name">RoboPath</span>
    </div>

    <div class="controls">
      <div class="group">
        <label class="label">Algorithm</label>
        <select v-model="state.currentAlgorithm" class="select">
          <option value="astar">A* Search</option>
          <option value="dijkstra">Dijkstra</option>
          <option value="bfs">BFS</option>
          <option value="dfs">DFS</option>
        </select>
      </div>

      <div class="group">
        <button class="btn btn-run" :class="{ active: state.isRunning }" @click="runAlgorithm">
          {{ state.isRunning ? '■ Stop' : '▶ Run' }}
        </button>
        <button class="btn" @click="compareAll">Compare All</button>
        <button class="btn" @click="clearVisualization">Clear Path</button>
        <button class="btn btn-dim" @click="clearAll">Reset</button>
      </div>

      <div class="group">
        <label class="label">Speed</label>
        <input type="range" v-model.number="state.speed" min="1" max="10" class="slider">
        <span class="speed-val">{{ state.speed }}x</span>
      </div>

      <div class="group view-toggle">
        <button class="btn-view" :class="{ active: state.currentView === '2d' }" @click="state.currentView = '2d'">2D</button>
        <button class="btn-view" :class="{ active: state.currentView === '3d' }" @click="state.currentView = '3d'">3D</button>
      </div>
    </div>
  </header>
</template>

<style scoped>
.toolbar {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  background: var(--bg-panel);
  border-bottom: 1px solid var(--border);
  z-index: 100;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
}

.logo-icon {
  font-size: 18px;
  color: var(--accent);
}

.logo-name {
  font-size: 15px;
  font-weight: 700;
  letter-spacing: -0.3px;
  color: var(--text);
}

.controls {
  display: flex;
  align-items: center;
  gap: 16px;
}

.group {
  display: flex;
  align-items: center;
  gap: 6px;
}

.label {
  font-size: 11px;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.8px;
}

.select {
  appearance: none;
  padding: 5px 10px;
  border: 1px solid var(--border);
  border-radius: 4px;
  background: var(--bg-card);
  color: var(--text);
  font-family: var(--mono);
  font-size: 12px;
  cursor: pointer;
  outline: none;
}

.select:focus { border-color: var(--border-light); }
.select option { background: var(--bg-card); }

.btn {
  padding: 5px 12px;
  border: 1px solid var(--border);
  border-radius: 4px;
  background: var(--bg-card);
  color: var(--text);
  font-family: var(--font);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.15s, border-color 0.15s;
  white-space: nowrap;
}

.btn:hover { background: var(--bg-hover); border-color: var(--border-light); }

.btn-run {
  background: var(--accent);
  border-color: var(--accent);
  color: #fff;
}

.btn-run:hover { background: var(--accent-hover); border-color: var(--accent-hover); }
.btn-run.active { background: var(--red); border-color: var(--red); }

.btn-dim { color: var(--text-secondary); }

.slider {
  -webkit-appearance: none;
  width: 70px;
  height: 3px;
  background: var(--border);
  border-radius: 2px;
  outline: none;
}

.slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--text);
  cursor: pointer;
}

.speed-val {
  font-family: var(--mono);
  font-size: 11px;
  color: var(--text-secondary);
  min-width: 20px;
}

.view-toggle {
  gap: 0;
  border: 1px solid var(--border);
  border-radius: 4px;
  overflow: hidden;
}

.btn-view {
  padding: 5px 14px;
  border: none;
  background: var(--bg-card);
  color: var(--text-secondary);
  font-family: var(--font);
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
}

.btn-view:first-child { border-right: 1px solid var(--border); }
.btn-view.active { background: var(--bg-hover); color: var(--text); }
.btn-view:hover { color: var(--text); }
</style>
