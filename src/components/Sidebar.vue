<script setup>
import { useApp } from '../composables/useApp.js'

const { state, loadPreset, grid } = useApp()

const tools = [
  { id: 'wall', icon: '■', label: 'Wall' },
  { id: 'eraser', icon: '◻', label: 'Eraser' },
  { id: 'cost', icon: '◈', label: 'Cost' },
  { id: 'elevation', icon: '▲', label: 'Height' },
  { id: 'start', icon: '●', label: 'Start' },
  { id: 'end', icon: '◎', label: 'Goal' },
]

const presets = [
  { id: 'maze', icon: '⊞', label: 'Maze' },
  { id: 'warehouse', icon: '⊟', label: 'Warehouse' },
  { id: 'city', icon: '⊠', label: 'City' },
  { id: 'random', icon: '⋮', label: 'Random' },
  { id: 'terrain', icon: '∿', label: 'Terrain' },
]
</script>

<template>
  <aside class="sidebar">
    <!-- Tools -->
    <div class="section">
      <div class="section-title">Tools</div>
      <div class="tool-grid">
        <button
          v-for="tool in tools" :key="tool.id"
          class="tool-btn"
          :class="{ active: state.currentTool === tool.id }"
          @click="state.currentTool = tool.id"
        >
          <span class="tool-icon">{{ tool.icon }}</span>
          <span>{{ tool.label }}</span>
        </button>
      </div>
    </div>

    <!-- Brush Size -->
    <div class="section">
      <div class="section-title">Brush</div>
      <div class="brush-row">
        <button
          v-for="s in [1, 3, 5]" :key="s"
          class="brush-btn"
          :class="{ active: state.brushSize === s }"
          @click="state.brushSize = s"
        >{{ s }}×{{ s }}</button>
      </div>
    </div>

    <!-- Cost slider -->
    <div class="section" v-show="state.currentTool === 'cost'">
      <div class="section-title">Cost Value</div>
      <div class="slider-row">
        <input type="range" v-model.number="state.costValue" min="1" max="10" class="slider">
        <span class="slider-val">{{ state.costValue }}</span>
      </div>
    </div>

    <!-- Elevation slider -->
    <div class="section" v-show="state.currentTool === 'wall' || state.currentTool === 'elevation'">
      <div class="section-title">Height</div>
      <div class="slider-row">
        <input type="range" v-model.number="state.elevationValue" min="1" max="5" class="slider">
        <span class="slider-val">{{ state.elevationValue }}</span>
      </div>
    </div>

    <!-- Diagonal Toggle -->
    <div class="section">
      <div class="section-title">Movement</div>
      <label class="toggle-row">
        <span>Diagonal</span>
        <input type="checkbox" v-model="grid.allowDiagonal" class="toggle-input">
        <span class="toggle-track"><span class="toggle-knob"></span></span>
      </label>
    </div>

    <!-- Presets -->
    <div class="section">
      <div class="section-title">Presets</div>
      <div class="preset-grid">
        <button
          v-for="p in presets" :key="p.id"
          class="preset-btn"
          @click="loadPreset(p.id)"
        >
          <span class="preset-icon">{{ p.icon }}</span>
          {{ p.label }}
        </button>
      </div>
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  grid-row: 2;
  grid-column: 1;
  background: var(--bg-panel);
  border-right: 1px solid var(--border);
  padding: 12px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.section {
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border);
}

.section:last-child { border-bottom: none; }

.section-title {
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1.2px;
  color: var(--text-muted);
  margin-bottom: 8px;
}

.tool-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px;
}

.tool-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 8px;
  border: 1px solid transparent;
  border-radius: 4px;
  background: transparent;
  color: var(--text-secondary);
  font-family: var(--font);
  font-size: 11px;
  cursor: pointer;
  transition: all 0.15s;
}

.tool-btn:hover { background: var(--bg-hover); color: var(--text); }
.tool-btn.active { border-color: var(--border-light); background: var(--bg-card); color: var(--text); }

.tool-icon { font-size: 12px; width: 14px; text-align: center; }

.brush-row {
  display: flex;
  gap: 4px;
}

.brush-btn {
  flex: 1;
  padding: 5px;
  border: 1px solid transparent;
  border-radius: 4px;
  background: transparent;
  color: var(--text-secondary);
  font-family: var(--mono);
  font-size: 10px;
  text-align: center;
  cursor: pointer;
  transition: all 0.15s;
}

.brush-btn:hover { color: var(--text); }
.brush-btn.active { border-color: var(--border-light); background: var(--bg-card); color: var(--text); }

.slider-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.slider {
  -webkit-appearance: none;
  flex: 1;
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

.slider-val {
  font-family: var(--mono);
  font-size: 12px;
  color: var(--text-secondary);
  min-width: 16px;
  text-align: right;
}

.toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  font-size: 12px;
  color: var(--text-secondary);
}

.toggle-input { display: none; }

.toggle-track {
  position: relative;
  width: 32px;
  height: 18px;
  background: var(--border);
  border-radius: 9px;
  transition: background 0.2s;
}

.toggle-knob {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 14px;
  height: 14px;
  background: var(--text-secondary);
  border-radius: 50%;
  transition: transform 0.2s, background 0.2s;
}

.toggle-input:checked + .toggle-track { background: var(--accent); }
.toggle-input:checked + .toggle-track .toggle-knob { transform: translateX(14px); background: #fff; }

.preset-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px;
}

.preset-btn {
  padding: 6px 4px;
  border: 1px solid transparent;
  border-radius: 4px;
  background: transparent;
  color: var(--text-secondary);
  font-family: var(--font);
  font-size: 11px;
  cursor: pointer;
  text-align: center;
  transition: all 0.15s;
}

.preset-btn:hover { background: var(--bg-hover); color: var(--text); border-color: var(--border); }

.preset-icon { margin-right: 2px; }
</style>
