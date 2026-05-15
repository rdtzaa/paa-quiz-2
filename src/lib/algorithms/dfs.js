/**
 * Depth-First Search (DFS) — explores as deep as possible before backtracking
 * Uses a LIFO stack
 * Does NOT guarantee shortest path
 * Useful for maze exploration and connectivity checking
 */

const key = (x, y) => `${x},${y}`;

export function dfs(grid, start, end) {
  const visited = new Set();
  const visitedOrder = [];
  const prev = {};
  const stack = [];

  const sk = key(start.x, start.y);
  stack.push({ x: start.x, y: start.y });

  while (stack.length > 0) {
    const current = stack.pop();
    const ck = key(current.x, current.y);

    if (visited.has(ck)) continue;
    visited.add(ck);
    visitedOrder.push({ x: current.x, y: current.y });

    // Goal
    if (current.x === end.x && current.y === end.y) {
      const path = reconstructPath(prev, end);
      return {
        path,
        visitedOrder,
        totalCost: calculatePathCost(grid, path),
        nodesExplored: visited.size,
        found: true
      };
    }

    // neighbors
    const neighbors = grid.getNeighbors(current.x, current.y).reverse();
    for (const neighbor of neighbors) {
      const nk = key(neighbor.x, neighbor.y);
      if (visited.has(nk)) continue;
      prev[nk] = ck;
      stack.push({ x: neighbor.x, y: neighbor.y });
    }
  }

  return {
    path: [],
    visitedOrder,
    totalCost: Infinity,
    nodesExplored: visited.size,
    found: false
  };
}

function reconstructPath(prev, end) {
  const path = [];
  let current = key(end.x, end.y);
  while (current) {
    const [x, y] = current.split(',').map(Number);
    path.unshift({ x, y });
    current = prev[current];
  }
  return path;
}

function calculatePathCost(grid, path) {
  let cost = 0;
  for (let i = 1; i < path.length; i++) {
    const dx = Math.abs(path[i].x - path[i - 1].x);
    const dy = Math.abs(path[i].y - path[i - 1].y);
    const moveCost = (dx + dy === 2) ? 1.414 : 1;
    cost += grid.getCost(path[i].x, path[i].y) * moveCost;
  }
  return cost;
}
