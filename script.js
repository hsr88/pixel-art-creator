'use strict';

const $ = id => document.getElementById(id);
const canvas = $('pixelCanvas');
const stage = $('stage');
const dialog = $('dialog');
const icons = {
  play: 'M6 4l13 8-13 8z',
  pause: 'M7 5h2v14H7zM15 5h2v14h-2z',
  left: 'M20 12H4m7-7-7 7 7 7',
  right: 'M4 12h16m-7-7 7 7-7 7',
  copy: 'M9 9h12v12H9zM15 6V3H3v12h3',
  onion: 'M15 10a6 6 0 1 1-12 0 6 6 0 1 1 12 0ZM21 14a6 6 0 1 1-12 0 6 6 0 1 1 12 0Z',
  pencil: 'M4 16 17 3a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L8 20l-6 2zM15 5l4 4M4 16l4 4',
  erase: 'm3 13 10-10a2 2 0 0 1 3 0l5 5a2 2 0 0 1 0 3L11 21H8l-5-5a2 2 0 0 1 0-3ZM8 8l8 8M10 21h12',
  fill: 'm3 11 8-8 9 9-9 9a2 2 0 0 1-3 0l-6-6q-1-2 1-4ZM3 12h16M4 2l8 8M21 16q-4 5 0 6 4-1 0-6Z',
  pick: 'm14 6 4-4a2.8 2.8 0 0 1 4 4l-4 4M11 5l8 8M12 7l-9 9v3l-1 3 3-1h3l9-9',
  line: 'M5 19 19 5M3 17h4v4H3zM17 3h4v4h-4z',
  rectangle: 'M4 4h16v16H4z',
  circle: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  hand: 'M7 12V5a1.6 1.6 0 1 1 3.2 0v5-7a1.6 1.6 0 1 1 3.2 0v7-6a1.6 1.6 0 1 1 3.2 0v7-4a1.6 1.6 0 1 1 3.2 0v8c0 8-10 10-14 3l-3.5-6c-1-2 1.5-3 3-1L7 13z',
  trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  keyboard: 'M2 5h20v14H2zM6 9h.1m3.9 0h.1m3.9 0h.1m3.9 0h.1M6 12h.1m3.9 0h.1m3.9 0h.1m3.9 0h.1M8 16h8',
  plus: 'M5 12h14M12 5v14', minus: 'M5 12h14', close: 'M6 6l12 12M6 18 18 6',
  gallery: 'M3 4h18v16H3zM3 16l5-5 5 5 3-3 5 5M17 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z',
  save: 'M4 3h12l5 5v13H3V3zM8 3v6h8V3M7 21v-7h10v7',
  download: 'M12 3v12M7 10l5 5 5-5M4 15v5h16v-5',
  undo: 'M9 5 3 11l6 6M3 11h11a6 6 0 0 1 6 6v2',
  redo: 'M15 5l6 6-6 6m6-6H10a6 6 0 0 0-6 6v2',
  grid: 'M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18',
  fit: 'M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5M8 8h8v8H8z',
  expand: 'M14 4h6v6m0-6-7 7M4 14v6h6m-6 0 7-7',
  canvas: 'M4 7V4h3m10 0h3v3m0 10v3h-3M7 20H4v-3M4 11v2m16-2v2M11 4h2m-2 16h2',
  mouse: 'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0zM5 10h14m-7-8v8m4-5v2'
};

