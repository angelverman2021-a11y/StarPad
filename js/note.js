// ===== JOURNAL PAGE =====

// auth guard
const currentUser = localStorage.getItem('starpad_user');
if (!currentUser) window.location.href = 'login.html';
const NOTES_KEY = `kawai_notes_${currentUser}`;

let selectedColor = 'pink';
let mode          = 'draw';
let drawing       = false;
let erasing       = false;
let brushColor    = '#3d1a2e';
let brushType     = 'pen';   // pen | chalk | pencil | neon | arrow | square | circle | triangle
let savedRange    = null;
let startPos      = null;    // for shapes

// ── Note color picker ──
document.querySelectorAll('.color-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedColor = btn.dataset.color;
  });
});

// ── Draw color picker ──
document.querySelectorAll('.draw-color').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.draw-color').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    brushColor = btn.dataset.c;
    erasing = false;
    document.getElementById('eraser-btn').classList.remove('active');
    updatePreview();
  });
});

// ── Brush type picker ──
document.querySelectorAll('.brush-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.brush-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    brushType = btn.dataset.brush;
    erasing   = false;
    document.getElementById('eraser-btn').classList.remove('active');
    updatePreview();
  });
});

// ── Brush preview ──
const brushPreview = document.getElementById('brush-preview');
const brushSlider  = document.getElementById('brush-size');
function updatePreview() {
  const s = parseInt(brushSlider.value);
  brushPreview.style.width      = s + 'px';
  brushPreview.style.height     = s + 'px';
  brushPreview.style.background = erasing ? '#ccc' : brushColor;
}
brushSlider.addEventListener('input', updatePreview);
updatePreview();

// ── Highlight ──
const editor = document.getElementById('note-body');

editor.addEventListener('mouseup', saveRange);
editor.addEventListener('keyup',   saveRange);

function saveRange() {
  const sel = window.getSelection();
  if (sel && sel.rangeCount && !sel.isCollapsed && editor.contains(sel.anchorNode)) {
    savedRange = sel.getRangeAt(0).cloneRange();
  } else {
    savedRange = null;
  }
}

function restoreRange() {
  if (!savedRange) return false;
  editor.focus();
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(savedRange);
  return !sel.isCollapsed;
}

document.querySelectorAll('.hl-btn').forEach(btn => {
  btn.addEventListener('mousedown', e => e.preventDefault());
  btn.addEventListener('click', () => {
    const color = btn.dataset.hl;
    if (color === undefined) return; // hl-normal handled by onclick
    if (!color) removeHighlight();
    else applyHighlight(color);
  });
});

function applyHighlight(color) {
  if (!restoreRange()) return;
  const sel = window.getSelection();
  const range = sel.getRangeAt(0);
  const selectedText = range.toString();
  if (!selectedText) return;
  const span = document.createElement('span');
  span.style.backgroundColor = color;
  span.style.borderRadius = '2px';
  span.style.padding = '0 2px';
  range.deleteContents();
  span.textContent = selectedText;
  range.insertNode(span);
  // move cursor after span so new typing is plain
  const after = document.createRange();
  after.setStartAfter(span);
  after.collapse(true);
  sel.removeAllRanges();
  sel.addRange(after);
  savedRange = null;
}

function removeHighlight() {
  if (!restoreRange()) return;
  const sel = window.getSelection();
  const range = sel.getRangeAt(0);
  const ancestor = range.commonAncestorContainer;
  const container = ancestor.nodeType === 3 ? ancestor.parentElement : ancestor;
  const spans = container.querySelectorAll
    ? Array.from(container.querySelectorAll('span[style*="background"]'))
    : [];
  if (container.tagName === 'SPAN' && container.style.backgroundColor) spans.push(container);
  spans.forEach(span => {
    const parent = span.parentNode;
    while (span.firstChild) parent.insertBefore(span.firstChild, span);
    parent.removeChild(span);
  });
  sel.removeAllRanges();
  savedRange = null;
}

function exitHighlight() {
  editor.focus();
  const sel = window.getSelection();
  if (!sel || !sel.rangeCount) return;
  const node = sel.getRangeAt(0).startContainer;
  const parent = node.nodeType === 3 ? node.parentElement : node;
  if (parent.tagName === 'SPAN' && parent.style.backgroundColor && parent !== editor) {
    const after = document.createRange();
    after.setStartAfter(parent);
    after.collapse(true);
    sel.removeAllRanges();
    sel.addRange(after);
  }
  savedRange = null;
}

