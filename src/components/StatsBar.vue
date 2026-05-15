<script setup>
import { useApp } from '../composables/useApp.js'

const { state } = useApp()
</script>

<template>
  <footer class="stats-bar">
    <div class="stat">
      <span class="stat-label">Algorithm</span>
      <span class="stat-value">{{ state.stats.algo }}</span>
    </div>
    <div class="stat">
      <span class="stat-label">Nodes Explored</span>
      <span class="stat-value">{{ state.stats.nodes }}</span>
    </div>
    <div class="stat">
      <span class="stat-label">Path Length</span>
      <span class="stat-value">{{ state.stats.length }}</span>
    </div>
    <div class="stat">
      <span class="stat-label">Path Cost</span>
      <span class="stat-value">{{ state.stats.cost }}</span>
    </div>
    <div class="stat">
      <span class="stat-label">Time</span>
      <span class="stat-value">{{ state.stats.time }}</span>
    </div>
  </footer>
</template>

<style scoped>
.stats-bar {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 32px;
  padding: 0 20px;
  background: var(--bg-panel);
  border-top: 1px solid var(--border);
}

.stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1px;
}

.stat-label {
  font-size: 9px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1.2px;
  color: var(--text-muted);
}

.stat-value {
  font-family: var(--mono);
  font-size: 14px;
  font-weight: 600;
  color: var(--text);
}
</style>