const tools = [
  ['draw', 'Pencil', 'B'], ['erase', 'Eraser', 'E'], ['fill', 'Fill', 'F'],
  ['pick', 'Eyedropper', 'I'], ['line', 'Line', 'L'], ['rectangle', 'Rectangle', 'R'],
  ['circle', 'Circle', 'C'], ['hand', 'Pan', 'H']
];
const colorContext = document.createElement('canvas').getContext('2d');
const palettes = {
  Studio: [
    '#FFFFFF', '#D6D8E1', '#969AAC', '#616578', '#333647', '#121320',
    '#FFC2CB', '#FF728B', '#F94568', '#EA284B', '#AF2454', '#742857',
    '#FFF193', '#FFD257', '#FFAC43', '#FF804D', '#F25132', '#B64028',
    '#CAFC88', '#83E660', '#3CCF88', '#32E0C0', '#0AB5A0', '#147A77',
    '#91DDFF', '#4FA4FF', '#5556E8', '#AE8CFF', '#D963F7', '#FF81CC'
  ],
  'Sunset Lake': sunsetColors,
  Pastel: Array.from({ length: 30 }, (_, i) => {
    colorContext.fillStyle = 'hsl(' + (i % 6 * 55) + ', 76%, ' + (92 - Math.floor(i / 6) * 7) + '%)';
    return colorContext.fillStyle.toUpperCase();
  }),
  Grayscale: Array.from({ length: 30 }, (_, i) =>
    '#' + Math.round(255 * (29 - i) / 29).toString(16).padStart(2, '0').repeat(3).toUpperCase())
};
const landscape = {
  name: 'Sunset Lake',
  fps: defaultFps,
  frames: [sunsetPixels.map(row => Array.from(row, code => sunsetColors[code.charCodeAt(0) - 65]))]
};
const undoStack = [], redoStack = [];
const jelly = jellyJump();
const saved = new WeakSet([landscape, jelly]);
const recent = [];
let artwork = landscape;
let frameIndex = 0;
const currentGrid = () => artwork.frames[frameIndex];
let tool = 'draw', previousTool = 'draw', color = '#AE8CFF';
let stroke = null;
let zoom = 1;
let messageTimer;

function notify(text) {
  clearTimeout(messageTimer);
  $('message').textContent = text;
  $('message').hidden = false;
  messageTimer = setTimeout(() => { $('message').hidden = true; }, 2700);
}

function selectTool(next) {
  if (stroke) return;
  if (next === 'pick' && tool !== 'pick') previousTool = tool;
  tool = next;
  $('cursor').hidden = true;
  $('mobileTool').textContent = $('toolName').textContent = tools.find(item => item[0] === tool)[1];
  $('board').style.cursor = tool === 'hand' ? 'grab' : 'crosshair';
  $('brush').disabled = ['fill', 'pick', 'hand'].includes(tool);
  $('pick').setAttribute('aria-pressed', tool === 'pick');
  document.querySelectorAll('[data-tool]').forEach(button => {
    button.setAttribute('aria-pressed', button.dataset.tool === tool);
  });
}

function setupTools() {
  for (const [id, label, key] of tools) {
    if (id === 'line' || id === 'hand') {
      const separator = document.createElement('span');
      separator.className = 'divider';
      $('tools').append(separator);
    }
    const button = document.createElement('button');
    button.dataset.tool = id;
    button.title = label + ' (' + key + ')';
    button.setAttribute('aria-label', label);
    button.dataset.icon = id === 'draw' ? 'pencil' : id;
    button.onclick = () => selectTool(id);
    $('tools').append(button);
  }
  document.querySelectorAll('[data-icon]').forEach(item => {
    const path = icons[item.dataset.icon];
    item.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + path + '"/></svg>';
  });
  selectTool(tool);
}

