// Twin Harbor game logic: click differences on either panel, hints pulse
// around a remaining difference, wrong clicks add time, scenes escalate.
import { SCENES, drawScene } from './scenes.js';

const $ = (id) => document.getElementById(id);
const panels = [$('leftCanvas'), $('rightCanvas')];
let sceneIdx = 0, found = new Set(), hints = 3, score = 0;
let startedAt = Date.now(), penaltySec = 0, hintMark = null, wrongMark = null;
const params = new URLSearchParams(location.search);

function scene() { return SCENES[sceneIdx]; }
function elapsed() { return Math.floor((Date.now() - startedAt) / 1000) + penaltySec; }

function draw() {
  panels.forEach((cv, i) => {
    const c = cv.getContext('2d');
    drawScene(c, scene(), i === 1);
    for (const d of scene().diffs) {
      if (!found.has(d.id)) continue;
      c.strokeStyle = '#ff3860'; c.lineWidth = 5;
      c.beginPath(); c.arc(d.x, d.y, d.r, 0, 7); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2;
      c.beginPath(); c.arc(d.x, d.y, d.r + 5, 0, 7); c.stroke();
    }
    if (hintMark) {
      c.strokeStyle = '#ffd700'; c.lineWidth = 4; c.setLineDash([8, 6]);
      c.beginPath(); c.arc(hintMark.x, hintMark.y, hintMark.r + 12, 0, 7); c.stroke();
      c.setLineDash([]);
    }
    if (wrongMark && wrongMark.panel === i) {
      c.strokeStyle = '#ff2222'; c.lineWidth = 5; const { x, y } = wrongMark;
      c.beginPath(); c.moveTo(x - 14, y - 14); c.lineTo(x + 14, y + 14);
      c.moveTo(x + 14, y - 14); c.lineTo(x - 14, y + 14); c.stroke();
    }
  });
  $('left').textContent = scene().diffs.length - found.size;
  $('sceneName').textContent = scene().name;
  $('score').textContent = 'Score ' + score;
  $('hintBtn').textContent = `💡 Hint (${hints})`;
}

function say(text) { $('msg').textContent = text; }
function beep(freq, ms) {
  try {
    const ctx = beep.ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = freq; g.gain.value = 0.08;
    o.connect(g).connect(ctx.destination); o.start();
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + ms / 1000);
    o.stop(ctx.currentTime + ms / 1000);
  } catch { /* sound is optional */ }
}

function loadScene(idx, keepScore) {
  sceneIdx = ((idx % SCENES.length) + SCENES.length) % SCENES.length;
  found = new Set(); hints = 3; hintMark = null; wrongMark = null;
  if (!keepScore) { score = 0; penaltySec = 0; }
  startedAt = Date.now();
  say(`Find ${scene().diffs.length} differences. Click either picture.`);
  draw();
}

function onClick(panel, ev) {
  const r = panels[panel].getBoundingClientRect();
  const x = (ev.clientX - r.left) * (560 / r.width);
  const y = (ev.clientY - r.top) * (440 / r.height);
  const hit = scene().diffs.find((d) => !found.has(d.id) &&
    Math.hypot(d.x - x, d.y - y) <= d.r + 6);
  if (hit) {
    found.add(hit.id); score += 100; hintMark = null; wrongMark = null; beep(880, 160);
    const left = scene().diffs.length - found.size;
    if (left === 0) {
      const bonus = Math.max(0, 600 - elapsed() * 2); score += bonus;
      say(`🎉 Scene complete in ${elapsed()}s! Time bonus +${bonus}. Press N for the next scene.`);
      beep(1320, 300);
    } else say(`✔ Found: ${hit.label}. ${left} to go.`);
  } else {
    penaltySec += 5; score = Math.max(0, score - 25);
    wrongMark = { panel, x, y }; beep(180, 180);
    say('✘ Not a difference — +5 seconds.');
    setTimeout(() => { wrongMark = null; draw(); }, 700);
  }
  draw();
}

function useHint() {
  const rest = scene().diffs.filter((d) => !found.has(d.id));
  if (!rest.length) return say('Nothing left to find here.');
  if (hints <= 0) return say('No hints left this scene.');
  hints--; hintMark = rest[Math.floor(Math.random() * rest.length)];
  score = Math.max(0, score - 40); beep(660, 140);
  say('💡 Look inside the dashed ring…');
  draw();
  setTimeout(() => { hintMark = null; draw(); }, 2500);
}

panels.forEach((cv, i) => cv.addEventListener('click', (ev) => onClick(i, ev)));
$('hintBtn').addEventListener('click', useHint);
$('nextBtn').addEventListener('click', () => loadScene(sceneIdx + 1, true));
addEventListener('keydown', (ev) => {
  if (ev.key === 'h' || ev.key === 'H') useHint();
  if (ev.key === 'n' || ev.key === 'N') loadScene(sceneIdx + 1, true);
});
setInterval(() => {
  const s = elapsed();
  $('timer').textContent = `⏱ ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}, 500);

// Demo presets (?scene=1&found=3) let screenshots show a game mid-hunt:
// markers on found differences, several still hidden, counter showing.
loadScene(Number(params.get('scene') ?? 0), false);
const preset = Number(params.get('found') ?? 0);
scene().diffs.slice(0, preset).forEach((d) => found.add(d.id));
score = preset * 100;
if (preset) say(`✔ ${preset} found — ${scene().diffs.length - preset} differences still hiding.`);
draw();
