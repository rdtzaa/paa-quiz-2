<script setup>
import Toolbar from './components/Toolbar.vue'
import Sidebar from './components/Sidebar.vue'
import Canvas2D from './components/Canvas2D.vue'
import Canvas3D from './components/Canvas3D.vue'
import StatsBar from './components/StatsBar.vue'
import ComparisonModal from './components/ComparisonModal.vue'
import Notification from './components/Notification.vue'
import { useApp } from './composables/useApp.js'

const { state } = useApp()
</script>

<template>
  <div class="app">
    <Toolbar />
    <Sidebar />
    <div class="main-area">
      <Canvas2D v-show="state.currentView === '2d'" />
      <Canvas3D v-show="state.currentView === '3d'" />
    </div>
    <StatsBar />
    <ComparisonModal />
    <Notification />
  </div>
</template>

<style>
*,*::before,*::after { margin: 0; padding: 0; box-sizing: border-box; }

:root {
  --bg: #000000;
  --bg-panel: #0a0a0a;
  --bg-card: #111111;
  --bg-hover: #1a1a1a;
  --border: #222222;
  --border-light: #333333;
  --text: #ffffff;
  --text-secondary: #888888;
  --text-muted: #555555;
  --accent: #3b82f6;
  --accent-hover: #60a5fa;
  --green: #22c55e;
  --red: #ef4444;
  --gold: #eab308;
  --font: 'Inter', -apple-system, sans-serif;
  --mono: 'JetBrains Mono', monospace;
}

html, body {
  height: 100%;
  overflow: hidden;
  background: var(--bg);
  color: var(--text);
  font-family: var(--font);
  font-size: 13px;
  -webkit-font-smoothing: antialiased;
}

::-webkit-scrollbar { width: 5px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: #333; border-radius: 3px; }
</style>

<style scoped>
.app {
  display: grid;
  grid-template-rows: 48px 1fr 40px;
  grid-template-columns: 200px 1fr;
  height: 100vh;
}

.main-area {
  grid-row: 2;
  grid-column: 2;
  position: relative;
  background: var(--bg);
  overflow: hidden;
}
</style>
