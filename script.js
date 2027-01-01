// Menu mobile
const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('#nav');
toggle.addEventListener('click', () => {
  const opened = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(opened));
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  setTimeout(() => { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }, 320);
}));

// Année automatique
document.querySelector('#year').textContent = new Date().getFullYear();

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Texte qui s'écrit tout seul (modifie les métiers ici)
const roles = ['Web Developer', 'Graphic Designer', 'Application Developer', 'Diplômée DUT Génie Informatique'];
const typed = document.querySelector('#typed');
if (reduce) { typed.textContent = roles[0]; }
else {
  let r = 0, c = 0, del = false;
  (function tick() {
    const word = roles[r];
    typed.textContent = word.slice(0, c);
    if (!del && c === word.length) { del = true; return setTimeout(tick, 1400); }
    if (del && c === 0) { del = false; r = (r + 1) % roles.length; }
    c += del ? -1 : 1;
    setTimeout(tick, del ? 45 : 85);
  })();
}

// Apparition des sections + lien actif du menu
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .05, rootMargin: '0px 0px -6% 0px' });
const lancer = () => document.querySelectorAll('.reveal').forEach(el => io.observe(el));
document.addEventListener('pret', lancer, { once: true }); // démarre après l'écran de chargement

const links = [...document.querySelectorAll('#nav a')];
const spy = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main section[id]').forEach(s => spy.observe(s));

// Barre de progression
const bar = document.querySelector('#progress');
addEventListener('scroll', () => {
  const h = document.documentElement;
  bar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + '%';
}, { passive: true });

// Lumière qui suit la souris sur les cartes projets
document.querySelectorAll('.project-card').forEach(card => card.addEventListener('pointermove', e => {
  const b = card.getBoundingClientRect();
  card.style.setProperty('--mx', (e.clientX - b.left) + 'px');
  card.style.setProperty('--my', (e.clientY - b.top) + 'px');
}));

// Fond de particules reliées
const cv = document.querySelector('#bg'), ctx = cv.getContext('2d');
let W, H, pts = [];
function size() {
  W = cv.width = innerWidth; H = cv.height = innerHeight;
  pts = Array.from({ length: Math.min(70, Math.floor(W / 20)) }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 }));
}
function draw() {
  ctx.clearRect(0, 0, W, H);
  pts.forEach((p, i) => {
    p.x = (p.x + p.vx + W) % W; p.y = (p.y + p.vy + H) % H;
    ctx.fillStyle = clair ? '#6a1fd699' : '#b57bff99'; ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, 7); ctx.fill();
    for (let j = i + 1; j < pts.length; j++) {
      const q = pts[j], d = Math.hypot(p.x - q.x, p.y - q.y);
      if (d < 130) { ctx.strokeStyle = (clair ? 'rgba(90,40,200,' : 'rgba(150,90,255,') + (.22 * (1 - d / 130)) + ')'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
    }
  });
  if (!reduce) requestAnimationFrame(draw);
}
size();
addEventListener('resize', () => { if (innerWidth !== W) size(); else H = cv.height = innerHeight; });

// ===== CHARGEMENT : mots + compteur 000 → 100 =====
(() => {
  const el = document.querySelector('#loader'), word = document.querySelector('#ld-word');
  const num = document.querySelector('#ld-num'), barre = document.querySelector('#ld-bar');
  const mots = ['Design', 'Code', 'Create'], duree = 2400; // durée en millisecondes
  let fini = false, actuel = 0;
  const fin = () => { if (fini) return; fini = true; el.classList.add('done'); document.body.style.overflow = ''; document.dispatchEvent(new Event('pret')); };
  if (reduce) return fin();
  document.body.style.overflow = 'hidden';
  document.querySelector('#ld-skip').addEventListener('click', fin);
  setTimeout(fin, duree + 1500); // sécurité
  const t0 = performance.now();
  (function pas(t) {
    if (fini) return;
    const k = Math.min(1, Math.max(0, (t - t0) / duree)), v = 1 - Math.pow(1 - k, 1.7);
    num.textContent = String(Math.round(v * 100)).padStart(3, '0');
    barre.style.transform = `scaleX(${v})`;
    const n = Math.min(mots.length - 1, Math.floor(k * mots.length));
    if (n !== actuel) { actuel = n; word.classList.add('out'); setTimeout(() => { word.textContent = mots[n]; word.classList.remove('out'); }, 220); }
    k < 1 ? requestAnimationFrame(pas) : setTimeout(fin, 250);
  })(t0);
})();

