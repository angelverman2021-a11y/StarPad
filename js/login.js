// ===== LOGIN / AUTH =====

// redirect to login if not logged in (call this on index + note pages)
function requireAuth() {
  if (!localStorage.getItem('starpad_user')) {
    window.location.href = 'login.html';
  }
}

// redirect to home if already logged in
function redirectIfLoggedIn() {
  if (localStorage.getItem('starpad_user')) {
    window.location.href = 'index.html';
  }
}

function switchTab(tab) {
  document.getElementById('form-login').style.display  = tab === 'login'  ? 'block' : 'none';
  document.getElementById('form-signup').style.display = tab === 'signup' ? 'block' : 'none';
  document.getElementById('tab-login').classList.toggle('active',  tab === 'login');
  document.getElementById('tab-signup').classList.toggle('active', tab === 'signup');
  document.getElementById('login-error').textContent  = '';
  document.getElementById('signup-error').textContent = '';
}

function getUsers() {
  return JSON.parse(localStorage.getItem('starpad_users') || '{}');
}

function saveUsers(users) {
  localStorage.setItem('starpad_users', JSON.stringify(users));
}

function doLogin() {
  const user = document.getElementById('login-user').value.trim().toLowerCase();
  const pass = document.getElementById('login-pass').value;
  const err  = document.getElementById('login-error');

  if (!user || !pass) { err.textContent = 'fill in both fields~'; return; }

  const users = getUsers();
  if (!users[user]) { err.textContent = 'username not found 👀'; return; }
  if (users[user].password !== btoa(pass)) { err.textContent = 'wrong password! 🙈'; return; }

  localStorage.setItem('starpad_user', user);
  window.location.href = 'index.html';
}

function doSignup() {
  const user  = document.getElementById('signup-user').value.trim().toLowerCase();
  const pass  = document.getElementById('signup-pass').value;
  const pass2 = document.getElementById('signup-pass2').value;
  const err   = document.getElementById('signup-error');

  if (!user || !pass || !pass2) { err.textContent = 'fill in all fields~'; return; }
  if (user.length < 3)          { err.textContent = 'username too short (min 3)'; return; }
  if (pass.length < 4)          { err.textContent = 'password too short (min 4)'; return; }
  if (pass !== pass2)           { err.textContent = 'passwords don\'t match 🙈'; return; }

  const users = getUsers();
  if (users[user]) { err.textContent = 'username taken! try another~'; return; }

  users[user] = { password: btoa(pass) };
  saveUsers(users);
  localStorage.setItem('starpad_user', user);
  window.location.href = 'index.html';
}

// enter key support
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  const loginVisible = document.getElementById('form-login').style.display !== 'none';
  if (loginVisible) doLogin(); else doSignup();
});

// if already logged in, skip login page
redirectIfLoggedIn();
