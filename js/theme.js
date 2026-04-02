// ===== THEME SWITCHER =====
const THEMES = {
  kawai: {
    '--pink':       '#ffb7c5',
    '--pink-dark':  '#ff85a1',
    '--pink-light': '#fff0f5',
    '--purple':     '#c9b1ff',
    '--mint':       '#b5ead7',
    '--yellow':     '#ffd6a5',
    '--blue':       '#a0c4ff',
    '--dark':       '#3d1a2e',
    '--body-bg':    '#ffffff',
    '--grid-color': 'rgba(255,183,197,0.3)',
    '--title-color':'#ff85a1',
    '--sub-color':  '#b07ad6',
    '--card-body-color': '#5a3a4a',
    '--scrollbar-track': '#ffe0ec',
    '--journal-topbar-bg': '#fff0f5',
    '--journal-toolbar-bg': '#ffffff',
    '--journal-body-bg': '#ffffff',
    '--journal-line-color': 'rgba(255,183,197,0.45)',
  },
  spiderman: {
    '--pink':       '#ff2222',
    '--pink-dark':  '#cc0000',
    '--pink-light': '#1a0000',
    '--purple':     '#880000',
    '--mint':       '#333333',
    '--yellow':     '#ff4444',
    '--blue':       '#222222',
    '--dark':       '#000000',
    '--body-bg':    '#0d0d0d',
    '--grid-color': 'rgba(200,0,0,0.25)',
    '--title-color':'#ff2222',
    '--sub-color':  '#aaaaaa',
    '--card-body-color': '#cccccc',
    '--scrollbar-track': '#1a0000',
    '--journal-topbar-bg': '#1a0000',
    '--journal-toolbar-bg': '#111111',
    '--journal-body-bg': '#0d0d0d',
    '--journal-line-color': 'rgba(200,0,0,0.3)',
  }
};

const EMOJIS = {
  kawai:     ['🌸','⭐','🎀','💎','🌸','🎵','🍬','🌙','✨','🎀'],
  spiderman: ['🕷️','🕸️','⚡','🔴','🕷️','💥','🕸️','⚡','🔴','💥'],
};

const TITLES = {
  kawai:     { title: 'StarPad',      subtitle: '✨ ur cute pixel diary ✨',           btn: '🌸 + new note', empty: '🎀' },
  spiderman: { title: 'StarPad',      subtitle: '🕷️ with great notes comes great power', btn: '🕷️ + new note', empty: '🕷️' },
};

function applyTheme(name) {
  const vars = THEMES[name];
  const root = document.documentElement;
  Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));

  // grid bg
  const gc = vars['--grid-color'];
  root.style.setProperty('--grid-bg',
    `repeating-linear-gradient(0deg,transparent,transparent 15px,${gc} 15px,${gc} 16px),` +
    `repeating-linear-gradient(90deg,transparent,transparent 15px,${gc} 15px,${gc} 16px)`
  );

  document.body.style.backgroundColor = vars['--body-bg'];
  document.body.setAttribute('data-theme', name);

  // update journal body bg if on note page
  const journalBody = document.querySelector('.journal-body');
  if (journalBody) journalBody.style.background = vars['--journal-body-bg'];
  const topbar = document.querySelector('.journal-topbar');
  if (topbar) topbar.style.background = vars['--journal-topbar-bg'];
  const toolbar = document.querySelector('.journal-toolbar');
  if (toolbar) toolbar.style.background = vars['--journal-toolbar-bg'];

  // update floating emojis
  const floats = document.querySelectorAll('.float-emoji');
  const emojis = EMOJIS[name];
  floats.forEach((el, i) => { el.textContent = emojis[i % emojis.length]; });

  // update title/subtitle/btn/empty if on home page
  const titleEl    = document.querySelector('.title');
  const subtitleEl = document.querySelector('.subtitle');
  const newNoteBtn = document.querySelector('.btn-new-note');
  const emptyKitty = document.querySelector('.empty-kitty');
  if (titleEl)    titleEl.textContent    = TITLES[name].title;
  if (subtitleEl) subtitleEl.textContent = TITLES[name].subtitle;
  if (newNoteBtn) newNoteBtn.textContent = TITLES[name].btn;
  if (emptyKitty) emptyKitty.textContent = TITLES[name].empty;

  // update theme btn label
  const btn = document.getElementById('theme-btn');
  if (btn) btn.textContent = name === 'kawai' ? '🕷️ spidey' : '🌸 kawai';

  // spiderman: swap kitty head to spider pixel art
  const kittyPixel = document.querySelector('.kitty-pixel');
  if (kittyPixel) {
    kittyPixel.style.display = name === 'spiderman' ? 'none' : '';
  }
  const spiderPixel = document.querySelector('.spider-pixel');
  if (spiderPixel) {
    spiderPixel.style.display = name === 'spiderman' ? 'flex' : 'none';
  }

  localStorage.setItem('kawai_theme', name);
  window.dispatchEvent(new CustomEvent('themechange', { detail: name }));
}

function toggleTheme() {
  const current = localStorage.getItem('kawai_theme') || 'kawai';
  applyTheme(current === 'kawai' ? 'spiderman' : 'kawai');
}

// apply saved theme on load
(function() {
  const saved = localStorage.getItem('kawai_theme') || 'kawai';
  applyTheme(saved);
})();