// ===== LUMIÈRE : cercle qui s'ouvre depuis l'ampoule =====
const root = document.documentElement, lamp = document.querySelector('#lamp');
let clair = false;
function appliquer() {
  root.dataset.theme = clair ? 'light' : 'dark';
  lamp.setAttribute('aria-pressed', String(clair));
  const txt = clair ? 'Éteindre la lumière' : 'Allumer la lumière';
  lamp.setAttribute('aria-label', txt); lamp.title = txt;
  document.querySelector('meta[name=theme-color]').content = clair ? '#a6ddf8' : '#0b0920';
}
lamp.addEventListener('click', () => {
  clair = !clair;
  if (!document.startViewTransition || reduce) return appliquer();
  const b = lamp.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const vt = document.startViewTransition(appliquer);
  vt.ready.then(() => root.animate(
    { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
    { duration: 850, easing: 'cubic-bezier(.65,0,.25,1)', fill: 'both', pseudoElement: '::view-transition-new(root)' }
  )).catch(() => {});
});

// ===== OUTIL : canvas animé seulement quand il est visible =====
function toile(id, prepare, dessine) {
  const c = document.querySelector(id), x = c.getContext('2d');
  let w, h, visible = false, tourne = false, data;
  const taille = () => {
    const d = Math.min(2, devicePixelRatio || 1), b = c.getBoundingClientRect();
    if (Math.round(b.width) === w && Math.round(b.height) === h) return;
    w = Math.round(b.width); h = Math.round(b.height); c.width = w * d; c.height = h * d;
    x.setTransform(d, 0, 0, d, 0, 0); data = prepare(w, h); if (reduce) { x.clearRect(0, 0, w, h); dessine(x, w, h, data, 0); }
  };
  const boucle = t => { if (!visible) { tourne = false; return; } x.clearRect(0, 0, w, h); dessine(x, w, h, data, t); requestAnimationFrame(boucle); };
  new ResizeObserver(taille).observe(c); taille();
  if (!reduce) new IntersectionObserver(e => { visible = e[0].isIntersecting; if (visible && !tourne) { tourne = true; requestAnimationFrame(boucle); } }).observe(c);
}
const hasard = (a, b) => a + Math.random() * (b - a);

// Accueil : grille de caractères de code qui scintille, plus vive près de la souris
const souris = { x: -999, y: -999 };
addEventListener('pointermove', e => { souris.x = e.clientX; souris.y = e.clientY; }, { passive: true });
toile('#glyphs', (w, h) => {
  const a = [], s = '<>/{}();=+*01#';
  for (let y = 20; y < h; y += 30) for (let x = 14; x < w; x += 30) a.push({ x, y, c: s[Math.floor(Math.random() * s.length)], p: hasard(0, 6.3), v: hasard(.0004, .0016) });
  return a;
}, (x, w, h, a, t) => {
  const top = document.querySelector('#glyphs').getBoundingClientRect().top;
  x.font = '12px "DM Mono",monospace'; x.fillStyle = clair ? '#3a1a9e' : '#b9a4ff';
  for (const g of a) {
    const d = Math.hypot(g.x - souris.x, g.y + top - souris.y);
    x.globalAlpha = .05 + .13 * Math.pow(Math.max(0, Math.sin(g.p + t * g.v)), 6) + (d < 150 ? .5 * (1 - d / 150) : 0);
    x.fillText(g.c, g.x, g.y);
  }
  x.globalAlpha = 1;
});

// Graphic Design : pluie de lignes verticales
toile('#rain', (w, h) => Array.from({ length: Math.round(w / 16) }, () => ({ x: Math.random() * w, y: hasard(-h, h), l: hasard(50, 190), v: hasard(1, 3.6), a: hasard(.15, .6) })),
  (x, w, h, a) => a.forEach(p => {
    p.y += p.v; if (p.y > h) { p.y = -p.l; p.x = Math.random() * w; }
    const g = x.createLinearGradient(0, p.y, 0, p.y + p.l), c = clair ? '90,31,208' : '190,140,255';
    g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(1, `rgba(${c},${p.a})`);
    x.fillStyle = g; x.fillRect(p.x, p.y, 1.5, p.l);
  }));

// Contact : étoiles
toile('#stars', (w, h) => Array.from({ length: Math.round(w * h / 7000) }, () => ({ x: Math.random() * w, y: Math.random() * h, r: hasard(.6, 2.1), p: hasard(0, 6.3), v: hasard(.03, .16) })),
  (x, w, h, a, t) => { x.fillStyle = clair ? '#ffffff' : '#a9dcff'; a.forEach(s => { s.y -= s.v; if (s.y < 0) s.y = h; x.globalAlpha = .25 + .65 * Math.abs(Math.sin(s.p + t * .0008)); x.beginPath(); x.arc(s.x, s.y, s.r, 0, 7); x.fill(); }); x.globalAlpha = 1; });

// ===== BADGE : se balance, s'attrape, se retourne =====
(() => {
  const zone = document.querySelector('#badge-zone'), b = document.querySelector('#badge'), carte = document.querySelector('#badge-card');
  let ang = 0, va = 0, ext = 0, ve = 0, tire = false, bouge = 0, sx = 0, sy = 0, vu = false, dernier = scrollY;
  const pose = () => { b.style.transform = `translateY(${ext}px) rotate(${ang}deg)`; };
  carte.addEventListener('pointerdown', e => { tire = true; bouge = 0; sx = e.clientX; sy = e.clientY; if (e.pointerType === 'mouse') carte.setPointerCapture(e.pointerId); });
  addEventListener('pointermove', e => {
    if (!tire) return;
    const dx = e.clientX - sx, dy = e.clientY - sy; bouge = Math.max(bouge, Math.hypot(dx, dy));
    ang = Math.max(-38, Math.min(38, -dx * .13)); ext = Math.max(-20, Math.min(70, dy * .4)); va = ve = 0;
  });
  const lache = () => { tire = false; };
  addEventListener('pointerup', lache); addEventListener('pointercancel', lache);
  carte.addEventListener('click', () => { if (bouge < 8) carte.classList.toggle('flip'); bouge = 0; });
  if (reduce) return;
  addEventListener('scroll', () => { if (vu) va += Math.max(-.5, Math.min(.5, (scrollY - dernier) * .012)); dernier = scrollY; }, { passive: true });
  const boucle = () => {
    if (!vu) return;
    if (!tire) { va += -ang * .012; va *= .975; ang += va; ve += -ext * .08; ve *= .86; ext += ve; }
    pose(); requestAnimationFrame(boucle);
  };
  new IntersectionObserver(e => { const v = e[0].isIntersecting; if (v && !vu) { vu = true; ang = 16; va = 0; boucle(); } vu = v; }).observe(zone);
})();

// ===== EFFETS LIÉS AU SCROLL : cartes empilées, créations flottantes, bouton haut =====
(() => {
  const piles = [...document.querySelectorAll('.stack')].map(s => [...s.children]);
  const scene = document.querySelector('#stage'), fl = [...document.querySelectorAll('.float')], vit = [-.12, .07, -.07, .09, -.05];
  const haut = document.querySelector('#to-top'), pc = matchMedia('(min-width:1001px)');
  let prevu = false;
  const maj = () => {
    prevu = false;
    const h = document.documentElement, p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
    haut.style.setProperty('--p', p); haut.classList.toggle('on', h.scrollTop > 600);
    if (reduce) return;
    piles.forEach(c => c.forEach((el, i) => {
      const n = c[i + 1]; if (!n) return;
      const k = Math.max(0, Math.min(1, 1 - (n.offsetTop - el.offsetTop - 16) / el.offsetHeight));
      el.style.transform = `scale(${1 - k * .04})`;
    }));
    const r = scene.getBoundingClientRect(), m = r.top + r.height / 2 - innerHeight / 2;
    fl.forEach((f, i) => f.style.setProperty('--y', pc.matches ? m * vit[i] + 'px' : '0px'));
  };
  const demande = () => { if (!prevu) { prevu = true; requestAnimationFrame(maj); } };
  addEventListener('scroll', demande, { passive: true }); addEventListener('resize', demande); maj();
  haut.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));
})();

