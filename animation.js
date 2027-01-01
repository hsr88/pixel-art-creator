'use strict';

const maxFrames = 64;
const defaultFps = 8;

function validGrid(grid, size) {
  return Array.isArray(grid) && grid.length === size &&
    grid.every(row => Array.isArray(row) && row.length === size &&
      row.every(c => typeof c === 'string' && /^#[a-f0-9]{6}([a-f0-9]{2})?$/i.test(c)));
}

function readProject(item) {
  // Gallery entries from the original editor are single, opaque grids.
  const frames = item?.frames ?? [item?.grid];
  const size = frames?.[0]?.length;
  if (!Array.isArray(frames) || !frames.length || frames.length > maxFrames ||
      !size || size > 128 || !frames.every(grid => validGrid(grid, size))) return null;

  const name = typeof item.name === 'string' && item.name ? item.name : 'Untitled';
  const fps = Number.isInteger(item.fps) && item.fps >= 1 && item.fps <= 60 ? item.fps : defaultFps;
  return { name, frames, fps };
}

let playTimer = null;
let onion = false;
const thumbnails = new WeakMap();
function refreshFrames() {
  const total = artwork.frames.length;
  const strip = $('frames');
  while (strip.children.length > total) strip.lastChild.remove();
  artwork.frames.forEach((grid, i) => {
    let button = strip.children[i];
    if (!button) {
      button = document.createElement('button');
      button.className = 'frame';
      button.setAttribute('aria-label', 'Frame ' + (i + 1));
      const number = document.createElement('span');
      number.textContent = i + 1;
      button.append(document.createElement('canvas'), number);
      button.onclick = () => { stopPlayback(); selectFrame(i); };
      strip.append(button);
    }
    const thumb = button.firstChild;
    if (thumbnails.get(thumb) !== grid) {
      paint(thumb, grid);
      thumbnails.set(thumb, grid);
    }
  });
  $('play').disabled = $('deleteFrame').disabled = $('onion').disabled = total === 1;
  $('duplicate').disabled = $('addFrame').disabled = total >= maxFrames;
  $('addFrame').title = total >= maxFrames ? 'Maximum of ' + maxFrames + ' frames' : 'Add blank frame (N)';
  $('example').hidden = artwork !== landscape;
}

function showOnion() {
  const layer = $('onionLayer');
  const total = artwork.frames.length;
  layer.hidden = !onion || !!playTimer || total < 2;
  if (!layer.hidden) paint(layer, artwork.frames[(frameIndex + total - 1) % total]);
  $('onion').setAttribute('aria-pressed', onion && total > 1);
}

function selectFrame(i) {
  if (stroke) return;
  const strip = $('frames');
  strip.children[frameIndex]?.setAttribute('aria-pressed', false);
  frameIndex = i;
  const button = strip.children[i];
  button.setAttribute('aria-pressed', true);
  const x = button.offsetLeft;
  if (x < strip.scrollLeft) strip.scrollLeft = x;
  if (x + button.offsetWidth > strip.scrollLeft + strip.clientWidth) {
    strip.scrollLeft = x + button.offsetWidth - strip.clientWidth;
  }
  $('counter').textContent = (i + 1) + ' / ' + artwork.frames.length;
  $('left').disabled = i === 0;
  $('right').disabled = i === artwork.frames.length - 1;
  render(currentGrid());
  showOnion();
}

function moveFrame(delta) {
  if (stroke) return;
  const frames = artwork.frames.slice();
  const next = frameIndex + delta;
  const [grid] = frames.splice(frameIndex, 1);
  frames.splice(next, 0, grid);
  commit({ ...artwork, frames }, next);
}

function insertFrame(copy) {
  if (stroke || artwork.frames.length >= maxFrames) return;
  const frames = artwork.frames.slice();
  frames.splice(frameIndex + 1, 0, copy ? copyGrid(currentGrid()) : blank(currentGrid().length));
  commit({ ...artwork, frames }, frameIndex + 1);
}

function setPlayButton(playing) {
  const label = playing ? 'Pause animation' : 'Play animation';
  $('play').setAttribute('aria-label', label);
  $('play').title = label + ' (Space)';
  $('play').querySelector('path').setAttribute('d', playing ? icons.pause : icons.play);
}

function stopPlayback() {
  if (!playTimer) return;
  clearInterval(playTimer);
  playTimer = null;
  setPlayButton(false);
  showOnion();
}

function play() {
  if (stroke || artwork.frames.length < 2) return;
  playTimer = setInterval(() => selectFrame((frameIndex + 1) % artwork.frames.length), 1000 / artwork.fps);
  setPlayButton(true);
  showOnion();
}

function setupTimeline() {
  $('play').onclick = () => playTimer ? stopPlayback() : play();
  $('fps').onchange = e => {
    const fps = Number(e.target.value);
    if (!Number.isInteger(fps) || fps < 1 || fps > 60 || stroke) {
      e.target.value = artwork.fps;
      notify('Choose a speed from 1 to 60 FPS.');
      return;
    }
    if (fps === artwork.fps) return;
    const playing = !!playTimer;
    commit({ ...artwork, fps });
    if (playing) play();
  };
  $('fps').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
  $('addFrame').onclick = () => insertFrame(false);
  $('duplicate').onclick = () => insertFrame(true);
  $('left').onclick = () => moveFrame(-1);
  $('right').onclick = () => moveFrame(1);
  $('deleteFrame').onclick = () => {
    if (stroke || artwork.frames.length <= 1) return;
    const frames = artwork.frames.slice();
    frames.splice(frameIndex, 1);
    commit({ ...artwork, frames }, Math.min(frameIndex, frames.length - 1));
  };
  $('onion').onclick = () => {
    stopPlayback();
    onion = !onion;
    showOnion();
  };
  $('example').onclick = () => { if (!stroke) commit(jelly, 0); };
  paint($('example').querySelector('canvas'), jelly.frames[4]);
}
