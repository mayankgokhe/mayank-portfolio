const themeToggle = document.querySelector('.theme-toggle');
function setPortfolioTheme(theme) {
  const isDark = theme === 'dark';
  document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
  themeToggle.innerHTML = `<span aria-hidden="true">${isDark ? '☼' : '☾'}</span>`;
  themeToggle.setAttribute('aria-label', `Switch to ${isDark ? 'light' : 'dark'} mode`);
  themeToggle.title = `Switch to ${isDark ? 'light' : 'dark'} mode`;
  document.querySelector('meta[name="theme-color"]').content = isDark ? '#090a12' : '#f5f5f7';
  try { localStorage.setItem('mayank-portfolio-theme', isDark ? 'dark' : 'light'); } catch {}
}
setPortfolioTheme(document.documentElement.dataset.theme || 'light');
themeToggle?.addEventListener('click', () => {
  setPortfolioTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
});

const nav = document.querySelector('.nav');
const menuButton = document.querySelector('.menu-toggle');
menuButton?.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
});
nav?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton?.setAttribute('aria-expanded', 'false');
}));

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealItems = [...document.querySelectorAll('.section-kicker, .section-heading, .about-grid, .stat-row, .project-card, .more-projects, .learn-card, .hobby-copy, .hobby-orbit, .cta')];
revealItems.forEach((item, index) => {
  item.classList.add('reveal');
  item.style.setProperty('--reveal-delay', `${(index % 4) * 75}ms`);
});

if ('IntersectionObserver' in window && !reduceMotion) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      // Keep observing so the reveal plays again when the visitor scrolls back.
      entry.target.classList.toggle('visible', entry.isIntersecting);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -3% 0px' });
  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('visible'));
}

const portrait = document.querySelector('.portrait-card');
const photoTiles = [...document.querySelectorAll('.photo-tile')];
const depthItems = [...revealItems, ...photoTiles];
let frame = 0;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function updateScrollDepth() {
  frame = 0;
  const viewportHeight = window.innerHeight || 1;
  const viewportWidth = window.innerWidth || 1;

  depthItems.forEach((item) => {
    const bounds = item.getBoundingClientRect();
    const fromCenter = clamp((bounds.top + bounds.height / 2 - viewportHeight / 2) / (viewportHeight / 2), -1, 1);
    item.style.setProperty('--scroll-tilt', `${fromCenter * -4.5}deg`);

    if (item.matches('.photo-tile')) {
      const across = clamp(((bounds.left + bounds.width / 2) / viewportWidth - 0.5) * 2, -1, 1);
      const depth = 1 - Math.abs(fromCenter);
      item.style.setProperty('--scroll-photo-x', `${fromCenter * -11}deg`);
      item.style.setProperty('--scroll-photo-y', `${across * 7}deg`);
      item.style.setProperty('--scroll-photo-z', `${depth * 18}px`);
      item.style.setProperty('--scroll-photo-scale', `${0.965 + depth * 0.035}`);
    }
  });

  if (portrait) {
    const bounds = portrait.getBoundingClientRect();
    const fromCenter = clamp((bounds.top + bounds.height / 2 - viewportHeight / 2) / (viewportHeight / 2), -1, 1);
    const across = clamp(((bounds.left + bounds.width / 2) / viewportWidth - 0.5) * 2, -1, 1);
    portrait.style.setProperty('--scroll-y', `${fromCenter * -15}px`);
    portrait.style.setProperty('--scroll-ry', `${across * 9}deg`);
    portrait.style.setProperty('--scroll-rx', `${fromCenter * -7}deg`);
    portrait.style.setProperty('--scroll-scale', `${1.025 - Math.abs(fromCenter) * 0.035}`);
  }
}

if (!reduceMotion) {
  window.addEventListener('scroll', () => {
    if (!frame) frame = window.requestAnimationFrame(updateScrollDepth);
  }, { passive: true });
  window.addEventListener('resize', () => {
    if (!frame) frame = window.requestAnimationFrame(updateScrollDepth);
  }, { passive: true });
  updateScrollDepth();

  if (window.matchMedia('(pointer: fine)').matches) {
    const art = document.querySelector('.hero-art');
    art?.addEventListener('pointermove', (event) => {
      const bounds = art.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      portrait?.style.setProperty('--pointer-ry', `${x * 18}deg`);
      portrait?.style.setProperty('--pointer-rx', `${y * -13}deg`);
    });
    art?.addEventListener('pointerleave', () => {
      portrait?.style.setProperty('--pointer-ry', '0deg');
      portrait?.style.setProperty('--pointer-rx', '0deg');
    });

    photoTiles.forEach((tile) => {
      tile.addEventListener('pointermove', (event) => {
        const bounds = tile.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        tile.style.setProperty('--pointer-photo-x', `${y * -7}deg`);
        tile.style.setProperty('--pointer-photo-y', `${x * 8}deg`);
      });
      tile.addEventListener('pointerleave', () => {
        tile.style.setProperty('--pointer-photo-x', '0deg');
        tile.style.setProperty('--pointer-photo-y', '0deg');
      });
    });
  }
}
