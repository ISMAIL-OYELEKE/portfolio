/* The holiday effect over the home page city: snow at Christmas, petals at
   Easter, crescents and stars for Eid al-Fitr, lanterns for Eid al-Adha and
   green and white confetti on Independence Day. It only runs at the opening
   of the page, fades out as the visitor scrolls, pauses off screen and in
   background tabs, and never runs with reduced motion. */
import './holiday';

type P = { x: number; y: number; r: number; p: number; s: number };

const MOON = 'M18 -32 A36 36 0 1 0 54 16 A28 28 0 1 1 18 -32 Z';

export function startHolidayFx() {
  const id = document.documentElement.dataset.holiday;
  const canvas = document.querySelector<HTMLCanvasElement>('[data-holiday-fx]');
  if (!id || !canvas) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const g = canvas.getContext('2d');
  if (!g) return;
  canvas.classList.add('is-on');

  const moon = new Path2D(MOON);
  let W = 0;
  let H = 0;
  let k = 1;
  let parts: P[] = [];

  const per = { xmas: 110, easter: 26, fitr: 34, adha: 7, indep: 60 } as Record<string, number>;

  function size() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas!.clientWidth;
    H = canvas!.clientHeight;
    canvas!.width = Math.round(W * dpr);
    canvas!.height = Math.round(H * dpr);
    g!.setTransform(dpr, 0, 0, dpr, 0, 0);
    k = W < 700 ? 0.75 : 1;
    const n = Math.round((per[id!] ?? 40) * (id === 'adha' ? (W < 700 ? 0.5 : 1) : Math.min(1, W / 1440) || 0.4));
    parts = Array.from({ length: Math.max(n, id === 'adha' ? 3 : 10) }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random(),
      p: Math.random() * 6.28,
      s: 0.4 + Math.random() * 0.8,
    }));
  }

  function star(x: number, y: number, r: number) {
    g!.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const rr = i % 2 ? r * 0.45 : r;
      g!.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    g!.closePath();
    g!.fill();
  }

  function lantern(y: number) {
    g!.fillStyle = '#E0A33A';
    g!.fillRect(-5 * k, y, 10 * k, 4 * k);
    g!.fillStyle = '#0F1E33';
    g!.strokeStyle = '#E0A33A';
    g!.lineWidth = 1.5;
    g!.beginPath();
    g!.moveTo(-9 * k, y + 4 * k);
    g!.lineTo(9 * k, y + 4 * k);
    g!.lineTo(7 * k, y + 26 * k);
    g!.lineTo(-7 * k, y + 26 * k);
    g!.closePath();
    g!.fill();
    g!.stroke();
    g!.fillStyle = 'rgba(236,189,102,.85)';
    g!.fillRect(-4 * k, y + 9 * k, 8 * k, 12 * k);
    g!.fillStyle = '#E0A33A';
    g!.fillRect(-5 * k, y + 26 * k, 10 * k, 3 * k);
  }

  function frame(t: number) {
    g!.clearRect(0, 0, W, H);
    if (id === 'adha') {
      const n = parts.length;
      const half = Math.ceil(n / 2);
      parts.forEach((p, i) => {
        const left = i < half;
        const j = left ? i : i - half;
        const m = left ? half : n - half;
        const x = left ? W * (0.03 + (0.2 * (j + 0.5)) / m) : W * (0.77 + (0.2 * (j + 0.5)) / m);
        const len = (25 + p.r * 60) * k;
        g!.save();
        g!.translate(x, 0);
        g!.rotate(Math.sin(t / 1300 + p.p) * 0.06);
        g!.strokeStyle = 'rgba(224,163,58,.7)';
        g!.lineWidth = 1;
        g!.beginPath();
        g!.moveTo(0, 0);
        g!.lineTo(0, len);
        g!.stroke();
        lantern(len);
        g!.restore();
      });
      return;
    }
    for (const p of parts) {
      const fall = id === 'xmas' ? 0.6 : id === 'easter' ? 0.45 : id === 'fitr' ? 0.4 : 0.55;
      p.y += p.s * fall;
      p.x += Math.sin(t / 1500 + p.p) * 0.3;
      if (p.y > H + 10) {
        p.y = -10;
        p.x = Math.random() * W;
      }
      if (id === 'xmas') {
        g!.fillStyle = `rgba(244,245,242,${0.55 + p.r * 0.4})`;
        g!.beginPath();
        g!.arc(p.x, p.y, (1 + p.r * 2.2) * k, 0, 6.28);
        g!.fill();
      } else if (id === 'easter') {
        g!.save();
        g!.translate(p.x, p.y);
        g!.rotate(Math.sin(t / 900 + p.p));
        g!.fillStyle = p.r > 0.5 ? '#F4EBD2' : '#9CC5A1';
        g!.beginPath();
        g!.ellipse(0, 0, 5 * k, 2.6 * k, 0, 0, 6.28);
        g!.fill();
        g!.restore();
      } else if (id === 'fitr') {
        g!.fillStyle = 'rgba(224,163,58,.95)';
        if (p.r > 0.5) {
          const r = (5 + p.r * 3) * k;
          g!.save();
          g!.translate(p.x, p.y);
          g!.scale(r / 36, r / 36);
          g!.translate(-10, 0);
          g!.fill(moon);
          g!.restore();
        } else star(p.x, p.y, (4 + p.r * 4) * k);
      } else {
        g!.save();
        g!.translate(p.x, p.y);
        g!.rotate((t / 700) * p.s + p.p);
        g!.fillStyle = p.r > 0.5 ? '#008751' : '#F4F5F2';
        g!.fillRect(-3 * k, -1.5 * k, 6 * k, 3 * k);
        g!.restore();
      }
    }
  }

  // Only while the opening is in view: fade out over the first part of the scroll.
  let raf = 0;
  let visible = true;
  const loop = (t: number) => {
    const fade = 1 - Math.min(1, window.scrollY / (window.innerHeight * 0.6));
    canvas!.style.opacity = String(fade);
    if (fade > 0) frame(t);
    raf = visible && !document.hidden ? requestAnimationFrame(loop) : 0;
  };
  const resume = () => {
    if (!raf && visible && !document.hidden) raf = requestAnimationFrame(loop);
  };
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    resume();
  }).observe(canvas);
  document.addEventListener('visibilitychange', resume);
  let rt = 0;
  window.addEventListener('resize', () => {
    clearTimeout(rt);
    rt = window.setTimeout(size, 150);
  });
  size();
  resume();
}
