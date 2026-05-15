export class Grid {
  constructor(cols = 30, rows = 20) {
    this.cols = cols;
    this.rows = rows;
    this.cells = [];
    this.allowDiagonal = true;
    this.init();
  }

  init() {
    this.cells = [];
    for (let y = 0; y < this.rows; y++) {
      this.cells[y] = [];
      for (let x = 0; x < this.cols; x++) {
        this.cells[y][x] = { cost: 1, isObstacle: false, elevation: 0 };
      }
    }
  }

  isValid(x, y) {
    return x >= 0 && x < this.cols && y >= 0 && y < this.rows;
  }

  isWalkable(x, y) {
    return this.isValid(x, y) && !this.cells[y][x].isObstacle;
  }

  getCell(x, y) {
    return this.isValid(x, y) ? this.cells[y][x] : null;
  }

  getCost(x, y) {
    return this.isValid(x, y) ? this.cells[y][x].cost : Infinity;
  }

  setCost(x, y, cost) {
    if (this.isValid(x, y)) this.cells[y][x].cost = Math.max(1, Math.min(10, cost));
  }

  setObstacle(x, y, val = true) {
    if (this.isValid(x, y)) this.cells[y][x].isObstacle = val;
  }

  setElevation(x, y, val) {
    if (this.isValid(x, y)) this.cells[y][x].elevation = Math.max(0, Math.min(5, val));
  }

  getNeighbors(x, y) {
    const neighbors = [];
    const dirs4 = [
      [0, -1], [1, 0], [0, 1], [-1, 0]
    ];
    const dirsDiag = [
      [1, -1], [1, 1], [-1, 1], [-1, -1]
    ];

    for (const [dx, dy] of dirs4) {
      const nx = x + dx, ny = y + dy;
      if (this.isWalkable(nx, ny)) {
        neighbors.push({ x: nx, y: ny, cost: this.cells[ny][nx].cost });
      }
    }

    if (this.allowDiagonal) {
      for (const [dx, dy] of dirsDiag) {
        const nx = x + dx, ny = y + dy;
        if (this.isWalkable(nx, ny)) {
          if (this.isWalkable(x + dx, y) && this.isWalkable(x, y + dy)) {
            neighbors.push({ x: nx, y: ny, cost: this.cells[ny][nx].cost * 1.414 });
          }
        }
      }
    }

    return neighbors;
  }

  clear() {
    this.init();
  }

  clearPath() {
  }

  toJSON() {
    return { cols: this.cols, rows: this.rows, cells: this.cells, allowDiagonal: this.allowDiagonal };
  }

  static fromJSON(data) {
    const grid = new Grid(data.cols, data.rows);
    grid.cells = data.cells;
    grid.allowDiagonal = data.allowDiagonal;
    return grid;
  }
}
