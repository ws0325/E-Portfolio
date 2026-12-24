// How things look. Every function draws with the canvas behind p5 (pen()), in world units unless it says "screen".
//
// The world is always 1600 long, with Earth at x = 0 and the moon at x = 1600. On an upright phone the whole
// world is turned, so the rocket flies up to the moon; upright() turns things that must not lie on their side.
const LONG = 1600;
const PLANET = 185; // radius of Earth and moon
const view = { tall: false, scale: 1, high: 900, w: 0, h: 0 };

const INK = '#eef1fb';
const FLAME = '#ffa63d';
const TRAIL = '70,205,255';
const ORB = '80,240,130';
const LASER = '255,82,82';
const BLAST = '255,235,120';

const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
const pen = () => drawingContext;
const smooth = (t) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };
// The short way round from one angle to another
const turnTo = (a, b, t) => a + (((((b - a) % TWO_PI) + 3 * PI) % TWO_PI) - PI) * t;

function fitView() {
  view.w = width;
  view.h = height;
  view.tall = height > width * 1.05;
  view.scale = (view.tall ? height : width) / LONG;
  view.high = (view.tall ? width : height) / view.scale;
  paintSkies();
}

function enterWorld(camera) {
  const c = pen();
  if (view.tall) { c.translate(0, view.h); c.rotate(-HALF_PI); }
  c.scale(view.scale, view.scale);
  c.translate(LONG / 2, view.high / 2);
  c.scale(camera.zoom, camera.zoom);
  c.translate(-camera.x, -view.high / 2 - camera.y);
}
function toWorld(x, y) {
  const [along, across] = view.tall ? [view.h - y, x] : [x, y];
  return {
    x: (along / view.scale - LONG / 2) / camera.zoom + camera.x,
    y: (across / view.scale - view.high / 2) / camera.zoom + view.high / 2 + camera.y,
  };
}
// A direction on the screen as a direction in the world
const turnDirection = (dx, dy) => (view.tall ? { x: -dy, y: dx } : { x: dx, y: dy });
const upright = () => { if (view.tall) pen().rotate(HALF_PI); };

