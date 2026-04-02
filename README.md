# ✨ StarPad

A kawai pixel-art journal app with Hello Kitty / Kuromi aesthetics and a Spiderman dark theme. Write notes, draw on a canvas, highlight text, and revisit your diary anytime with a personal login.

---

## 🌸 Features

### 📝 Notes
- Create, edit and delete notes
- Per-user notes — each account has its own private diary
- Search through saved notes instantly
- Pick a pastel card color (pink, mint, lavender, yellow, blue)

### 🎨 Journal Page (Write + Draw together)
- **Write mode** — type directly over the canvas like a real journal
- **Draw mode** — freehand drawing with 8 brush tools:
  - 🖊️ Pen — smooth round strokes
  - ✏️ Pencil — thin scratchy semi-transparent lines
  - 🧱 Chalk — rough textured chalk effect
  - ✨ Neon — glowing neon lines with color bloom
  - ➡️ Arrow — click & drag to draw arrows
  - □ Square — click & drag rectangles
  - ○ Circle — click & drag ellipses
  - △ Triangle — click & drag triangles
- **Highlight text** — select text and pick a highlight color
- **Text color** — change pen color while writing
- Both text and drawing saved together on the note card

### 🎀 Themes
| Theme | Vibe |
|-------|------|
| 🌸 Kawai | Pink pastel, Hello Kitty pixel art, floating 🌸⭐🎀 emojis |
| 🕷️ Spiderman | Black & red dark mode, spider pixel art, floating 🕷️🕸️⚡ emojis |

Theme persists across pages and sessions via localStorage.

### 🔑 Login System
- Sign up with a username and password
- Login to revisit your notes anytime
- Each user's notes are stored separately
- Logout button on the home page
- No backend needed — everything stored in browser localStorage

> ⚠️ **Security Notice:** Passwords are encoded with base64 (not real encryption). This app is meant for personal/local use only. **Do not use your real passwords** — use a simple made-up password just for StarPad.

---

## 🗂️ Project Structure

```
starpad/
├── login.html          # Entry point — login / sign up
├── index.html          # Home page — view all saved notes
├── note.html           # Journal page — write & draw
├── css/
│   └── style.css       # All styles (kawai + spiderman themes)
├── js/
│   ├── app.js          # Home page logic (notes CRUD)
│   ├── note.js         # Journal page logic (draw + write + highlight)
│   ├── bg.js           # Floating background character animations
│   ├── theme.js        # Theme switcher (kawai ↔ spiderman)
│   └── login.js        # Auth logic (signup, login, logout)
└── assets/
    ├── cute/           # Kawai theme background images
    │   ├── kurume1.png
    │   ├── kurume2.png
    │   ├── kurume3.png
    │   ├── kurume4.png
    │   ├── helokity1.png
    │   └── ...
    └── spiderman/      # Spiderman theme background images
        └── spiderman1.png
```

---

## 🚀 Getting Started

No installation or server needed. Just open in a browser.

1. Download or clone the project
2. Open `login.html` in any modern browser
3. Click **sign up** and create your account
4. Start writing your kawai diary! 🌸

> Works best in Chrome, Edge or Firefox.

---

## 🖊️ How to Use

### Creating a Note
1. From the home page click **🌸 + new note**
2. Type a title at the top
3. Switch to **✍️ write** mode to type your note
4. Switch to **🖊️ draw** mode to draw or doodle
5. Pick a brush tool, color and size from the toolbar
6. Click **💾 save** — note appears on the home page

### Highlighting Text
1. Switch to **✍️ write** mode
2. Select some text with your mouse
3. Click a highlight color from the toolbar
4. Click **✕** to remove a highlight
5. Click **abc** to exit highlight mode

### Changing Text Color
1. Switch to **✍️ write** mode
2. Click any color in the 🖊️ text color row
3. New text you type will use that color
4. Or select existing text first to recolor it

### Switching Themes
- Click the **🕷️ spidey** button (top right) to switch to Spiderman theme
- Click **🌸 kawai** to switch back
- Theme is remembered on all pages

---

## 💾 Data Storage

All data is stored in **browser localStorage** — no server, no cloud.

| Key | Contents |
|-----|----------|
| `starpad_users` | All registered usernames + hashed passwords |
| `starpad_user` | Currently logged-in username |
| `kawai_notes_<username>` | Notes for each user |
| `kawai_theme` | Last selected theme |

> ⚠️ Clearing browser data will erase all notes and accounts.

---

## 🎨 Adding More Background Images

**Kawai theme** — drop images into `assets/cute/` and add the path in `js/bg.js`:
```js
const IMAGE_SETS = {
  kawai: [
    'assets/cute/your-new-image.png',
    // ...
  ]
}
```

**Spiderman theme** — drop images into `assets/spiderman/` and add the path:
```js
  spiderman: [
    'assets/spiderman/your-new-image.png',
    // ...
  ]
```

---

## 🛠️ Built With

- **HTML5** — structure
- **CSS3** — pixel art styling, animations, themes
- **Vanilla JavaScript** — no frameworks, no dependencies
- **Canvas API** — drawing tools
- **localStorage** — data persistence
- **Google Fonts** — Press Start 2P (pixel font)

---

## 🌸 Credits

Inspired by Hello Kitty, Kuromi, and Sanrio kawai aesthetics combined with Minecraft pixel art style.

---

*Made with 🌸 and lots of kawai energy*
