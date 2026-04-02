// ===== HOME PAGE =====

// auth guard
const currentUser = localStorage.getItem('starpad_user');
if (!currentUser) window.location.href = 'login.html';

// per-user notes key
const NOTES_KEY = `kawai_notes_${currentUser}`;

let notes     = JSON.parse(localStorage.getItem(NOTES_KEY) || '[]');
let editingId = null;

// show username in header
window.addEventListener('DOMContentLoaded', () => {
  const sub = document.querySelector('.subtitle');
  if (sub) sub.textContent = `✨ hey ${currentUser}~ ✨`;

  // add logout button
  const actions = document.querySelector('.home-actions');
  if (actions) {
    const btn = document.createElement('button');
    btn.className   = 'btn-logout';
    btn.textContent = '🚪 logout';
    btn.onclick     = logout;
    actions.appendChild(btn);
  }
});

function logout() {
  localStorage.removeItem('starpad_user');
  window.location.href = 'login.html';
}

function save() {
  localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
}

function deleteNote(id) {
  notes = notes.filter(n => n.id !== id);
  save();
  renderNotes();
}

function openEdit(id) {
  const note = notes.find(n => n.id === id);
  if (!note) return;
  editingId = id;
  document.getElementById('edit-title').value = note.title || '';
  document.getElementById('edit-body').value  = note.body  || '';
  document.getElementById('modal').classList.add('show');
}

function saveEdit() {
  const note = notes.find(n => n.id === editingId);
  if (!note) return;
  note.title    = document.getElementById('edit-title').value.trim() || '✨ untitled';
  note.body     = document.getElementById('edit-body').value.trim();
  note.bodyHTML = null;
  save();
  document.getElementById('modal').classList.remove('show');
  renderNotes();
}

function closeModal(e) {
  if (e.target.id === 'modal') document.getElementById('modal').classList.remove('show');
}

function renderNotes() {
  const query    = document.getElementById('search').value.toLowerCase();
  const filtered = notes.filter(n => {
    const t = (n.title || '').toLowerCase();
    const b = (n.body  || '').toLowerCase();
    return t.includes(query) || b.includes(query);
  });
  const grid  = document.getElementById('notes-grid');
  const empty = document.getElementById('empty-state');

  if (filtered.length === 0) {
    grid.innerHTML = '';
    empty.classList.add('show');
    return;
  }
  empty.classList.remove('show');
  grid.innerHTML = filtered.map(n => `
    <div class="note-card ${n.color}">
      <div class="note-card-title">${escHtml(n.title)}</div>
      ${n.bodyHTML ? `<div class="note-card-body">${n.bodyHTML}</div>` : n.body ? `<div class="note-card-body">${escHtml(n.body)}</div>` : ''}
      ${n.drawing  ? `<img class="note-card-drawing" src="${n.drawing}" alt="drawing"/>` : ''}
      <div class="note-card-date">📅 ${n.date}</div>
      <div class="note-card-actions">
        <button class="btn-edit"   onclick="openEdit(${n.id})">✏️ edit</button>
        <button class="btn-delete" onclick="deleteNote(${n.id})">🗑️ del</button>
      </div>
    </div>
  `).join('');
}

function escHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

renderNotes();
