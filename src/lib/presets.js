export function generateMaze(grid) {
  grid.clear();
  const visited = new Set();
  const walls = [];

  for (let y = 0; y < grid.rows; y++) {
    for (let x = 0; x < grid.cols; x++) {
      grid.setObstacle(x, y, true);
    }
  }

  function carve(x, y) {
    grid.setObstacle(x, y, false);
    visited.add(`${x},${y}`);

    const dirs = [[0, -2], [2, 0], [0, 2], [-2, 0]];
    shuffle(dirs);

    for (const [dx, dy] of dirs) {
      const nx = x + dx, ny = y + dy;
      if (nx >= 0 && nx < grid.cols && ny >= 0 && ny < grid.rows && !visited.has(`${nx},${ny}`)) {
        // Carve wall between
        grid.setObstacle(x + dx / 2, y + dy / 2, false);
        carve(nx, ny);
      }
    }
  }

  // start
  carve(1, 1);
  // check
  grid.setObstacle(1, 1, false);
  grid.setObstacle(grid.cols - 2, grid.rows - 2, false);
}

export function generateWarehouse(grid) {
  grid.clear();
  const shelfWidth = 3;
  const aisleWidth = 2;
  const margin = 2;

  for (let x = margin; x < grid.cols - margin; x += shelfWidth + aisleWidth) {
    for (let sx = 0; sx < shelfWidth && x + sx < grid.cols - margin; sx++) {
      for (let y = margin; y < grid.rows - margin; y++) {
        // Leave gaps for cross-aisles
        if (y % 6 === 0 || y % 6 === 1) continue;
        grid.setObstacle(x + sx, y, true);
        grid.setElevation(x + sx, y, 3);
      }
    }
  }
}

export function generateCity(grid) {
  grid.clear();
  const blockSize = 4;
  const roadWidth = 2;

  for (let by = 0; by < grid.rows; by++) {
    for (let bx = 0; bx < grid.cols; bx++) {
      const inRoadX = (bx % (blockSize + roadWidth)) < roadWidth;
      const inRoadY = (by % (blockSize + roadWidth)) < roadWidth;

      if (!inRoadX && !inRoadY) {
        grid.setObstacle(bx, by, true);
        grid.setElevation(bx, by, 2 + Math.floor(Math.random() * 3));
        grid.setCost(bx, by, 1);
      } else {
        grid.setCost(bx, by, 1 + Math.floor(Math.random() * 2));
      }
    }
  }

  for (let d = 0; d < 3; d++) {
    grid.setObstacle(d, d, false);
    grid.setObstacle(grid.cols - 1 - d, grid.rows - 1 - d, false);
  }
}

export function generateRandom(grid, density = 0.25) {
  grid.clear();
  for (let y = 0; y < grid.rows; y++) {
    for (let x = 0; x < grid.cols; x++) {
      if (Math.random() < density) {
        grid.setObstacle(x, y, true);
        grid.setElevation(x, y, 1 + Math.floor(Math.random() * 4));
      } else {
        grid.setCost(x, y, 1 + Math.floor(Math.random() * 4));
      }
    }
  }

  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      grid.setObstacle(1 + dx, 1 + dy, false);
      grid.setObstacle(grid.cols - 2 + dx, grid.rows - 2 + dy, false);
    }
  }
}

export function generateTerrain(grid) {
  grid.clear();
  for (let y = 0; y < grid.rows; y++) {
    for (let x = 0; x < grid.cols; x++) {
      const nx = x / grid.cols;
      const ny = y / grid.rows;
      const noise = Math.sin(nx * 12) * Math.cos(ny * 8) * 0.5 +
        Math.sin(nx * 5 + ny * 7) * 0.3 +
        Math.cos(nx * 3 - ny * 11) * 0.2;
      const cost = Math.max(1, Math.min(10, Math.round((noise + 1) * 5)));
      grid.setCost(x, y, cost);
      grid.setElevation(x, y, Math.max(0, Math.min(5, Math.round((noise + 1) * 2.5))));

      if (noise > 0.7 && Math.random() > 0.5) {
        grid.setObstacle(x, y, true);
        grid.setElevation(x, y, 4);
      }
    }
  }
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (grid.isValid(1 + dx, 1 + dy)) { grid.setObstacle(1 + dx, 1 + dy, false); grid.setCost(1 + dx, 1 + dy, 1); }
      if (grid.isValid(grid.cols - 2 + dx, grid.rows - 2 + dy)) { grid.setObstacle(grid.cols - 2 + dx, grid.rows - 2 + dy, false); grid.setCost(grid.cols - 2 + dx, grid.rows - 2 + dy, 1); }
    }
  }
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}