function setColor(next) {
  color = next.toUpperCase().replace(/^(#[0-9A-F]{6})FF$/, '$1');
  const alpha = parseInt(color.slice(7) || 'FF', 16);
  $('colorPicker').value = color.slice(0, 7);
  $('colorPicker').parentElement.style.setProperty('--swatch', color);
  $('opacity').value = alpha;
  $('alphaValue').textContent = Math.round(alpha * 100 / 255) + '%';
  $('hex').value = color.slice(1);
  document.querySelectorAll('.swatch').forEach(button => {
    button.setAttribute('aria-pressed', button.dataset.color === color);
  });
}

function swatch(value) {
  const button = document.createElement('button');
  button.className = 'swatch';
  button.dataset.color = value;
  button.style.setProperty('--swatch', value);
  button.title = value;
  button.setAttribute('aria-label', value);
  button.onclick = () => setColor(value);
  return button;
}

function renderColors() {
  $('colorPalette').replaceChildren(...palettes[$('palette').value].map(swatch));
  const source = recent.length ? recent : [...new Set(currentGrid().flat())];
  document.querySelector('.recent h3').textContent = recent.length ? 'Recent colors' : 'From artwork';
  const slots = Array.from({ length: 6 }, (_, index) => {
    const value = source.length > 6 ? source[Math.round(index * (source.length - 1) / 5)] : source[index];
    if (value) return swatch(value);
    const empty = document.createElement('span');
    empty.className = 'empty';
    return empty;
  });
  $('recentColors').replaceChildren(...slots);
  setColor(color);
}

function rememberColor(value) {
  const index = recent.indexOf(value);
  if (index >= 0) recent.splice(index, 1);
  recent.unshift(value);
  recent.length = Math.min(recent.length, 6);
  renderColors();
}

$('palette').onchange = renderColors;
$('pick').onclick = () => selectTool('pick');
$('colorPicker').oninput = e => setColor(e.target.value + color.slice(7));
$('opacity').oninput = e => setColor(color.slice(0, 7) + Number(e.target.value).toString(16).padStart(2, '0'));
$('hex').onchange = e => {
  let hex = e.target.value.trim().replace(/^#/, '');
  if (hex.length === 3 || hex.length === 4) hex = hex.replace(/./g, '$&$&');
  if (/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(hex)) setColor('#' + hex);
  else { setColor(color); notify('Use RGB, RGBA, RRGGBB or RRGGBBAA.'); }
};
$('hex').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };

// The stroke grid changes in place. Keep a snapshot to repaint only changed cells.
let displayed = [];
function render(grid) {
  paint(canvas, grid, displayed.length === grid.length ? displayed : null);
  displayed = copyGrid(grid);
  const preview = $('preview');
  if (preview.width !== canvas.width || preview.height !== canvas.height) {
    preview.width = preview.height = canvas.width;
  }
  const ctx = preview.getContext('2d');
  ctx.clearRect(0, 0, preview.width, preview.height);
  ctx.drawImage(canvas, 0, 0);
}

function layout() {
  const size = currentGrid().length;
  const padding = parseFloat(getComputedStyle(stage).paddingLeft);
  const available = Math.min(stage.clientWidth, stage.clientHeight) - padding * 2;
  const fit = Math.max(1, Math.floor(available / size));
  const cell = Math.max(1, Math.round(fit * zoom));
  $('board').style.width = $('board').style.height = cell * size + 'px';
  $('board').style.setProperty('--cell', cell + 'px');
  $('zoom').textContent = Math.round(zoom * 100) + '%';
  $('smaller').disabled = zoom <= 0.5;
  $('larger').disabled = zoom >= 4;
  $('cursor').hidden = true;
}

function setZoom(next) {
  const before = $('board').getBoundingClientRect();
  const bounds = stage.getBoundingClientRect();
  const centerX = bounds.left + stage.clientWidth / 2;
  const centerY = bounds.top + stage.clientHeight / 2;
  zoom = Math.max(.5, Math.min(4, next));
  layout();
  const after = $('board').getBoundingClientRect();
  stage.scrollLeft += after.left + (centerX - before.left) * after.width / before.width - centerX;
  stage.scrollTop += after.top + (centerY - before.top) * after.height / before.height - centerY;
}

function show(next, index = 0) {
  stopPlayback();
  const resized = next.frames[0].length !== currentGrid().length;
  artwork = next;
  if (resized) zoom = 1;
  $('projectName').textContent = artwork.name;
  $('dimensions').textContent = next.frames[0].length + ' × ' + next.frames[0].length + ' px';
  $('undo').disabled = !undoStack.length;
  $('redo').disabled = !redoStack.length;
  $('fps').value = next.fps;
  refreshFrames();
  selectFrame(index);
  if (!recent.length) renderColors();
  layout();
}

// A stroke owns its grid. Other frames can be shared across history snapshots.
function commit(next, index = frameIndex) {
  undoStack.push({ artwork, frameIndex });
  if (undoStack.length > 60) undoStack.shift();
  redoStack.length = 0;
  show(next, index);
}

function commitGrid(grid) {
  const frames = artwork.frames.slice();
  frames[frameIndex] = grid;
  commit({ ...artwork, frames });
}

function step(from, to) {
  if (stroke || !from.length) return;
  to.push({ artwork, frameIndex });
  const state = from.pop();
  show(state.artwork, state.frameIndex);
}

$('undo').onclick = () => step(undoStack, redoStack);
$('redo').onclick = () => step(redoStack, undoStack);
$('smaller').onclick = () => setZoom(zoom - .25);
$('larger').onclick = () => setZoom(zoom + .25);
$('fit').onclick = $('zoom').onclick = () => setZoom(1);
$('grid').onclick = () => {
  $('lines').hidden = !$('lines').hidden;
  $('grid').setAttribute('aria-pressed', !$('lines').hidden);
};
new ResizeObserver(layout).observe(stage);

function position(e) {
  const r = canvas.getBoundingClientRect();
  const count = currentGrid().length;
  return {
    x: Math.floor((e.clientX - r.left) * count / r.width),
    y: Math.floor((e.clientY - r.top) * count / r.height)
  };
}

function inside({ x, y }) {
  return x >= 0 && y >= 0 && x < currentGrid().length && y < currentGrid().length;
}

function hover(point) {
  const valid = inside(point);
  $('coords').textContent = valid ? 'X ' + point.x + '  Y ' + point.y : '';
  const cursor = $('cursor');
  cursor.hidden = !valid || tool === 'hand';
  if (cursor.hidden) return;
  const width = stroke?.width ?? ($('brush').disabled ? 1 : Number($('brush').value));
  const offset = Math.floor((width - 1) / 2);
  const count = currentGrid().length;
  const left = Math.max(0, point.x - offset), top = Math.max(0, point.y - offset);
  const pct = n => 100 * n / count + '%';
  cursor.style.left = pct(left);
  cursor.style.top = pct(top);
  cursor.style.width = pct(Math.min(count, point.x - offset + width) - left);
  cursor.style.height = pct(Math.min(count, point.y - offset + width) - top);
}

canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('pointerdown', e => {
  if (stroke || !e.isPrimary || (e.button !== 0 && e.button !== 2)) return;
  const point = position(e);
  if (!inside(point)) return;
  e.preventDefault();
  stopPlayback();
  const active = e.button === 2 ? 'erase' : tool;
  if (active === 'pick') {
    setColor(currentGrid()[point.y][point.x]);
    selectTool(previousTool === 'erase' || previousTool === 'hand' ? 'draw' : previousTool);
    return;
  }
  // Only hardware events have an active pointer that the browser can capture.
  if (e.isTrusted) canvas.setPointerCapture(e.pointerId);
  stroke = { id: e.pointerId, tool: active };
  if (active === 'hand') {
    stroke.left = stage.scrollLeft + e.clientX;
    stroke.top = stage.scrollTop + e.clientY;
    $('board').style.cursor = 'grabbing';
    return;
  }
  const erase = active === 'erase' || (color.length === 9 && color.endsWith('00'));
  Object.assign(stroke, {
    before: currentGrid(), grid: copyGrid(currentGrid()), start: point, last: point,
    color: erase ? transparent : color, width: Number($('brush').value)
  });
  strokeTo(stroke, point);
  render(stroke.grid);
});

function move(e) {
  const point = position(e);
  if (e.pointerType === 'mouse') hover(point);
  if (!stroke || e.pointerId !== stroke.id || stroke.tool === 'fill') return;
  if (stroke.tool === 'hand') {
    stage.scrollLeft = stroke.left - e.clientX;
    stage.scrollTop = stroke.top - e.clientY;
    return;
  }
  if (point.x === stroke.last?.x && point.y === stroke.last.y) return;
  // Finish at the boundary, but never bridge a trip outside the canvas.
  if (!inside(point) && !stroke.last) return;
  if (!stroke.last) stroke.last = point;
  strokeTo(stroke, point);
  if (!inside(point) && !shapes[stroke.tool]) stroke.last = null;
  render(stroke.grid);
}

function finish(cancel = false) {
  if (!stroke) return;
  const done = stroke;
  stroke = null;
  if (canvas.hasPointerCapture(done.id)) canvas.releasePointerCapture(done.id);
  if (done.tool === 'hand') {
    $('board').style.cursor = 'grab';
    return;
  }
  const changed = done.grid.some((row, y) => row.some((value, x) => value !== done.before[y][x]));
  if (cancel || !changed) { render(currentGrid()); return; }
  commitGrid(done.grid);
  if (done.tool !== 'erase') rememberColor(done.color);
}

canvas.addEventListener('pointermove', move);
canvas.addEventListener('pointerup', e => {
  if (e.pointerId !== stroke?.id) return;
  move(e);
  finish();
});
canvas.addEventListener('pointerleave', () => { $('cursor').hidden = true; $('coords').textContent = ''; });
for (const name of ['pointercancel', 'lostpointercapture']) {
  canvas.addEventListener(name, e => { if (e.pointerId === stroke?.id) finish(true); });
}
window.addEventListener('blur', () => finish(true));

// Dialog contents are fixed markup. User names and saved drawings are inserted via DOM properties.
function openDialog(title, html, action, submit) {
  stopPlayback();
  if (stroke) finish(true);
  $('dialogTitle').textContent = title;
  $('content').innerHTML = html;
  $('confirm').parentElement.hidden = !action;
  $('confirm').disabled = false;
  $('confirm').textContent = action || '';
  $('form').onsubmit = e => {
    e.preventDefault();
    if (submit && submit() !== false) dialog.close();
  };
  dialog.showModal();
}
$('close').onclick = $('cancel').onclick = () => dialog.close();

function nameDialog(create) {
  const nameField = '<label>Artwork name<input id="name" class="field" maxlength="60" required></label>';
  const gridField = '<label>Grid size<select id="gridSize">' +
    [16, 32, 48, 64].map(size => '<option value="' + size + '">' + size + ' × ' + size + ' px</option>').join('') +
    '</select></label><label>Background<select id="background">' +
    '<option value="clear">Transparent</option><option value="white">White</option></select></label>';
  openDialog(create ? 'New canvas' : 'Rename artwork', nameField + (create ? gridField : ''),
    create ? 'Create canvas' : 'Rename', () => {
      const name = $('name').value.trim() || 'Untitled';
      if (create) {
        const base = $('background').value === 'white' ? '#FFFFFF' : transparent;
        commit({ name, frames: [blank(Number($('gridSize').value), base)], fps: defaultFps }, 0);
        selectTool('draw');
        setZoom(1);
      } else if (name !== artwork.name) commit({ ...artwork, name });
    });
  if (create) $('gridSize').value = '32';
  $('name').value = create ? 'Untitled' : artwork.name;
  $('name').focus();
  $('name').select();
}

$('new').onclick = () => nameDialog(true);
$('rename').onclick = () => nameDialog(false);
$('clear').onclick = () => {
  openDialog('Clear frame?', '<p>This frame will become transparent. You can undo this change.</p>',
    'Clear frame', () => commitGrid(blank(currentGrid().length)));
};

function readGallery() {
  const list = JSON.parse(localStorage.getItem('pixelArtGallery') || '[]');
  if (!Array.isArray(list)) throw new Error('Invalid gallery');
  return list;
}

$('save').onclick = () => {
  if (stroke) return;
  try {
    const list = readGallery();
    list.push({ ...artwork, gridSize: currentGrid().length, timestamp: Date.now() });
    localStorage.setItem('pixelArtGallery', JSON.stringify(list));
    saved.add(artwork);
    notify('Saved to this browser’s gallery');
  } catch {
    notify('Gallery full or unavailable. Export a project file to keep your work.');
  }
};

$('gallery').onclick = () => {
  openDialog('Gallery', '<p id="galleryInfo">Saved in this browser · Select a drawing to open it.</p><div class="cards"></div>');
  const cards = $('content').querySelector('.cards');
  const picker = document.createElement('input');
  picker.type = 'file';
  picker.accept = '.json,application/json';
  picker.hidden = true;
  const load = document.createElement('button');
  load.className = 'secondary';
  load.type = 'button';
  load.textContent = 'Open project file…';
  load.onclick = () => picker.click();
  cards.before(load, picker);
  picker.onchange = async () => {
    const file = picker.files[0];
    if (!file) return;
    try {
      if (file.size > 16 * 1024 * 1024) throw new Error('File too large');
      const project = readProject(JSON.parse(await file.text()));
      if (!project) throw new Error('Invalid project');
      if (!dialog.open || !picker.isConnected) return;
      saved.add(project);
      commit(project, 0);
      dialog.close();
    } catch {
      if (picker.isConnected) $('galleryInfo').textContent = 'Choose a valid Pixel Art Creator JSON project (max 16 MB).';
      picker.value = '';
    }
  };
  function addCard(item) {
    const button = document.createElement('button');
    button.type = 'button';
    const thumbnail = document.createElement('canvas');
    paint(thumbnail, item.frames[0]);
    const label = document.createElement('span');
    label.textContent = item.name;
    button.title = item.name;
    const info = document.createElement('small');
    info.textContent = item.frames.length === 1 ? '1 frame' : item.frames.length + ' frames · ' + item.fps + ' FPS';
    button.append(thumbnail, label, info);
    button.onclick = () => {
      saved.add(item);
      commit(item, 0);
      setZoom(1);
      dialog.close();
    };
    cards.append(button);
  }
  try {
    readGallery().reverse().map(readProject).filter(Boolean).forEach(addCard);
  } catch {
    $('galleryInfo').textContent = 'Local gallery unavailable. You can still open and export project files.';
  }
  addCard(jelly);
  addCard(landscape);
};

$('expand').onclick = () => {
  openDialog(artwork.name, '<canvas class="full" id="largePreview"></canvas>');
  let i = frameIndex;
  const preview = $('largePreview');
  paint(preview, currentGrid());
  if (artwork.frames.length > 1) {
    const timer = setInterval(() => {
      i = (i + 1) % artwork.frames.length;
      paint(preview, artwork.frames[i]);
    }, 1000 / artwork.fps);
    dialog.addEventListener('close', () => clearInterval(timer), { once: true });
  }
};

$('export').onclick = exportDialog;

$('help').onclick = () => {
  const rows = tools.map(([, label, key]) => [label, key]).concat([
    ['Undo / redo', 'Ctrl Z / Ctrl Shift Z'], ['Save to gallery', 'Ctrl S'],
    ['Play / pause', 'Space'], ['Previous / next frame', ', / .'],
    ['Add / duplicate frame', 'N / D'], ['Onion skin', 'O'],
    ['Grid', 'G'], ['Zoom', '+ / −'], ['Fit to window', '0'], ['Quick erase', 'Right-click']
  ]);
  openDialog('Shortcuts', '<div class="shortcuts">' + rows.map(([label, key]) =>
    '<span>' + label + '</span><kbd>' + key + '</kbd>').join('') + '</div>');
};

document.addEventListener('keydown', e => {
  if (dialog.open || e.target.matches('input, select, textarea') || e.altKey) return;
  if (stroke) {
    if (e.key === 'Escape') finish(true);
    return;
  }
  const key = e.key.toLowerCase();
  if (e.ctrlKey || e.metaKey) {
    const action = { s: 'save', z: e.shiftKey ? 'redo' : 'undo', y: 'redo' }[key];
    if (action) { e.preventDefault(); $(action).click(); }
    return;
  }
  if (key === ' ' && artwork.frames.length > 1) {
    e.preventDefault();
    if (!e.repeat) $('play').click();
    return;
  }
  if (key === ',' || key === '.') {
    stopPlayback();
    const length = artwork.frames.length;
    selectFrame((frameIndex + (key === ',' ? -1 : 1) + length) % length);
    return;
  }
  const next = tools.find(item => item[2].toLowerCase() === key);
  if (next) selectTool(next[0]);
  const action = {
    n: 'addFrame', d: 'duplicate', o: 'onion', g: 'grid',
    '+': 'larger', '=': 'larger', '-': 'smaller', '0': 'fit', '?': 'help'
  }[key];
  if (action) $(action).click();
});

window.addEventListener('beforeunload', e => {
  if (!saved.has(artwork)) {
    e.preventDefault();
    e.returnValue = true;
  }
});

setupTools();
setupTimeline();
show(landscape);