// ===== MISSIONS : panneaux, ouverture au survol / clic, défilement automatique =====
(() => {
  const ul = document.querySelector('#missions'), ps = [...ul.children];
  let n = 0, visible = false, libre = true;
  const ouvre = i => { n = i; ps.forEach((p, k) => { p.classList.toggle('on', k === i); p.firstElementChild.setAttribute('aria-expanded', String(k === i)); }); };
  ps.forEach((p, i) => {
    const b = p.firstElementChild;
    b.addEventListener('click', () => { libre = false; ouvre(i); });
    b.addEventListener('focus', () => { if (b.matches(':focus-visible')) { libre = false; ouvre(i); } });
    p.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { libre = false; ouvre(i); } });
  });
  ul.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') libre = true; });
  if (reduce) return;
  new IntersectionObserver(e => { visible = e[0].isIntersecting; }, { threshold: .4 }).observe(ul);
  setInterval(() => { if (visible && libre && !document.hidden) ouvre((n + 1) % ps.length); }, 3200);
})();

// ===== NOM : les lettres sautent quand on les touche =====
(() => {
  const nom = document.querySelector('#nom'), L = [];
  nom.querySelectorAll('.mot').forEach(m => { const t = m.textContent; m.textContent = ''; [...t].forEach(c => { const s = document.createElement('span'); s.className = 'lt'; s.textContent = c; m.append(s); L.push({ s, y: 0, v: 0, r: 0, w: 0 }); }); });
  // le dégradé reste continu d'une lettre à l'autre
  const mot = nom.querySelector('.couleur');
  const mesure = () => { const sz = mot.offsetWidth * 2.5; [...mot.children].forEach(s => { s.style.setProperty('--sz', sz + 'px'); s.style.setProperty('--ox', -(s.offsetLeft - mot.children[0].offsetLeft) + 'px'); }); };
  mesure(); document.fonts?.ready.then(mesure); addEventListener('resize', mesure);
  if (reduce) return;
  let actif = false, px = -999, py = -999, tourne = false, centres = [];
  const boucle = () => {
    let bouge = actif;
    L.forEach((l, i) => {
      const c = centres[i], f = actif ? Math.max(0, 1 - Math.hypot(px - c.x, (py - c.y) * .7) / (c.h * 1.15)) : 0;
      const cy = -f * c.h * .3, cr = f * Math.max(-1, Math.min(1, (c.x - px) / c.h)) * 26;
      l.v += (cy - l.y) * .16; l.v *= .78; l.y += l.v; l.w += (cr - l.r) * .16; l.w *= .78; l.r += l.w;
      if (Math.abs(l.v) + Math.abs(l.y - cy) + Math.abs(l.w) > .05) bouge = true;
      l.s.style.transform = `translateY(${l.y}px) rotate(${l.r}deg) scale(${1 + Math.max(0, -l.y) / c.h * .6})`;
    });
    if (bouge) requestAnimationFrame(boucle); else { tourne = false; L.forEach(l => { l.s.style.transform = ''; }); }
  };
  const demarre = () => {
    if (tourne) return; tourne = true;
    const b = nom.getBoundingClientRect();
    centres = L.map(l => { const r = l.s.getBoundingClientRect(); return { x: r.left + r.width / 2 - b.left, y: r.top + r.height / 2 - b.top, h: parseFloat(getComputedStyle(nom).fontSize) }; });
    requestAnimationFrame(boucle);
  };
  const vague = depart => L.forEach((l, i) => setTimeout(() => { demarre(); l.v -= centres[i].h * .13; }, Math.abs(i - depart) * 45));
  const ou = e => { const b = nom.getBoundingClientRect(); px = e.clientX - b.left; py = e.clientY - b.top; actif = true; demarre(); };
  nom.addEventListener('pointermove', ou);
  nom.addEventListener('pointerdown', e => { ou(e); vague(Math.max(0, L.findIndex(l => l.s === e.target))); });
  ['pointerleave', 'pointercancel'].forEach(t => nom.addEventListener(t, () => { actif = false; }));
  nom.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') actif = false; });
  document.addEventListener('pret', () => setTimeout(() => vague(0), 350), { once: true });
})();

