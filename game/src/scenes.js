// Twin Harbor scenes: each scene is drawn twice; the twin applies its
// difference list (a changed colour, a missing flag, an extra bird...).
export const SCENES = [
  {
    name: 'Scene 1 · Dawn Market',
    sky: ['#ffe3ae', '#bfe3f2'], sea: '#3d8fa8', sun: '#ffb347', night: false,
    diffs: [
      { id: 'sun', x: 92, y: 74, r: 34, label: 'the sun shrank and turned red' },
      { id: 'cloud', x: 430, y: 62, r: 34, label: 'a cloud drifted away' },
      { id: 'sail', x: 150, y: 300, r: 40, label: 'the big sail changed colour' },
      { id: 'flag', x: 402, y: 196, r: 26, label: 'the harbour flag vanished' },
      { id: 'cat', x: 486, y: 392, r: 28, label: 'the dock cat changed colour' },
      { id: 'birds', x: 300, y: 96, r: 34, label: 'one gull flew off' },
      { id: 'awning', x: 262, y: 372, r: 38, label: 'the market awning lost its stripes' },
    ],
  },
  {
    name: 'Scene 2 · Noon Regatta',
    sky: ['#aee2ff', '#e8fbff'], sea: '#2b7fb8', sun: '#fff3a0', night: false,
    diffs: [
      { id: 'lighthouse', x: 500, y: 210, r: 40, label: 'the lighthouse stripes turned teal' },
      { id: 'buoy', x: 84, y: 352, r: 28, label: 'the buoy turned purple' },
      { id: 'sail2', x: 330, y: 286, r: 40, label: 'the small boat got a striped sail' },
      { id: 'window', x: 196, y: 238, r: 30, label: 'a cottage window went dark' },
      { id: 'fish', x: 262, y: 372, r: 38, label: 'the fish sign flipped' },
      { id: 'cloud2', x: 150, y: 58, r: 34, label: 'a cloud appeared' },
      { id: 'cat', x: 486, y: 392, r: 28, label: 'the dock cat is wearing a hat' },
      { id: 'birds', x: 300, y: 96, r: 34, label: 'the gulls multiplied' },
      { id: 'flag', x: 402, y: 196, r: 26, label: 'the flag changed colour' },
    ],
  },
  {
    name: 'Scene 3 · Moonlit Pier',
    sky: ['#16264d', '#33507e'], sea: '#1d4a63', sun: '#f4f1d8', night: true,
    diffs: [
      { id: 'moon', x: 92, y: 74, r: 34, label: 'the moon grew a bite' },
      { id: 'stars', x: 330, y: 70, r: 40, label: 'three stars went out' },
      { id: 'lamp', x: 402, y: 250, r: 30, label: 'the pier lamp turned green' },
      { id: 'window', x: 196, y: 238, r: 30, label: 'an extra window lit up' },
      { id: 'sail', x: 150, y: 300, r: 40, label: 'the big sail got a moon emblem' },
      { id: 'buoy', x: 84, y: 352, r: 28, label: 'the buoy sank lower' },
      { id: 'cat', x: 486, y: 392, r: 28, label: 'the dock cat fell asleep' },
      { id: 'awning', x: 262, y: 372, r: 38, label: 'the awning turned deep red' },
      { id: 'lighthouse', x: 500, y: 210, r: 40, label: 'the lighthouse beam swung round' },
      { id: 'birds', x: 300, y: 96, r: 34, label: 'an owl replaced a gull' },
      { id: 'fish', x: 262, y: 372, r: 38, label: 'the fish sign lost its eye' },
    ],
  },
];

