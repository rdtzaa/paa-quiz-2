/**
 * Dijkstra's Algorithm — finds the shortest path in a weighted graph
 * Uses a min-priority queue to always expand the lowest-cost node
 * Guarantees optimal path when all edge weights are non-negative
 */
import { PriorityQueue } from '../priorityQueue.js';

const key = (x, y) => `${x},${y}`;

export function dijkstra(grid, start, end) {
  const dist = {};
  const prev = {};
  const visited = new Set();
  const visitedOrder = [];
  const pq = new PriorityQueue();

  const sk = key(start.x, start.y);
  dist[sk] = 0;
  pq.push({ x: start.x, y: start.y }, 0);

  while (!pq.isEmpty()) {
    const current = pq.pop();
    const ck = key(current.x, current.y);

    if (visited.has(ck)) continue;
    visited.add(ck);
    visitedOrder.push({ x: current.x, y: current.y });

    // goal
    if (current.x === end.x && current.y === end.y) {
      const path = reconstructPath(prev, end);
      return {
        path,
        visitedOrder,
        totalCost: dist[ck],
        nodesExplored: visited.size,
        found: true
      };
    }

    for (const neighbor of grid.getNeighbors(current.x, current.y)) {
      const nk = key(neighbor.x, neighbor.y);
      if (visited.has(nk)) continue;

      const newDist = dist[ck] + neighbor.cost;
      if (dist[nk] === undefined || newDist < dist[nk]) {
        dist[nk] = newDist;
        prev[nk] = ck;
        pq.push({ x: neighbor.x, y: neighbor.y }, newDist);
      }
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
