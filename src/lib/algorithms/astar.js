/**
 * A* Algorithm — informed search using heuristic function
 * Combines actual cost (g) with estimated remaining cost (h)
 * More efficient than Dijkstra when a good heuristic is available
 */
import { PriorityQueue } from '../priorityQueue.js';

const key = (x, y) => `${x},${y}`;

// Heuristic functions
function manhattanDistance(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

function euclideanDistance(a, b) {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

export function astar(grid, start, end, heuristicType = 'manhattan') {
  const heuristic = heuristicType === 'euclidean' ? euclideanDistance : manhattanDistance;

  const gScore = {};
  const fScore = {};
  const prev = {};
  const visited = new Set();
  const visitedOrder = [];
  const pq = new PriorityQueue();

  const sk = key(start.x, start.y);
  gScore[sk] = 0;
  fScore[sk] = heuristic(start, end);
  pq.push({ x: start.x, y: start.y }, fScore[sk]);

  while (!pq.isEmpty()) {
    const current = pq.pop();
    const ck = key(current.x, current.y);

    if (visited.has(ck)) continue;
    visited.add(ck);
    visitedOrder.push({ x: current.x, y: current.y });

    // Reached the goal
    if (current.x === end.x && current.y === end.y) {
      const path = reconstructPath(prev, end);
      return {
        path,
        visitedOrder,
        totalCost: gScore[ck],
        nodesExplored: visited.size,
        found: true
      };
    }

    for (const neighbor of grid.getNeighbors(current.x, current.y)) {
      const nk = key(neighbor.x, neighbor.y);
      if (visited.has(nk)) continue;

      const tentativeG = gScore[ck] + neighbor.cost;
      if (gScore[nk] === undefined || tentativeG < gScore[nk]) {
        gScore[nk] = tentativeG;
        fScore[nk] = tentativeG + heuristic(neighbor, end);
        prev[nk] = ck;
        pq.push({ x: neighbor.x, y: neighbor.y }, fScore[nk]);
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
