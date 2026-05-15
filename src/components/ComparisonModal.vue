<script setup>
import { useApp } from '../composables/useApp.js'

const { state } = useApp()
</script>

<template>
  <div class="overlay" v-if="state.showComparison" @click.self="state.showComparison = false">
    <div class="modal">
      <div class="modal-header">
        <h2 class="modal-title">Algorithm Comparison</h2>
        <p class="modal-sub">Performance analysis on the current map</p>
      </div>

      <table class="table">
        <thead>
          <tr>
            <th>Algorithm</th>
            <th>Nodes</th>
            <th>Path Length</th>
            <th>Cost</th>
            <th>Time</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(r, i) in state.comparisonResults"
            :key="r.algorithmName"
            :class="{ best: i === 0 && r.found }"
          >
            <td>{{ r.algorithmName }} {{ i === 0 && r.found ? '★' : '' }}</td>
            <td>{{ r.found ? r.nodesExplored : '—' }}</td>
            <td>{{ r.found ? r.path.length : '—' }}</td>
            <td>{{ r.found ? r.totalCost.toFixed(2) : '—' }}</td>
            <td>{{ r.executionTime }}ms</td>
            <td>
              <span class="badge" :class="r.found ? 'ok' : 'fail'">
                {{ r.found ? '✓ Found' : '✗ No Path' }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>

      <div class="modal-footer">
        <button class="btn" @click="state.showComparison = false">Close</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.8);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 24px;
  min-width: 560px;
  max-width: 90vw;
}

.modal-header { margin-bottom: 16px; }

.modal-title {
  font-size: 16px;
  font-weight: 700;
  color: var(--text);
}

.modal-sub {
  font-size: 12px;
  color: var(--text-muted);
  margin-top: 2px;
}

.table {
  width: 100%;
  border-collapse: collapse;
}

.table th {
  text-align: left;
  padding: 8px 10px;
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--text-muted);
  border-bottom: 1px solid var(--border);
}

.table td {
  padding: 10px;
  font-family: var(--mono);
  font-size: 13px;
  color: var(--text-secondary);
  border-bottom: 1px solid rgba(255, 255, 255, 0.03);
}

.table tr.best td { color: var(--text); font-weight: 600; }

.badge {
  padding: 2px 6px;
  border-radius: 3px;
  font-size: 10px;
  font-weight: 600;
  font-family: var(--font);
}

.badge.ok { background: rgba(34, 197, 94, 0.1); color: var(--green); }
.badge.fail { background: rgba(239, 68, 68, 0.1); color: var(--red); }

.modal-footer {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.btn {
  padding: 6px 16px;
  border: 1px solid var(--border);
  border-radius: 4px;
  background: var(--bg-card);
  color: var(--text);
  font-family: var(--font);
  font-size: 12px;
  cursor: pointer;
  transition: background 0.15s;
}

.btn:hover { background: var(--bg-hover); }
</style>
