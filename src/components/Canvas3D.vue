<script setup>
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useApp } from '../composables/useApp.js'

const { grid, state } = useApp()
const containerRef = ref(null)
let renderer3d = null
let needsGridRebuild = true
let needsPathUpdate = true
let lastPathLength = 0
let lastRobotKey = ''

async function init3D() {
  if (renderer3d) return

  // container
  await nextTick()
  const container = containerRef.value
  if (!container) return

  // retry
  let retries = 0
  while ((container.clientWidth === 0 || container.clientHeight === 0) && retries < 20) {
    await new Promise(r => setTimeout(r, 50))
    retries++
  }

  const w = container.clientWidth
  const h = container.clientHeight
  if (w === 0 || h === 0) {
    console.warn('3D container has no size, aborting init')
    return
  }

  try {
    const THREE = await import('three')
    const { OrbitControls } = await import('three/addons/controls/OrbitControls.js')

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x000000)

    const camera = new THREE.PerspectiveCamera(50, w / h, 0.1, 500)
    const cx = grid.cols / 2, cz = grid.rows / 2
    camera.position.set(cx, Math.max(grid.cols, grid.rows) * 0.8, cz + grid.rows * 0.6)
    camera.lookAt(cx, 0, cz)

    const webglRenderer = new THREE.WebGLRenderer({ antialias: true })
    webglRenderer.setSize(w, h)
    webglRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    webglRenderer.shadowMap.enabled = true
    container.appendChild(webglRenderer.domElement)

    const controls = new OrbitControls(camera, webglRenderer.domElement)
    controls.target.set(cx, 0, cz)
    controls.enableDamping = true
    controls.dampingFactor = 0.05
    controls.maxPolarAngle = Math.PI / 2.1
    controls.update()

    scene.add(new THREE.AmbientLight(0x444444, 2))
    const dirLight = new THREE.DirectionalLight(0xffffff, 2.5)
    dirLight.position.set(grid.cols, 25, -5)
    dirLight.castShadow = true
    dirLight.shadow.mapSize.width = 1024
    dirLight.shadow.mapSize.height = 1024
    scene.add(dirLight)

    const groundGroup = new THREE.Group()
    const obstacleGroup = new THREE.Group()
    const pathGroup = new THREE.Group()
    scene.add(groundGroup, obstacleGroup, pathGroup)

    const groundGeo = new THREE.BoxGeometry(0.95, 0.1, 0.95)
    const markerGeo = new THREE.SphereGeometry(0.3, 16, 16)
    const startMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 0.3 })
    const endMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.3 })

    const gh = new THREE.GridHelper(Math.max(grid.cols, grid.rows), Math.max(grid.cols, grid.rows), 0x222222, 0x111111)
    gh.position.set(cx, -0.01, cz)
    scene.add(gh)

    function buildGrid() {
      groundGroup.traverse(child => {
        if (child.isMesh) {
          if (child.geometry !== groundGeo && child.geometry !== markerGeo) child.geometry.dispose()
          if (child.material !== startMat && child.material !== endMat) child.material.dispose()
        }
      })
      obstacleGroup.traverse(child => {
        if (child.isMesh) { child.geometry.dispose(); child.material.dispose() }
      })
      groundGroup.clear()
      obstacleGroup.clear()

      for (let y = 0; y < grid.rows; y++) {
        for (let x = 0; x < grid.cols; x++) {
          const cell = grid.getCell(x, y)
          if (cell.isObstacle) {
            const h = 0.5 + (cell.elevation || 1) * 0.5
            const geo = new THREE.BoxGeometry(0.92, h, 0.92)
            const shade = 0.08 + (cell.elevation || 1) * 0.02
            const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(shade, shade, shade), roughness: 0.7 })
            const mesh = new THREE.Mesh(geo, mat)
            mesh.position.set(x + 0.5, h / 2, y + 0.5)
            mesh.castShadow = true
            mesh.receiveShadow = true
            obstacleGroup.add(mesh)
          } else {
            const cost = cell.cost
            const t = (cost - 1) / 9
            const v = 0.04 + t * 0.06
            const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(v, v, v), roughness: 0.9 })
            const mesh = new THREE.Mesh(groundGeo, mat)
            mesh.position.set(x + 0.5, 0.05, y + 0.5)
            mesh.receiveShadow = true
            groundGroup.add(mesh)
          }
        }
      }

      // Start marker
      const startMesh = new THREE.Mesh(markerGeo, startMat)
      startMesh.position.set(state.start.x + 0.5, 0.4, state.start.y + 0.5)
      groundGroup.add(startMesh)

      // End marker
      const endMesh = new THREE.Mesh(markerGeo, endMat)
      endMesh.position.set(state.end.x + 0.5, 0.4, state.end.y + 0.5)
      groundGroup.add(endMesh)
    }

    function updatePath() {
      pathGroup.traverse(child => {
        if (child.isMesh) { child.geometry.dispose(); child.material.dispose() }
      })
      pathGroup.clear()
      if (state.pathCells.length < 2) return
      const points = state.pathCells.map(p => new THREE.Vector3(p.x + 0.5, 0.25, p.y + 0.5))
      const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal', 0.3)
      const tubeGeo = new THREE.TubeGeometry(curve, state.pathCells.length * 4, 0.08, 8, false)
      const tubeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.4, roughness: 0.3 })
      pathGroup.add(new THREE.Mesh(tubeGeo, tubeMat))
    }

    let robotMesh = null
    function updateRobot() {
      const rk = state.robotPos ? `${state.robotPos.x},${state.robotPos.y}` : ''
      if (rk === lastRobotKey) return
      lastRobotKey = rk

      if (!state.robotPos) {
        if (robotMesh) { robotMesh.visible = false }
        return
      }
      if (!robotMesh) {
        const geo = new THREE.SphereGeometry(0.25, 16, 16)
        const mat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x3b82f6, emissiveIntensity: 0.5 })
        robotMesh = new THREE.Mesh(geo, mat)
        robotMesh.castShadow = true
        scene.add(robotMesh)
      }
      robotMesh.visible = true
      robotMesh.position.set(state.robotPos.x + 0.5, 0.4, state.robotPos.y + 0.5)
    }

    buildGrid()

    let animId = null
    function animate() {
      animId = requestAnimationFrame(animate)

      if (needsGridRebuild) {
        buildGrid()
        needsGridRebuild = false
      }

      const currentPathLen = state.pathCells.length
      if (currentPathLen !== lastPathLength || needsPathUpdate) {
        updatePath()
        lastPathLength = currentPathLen
        needsPathUpdate = false
      }

      updateRobot()
      controls.update()
      webglRenderer.render(scene, camera)
    }
    animate()

    const onResize = () => {
      const w = container.clientWidth, h = container.clientHeight
      if (w === 0 || h === 0) return
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      webglRenderer.setSize(w, h)
    }
    window.addEventListener('resize', onResize)

    renderer3d = {
      rebuild() { needsGridRebuild = true },
      updatePath() { needsPathUpdate = true },
      destroy() {
        if (animId) cancelAnimationFrame(animId)
        window.removeEventListener('resize', onResize)
        webglRenderer.dispose()
        if (container.contains(webglRenderer.domElement)) {
          container.removeChild(webglRenderer.domElement)
        }
        renderer3d = null
      }
    }
  } catch (err) {
    console.error('3D init failed:', err)
  }
}

watch(() => state.currentView, (view) => {
  if (view === '3d') {
    nextTick(() => {
      if (!renderer3d) {
        init3D()
      } else {
        needsGridRebuild = true
      }
    })
  }
})

watch(() => [state.start.x, state.start.y, state.end.x, state.end.y], () => {
  needsGridRebuild = true
})

onMounted(() => {
  if (state.currentView === '3d') {
    init3D()
  }
})
onUnmounted(() => { if (renderer3d) renderer3d.destroy() })
</script>

<template>
  <div ref="containerRef" class="container-3d" />
</template>

<style scoped>
.container-3d {
  width: 100%;
  height: 100%;
}
</style>