function circle(c, x, y, r, fill) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function tri(c, pts, fill) {
  c.fillStyle = fill; c.beginPath(); c.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  c.closePath(); c.fill();
}
function cloud(c, x, y, s, fill) {
  c.fillStyle = fill;
  for (const [dx, dy, r] of [[0, 0, 26], [26, 4, 20], [-26, 5, 19], [4, -12, 20]]) {
    c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, 7); c.fill();
  }
}
function bird(c, x, y, s, col) {
  c.strokeStyle = col; c.lineWidth = 3; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - 14 * s, y); c.quadraticCurveTo(x - 5 * s, y - 9 * s, x, y);
  c.quadraticCurveTo(x + 5 * s, y - 9 * s, x + 14 * s, y); c.stroke();
}
function cat(c, x, y, body, hat, asleep) {
  circle(c, x, y, 17, body); circle(c, x - 12, y - 16, 11, body);
  tri(c, [x - 21, y - 22, x - 17, y - 34, x - 10, y - 24], body);
  tri(c, [x - 8, y - 24, x - 2, y - 34, x + 1, y - 21], body);
  c.strokeStyle = body; c.lineWidth = 6; c.beginPath();
  c.moveTo(x + 15, y + 8); c.quadraticCurveTo(x + 34, y + 4, x + 30, y - 16); c.stroke();
  if (hat) { rect(c, x - 24, y - 30, 26, 5, '#7a3b8f'); rect(c, x - 18, y - 44, 15, 15, '#7a3b8f'); }
  c.strokeStyle = '#222'; c.lineWidth = 2;
  if (asleep) { c.beginPath(); c.moveTo(x - 17, y - 16); c.lineTo(x - 8, y - 16); c.stroke(); }
  else { circle(c, x - 15, y - 17, 2, '#222'); circle(c, x - 7, y - 17, 2, '#222'); }
}

