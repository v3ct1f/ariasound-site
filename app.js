const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

/* ---------- slider: 8 s a slide, always playing; it only rests while scrolled out of view ---------- */
const slides = $$('.slide');
const hero = $('.hero');
let at = 0, timer, visible = true;

const dots = slides.map((s, i) => {
  const li = document.createElement('li');
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = `0${i + 1} ${s.dataset.label}`;
  b.setAttribute('aria-label', s.dataset.label);
  b.onclick = () => show(i);
  li.append(b);
  $('#timeline').append(li);
  return b;
});

function run() {
  clearTimeout(timer);
  const on = visible;
  hero.classList.toggle('held', !on);
  slides.forEach((s, i) => {
    const v = s.querySelector('video');
    if (v) i === at && on ? v.play().catch(() => {}) : v.pause();
  });
  if (on) timer = setTimeout(() => show(at + 1), 8000);
}

function show(i) {
  at = (i + slides.length) % slides.length;
  slides.forEach((s, n) => { s.classList.toggle('on', n === at); s.inert = n !== at; });
  dots.forEach((d) => d.removeAttribute('aria-current'));
  void $('#timeline').offsetWidth;                      // restarts the progress line
  dots[at].setAttribute('aria-current', 'true');
  $('#num').textContent = `0${at + 1}`;
  const v = slides[at].querySelector('video');
  if (v) v.currentTime = 0;
  run();
}

$('#next').onclick = () => show(at + 1);
$('#prev').onclick = () => show(at - 1);
new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }, { threshold: 0.2 }).observe(hero);
let startX;
hero.addEventListener('pointerdown', (e) => { startX = e.clientX; });
hero.addEventListener('pointerup', (e) => { if (Math.abs(e.clientX - startX) > 60) show(at + (e.clientX < startX ? 1 : -1)); });
show(0);

/* ---------- equipment: a card plays its product animation on hover, or while in view on touch screens ---------- */
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const set = (li, on) => {
    const v = li.querySelector('video');
    li.dataset.on = on ? '1' : '';
    clearTimeout(li.rest);
    if (on) {
      if (!v.src) v.src = v.dataset.src;
      v.play().then(() => li.dataset.on && li.classList.add('playing')).catch(() => {});
    } else {
      li.classList.remove('playing');
      li.rest = setTimeout(() => { v.pause(); if (v.src) v.currentTime = 0; }, 260);   // after the fade out
    }
  };
  const cards = $$('.gear li');
  if (matchMedia('(hover: hover)').matches) {
    cards.forEach((li) => {
      li.addEventListener('pointerenter', () => set(li, true));
      li.addEventListener('pointerleave', () => set(li, false));
    });
  } else {
    const seen = new IntersectionObserver((es) => es.forEach((e) => set(e.target, e.isIntersecting)), { threshold: 0.75 });
    cards.forEach((li) => seen.observe(li));
  }
}

/* ---------- nav ---------- */
const nav = $('#nav');
const solid = () => nav.classList.toggle('solid', scrollY > 40);
addEventListener('scroll', solid, { passive: true });
solid();
const menu = (open) => { nav.classList.toggle('open', open); $('#burger').setAttribute('aria-expanded', open); };
$('#burger').onclick = () => menu(!nav.classList.contains('open'));
$('#links').addEventListener('click', () => menu(false));

/* ---------- enquiry: opens the visitor's email app; swap for a form service before going live ---------- */
$$('[data-need]').forEach((a) => a.addEventListener('click', () => { $('#fNeed').value = a.dataset.need; }));
$('#fDate').min = new Date().toLocaleDateString('en-CA');
$('#enquiry').addEventListener('submit', (e) => {
  e.preventDefault();
  let ok = true;
  ['#fName', '#fEmail'].forEach((s) => {
    const i = $(s), bad = !i.value.trim() || !i.checkValidity();
    i.parentElement.classList.toggle('err', bad);
    if (bad) ok = false;
  });
  if (!ok) { $('#fMsg').textContent = 'Please add your name and a valid email.'; return; }
  const d = new FormData(e.target);
  const body = [...d.entries()].filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n');
  location.href = `mailto:hello@ariasound.es?subject=${encodeURIComponent(`Enquiry: ${d.get('Need')}`)}&body=${encodeURIComponent(body)}`;
  $('#fMsg').textContent = 'Opening your email app. Thank you!';
});
