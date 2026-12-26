// The home hero's phone (src/templates/home.js heroPhone). The HTML ships the
// finished frame; this replays how it got there: the lift is picked, the wheel
// turns from 100% to 80%, the plates slide on, heaviest first. Weights come
// from data-hero, worked out by the engine at build time. It runs only while
// the phone is on screen, stops for good with the Pause button, and never
// starts under prefers-reduced-motion (the button then stays hidden).
export function heroPhone() {
  const phone = document.getElementById('hero-phone');
  const button = document.getElementById('hero-pause');
  if (!phone || !button || typeof matchMedia !== 'function' || typeof IntersectionObserver !== 'function') return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const { frames } = JSON.parse(phone.dataset.hero);
  const weight = phone.querySelector('[data-w]');
  const of = phone.querySelector('[data-of]');
  const row = phone.querySelector('.ph-wheel-row');
  const ticks = [...row.children];
  let paused = false;
  let visible = false;

  const show = (f) => {
    weight.textContent = f.w;
    of.textContent = f.of;
    ticks.forEach((t, i) => {
      const on = Number(t.dataset.p) === f.p;
      t.classList.toggle('on', on);
      if (on) row.style.setProperty('--at', i);
    });
  };
  // [milliseconds to wait, what happens after]
  const script = [
    [2600, () => phone.classList.add('off')],
    [450, () => { show(frames[0]); phone.classList.add('menu'); }],
    [800, () => phone.classList.add('pick')],
    [450, () => phone.classList.remove('menu', 'pick')],
    ...frames.slice(1).map((f, i) => [i ? 330 : 700, () => show(f)]),
    [450, () => phone.classList.remove('off')],
    [1200, () => {}],
  ];
  let step = 0;
  let timer = null;
  const run = () => {
    clearTimeout(timer);
    if (paused || !visible) return;
    const [wait, act] = script[step];
    timer = setTimeout(() => { act(); step = (step + 1) % script.length; run(); }, wait);
  };
  // Paused means the finished picture, not a half-turned wheel.
  const finish = () => { clearTimeout(timer); step = 0; phone.classList.remove('off', 'menu', 'pick'); show(frames.at(-1)); };

  button.hidden = false;
  button.addEventListener('click', () => {
    paused = !paused;
    button.textContent = paused ? button.dataset.play : button.dataset.pause;
    if (paused) finish(); else { step = 1; script[0][1](); run(); }
  });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }, { threshold: 0.25 }).observe(phone);
}