// ===== MENU : pastille + texte qui se décode =====
(() => {
  const pill = document.createElement('span'); pill.className = 'nav-pill'; pill.setAttribute('aria-hidden', 'true'); nav.prepend(pill);
  const signes = '<>/{}()=+*#01;';
  links.forEach((a, i) => {
    const txt = a.textContent; let t; a.style.setProperty('--n', i); a.setAttribute('aria-label', txt.slice(1, -1));
    const joue = () => {
      const neuf = !pill.classList.contains('on'); if (neuf) pill.style.transition = 'opacity .25s';
      pill.style.width = a.offsetWidth + 'px'; pill.style.height = a.offsetHeight + 'px'; pill.style.transform = `translate(${a.offsetLeft}px,${a.offsetTop}px)`;
      if (neuf) { pill.offsetWidth; pill.style.transition = ''; } pill.classList.add('on');
      if (reduce) return;
      clearInterval(t); let k = 0;
      t = setInterval(() => { k += .6; a.textContent = [...txt].map((c, n) => n < k ? c : signes[Math.floor(Math.random() * signes.length)]).join(''); if (k >= txt.length) { clearInterval(t); a.textContent = txt; } }, 28);
    };
    a.addEventListener('pointerenter', joue); a.addEventListener('focus', () => { if (a.matches(':focus-visible')) joue(); });
  });
  nav.addEventListener('pointerleave', () => pill.classList.remove('on')); nav.addEventListener('focusout', () => pill.classList.remove('on'));
})();