// auto-escape highlight span when typing
editor.addEventListener('keydown', e => {
  if (mode !== 'write') return;
  if (e.ctrlKey || e.metaKey || e.key.length > 1) return;
  const sel = window.getSelection();
  if (!sel || !sel.rangeCount) return;
  const node = sel.getRangeAt(0).startContainer;
  const parent = node.nodeType === 3 ? node.parentElement : node;
  if (parent.tagName === 'SPAN' && parent.style.backgroundColor && parent !== editor) {
    e.preventDefault();
    const after = document.createRange();
    after.setStartAfter(parent);
    after.collapse(true);
    sel.removeAllRanges();
    sel.addRange(after);
    document.execCommand('insertText', false, e.key);
  }
});

// ── Text color ──
let textColor = '#3d1a2e';

document.querySelectorAll('.tc-btn').forEach(btn => {
  btn.addEventListener('mousedown', e => e.preventDefault());
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tc-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    textColor = btn.dataset.tc;
    // apply to current selection if any
    if (restoreRange()) {
      const sel = window.getSelection();
      const range = sel.getRangeAt(0);
      const selectedText = range.toString();
      if (selectedText) {
        const span = document.createElement('span');
        span.style.color = textColor;
        range.deleteContents();
        span.textContent = selectedText;
        range.insertNode(span);
        const after = document.createRange();
        after.setStartAfter(span);
        after.collapse(true);
        sel.removeAllRanges();
        sel.addRange(after);
        savedRange = null;
      }
    }
    // update editor color for new typing
    editor.style.color = textColor;
    editor.focus();
  });
});

// ── Mode toggle ──
const canvas = document.getElementById('draw-canvas');

function setMode(m) {
  mode = m;
  document.getElementById('btn-write').classList.toggle('active', m === 'write');
  document.getElementById('btn-draw').classList.toggle('active',  m === 'draw');

  const drawEls = ['draw-tools','sep-draw','brush-tools','sep-brush','erase-tools','brush-type-tools','sep-brush-type'];
  drawEls.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = m === 'draw' ? '' : 'none';
  });
  document.getElementById('highlight-tools').style.display  = m === 'write' ? '' : 'none';
  document.getElementById('textcolor-tools').style.display  = m === 'write' ? '' : 'none';
  document.getElementById('sep-textcolor').style.display    = m === 'write' ? '' : 'none';

  const badge = document.getElementById('mode-badge');
  if (m === 'write') {
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex        = '1';
    editor.contentEditable     = 'true';
    editor.style.pointerEvents = 'auto';
    editor.style.cursor        = 'text';
    editor.style.zIndex        = '4';
    badge.textContent = '✍️ write';
    badge.classList.add('write');
    editor.focus();
  } else {
    canvas.style.pointerEvents = 'auto';
    canvas.style.zIndex        = '3';
    editor.contentEditable     = 'false';
    editor.style.pointerEvents = 'none';
    editor.style.cursor        = 'crosshair';
    editor.style.zIndex        = '2';
    badge.textContent = '🖊️ draw';
    badge.classList.remove('write');
  }
}

// ── Canvas ──
const ctx = canvas.getContext('2d');

function initCanvas() {
  canvas.width  = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

window.addEventListener('load', () => { initCanvas(); setMode('draw'); });

function getPos(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * (canvas.width  / rect.width),
    y: (e.clientY - rect.top)  * (canvas.height / rect.height)
  };
}

function startDraw(e) {
  if (mode !== 'draw') return;
  drawing  = true;
  startPos = getPos(e);
  // for freehand tools snapshot not needed; for shapes we'll use overlay
  if (isShape()) {
    snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
  }
  ctx.beginPath();
  ctx.moveTo(startPos.x, startPos.y);
}

function isShape() {
  return ['arrow','square','circle','triangle'].includes(brushType);
}