export function drawScene(c, scene, twin) {
  const d = (id) => twin && scene.diffs.some((x) => x.id === id);
  const W = 560, H = 440;
  const grad = c.createLinearGradient(0, 0, 0, 300);
  grad.addColorStop(0, scene.sky[0]); grad.addColorStop(1, scene.sky[1]);
  rect(c, 0, 0, W, 300, grad);
  // sun / moon
  if (scene.night) {
    circle(c, 92, 74, 30, '#f4f1d8');
    if (d('moon')) circle(c, 112, 62, 24, scene.sky[0]);
    const stars = [[210, 50], [260, 84], [330, 46], [386, 92], [452, 44], [300, 120], [160, 130]];
    stars.forEach(([x, y], i) => { if (!(d('stars') && i % 2 === 0)) circle(c, x, y, 3, '#fff8d6'); });
  } else if (d('sun')) { circle(c, 92, 74, 19, '#e2483d'); }
  else { circle(c, 92, 74, 30, scene.sun); circle(c, 92, 74, 40, 'rgba(255,190,80,.35)'); }
  // clouds
  const cloudCol = scene.night ? 'rgba(90,110,160,.8)' : 'rgba(255,255,255,.92)';
  if (!d('cloud')) cloud(c, 430, 62, 1, cloudCol);
  cloud(c, 250, 44, 0.7, cloudCol);
  if (d('cloud2')) cloud(c, 150, 58, 0.9, cloudCol);
  // birds / owl
  const birdCol = scene.night ? '#dfe8ff' : '#33566b';
  const flock = d('birds') && scene.name.includes('Noon') ? 5 : d('birds') ? 2 : 3;
  for (let i = 0; i < flock; i++) bird(c, 272 + i * 34, 92 - (i % 2) * 14, 1, birdCol);
  if (d('birds') && scene.night) { circle(c, 330, 96, 10, '#8a6b42'); circle(c, 326, 94, 3, '#fff'); circle(c, 334, 94, 3, '#fff'); }
  // distant hills + sea
  tri(c, [0, 300, 130, 232, 300, 300], scene.night ? '#243a5e' : '#7fb08a');
  tri(c, [240, 300, 420, 244, 560, 300], scene.night ? '#1d3154' : '#679a76');
  rect(c, 0, 300, W, 86, scene.sea);
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    c.beginPath(); c.moveTo(20 + i * 62, 322 + (i % 3) * 18);
    c.quadraticCurveTo(38 + i * 62, 314 + (i % 3) * 18, 56 + i * 62, 322 + (i % 3) * 18); c.stroke();
  }
  // lighthouse
  const stripe = d('lighthouse') && !scene.night ? '#1f9e8f' : '#d64541';
  rect(c, 484, 196, 34, 108, '#f6ecd7');
  rect(c, 484, 216, 34, 16, stripe); rect(c, 484, 252, 34, 16, stripe); rect(c, 484, 284, 34, 14, stripe);
  rect(c, 478, 182, 46, 16, '#33475b'); circle(c, 501, 190, 7, '#ffe27a');
  if (scene.night) tri(c, d('lighthouse') ? [501, 190, 380, 130, 400, 210] : [501, 190, 340, 230, 360, 300], 'rgba(255,226,122,.35)');
  // cottages
  for (const [x, col] of [[150, '#f2c48d'], [206, '#e8a2a2']]) {
    rect(c, x, 238, 52, 48, col); tri(c, [x - 6, 240, x + 26, 210, x + 58, 240], '#8a4b3a');
  }
  const lit = scene.night ? (d('window') ? 4 : 3) : (d('window') ? 1 : 2);
  [[162, 252], [186, 252], [218, 252], [240, 252]].forEach(([x, y], i) =>
    rect(c, x, y, 13, 15, i < lit ? '#ffe27a' : '#4a5a6a'));
  // harbour flag + pier lamp
  rect(c, 400, 196, 5, 92, '#5b4632');
  if (!d('flag') || scene.name.includes('Noon')) tri(c, [405, 198, 438, 207, 405, 218], d('flag') ? '#2b7fb8' : '#e2483d');
  circle(c, 402, 250, 10, d('lamp') ? '#57e389' : '#ffd97a');
  // big boat
  tri(c, [150, 252, 150, 330, 196, 330], d('sail') && !scene.night ? '#7a3b8f' : '#fff6e0');
  tri(c, [142, 266, 142, 330, 108, 330], '#f2c48d');
  if (d('sail') && scene.night) circle(c, 164, 300, 11, '#f4c542');
  rect(c, 146, 246, 6, 92, '#5b4632');
  tri(c, [96, 338, 208, 338, 188, 362, 116, 362], '#a0522d');
  // small boat
  tri(c, [330, 258, 330, 322, 366, 322], '#fff6e0');
  if (d('sail2')) { rect(c, 330, 282, 22, 8, '#e2483d'); rect(c, 330, 302, 30, 8, '#2b7fb8'); }
  tri(c, [322, 272, 322, 322, 300, 322], '#bfe3f2');
  rect(c, 327, 252, 5, 76, '#5b4632');
  tri(c, [292, 330, 376, 330, 360, 350, 308, 350], '#33617f');
  // buoy
  const buoyY = d('buoy') && scene.night ? 366 : 352;
  tri(c, [70, buoyY + 16, 84, buoyY - 16, 98, buoyY + 16], d('buoy') && !scene.night ? '#7a3b8f' : '#e2483d');
  rect(c, 70, buoyY + 2, 28, 7, '#fff6e0');
  // dock + market stall
  rect(c, 0, 386, W, 54, scene.night ? '#4a3826' : '#9a6b42');
  for (let x = 8; x < W; x += 46) rect(c, x, 386, 4, 54, 'rgba(0,0,0,.25)');
  rect(c, 222, 372, 84, 42, '#c98d54');
  const awn = d('awning') && scene.night ? '#8f2432' : '#e2483d';
  tri(c, [214, 374, 264, 340, 314, 374], awn);
  if (!d('awning')) for (let i = 0; i < 4; i++) tri(c, [232 + i * 20, 362 - Math.abs(i - 1.5) * 4, 242 + i * 20, 348 + (i > 1 ? (i - 1) * 6 : (1 - i) * 6), 252 + i * 20, 362], '#fff6e0');
  // fish sign on the stall
  c.save(); c.translate(264, 394); if (d('fish') && !scene.night) c.scale(-1, 1);
  c.fillStyle = '#2b7fb8'; c.beginPath(); c.ellipse(0, 0, 22, 10, 0, 0, 7); c.fill();
  tri(c, [20, 0, 34, -10, 34, 10], '#2b7fb8');
  if (!(d('fish') && scene.night)) circle(c, -12, -2, 3, '#fff');
  c.restore();
  // crates, barrels, cat
  rect(c, 40, 392, 34, 30, '#b07a45'); rect(c, 46, 368, 26, 24, '#c98d54');
  circle(c, 356, 402, 17, '#8a5a33'); circle(c, 388, 406, 14, '#a06a3a');
  const catCol = d('cat') && scene.name.includes('Dawn') ? '#e8913a' : '#3c3c46';
  cat(c, 486, 398, catCol, d('cat') && scene.name.includes('Noon'), d('cat') && scene.night);
}