// ===== CONTACT : l'avatar suit la souris =====
if (!reduce) (() => {
  const s = document.querySelector('#contact'), a = document.querySelector('#hello');
  s.addEventListener('pointermove', e => {
    const b = a.getBoundingClientRect(), u = Math.max(-1, Math.min(1, (e.clientX - b.left - b.width / 2) / 500)), v = Math.max(-1, Math.min(1, (e.clientY - b.top - 200) / 400));
    a.style.setProperty('--ry', u * 16 + 'deg'); a.style.setProperty('--rx', -v * 12 + 'deg'); a.style.setProperty('--mx', u * 9 + 'px'); a.style.setProperty('--my', v * 7 + 'px');
  }, { passive: true });
})();

// ===== SOURIS : anneau + inclinaison des créations =====
if (matchMedia('(hover:hover) and (pointer:fine)').matches && !reduce) {
  const a = document.querySelector('#cursor-ring'); let x = 0, y = 0;
  addEventListener('pointermove', e => { if (!a.classList.contains('on')) { x = e.clientX; y = e.clientY; } a.classList.add('on'); a.classList.toggle('big-ring', !!e.target.closest?.('a,button')); }, { passive: true });
  root.addEventListener('mouseleave', () => a.classList.remove('on'));
  (function suit() { x += (souris.x - x) * .16; y += (souris.y - y) * .16; a.style.transform = `translate(${x}px,${y}px)`; requestAnimationFrame(suit); })();
  document.querySelectorAll('.work-img').forEach(c => {
    c.addEventListener('pointermove', e => { const b = c.getBoundingClientRect(), u = (e.clientX - b.left) / b.width - .5, v = (e.clientY - b.top) / b.height - .5; c.style.transform = `perspective(1000px) rotateX(${-v * 6}deg) rotateY(${u * 6}deg)`; });
    c.addEventListener('pointerleave', () => { c.style.transform = ''; });
  });
}

// ===== AGRANDIR LES IMAGES =====
(() => {
  const lb = document.querySelector('#lightbox'), img = lb.querySelector('img'), cap = lb.querySelector('.lb-cap');
  let liste = [], i = 0;
  const montre = () => { const t = liste[i]; img.src = t.dataset.full; img.alt = t.querySelector('img').alt || t.dataset.title || ''; cap.textContent = t.dataset.title || ''; };
  const va = d => { if (liste.length < 2) return; i = (i + d + liste.length) % liste.length; montre(); if (!reduce) img.animate([{ opacity: 0, transform: `translateX(${d * 60}px)`, filter: 'blur(10px)' }, {}], { duration: 380, easing: 'ease-out' }); };
  document.querySelectorAll('[data-full]').forEach(t => t.addEventListener('click', async () => {
    liste = t.dataset.group ? [...document.querySelectorAll(`.work-img[data-group="${t.dataset.group}"]`)] : [t];
    i = Math.max(0, liste.findIndex(e => e.dataset.full === t.dataset.full));
    lb.classList.toggle('solo', liste.length < 2); montre();
    const de = t.getBoundingClientRect(); lb.showModal();
    try { await img.decode(); } catch {}
    if (reduce) return;
    const a = img.getBoundingClientRect();
    img.animate([{ transform: `translate(${de.left + de.width / 2 - a.left - a.width / 2}px,${de.top + de.height / 2 - a.top - a.height / 2}px) scale(${de.width / a.width})` }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }));
  lb.addEventListener('click', e => { const b = e.target.closest('.lb-btn'); if (b?.classList.contains('lb-prev')) va(-1); else if (b?.classList.contains('lb-next')) va(1); else lb.close(); });
  lb.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') va(-1); if (e.key === 'ArrowRight') va(1); });
})();

draw();

