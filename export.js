'use strict';

// Use the same row-major arrangement for both the export preview and the file.
// Empty cells in the last row stay transparent. Never include editor overlays.
function sheetCanvas(frames, columns, scale) {
  const size = frames[0].length * scale;
  const tile = document.createElement('canvas');
  const sheet = document.createElement('canvas');
  sheet.width = columns * size;
  sheet.height = Math.ceil(frames.length / columns) * size;
  const ctx = sheet.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  frames.forEach((grid, i) => {
    paint(tile, grid);
    ctx.drawImage(tile, (i % columns) * size, Math.floor(i / columns) * size, size, size);
  });
  return sheet;
}

// PNG chunks use big-endian integers and a CRC over the type and payload.
const crcTable = Uint32Array.from({ length: 256 }, (_, i) => {
  for (let bit = 0; bit < 8; bit++) i = (i >>> 1) ^ ((i & 1) ? 0xedb88320 : 0);
  return i;
});

function word(value) {
  return [value >>> 24, (value >>> 16) & 255, (value >>> 8) & 255, value & 255];
}

function pngChunk(type, bytes) {
  const chunk = new Uint8Array(bytes.length + 12);
  chunk.set(word(bytes.length));
  chunk.set(new TextEncoder().encode(type), 4);
  chunk.set(bytes, 8);
  let crc = 0xffffffff;
  for (let i = 4; i < chunk.length - 4; i++) crc = crcTable[(crc ^ chunk[i]) & 255] ^ (crc >>> 8);
  chunk.set(word(crc ^ 0xffffffff), chunk.length - 4);
  return chunk;
}

async function compressGrid(grid, scale) {
  // Build unpremultiplied RGBA rows directly, with PNG filter type 0.
  const stride = 1 + grid.length * scale * 4;
  const raw = new Uint8Array(stride * grid.length * scale);
  grid.forEach((row, y) => {
    const start = y * scale * stride;
    let offset = start + 1;
    for (const color of row) {
      const rgba = word(parseInt(color.slice(1).padEnd(8, 'F'), 16));
      for (let x = 0; x < scale; x++) {
        raw.set(rgba, offset);
        offset += 4;
      }
    }
    for (let j = 1; j < scale; j++) raw.copyWithin(start + j * stride, start, start + stride);
  });
  const compressed = new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate'));
  return new Uint8Array(await new Response(compressed).arrayBuffer());
}

async function animatedPNG({ frames, fps }, scale) {
  const size = word(frames[0].length * scale);
  const chunks = [
    new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', [...size, ...size, 8, 6, 0, 0, 0]),
    pngChunk('acTL', [...word(frames.length), ...word(0)])
  ];
  let sequence = 0;
  for (const [i, grid] of frames.entries()) {
    // Replace the whole previous frame, including fully transparent pixels.
    chunks.push(pngChunk('fcTL', [
      ...word(sequence++), ...size, ...size, ...word(0), ...word(0), 0, 1, 0, fps, 0, 0
    ]));
    const data = await compressGrid(grid, scale);
    if (i === 0) chunks.push(pngChunk('IDAT', data));
    else {
      const frame = new Uint8Array(data.length + 4);
      frame.set(word(sequence++));
      frame.set(data, 4);
      chunks.push(pngChunk('fdAT', frame));
    }
  }
  chunks.push(pngChunk('IEND', []));
  return new Blob(chunks, { type: 'image/png' });
}

function download(blob, filename) {
  const link = document.createElement('a');
  link.download = filename;
  link.href = URL.createObjectURL(blob);
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}

