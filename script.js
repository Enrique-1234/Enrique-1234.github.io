const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const make = (tag, props = {}, parent = document.body) => parent.appendChild(Object.assign(document.createElement(tag), props));

// Tema claro / oscuro
if (localStorage.getItem('theme') === 'light') document.body.classList.add('light-mode');
$('#theme-toggle').onclick = () => {
  const light = document.body.classList.toggle('light-mode');
  localStorage.setItem('theme', light ? 'light' : 'dark');
};

// Copiar correo
$('#copy').onclick = async (e) => {
  const btn = e.currentTarget;
  await navigator.clipboard.writeText('ramirezenriquefelipe@gmail.com');
  btn.textContent = '¡Correo copiado!';
  setTimeout(() => (btn.textContent = 'Copiar correo'), 2000);
};

const motion = window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches;
if (motion) initAnimations();

function initAnimations() {
  gsap.registerPlugin(ScrollTrigger);
  const mouse = { x: -999, y: -999 };
  addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });

  /* 1. Red de partículas interactiva */
  const canvas = make('canvas', { id: 'particles' });
  const ctx = canvas.getContext('2d');
  let dots = [];
  const resize = () => {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    dots = Array.from({ length: Math.min(90, innerWidth / 14) }, () => ({
      x: Math.random() * innerWidth, y: Math.random() * innerHeight,
      vx: Math.random() - 0.5, vy: Math.random() - 0.5
    }));
  };
  resize();
  addEventListener('resize', resize);
  const line = (a, b, max) => {
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (d > max) return;
    ctx.globalAlpha = (1 - d / max) * 0.4;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  };
  gsap.ticker.add(() => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = ctx.strokeStyle = getComputedStyle(document.body).getPropertyValue('--primary').trim();
    dots.forEach((p, i) => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
      ctx.globalAlpha = 0.6;
      ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, 7); ctx.fill();
      for (let j = i + 1; j < dots.length; j++) line(p, dots[j], 110);
      line(p, mouse, 170);
    });
  });

  /* 2. Nombre letra por letra, foto y etiquetas flotantes */
  const h1 = $('.hero h1');
  h1.setAttribute('aria-label', h1.textContent);
  h1.innerHTML = h1.textContent.split(' ').map((w) =>
    `<span class="word" aria-hidden="true">${[...w].map((c) => `<span class="char">${c}</span>`).join('')}</span>`
  ).join(' ');

  const frame = $('.photo-frame');
  [['React', '-8%', '8%'], ['Flutter', '78%', '18%'], ['Java', '-12%', '72%'], ['Supabase', '68%', '88%']]
    .forEach(([text, left, top]) => {
      const chip = make('span', { className: 'chip', textContent: text }, frame);
      gsap.set(chip, { left, top });
      gsap.to(chip, { y: 'random(-14, 14)', x: 'random(-8, 8)', duration: 'random(1.5, 2.5)', repeat: -1, yoyo: true, repeatRefresh: true, ease: 'sine.inOut' });
    });

  /* 3. Pantalla de carga y entrada */
  const intro = gsap.timeline({ paused: true, defaults: { ease: 'back.out(1.6)' } })
    .from('.char', { y: 60, rotateX: -90, opacity: 0, stagger: 0.035, duration: 0.7 })
    .from('.hero-anim', { y: 30, opacity: 0, stagger: 0.1, duration: 0.6 }, '-=0.6')
    .from('.photo-frame', { scale: 0, rotate: -180, duration: 1.1 }, 0.2)
    .from('.chip', { scale: 0, stagger: 0.12 }, '-=0.4')
    .from('.navbar', { yPercent: -100, ease: 'power3.out' }, 0);

  const loader = make('div', { id: 'loader', innerHTML: 'compilando portafolio…<b>0%</b>' });
  const load = { v: 0 };
  gsap.to(load, {
    v: 100, duration: 1.4, ease: 'power2.inOut',
    onUpdate: () => (loader.querySelector('b').textContent = Math.round(load.v) + '%'),
    onComplete: () => gsap.to(loader, { yPercent: -100, duration: 0.7, ease: 'power4.inOut', onStart: () => intro.play(), onComplete: () => loader.remove() })
  });

  /* 4. Efecto máquina de escribir */
  const words = ['apps web progresivas', 'apps móviles con Flutter', 'APIs y bases de datos', 'pagos con Mercado Pago'];
  let w = 0, n = words[0].length, step = -1;
  (function type() {
    n += step;
    $('#type').textContent = words[w].slice(0, n);
    let wait = step > 0 ? 75 : 35;
    if (n === words[w].length) { step = -1; wait = 1600; }
    if (n === 0) { step = 1; w = (w + 1) % words.length; }
    setTimeout(type, wait);
  })();

  /* 5. Contadores y cinta de tecnologías */
  const stats = document.createElement('div');
  stats.className = 'stats';
  stats.innerHTML = [[4, 0, 'Proyectos destacados'], [9.3, 1, 'Promedio general'], [83, 0, 'Puntos EF SET']]
    .map(([v, d, t]) => `<div><b data-v="${v}" data-d="${d}">${v}</b>${t}</div>`).join('');
  $('#inicio').after(stats);
  $$('.stats b').forEach((el) => {
    const o = { v: 0 };
    gsap.to(o, { v: +el.dataset.v, duration: 2, scrollTrigger: { trigger: el, start: 'top 95%' }, onUpdate: () => (el.textContent = o.v.toFixed(+el.dataset.d)) });
  });

  const marquee = document.createElement('div');
  marquee.className = 'marquee';
  marquee.setAttribute('aria-hidden', 'true');
  const items = $$('.stack-card .tech-pills span').map((s) => `<span>&lt;${s.textContent}/&gt;</span>`).join('');
  marquee.innerHTML = `<div>${items}</div><div>${items}</div>`;
  stats.after(marquee);
  const loop = gsap.to('.marquee div', { xPercent: -100, duration: 45, ease: 'none', repeat: -1 });

  /* 6. Cursor, brillo y botones magnéticos */
  gsap.set('#cursor-glow', { xPercent: -50, yPercent: -50 });
  if (matchMedia('(pointer: fine)').matches) {
    const ring = make('div', { className: 'ring' });
    gsap.set(ring, { xPercent: -50, yPercent: -50, x: -100 });
    addEventListener('mousemove', (e) => {
      gsap.to(ring, { x: e.clientX, y: e.clientY, duration: 0.18 });
      gsap.to('#cursor-glow', { x: e.clientX, y: e.clientY, duration: 0.6 });
      gsap.to(ring, { scale: e.target.closest('a, button') ? 1.8 : 1, duration: 0.2 });
    });

    $$('.btn, .btn-icon, .logo').forEach((b) => {
      b.addEventListener('mousemove', (e) => {
        const r = b.getBoundingClientRect();
        gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.3, y: (e.clientY - r.top - r.height / 2) * 0.4, duration: 0.3 });
      });
      b.addEventListener('mouseleave', () => gsap.to(b, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.3)' }));
    });

    /* 7. Inclinación 3D en tarjetas */
    $$('.project-card, .stack-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        card.style.setProperty('--mouse-x', x + 'px');
        card.style.setProperty('--mouse-y', y + 'px');
        gsap.to(card, { rotateY: (x / r.width - 0.5) * 12, rotateX: (0.5 - y / r.height) * 12, scale: 1.025, transformPerspective: 800, duration: 0.3, overwrite: 'auto' });
      });
      card.addEventListener('mouseleave', () => gsap.to(card, { rotateX: 0, rotateY: 0, scale: 1, duration: 0.6, overwrite: 'auto' }));
    });
  }

  /* 8. Animaciones al hacer scroll */
  gsap.to('#scroll-progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.2 } });

  // Títulos que se "decodifican"
  $$('.section-title, .contact-box h3').forEach((title) => {
    const text = title.textContent, o = { p: 0 }, chars = '<>/{}[]#$01';
    gsap.to(o, {
      p: text.length, duration: 1.2, ease: 'none',
      scrollTrigger: { trigger: title, start: 'top 88%' },
      onUpdate: () => (title.textContent = [...text].map((c, i) => (i < o.p || c === ' ' ? c : chars[Math.floor(Math.random() * chars.length)])).join(''))
    });
  });

  $$('.card').forEach((card, i) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: card, start: 'top 90%', once: true } });
    tl.from(card, { x: i % 2 ? 80 : -80, y: 40, rotate: i % 2 ? 4 : -4, opacity: 0, duration: 0.8, ease: 'back.out(1.4)' });
    const pills = card.querySelectorAll('.tech-pills span, .cert-list li');
    if (pills.length) tl.from(pills, { scale: 0, opacity: 0, stagger: 0.05, duration: 0.4, ease: 'back.out(2.5)' }, '-=0.4');
  });

  gsap.to('#timeline-progress', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '#timeline-wrapper', start: 'top 70%', end: 'bottom 65%', scrub: 0.3 } });
  $$('.timeline-dot').forEach((dot) => gsap.to(dot, { scale: 1.5, repeat: -1, yoyo: true, duration: 0.8 }));

  // Menú: sección activa, se esconde al bajar y la cinta reacciona al scroll
  $$('.nav-links a').forEach((a) => ScrollTrigger.create({ trigger: a.getAttribute('href'), start: 'top center', end: 'bottom center', toggleClass: { targets: a, className: 'active' } }));
  ScrollTrigger.create({
    onUpdate: (self) => {
      gsap.to('.navbar', { yPercent: self.direction === 1 && self.scroll() > 300 ? -100 : 0, duration: 0.3, overwrite: 'auto' });
      gsap.fromTo(loop, { timeScale: 5 }, { timeScale: 1, duration: 1, overwrite: true });
    }
  });
}
