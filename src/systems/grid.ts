import mapsJson from '../data/maps.json';
import { CELL } from '../config';

export type CellType = 'open' | 'block' | 'road' | 'spawn' | 'hq' | 'bridge' | 'water';

export interface Cell {
  x: number;          // col
  y: number;          // row
  type: CellType;
  tower: boolean;     // occupied by a tower
  teeth: boolean;     // dragon's teeth placed
  demolished: boolean;// bridge blown
  mines: number;      // remaining mine charges
  mineDmg: number;
}

const CHAR_MAP: Record<string, CellType> = {
  '.': 'open', '#': 'block', r: 'road', S: 'spawn', H: 'hq', B: 'bridge', w: 'water',
};

export class GameGrid {
  cells: Cell[][] = [];   // [row][col]
  cols: number;
  rows: number;
  spawns: { x: number; y: number }[] = [];
  hq!: { x: number; y: number };

  constructor(mapKey: string) {
    const rows: string[] = (mapsJson as Record<string, { rows: string[] }>)[mapKey].rows;
    this.rows = rows.length;
    this.cols = rows[0].length;
    for (let y = 0; y < this.rows; y++) {
      const row: Cell[] = [];
      for (let x = 0; x < this.cols; x++) {
        const type = CHAR_MAP[rows[y][x]];
        row.push({ x, y, type, tower: false, teeth: false, demolished: false, mines: 0, mineDmg: 0 });
        if (type === 'spawn') this.spawns.push({ x, y });
        if (type === 'hq') this.hq = { x, y };
      }
      this.cells.push(row);
    }
  }

  at(x: number, y: number): Cell | null {
    if (x < 0 || y < 0 || x >= this.cols || y >= this.rows) return null;
    return this.cells[y][x];
  }

  isRoad(c: Cell): boolean {
    return (c.type === 'road' || c.type === 'spawn' || c.type === 'hq' || (c.type === 'bridge' && !c.demolished));
  }

  buildable(c: Cell): boolean {
    return c.type === 'open' && !c.tower;
  }

  /** A* over road cells; dragon's teeth are passable but expensive. */
  findPath(from: { x: number; y: number }): { x: number; y: number }[] | null {
    const key = (x: number, y: number) => y * this.cols + x;
    const open = new Map<number, number>(); // key -> f
    const g = new Map<number, number>();
    const came = new Map<number, number>();
    const h = (x: number, y: number) => Math.abs(x - this.hq.x) + Math.abs(y - this.hq.y);
    const start = key(from.x, from.y);
    g.set(start, 0);
    open.set(start, h(from.x, from.y));
    while (open.size) {
      let bestK = -1; let bestF = Infinity;
      for (const [k, f] of open) if (f < bestF) { bestF = f; bestK = k; }
      open.delete(bestK);
      const cx = bestK % this.cols; const cy = Math.floor(bestK / this.cols);
      if (cx === this.hq.x && cy === this.hq.y) {
        const path: { x: number; y: number }[] = [{ x: cx, y: cy }];
        let cur = bestK;
        while (came.has(cur)) {
          cur = came.get(cur)!;
          path.push({ x: cur % this.cols, y: Math.floor(cur / this.cols) });
        }
        return path.reverse();
      }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const nx = cx + dx; const ny = cy + dy;
        const cell = this.at(nx, ny);
        if (!cell || !this.isRoad(cell)) continue;
        const stepCost = cell.teeth ? 7 : 1;
        const nk = key(nx, ny);
        const ng = (g.get(bestK) ?? 0) + stepCost;
        if (ng < (g.get(nk) ?? Infinity)) {
          g.set(nk, ng);
          came.set(nk, bestK);
          open.set(nk, ng + h(nx, ny));
        }
      }
    }
    return null;
  }

  /** every spawn can still reach HQ (used to validate teeth/demolition placement) */
  allSpawnsConnected(): boolean {
    return this.spawns.every((s) => this.findPath(s) !== null);
  }

  static toPx(x: number, y: number): { px: number; py: number } {
    return { px: x * CELL + CELL / 2, py: y * CELL + CELL / 2 };
  }

  static toCell(px: number, py: number): { x: number; y: number } {
    return { x: Math.floor(px / CELL), y: Math.floor(py / CELL) };
  }
}
