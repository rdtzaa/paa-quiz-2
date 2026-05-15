/**
 * Breadth-First Search (BFS) — explores nodes level by level
 * Uses a FIFO queue, treats all edges as equal weight
 * Guarantees shortest path in unweighted graphs
 */

const key = (x, y) => `${x},${y}`;

export function bfs(grid, start, end) {
  const visited = new Set();
  const visitedOrder = [];
  const prev = {};
  const queue = [];

  const sk = key(start.x, start.y);
  visited.add(sk);
  queue.push({ x: start.x, y: start.y });

  while (queue.length > 0) {
    const current = queue.shift();
    const ck = key(current.x, current.y);
    visitedOrder.push({ x: current.x, y: current.y });

    // goal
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

    for (const neighbor of grid.getNeighbors(current.x, current.y)) {
      const nk = key(neighbor.x, neighbor.y);
      if (visited.has(nk)) continue;
      visited.add(nk);
      prev[nk] = ck;
      queue.push({ x: neighbor.x, y: neighbor.y });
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