function exportDialog() {
  const total = artwork.frames.length;
  const size = currentGrid().length;
  const choices = [
    ['frame', 'Current frame · PNG'],
    ['sheet', 'Sprite sheet · PNG'],
    ['animation', 'Animation · APNG'],
    ['project', 'Editable project · JSON']
  ];
  const formats = choices.map(([id, label]) => {
    const disabled = id === 'animation' && (total < 2 || !window.CompressionStream);
    return '<option value="' + id + '"' + (disabled ? ' disabled' : '') + '>' + label + '</option>';
  });
  openDialog('Export', '<label>Format<select id="format">' + formats.join('') + '</select></label>' +
    '<div class="export-fields"><label id="countLabel">Columns<select id="columns"></select></label>' +
    '<label id="scaleLabel">Scale<select id="pixelSize"></select></label></div>' +
    '<div class="checker" id="exportPreview"></div><p id="fileInfo" role="status"></p>' +
    '<p id="exportError" role="alert"></p>', 'Download PNG', () => {
      exportFile();
      return false;
    });
  const format = $('format'), columns = $('columns'), scale = $('pixelSize');
  for (let i = 1; i <= total; i++) columns.add(new Option(i, i));
  columns.value = total <= 8 ? total : Math.ceil(Math.sqrt(total));
  format.value = total > 1 ? 'sheet' : 'frame';
  let timer;
  const stop = () => clearInterval(timer);
  dialog.addEventListener('close', stop, { once: true });

  function refresh(resetScale = false) {
    stop();
    const sheet = format.value === 'sheet', animated = format.value === 'animation';
    const project = format.value === 'project';
    const cols = sheet ? Number(columns.value) : 1;
    const rows = sheet ? Math.ceil(total / cols) : 1;
    const chosen = resetScale ? (format.value === 'frame' ? 10 : 1) : Number(scale.value);
    scale.replaceChildren();
    for (const n of [1, 2, 4, 6, 8, 10, 12, 16, 32]) {
      const px = n * size;
      if (px * Math.max(cols, rows) > 8192 || px * px * (animated ? total : cols * rows) > 16777216) break;
      scale.add(new Option(n + '×', n));
      if (n <= chosen) scale.value = n;
    }
    $('countLabel').hidden = !sheet;
    $('scaleLabel').hidden = project;
    $('exportError').textContent = '';
    $('confirm').textContent = 'Download ' + (project ? 'JSON' : animated ? 'APNG' : 'PNG');
    const holder = $('exportPreview');
    holder.hidden = project;
    if (project) {
      $('fileInfo').textContent = 'Keeps all frames, colors and playback speed. Reopen this file from Gallery.';
      return;
    }
    const preview = sheetCanvas(sheet ? artwork.frames : [currentGrid()], cols, 1);
    holder.replaceChildren(preview);
    const px = size * Number(scale.value);
    const details = sheet ? total + ' frames · ' + px + ' × ' + px + ' px each · left to right, then down'
      : animated ? total + ' frames · ' + artwork.fps + ' FPS · loop'
      : 'Frame ' + (frameIndex + 1) + ' of ' + total;
    $('fileInfo').textContent = px * cols + ' × ' + px * rows + ' px · ' + details;
    if (animated) {
      let i = 0;
      paint(preview, artwork.frames[0]);
      timer = setInterval(() => {
        i = (i + 1) % total;
        paint(preview, artwork.frames[i]);
      }, 1000 / artwork.fps);
    }
  }

  async function exportFile() {
    const name = artwork.name.replace(/[^\p{L}\p{N}._ -]/gu, '_');
    const kind = format.value, factor = Number(scale.value);
    const controls = [format, scale, columns, $('confirm')];
    controls.forEach(control => { control.disabled = true; });
    try {
      if (kind === 'project') {
        download(new Blob([JSON.stringify(artwork)], { type: 'application/json' }), name + '.json');
      } else if (kind === 'animation') {
        const file = await animatedPNG(artwork, factor);
        if (!dialog.open || $('format') !== format) return;
        download(file, name + '-animation.png');
      } else {
        const sheet = kind === 'sheet';
        const out = sheetCanvas(sheet ? artwork.frames : [currentGrid()], sheet ? Number(columns.value) : 1, factor);
        const file = await new Promise(resolve => out.toBlob(resolve, 'image/png'));
        if (!file) throw new Error('PNG encoding failed');
        if (!dialog.open || $('format') !== format) return;
        download(file, name + (sheet ? '-sheet' : '') + '.png');
      }
      dialog.close();
    } catch {
      if ($('format') === format) $('exportError').textContent = 'Export failed. Try a smaller scale or another format.';
    } finally {
      if ($('format') === format) controls.forEach(control => { control.disabled = false; });
    }
  }
  format.onchange = () => refresh(true);
  columns.onchange = scale.onchange = () => refresh();
  refresh(true);
}