function doDraw(e) {
  if (!drawing || mode !== 'draw') return;
  const p    = getPos(e);
  const size = parseInt(brushSlider.value);

  if (erasing) {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineWidth = size * 4;
    ctx.lineCap   = 'round';
    ctx.lineJoin  = 'round';
    ctx.strokeStyle = 'rgba(0,0,0,1)';
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(p.x, p.y);
    return;
  }

  ctx.globalCompositeOperation = 'source-over';

  if (brushType === 'pen') {
    ctx.lineWidth   = size;
    ctx.lineCap     = 'round';
    ctx.lineJoin    = 'round';
    ctx.strokeStyle = brushColor;
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(p.x, p.y);

  } else if (brushType === 'pencil') {
    ctx.lineWidth   = Math.max(1, size * 0.6);
    ctx.lineCap     = 'round';
    ctx.strokeStyle = brushColor;
    ctx.globalAlpha = 0.6;
    // jitter for pencil texture
    ctx.lineTo(p.x + (Math.random()-0.5)*2, p.y + (Math.random()-0.5)*2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.moveTo(p.x, p.y);

  } else if (brushType === 'chalk') {
    ctx.lineWidth   = size * 2;
    ctx.lineCap     = 'round';
    ctx.strokeStyle = brushColor;
    ctx.globalAlpha = 0.25;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(p.x + (Math.random()-0.5)*size, p.y + (Math.random()-0.5)*size);
      ctx.lineTo(p.x + (Math.random()-0.5)*size, p.y + (Math.random()-0.5)*size);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.moveTo(p.x, p.y);

  } else if (brushType === 'neon') {
    ctx.lineWidth   = size;
    ctx.lineCap     = 'round';
    ctx.lineJoin    = 'round';
    ctx.strokeStyle = brushColor;
    ctx.shadowColor = brushColor;
    ctx.shadowBlur  = size * 3;
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    ctx.shadowBlur  = 0;
    ctx.beginPath(); ctx.moveTo(p.x, p.y);

  } else if (isShape()) {
    // restore snapshot so shape preview is clean
    ctx.putImageData(snapshot, 0, 0);
    const sx = startPos.x, sy = startPos.y;
    const w  = p.x - sx,   h  = p.y - sy;
    ctx.lineWidth   = size;
    ctx.strokeStyle = brushColor;
    ctx.fillStyle   = 'transparent';
    ctx.beginPath();

    if (brushType === 'square') {
      ctx.strokeRect(sx, sy, w, h);

    } else if (brushType === 'circle') {
      const rx = Math.abs(w) / 2, ry = Math.abs(h) / 2;
      ctx.ellipse(sx + w/2, sy + h/2, rx, ry, 0, 0, Math.PI*2);
      ctx.stroke();

    } else if (brushType === 'triangle') {
      ctx.moveTo(sx + w/2, sy);
      ctx.lineTo(sx + w,   sy + h);
      ctx.lineTo(sx,       sy + h);
      ctx.closePath();
      ctx.stroke();

    } else if (brushType === 'arrow') {
      // line
      ctx.moveTo(sx, sy);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      // arrowhead
      const angle  = Math.atan2(p.y - sy, p.x - sx);
      const hSize  = Math.max(10, size * 4);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - hSize * Math.cos(angle - Math.PI/6), p.y - hSize * Math.sin(angle - Math.PI/6));
      ctx.lineTo(p.x - hSize * Math.cos(angle + Math.PI/6), p.y - hSize * Math.sin(angle + Math.PI/6));
      ctx.closePath();
      ctx.fillStyle = brushColor;
      ctx.fill();
    }
  }
}

let snapshot = null;

function stopDraw() {
  drawing  = false;
  snapshot = null;
  ctx.beginPath();
  ctx.globalCompositeOperation = 'source-over';
  ctx.shadowBlur = 0;
  ctx.globalAlpha = 1;
}

canvas.addEventListener('mousedown',  startDraw);
canvas.addEventListener('mousemove',  doDraw);
canvas.addEventListener('mouseup',    stopDraw);
canvas.addEventListener('mouseleave', stopDraw);
canvas.addEventListener('touchstart', e => { e.preventDefault(); startDraw(e.touches[0]); }, { passive: false });
canvas.addEventListener('touchmove',  e => { e.preventDefault(); doDraw(e.touches[0]); },   { passive: false });
canvas.addEventListener('touchend',   stopDraw);

function toggleEraser() {
  erasing = !erasing;
  document.getElementById('eraser-btn').classList.toggle('active', erasing);
  updatePreview();
}

function clearCanvas() { ctx.clearRect(0, 0, canvas.width, canvas.height); }

// ── Save ──
function saveNote() {
  const title    = document.getElementById('note-title').value.trim();
  const bodyHTML = editor.innerHTML.trim();
  const bodyText = editor.innerText.trim();
  const blank = document.createElement('canvas');
  blank.width = canvas.width; blank.height = canvas.height;
  const hasDrawing  = canvas.toDataURL() !== blank.toDataURL();
  const drawingData = hasDrawing ? canvas.toDataURL() : null;
  if (!title && !bodyText && !drawingData) return shake(document.getElementById('save-btn'));
  const notes = JSON.parse(localStorage.getItem(NOTES_KEY) || '[]');
  notes.unshift({
    id: Date.now(),
    title: title || '✨ untitled',
    body: bodyText,
    bodyHTML,
    drawing: drawingData,
    color: selectedColor,
    date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  });
  localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  window.location.href = 'index.html';
}

function shake(el) {
  let s = 0;
  const iv = setInterval(() => {
    el.style.transform = `translateX(${s % 2 === 0 ? 6 : -6}px)`;
    if (++s > 6) { clearInterval(iv); el.style.transform = ''; }
  }, 60);
}
