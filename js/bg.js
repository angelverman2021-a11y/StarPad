// ===== FLOATING BACKGROUND CHARACTERS =====
(function () {

  const IMAGE_SETS = {
    kawai: [
      'assets/cute/kurume1.png',
      'assets/cute/kurume2.png',
      'assets/cute/kurume3.png',
      'assets/cute/kurume4.png',
      'assets/cute/helokity1.png',
      'assets/cute/image-removebg-preview (5).png',
      'assets/cute/image-removebg-preview (7).png',
    ],
    spiderman: [
      'assets/spiderman/spiderman1.png',
    ]
  };

  const COPIES = { kawai: 3, spiderman: 9 }; // more copies if fewer images

  let activeAnims = []; // store cancelation flags

  function spawnChars(theme) {
    // remove existing bg chars
    document.querySelectorAll('.bg-char').forEach(el => el.remove());
    activeAnims.forEach(a => a.cancelled = true);
    activeAnims = [];

    const images  = IMAGE_SETS[theme] || IMAGE_SETS.kawai;
    const copies  = COPIES[theme] || 3;
    const cols = 7, rows = 3;
    const cells = [];
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++)
        cells.push([c, r]);
    cells.sort(() => Math.random() - 0.5);

    let cellIdx = 0;
    images.forEach(src => {
      for (let copy = 0; copy < copies; copy++) {
        const [col, row] = cells[cellIdx % cells.length];
        cellIdx++;
        const cellW  = 100 / cols;
        const cellH  = 100 / rows;
        const startX = col * cellW + cellW * 0.1 + Math.random() * cellW * 0.8;
        const startY = row * cellH + cellH * 0.1 + Math.random() * cellH * 0.8;

        const img = document.createElement('img');
        img.src       = src;
        img.className = 'bg-char';
        img.style.zIndex = '0';
        document.body.appendChild(img);

        const speedX = 5000 + Math.random() * 4000;
        const speedY = 6000 + Math.random() * 5000;
        const driftX = 2 + Math.random() * 3;
        const driftY = 2 + Math.random() * 4;
        const rot    = 2 + Math.random() * 4;
        const phaseX = Math.random() * Math.PI * 2;
        const phaseY = Math.random() * Math.PI * 2;
        const phaseR = Math.random() * Math.PI * 2;
        const t0     = performance.now() - Math.random() * 12000;

        const anim = { cancelled: false };
        activeAnims.push(anim);

        (function tick(now) {
          if (anim.cancelled) return;
          const t = now - t0;
          img.style.left      = (startX + Math.sin(t / speedX + phaseX) * driftX) + 'vw';
          img.style.top       = (startY + Math.sin(t / speedY + phaseY) * driftY) + 'vh';
          img.style.transform = `rotate(${Math.sin(t / (speedX * 0.6) + phaseR) * rot}deg)`;
          requestAnimationFrame(tick);
        })(t0);
      }
    });
  }

  // initial spawn
  const savedTheme = localStorage.getItem('kawai_theme') || 'kawai';
  spawnChars(savedTheme);

  // listen for theme changes from theme.js
  window.addEventListener('themechange', e => spawnChars(e.detail));

})();