const disc = (x, y, r, colour) => { const c = pen(); c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TWO_PI); c.fillStyle = colour; c.fill(); };
const arcLine = (x, y, r, colour, thick, from = 0, to = TWO_PI) => { const c = pen(); c.beginPath(); c.arc(x, y, Math.max(0, r), from, to); c.strokeStyle = colour; c.lineWidth = thick; c.stroke(); };
const stroke2 = (x1, y1, x2, y2, colour, thick) => { const c = pen(); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = colour; c.lineWidth = thick; c.stroke(); };
const label = (words, x, y, size, colour = INK, weight = 400) => {
  const c = pen();
  c.save();
  c.translate(x, y);
  upright();
  c.font = `${weight} ${size}px "Hanken Grotesk", "PingFang SC", "Microsoft YaHei UI", "Noto Sans SC", sans-serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = colour;
  c.fillText(words, 0, 0);
  c.restore();
};

// ---------------------------------------------------------------- sky (screen)
// Painted once per size: the team's starry picture, darkened to night for the way out and to dawn for the way home
const skies = {};
let pictures = {}; // earth, moon, background: filled in preload()
let customSky = null; // image/bg-texture.png, see tools/BACKGROUND_TEXTURE_GUIDE.md (key B)
let stars = [];

function paintSkies() {
  const paint = (stops) => {
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(view.w / 1.5);
    canvas.height = Math.ceil(view.h / 1.5);
    const c = canvas.getContext('2d');
    const img = (customSky || pictures.background).canvas;
    const fit = Math.max(canvas.width / img.width, canvas.height / img.height);
    c.drawImage(img, (canvas.width - img.width * fit) / 2, (canvas.height - img.height * fit) / 2, img.width * fit, img.height * fit);
    const cover = (mode, colours) => {
      const g = c.createLinearGradient(0, 0, 0, canvas.height);
      colours.forEach((colour, i) => g.addColorStop(i / (colours.length - 1), colour));
      c.globalCompositeOperation = mode;
      c.fillStyle = g;
      c.fillRect(0, 0, canvas.width, canvas.height);
    };
    cover('source-over', stops);
    return canvas;
  };
  // Earlier colours are nearly opaque: the picture's dust and its hand-cut stars only shimmer through
  skies.night = paint(['rgba(6,9,32,.93)', 'rgba(13,22,82,.86)', 'rgba(26,42,140,.8)']);
  skies.dawn = paint(['rgba(12,12,48,.92)', 'rgba(52,38,120,.88)', 'rgba(168,78,130,.86)', 'rgba(255,158,110,.86)']);
  stars = Array.from({ length: Math.round(constrain((view.w * view.h) / 8200, 50, 170)) }, () => ({ x: Math.random(), y: Math.random(), z: 0.25 + 0.75 * Math.random(), blink: Math.random() * TWO_PI }));
}

function drawSky(dawn) {
  const c = pen();
  c.drawImage(skies.night, 0, 0, view.w, view.h);
  if (dawn > 0.003) { c.globalAlpha = dawn; c.drawImage(skies.dawn, 0, 0, view.w, view.h); c.globalAlpha = 1; }
}

// The stars drift backwards as fast as the rocket flies
function drawStars(vx, vy, dt) {
  const c = pen();
  const [dx, dy] = view.tall ? [vy, -vx] : [vx, vy];
  c.lineCap = 'round';
  stars.forEach((s) => {
    if (!calm.matches) {
      s.x = (s.x - (dx * s.z * 0.55 * dt) / view.w + 1) % 1;
      s.y = (s.y - (dy * s.z * 0.55 * dt) / view.h + 1) % 1;
    }
    const a = (0.25 + 0.6 * s.z) * (calm.matches ? 0.8 : 0.72 + 0.28 * Math.sin(millis() * 0.0014 + s.blink));
    const long = calm.matches ? 0 : 0.045 * s.z;
    stroke2(s.x * view.w, s.y * view.h, s.x * view.w - dx * long, s.y * view.h - dy * long + 0.01, `rgba(226,232,255,${a.toFixed(2)})`, 0.7 + s.z * 1.5);
  });
}

// ---------------------------------------------------------------- planets
function drawPlanet(img, x, y, r, light, spin) {
  const c = pen();
  const g = c.createRadialGradient(x, y, r * 0.8, x, y, r * 2.3);
  g.addColorStop(0, `rgba(${light},.42)`);
  g.addColorStop(0.35, `rgba(${light},.14)`);
  g.addColorStop(1, `rgba(${light},0)`);
  c.fillStyle = g;
  c.fillRect(x - r * 2.4, y - r * 2.4, r * 4.8, r * 4.8);
  c.save();
  c.translate(x, y);
  upright();
  c.rotate(calm.matches ? 0 : spin);
  c.drawImage(img.canvas, -r * 1.09, -r * 1.09, r * 2.18, r * 2.18); // the drawings fill 92% of their square
  c.restore();
}

// ---------------------------------------------------------------- rocket
function drawTrail(points, thick) {
  const c = pen();
  c.lineCap = 'round';
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    if (b.cut) continue; // the rocket left at the bottom and came back at the top
    const left = 1 - b.age;
    if (left > 0) stroke2(a.x, a.y, b.x, b.y, `rgba(${TRAIL},${(0.08 + 0.6 * left).toFixed(2)})`, thick * (0.15 + left));
  }
}

function drawRocket(x, y, angle, size, thrust) {
  const c = pen();
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(size / 52, size / 52);
  const flicker = calm.matches ? 1 : 0.84 + 0.16 * Math.sin(millis() * 0.045) * Math.sin(millis() * 0.027);
  const flame = (6 + 34 * thrust) * flicker;
  const g = c.createLinearGradient(0, 8, 0, 12 + flame);
  g.addColorStop(0, '#fff3cf');
  g.addColorStop(0.35, FLAME);
  g.addColorStop(1, 'rgba(255,120,30,0)');
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(-7, 11);
  c.quadraticCurveTo(-6, 12 + flame * 0.6, 0, 12 + flame);
  c.quadraticCurveTo(6, 12 + flame * 0.6, 7, 11);
  c.fill();
  const hull = (side) => { c.beginPath(); c.moveTo(0, -36); c.quadraticCurveTo(side * 10, -12, side * 16, 16); c.quadraticCurveTo(side * 7, 10, 0, 10); c.closePath(); };
  c.fillStyle = '#f6f7fc';
  hull(-1);
  c.fill();
  c.fillStyle = '#c9d0ea';
  hull(1);
  c.fill();
  disc(0, -6, 5.2, '#0d86f0');
  disc(-1.6, -7.6, 1.5, 'rgba(255,255,255,.85)');
  c.restore();
}

// Half a ring for every energy orb on board
function drawTank(x, y, energy, alpha) {
  const c = pen();
  c.lineCap = 'round';
  c.globalAlpha = alpha;
  const r = 62;
  for (let i = 0; i < 2; i++) {
    const from = -HALF_PI + i * PI + 0.12;
    arcLine(x, y, r, 'rgba(238,241,251,.2)', 3.5, from, from + PI - 0.24);
    const full = constrain(energy / 50 - i, 0, 1);
    if (full > 0) arcLine(x, y, r, `rgb(${ORB})`, 4.5, from, from + (PI - 0.24) * full);
  }
  c.globalAlpha = 1;
}

// ---------------------------------------------------------------- the player's hand (screen)
const BONES = [[0, 1, 2, 3, 4], [0, 5, 6, 7, 8], [5, 9, 13, 17], [9, 10, 11, 12], [13, 14, 15, 16], [0, 17, 18, 19, 20]];

function drawHand(hand, colour) {
  const c = pen();
  c.save();
  c.globalAlpha = 0.75 * smooth(hand.age / 0.5);
  c.lineCap = c.lineJoin = 'round';
  const pull = 0.62; // smaller than on camera, so that it does not hide the game
  const at = (i) => [hand.wrist.x + (hand.points[i].x - hand.wrist.x) * pull, hand.wrist.y + (hand.points[i].y - hand.wrist.y) * pull];
  BONES.forEach((bone) => {
    c.beginPath();
    bone.forEach((i) => c.lineTo(...at(i)));
    c.strokeStyle = 'rgba(238,241,251,.55)';
    c.lineWidth = 1.6;
    c.stroke();
  });
  for (let i = 0; i < 21; i++) disc(...at(i), i === 4 || i === 8 ? 5 : 2.6, i === 4 || i === 8 ? colour : INK);
  stroke2(...at(4), ...at(8), colour, 2);
  c.restore();
}

function drawStick(x, y, dx, dy, reach) {
  const c = pen();
  c.save();
  c.lineCap = 'round';
  c.setLineDash([2, 9]);
  arcLine(x, y, reach, 'rgba(226,232,255,.45)', 2);
  c.setLineDash([]);
  const far = Math.hypot(dx, dy) || 1;
  const k = Math.min(1, reach / far);
  if (far > 6) stroke2(x, y, x + dx * k, y + dy * k, 'rgba(226,232,255,.35)', 2);
  disc(x + dx * k, y + dy * k, 9, 'rgba(238,241,251,.75)');
  c.restore();
}
