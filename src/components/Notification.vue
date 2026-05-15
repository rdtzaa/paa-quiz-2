<script setup>
import { useApp } from '../composables/useApp.js'

const { state } = useApp()
</script>

<template>
  <div class="notification" :class="{ show: state.notification.show, error: state.notification.type === 'error' }">
    {{ state.notification.msg }}
  </div>
</template>

<style scoped>
.notification {
  position: fixed;
  top: 16px;
  right: 16px;
  padding: 10px 16px;
  border-radius: 6px;
  background: var(--bg-card);
  border: 1px solid var(--border);
  color: var(--text);
  font-size: 13px;
  z-index: 2000;
  transform: translateX(120%);
  transition: transform 0.3s ease;
}

.notification.show { transform: translateX(0); }
.notification.error { border-color: var(--red); color: var(--red); }
</style>
