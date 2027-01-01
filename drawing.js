// The grid holds the image at its native resolution. Zoom and grid lines are display-only.
const transparent = '#00000000';

function blank(size, color = transparent) {
  return Array.from({ length: size }, () => Array(size).fill(color));
}

function copyGrid(grid) {
  return grid.map(row => row.slice());
}

function paint(canvas, grid, previous) {
  const size = grid.length;
  if (canvas.width !== size || canvas.height !== size) {
    canvas.width = canvas.height = size;
  }
  const ctx = canvas.getContext('2d');
  grid.forEach((row, y) => row.forEach((color, x) => {
    if (previous?.[y][x] === color) return;
    // A stroke replaces a pixel. Repeated samples must not accumulate alpha.
    if (color.length === 9) ctx.clearRect(x, y, 1, 1);
    if (color === transparent) return;
    ctx.fillStyle = color;
    ctx.fillRect(x, y, 1, 1);
  }));
}

function stamp(grid, x, y, color, width) {
  const offset = Math.floor((width - 1) / 2);
  for (let j = y - offset; j < y - offset + width; j++) {
    for (let i = x - offset; i < x - offset + width; i++) {
      if (grid[j] && i >= 0 && i < grid.length) grid[j][i] = color;
    }
  }
}

// Bresenham also fills gaps between sparse pointer samples.
function line(a, b, plot) {
  let { x, y } = a;
  const dx = Math.abs(b.x - x), dy = Math.abs(b.y - y);
  const sx = x < b.x ? 1 : -1, sy = y < b.y ? 1 : -1;
  let error = dx - dy;
  while (true) {
    plot(x, y);
    if (x === b.x && y === b.y) return;
    const twice = 2 * error;
    if (twice > -dy) { error -= dy; x += sx; }
    if (twice < dx) { error += dx; y += sy; }
  }
}

function rectangle(a, b, plot) {
  const c = { x: a.x, y: b.y }, d = { x: b.x, y: a.y };
  line(a, c, plot);
  line(c, b, plot);
  line(b, d, plot);
  line(d, a, plot);
}

function circle(a, b, plot) {
  let x = Math.round(Math.hypot(b.x - a.x, b.y - a.y)), y = 0;
  let error = 1 - x;
  while (x >= y) {
    for (const i of [-1, 1]) {
      for (const j of [-1, 1]) {
        plot(a.x + i * x, a.y + j * y);
        plot(a.x + i * y, a.y + j * x);
      }
    }
    y++;
    if (error < 0) error += 2 * y + 1;
    else { x--; error += 2 * (y - x) + 1; }
  }
}

function fill(grid, start, color) {
  const target = grid[start.y][start.x];
  if (target === color) return;
  const stack = [[start.x, start.y]];
  while (stack.length) {
    const [x, y] = stack.pop();
    if (grid[y]?.[x] !== target) continue;
    grid[y][x] = color;
    stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
}

const shapes = { line, rectangle, circle };

function strokeTo(stroke, point) {
  const { tool, before, color, width, start, last } = stroke;
  if (tool === 'fill') {
    fill(stroke.grid, start, color);
    return;
  }
  const plot = (x, y) => stamp(stroke.grid, x, y, color, width);
  if (shapes[tool]) {
    stroke.grid = copyGrid(before);
    shapes[tool](start, point, plot);
  } else {
    line(last, point, plot);
  }
  stroke.last = point;
}
