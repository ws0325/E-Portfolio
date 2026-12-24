// Fly Me To The Moon: the game itself.
//
//   text.js      words            hands.js   camera and hand tracking      look.js      how things look
//   sound.js     music, sounds    Player2.js the UFO, lasers, rocks, orbs  this file    rules and flow
//
// Phases of a flight: fly → orbit (once round the moon, health comes back) → fly home → land → end.
// If the rocket breaks it starts again from Earth with an empty tank.
//
// Rules: a rock costs 15 health, a laser 10, an orb that explodes near the rocket 30. Top speed is as high as the
// health, but never below half. Two orbs fill the tank. Only a full tank at home is a success.

const TOP_SPEED = 140; // world units per second at full health
const FRICTION = 1.54; // per second
const POWER = 480; // acceleration at full thrust

const game = {
  screen: 'menu', // menu | wait | flight | end
  phase: 'fly', // fly | orbit | land | broken
  input: 'pointer', // pointer | hand
  homeward: false,
  health: 100,
  energy: 0,
  shownEnergy: 0,
  time: 0,
  hits: 0,
  clock: 0, // seconds in this phase
  meteorites: [],
  orbs: [],
  particles: [],
  rings: [],
  notes: [],
  mission: '',
  missionFor: 0,
  dawn: 0,
  shake: 0,
  stop: 0, // the world holds its breath for a moment after a hit
};
const rocket = { x: 0, y: 0, vx: 0, vy: 0, angle: 0, thrust: 0, size: 60, trail: [] };
const camera = { x: LONG / 2, y: 0, zoom: 1 };
const lap = { from: 0, turned: 0, far: 0 };
const pointer = { x: 0, y: 0, known: false, touch: false, down: false, fromX: 0, fromY: 0 };
const helper = { until: 0, hand: null, told: false }; // the second person, who flies the UFO
const stick = { x: 0.5 };
let ufo;
let last = 0;

const $ = (id) => document.getElementById(id);
const pad = matchMedia('(hover: none)');
const isDown = (...codes) => codes.some((code) => keys.has(code));
const keys = new Set();

function preload() {
  pictures.earth = loadImage('image/earth.png');
  pictures.moon = loadImage('image/moon.png');
  pictures.background = loadImage('image/background.jpeg');
}

function setup() {
  pixelDensity(Math.min(2, window.devicePixelRatio || 1));
  createCanvas(windowWidth, windowHeight).parent('sky');
  fitView();
  ufo = new Player2Ship();
  launch();
  setUpPage();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  const before = view.high;
  fitView();
  // Keep everything inside the new height
  [rocket, ...game.orbs, ...game.meteorites, ufo].forEach((thing) => { thing.y *= view.high / before; if (thing.base) thing.base *= view.high / before; });
}

// ---------------------------------------------------------------- flow
function show(screen) {
  game.screen = screen;
  document.body.dataset.screen = screen;
}

// Puts the rocket next to Earth with full health and an empty tank
function launch() {
  Object.assign(game, { phase: 'fly', homeward: false, health: 100, energy: 0, shownEnergy: 0, clock: 0 });
  Object.assign(rocket, { x: PLANET + 90, y: view.high / 2, vx: 0, vy: 0, angle: HALF_PI, thrust: 0, trail: [] });
  game.meteorites = Array.from({ length: 4 }, () => new Meteorite());
  game.orbs = Array.from({ length: 5 }, () => new EnergyOrb());
  // The first two orbs are already on their way
  game.orbs[0].x = LONG * 0.72;
  game.orbs[1].x = LONG * 0.98;
  ufo.reset();
}

function fly(input) {
  game.input = input;
  Object.assign(game, { time: 0, hits: 0, particles: [], rings: [], notes: [] });
  helper.until = 0;
  helper.told = false;
  launch();
  show('flight');
  tell(input === 'hand' ? 'steerHand' : pad.matches ? 'steerTouch' : 'steerMouse', 4.5);
}

// The one line at the top. A message with a time gives way to what has to be done next.
function tell(key, seconds = 0) {
  if (seconds) game.missionFor = seconds;
  if (game.mission === key) return;
  game.mission = key;
  const line = $('mission');
  line.classList.add('changing');
  clearTimeout(tell.timer);
  tell.timer = setTimeout(() => { line.textContent = say(key); line.classList.remove('changing'); }, 250);
}

function nextTask() {
  if (game.homeward) return game.energy >= 100 ? 'home' : 'lastChance';
  return ['collect', 'half', 'toMoon'][Math.min(2, Math.floor(game.energy / 50))];
}

function land() {
  game.phase = 'land';
  game.clock = 0;
  const [dx, dy] = [rocket.x, rocket.y - view.high / 2];
  game.from = { far: Math.hypot(dx, dy), around: Math.atan2(dy, dx), angle: rocket.angle };
  rocket.vx = rocket.vy = 0;
}

function finish() {
  const won = game.energy >= 100;
  const [s, h, e] = [Math.round(game.time), game.hits, game.energy];
  game.result = won ? [h ? 'wonText' : 'wonClean', 'won'] : ['lostText', 'lost'];
  game.values = { s, h, e };
  writeResult();
  show('end');
}
function writeResult() {
  if (!game.result) return;
  $('endTitle').textContent = say(game.result[1]);
  $('endText').textContent = say(game.result[0], game.values);
}

// ---------------------------------------------------------------- effects
function burst(x, y, colour, count, power = 1) {
  if (calm.matches) count = Math.ceil(count / 4);
  for (let i = 0; i < count; i++) game.particles.push(new Particle(x, y, colour, power));
}
const wave = (x, y, far, colour) => game.rings.push({ x, y, far, colour, age: 0 });

function hurt(points, x, y, colour) {
  game.health = Math.max(0, game.health - points);
  game.hits++;
  game.notes.push({ x: rocket.x, y: rocket.y, text: `−${points}`, age: 0 });
  burst(x, y, colour, points * 2);
  if (!calm.matches) { game.shake = points * 0.7; game.stop = 0.05 + points * 0.002; }
  sound.play('explosion', 0.35 + points / 60, points > 20 ? 0.75 : 1.1);
}

// ---------------------------------------------------------------- controls
// Where the player wants to go: a direction in the world and how much thrust (0 to 1)
function steering() {
  const [kx, ky] = [Number(isDown('ArrowRight')) - Number(isDown('ArrowLeft')), Number(isDown('ArrowDown')) - Number(isDown('ArrowUp'))];
  if (kx || ky) return { ...turnDirection(kx, ky), thrust: 1 };

  if (game.input === 'hand') {
    const hand = pilotHand();
    if (!hand) return null;
    const [dx, dy] = [hand.wrist.x - width * stick.x, hand.wrist.y - height * 0.55];
    const steady = Math.hypot(dx, dy) > 20; // a shaking hand in the middle does not turn the rocket
    return { ...(steady ? turnDirection(dx, dy) : { x: 0, y: 0 }), thrust: hand.open };
  }
  if (pointer.touch) {
    if (!pointer.down) return null;
    const [dx, dy] = [pointer.x - pointer.fromX, pointer.y - pointer.fromY];
    const far = Math.hypot(dx, dy);
    return far < 8 ? null : { ...turnDirection(dx, dy), thrust: constrain(far / 60, 0.25, 1) };
  }
  if (!pointer.known) return null;
  const goal = toWorld(pointer.x, pointer.y);
  const [dx, dy] = [goal.x - rocket.x, goal.y - rocket.y];
  const far = Math.hypot(dx, dy);
  return far < 34 ? null : { x: dx, y: dy, thrust: constrain((far - 20) / 160, 0.2, 1) };
}

// One hand flies the rocket. As soon as there are two, the left one has the rocket and the right one the UFO.
function shareHands() {
  const found = hands.list.slice().sort((a, b) => a.wrist.x - b.wrist.x);
  let second = null;
  if (found.length > 1) second = found[1];
  else if (found.length && helper.until > millis() && found[0] === helper.hand) second = found[0];
  if (second) {
    helper.hand = second;
    helper.until = millis() + 4000;
  }
  if (!found.includes(helper.hand)) helper.hand = null;
}
const pilotHand = () => hands.list.find((hand) => hand !== helper.hand) || null;

function helperOrder(dt) {
  if (game.input === 'hand') {
    if (!helper.hand) return helper.until > millis() ? { y: ufo.y, fire: false } : null;
    return { y: toWorld(helper.hand.wrist.x, helper.hand.wrist.y).y, fire: helper.hand.pinched };
  }
  const move = Number(isDown('KeyS')) - Number(isDown('KeyW'));
  if (move || isDown('Space')) helper.until = millis() + 8000;
  if (helper.until < millis()) return null;
  return { y: ufo.y + move * 110, fire: isDown('Space') };
}

// ---------------------------------------------------------------- phases
function flyPhase(dt) {
  const wish = steering();
  const top = TOP_SPEED * Math.max(0.5, game.health / 100);
  rocket.thrust = lerp(rocket.thrust, wish ? wish.thrust : 0, 1 - Math.exp(-dt * 9));
  if (wish) {
    if (wish.x || wish.y) rocket.angle = turnTo(rocket.angle, Math.atan2(wish.y, wish.x) + HALF_PI, 1 - Math.exp(-dt * 7));
    rocket.vx += Math.sin(rocket.angle) * POWER * wish.thrust * dt;
    rocket.vy -= Math.cos(rocket.angle) * POWER * wish.thrust * dt;
  }
  const slow = Math.exp(-FRICTION * dt);
  rocket.vx *= slow;
  rocket.vy *= slow;
  const speed = Math.hypot(rocket.vx, rocket.vy);
  if (speed > top) { rocket.vx *= top / speed; rocket.vy *= top / speed; }
  rocket.x = constrain(rocket.x + rocket.vx * dt, 20, LONG - 20);
  rocket.y += rocket.vy * dt;
  // The sky is a loop: out at the bottom, in at the top
  if (rocket.y < 0 || rocket.y > view.high) { rocket.y = (rocket.y + view.high) % view.high; rocket.cut = true; }

  game.time += dt;
  game.orbs.forEach((orb) => {
    orb.update(dt);
    if (dist(orb.x, orb.y, rocket.x, rocket.y) < orb.r + 28 && game.energy < 100) {
      game.energy = Math.min(100, game.energy + 50);
      burst(orb.x, orb.y, ORB, 26);
      wave(orb.x, orb.y, 110, ORB);
      sound.notes(game.energy === 100 ? [523, 659, 784, 1047] : [523, 784]);
      orb.reset();
      game.missionFor = 0;
    }
  });
  game.meteorites.forEach((rock) => {
    rock.update(dt);
    if (dist(rock.x, rock.y, rocket.x, rocket.y) < rock.size + 22) {
      burst(rock.x, rock.y, '170,176,200', 14, 0.8);
      hurt(15, rocket.x, rocket.y, '255,170,90');
      rock.reset();
    }
  });

  const by = helperOrder(dt);
  if (by && !helper.told) { helper.told = true; tell('secondHand', 2.5); }
  ufo.update(dt, by);
  ufo.lasers = ufo.lasers.filter((laser) => {
    const orb = game.orbs.find((o) => dist(laser.x, laser.y, o.x, o.y) < o.r * 2);
    if (orb) {
      burst(orb.x, orb.y, BLAST, 50, 1.4);
      wave(orb.x, orb.y, BLAST_RADIUS, BLAST);
      if (dist(orb.x, orb.y, rocket.x, rocket.y) < BLAST_RADIUS) hurt(30, rocket.x, rocket.y, LASER);
      else sound.play('explosion', 0.4);
      orb.reset();
      return false;
    }
    if (dist(laser.x, laser.y, rocket.x, rocket.y) < 36) {
      hurt(10, laser.x, laser.y, LASER);
      return false;
    }
    return true;
  });

  if (game.health <= 0) {
    game.phase = 'broken';
    game.clock = 0;
    burst(rocket.x, rocket.y, '255,200,90', 90, 1.6);
    burst(rocket.x, rocket.y, LASER, 40, 1.2);
    wave(rocket.x, rocket.y, 320, '255,200,90');
    rocket.trail = [];
    tell('broken', 3);
    return;
  }
  game.missionFor = Math.max(0, game.missionFor - dt);
  const toMoon = dist(rocket.x, rocket.y, LONG, view.high / 2) - PLANET;
  if (!game.homeward && game.energy < 100 && toMoon < 230) tell('tooEarly', 1.5);
  if (!game.missionFor) tell(nextTask());

  if (!game.homeward && dist(rocket.x, rocket.y, LONG, view.high / 2) < PLANET + 70) startLap();
  else if (game.homeward && dist(rocket.x, rocket.y, 0, view.high / 2) < PLANET + 62) land();
  else if (game.homeward && rocket.x < 60) land();
}

function startLap() {
  game.phase = 'orbit';
  game.clock = 0;
  lap.from = Math.atan2(rocket.y - view.high / 2, rocket.x - LONG);
  lap.far = dist(rocket.x, rocket.y, LONG, view.high / 2);
  lap.healthFrom = game.health;
  lap.way = rocket.vy < -8 ? 1 : rocket.vy > 8 ? -1 : 1; // keep turning the way the rocket is already going
  tell('round', 5);
  sound.notes([392, 523, 659], 0.16);
}

// Once round the moon, with the camera beside it. Health comes back on the way.
function orbitPhase(dt) {
  const long = 5.2;
  const t = Math.min(1, game.clock / long);
  const go = t < 0.12 ? (t * t) / 0.24 : t - 0.06; // starts gently
  const a = lap.from + lap.way * TWO_PI * (go / 0.94);
  const far = lerp(lap.far, PLANET + 74, smooth(t * 4));
  rocket.x = LONG + Math.cos(a) * far;
  rocket.y = view.high / 2 + Math.sin(a) * far;
  rocket.angle = turnTo(rocket.angle, a + (lap.way > 0 ? PI : 0), 1 - Math.exp(-dt * 9));
  rocket.thrust = 0.7;
  game.health = Math.round(lerp(lap.healthFrom, 100, smooth(t)));
  if (t < 1) return;
  game.phase = 'fly';
  game.homeward = true;
  game.missionFor = 0;
  Object.assign(rocket, { vx: -TOP_SPEED * 0.6, vy: 0 });
  game.meteorites.forEach((rock) => rock.reset());
  // No orbs on the way home, unless the tank is not full: then three more come by, a last chance
  game.orbs = game.energy < 100 ? Array.from({ length: 3 }, () => new EnergyOrb()) : [];
  ufo.reset();
}

// The rocket turns round and stands down on Earth, tail first
function landPhase() {
  const t = Math.min(1, game.clock / 2.6);
  const k = smooth(t);
  // To the top of the planet, as seen on the screen
  const up = view.tall ? 0 : -HALF_PI;
  const around = turnTo(game.from.around, up, k);
  const far = lerp(game.from.far, PLANET + 26, k) + Math.sin(t * PI) * 60;
  rocket.x = Math.cos(around) * far;
  rocket.y = view.high / 2 + Math.sin(around) * far;
  rocket.angle = turnTo(game.from.angle, up + HALF_PI, smooth(t * 1.5));
  rocket.thrust = 0.8 * (1 - k);
  if (t === 1) {
    if (game.energy >= 100) {
      sound.notes([523, 659, 784, 1047, 1319], 0.12);
      burst(rocket.x, rocket.y, ORB, 60, 1.6);
      burst(rocket.x, rocket.y, '255,190,90', 40, 1.3);
      wave(rocket.x, rocket.y, 420, ORB);
    }
    finish();
  }
}

// ---------------------------------------------------------------- one frame
function draw() {
  const now = millis() / 1000;
  let dt = Math.min(0.05, now - last);
  last = now;
  if (game.stop > 0) { game.stop -= dt; dt *= 0.08; }
  if (!dt) dt = 0.0001;

  if (game.input === 'hand') { hands.update(dt); shareHands(); }
  stick.x = lerp(stick.x, helper.until > millis() ? 0.27 : 0.5, 1 - Math.exp(-dt * 3));

  const flying = game.screen === 'flight';
  if (flying) {
    game.clock += dt;
    if (game.phase === 'fly') flyPhase(dt);
    else if (game.phase === 'orbit') orbitPhase(dt);
    else if (game.phase === 'land') landPhase();
    else if (game.clock > 1.7) launch();
  } else if (game.screen !== 'end') {
    // Behind the menu the rocket is parked near Earth and the sky moves by
    game.meteorites.forEach((rock) => rock.update(dt * 0.5));
    rocket.x = lerp(rocket.x, view.tall ? 268 : 1170, 1 - Math.exp(-dt * 1.4));
    rocket.y = view.high * (view.tall ? 0.5 : 0.19) + Math.sin(now * 0.8) * 14;
    rocket.angle = HALF_PI + Math.cos(now * 0.8) * 0.06;
    rocket.thrust = 0.55;
  }

  // Trail: its length is the speed
  const broken = game.phase === 'broken';
  const speed = game.phase === 'fly' && flying ? Math.hypot(rocket.vx, rocket.vy) : flying ? TOP_SPEED : 130;
  const [bx, by] = [-Math.sin(rocket.angle), Math.cos(rocket.angle)];
  rocket.trail.forEach((p) => { p.age += dt / 1.15; if (!flying) p.x -= 170 * dt; });
  while (rocket.trail.length && rocket.trail[rocket.trail.length - 1].age > 1) rocket.trail.pop();
  if (!broken && game.screen !== 'end') {
    const tail = { x: rocket.x + bx * 17, y: rocket.y + by * 17, age: 0 };
    if (rocket.cut && rocket.trail.length) rocket.trail[0].cut = true;
    rocket.cut = false;
    rocket.trail.unshift(tail);
  }
  game.shownEnergy = lerp(game.shownEnergy, game.energy, 1 - Math.exp(-dt * 6));

  // The camera moves to the moon for the lap, and to Earth for the landing
  const close = flying && game.phase === 'orbit' && game.clock < 4.4;
  const home = game.phase === 'land' && game.screen !== 'menu';
  const middleX = LONG / 2 - (view.tall ? 90 : 0); // on phones the moon makes room for the line at the top
  const low = !view.tall && height < 480; // a phone held sideways: Earth on the left, words on the right
  const goal = close ? { x: LONG, y: 0, zoom: view.tall ? 1.02 : 1.12 }
    : home ? { x: view.tall ? -260 : low ? 400 : 0, y: view.tall || low ? 0 : 95, zoom: low ? 1 : 1.05 }
      : flying || view.tall ? { x: middleX, y: 0, zoom: 1 } : { x: 1130, y: 0, zoom: 1 }; // menu: room for the title, the moon in sight
  const k = calm.matches ? 1 : 1 - Math.exp(-dt * 2.4);
  camera.x = lerp(camera.x, goal.x, k);
  camera.y = lerp(camera.y, goal.y, k);
  camera.zoom = lerp(camera.zoom, goal.zoom, k);
  const dawn = game.homeward && game.screen !== 'menu' ? smooth(0.25 + 0.75 * (1 - rocket.x / LONG)) : 0;
  game.dawn = lerp(game.dawn, dawn, 1 - Math.exp(-dt * 1.2));

  // --- picture ---
  const c = pen();
  drawSky(game.dawn);
  drawStars(flying ? (game.phase === 'fly' ? rocket.vx : Math.sin(rocket.angle) * 120) : 150, flying ? (game.phase === 'fly' ? rocket.vy : -Math.cos(rocket.angle) * 120) : 0, dt);
  c.save();
  game.shake *= Math.exp(-dt * 7);
  if (game.shake > 0.3) c.translate(random(-game.shake, game.shake), random(-game.shake, game.shake));
  enterWorld(camera);

  const middle = view.high / 2;
  drawPlanet(pictures.earth, 0, middle, PLANET, game.homeward ? '255,190,140' : '90,150,255', now * 0.03);
  drawPlanet(pictures.moon, LONG, middle, PLANET, '205,214,255', now * -0.012);
  if (flying && game.phase === 'orbit') {
    const t = constrain(game.clock / 5.2, 0, 1);
    const seen = smooth(t * 6) * smooth((1 - t) * 8);
    c.globalAlpha = seen;
    arcLine(LONG, middle, PLANET + 74, 'rgba(238,241,251,.16)', 2);
    label(String(game.health), LONG, middle, 130, '#10173a', 400);
    const [lx, ly] = view.tall ? [LONG - 90, middle] : [LONG, middle + 90];
    label(say('health'), lx, ly, 30, '#10173a', 500);
    c.globalAlpha = 1;
  }

  if (game.screen !== 'end' && game.phase !== 'land') {
    const seen = game.phase === 'orbit' ? 0 : 1;
    if (seen && flying) game.orbs.forEach((orb) => orb.draw());
    if (seen) game.meteorites.forEach((rock) => rock.draw());
    if (seen && flying) ufo.draw(1);
  }
  if (!broken) {
    drawTrail(rocket.trail, 11);
    // The rocket is drawn twice while it crosses the edge of the loop
    [0, view.high, -view.high].forEach((shift) => {
      if (shift && (game.phase !== 'fly' || Math.abs(rocket.y + shift - middle) > middle + 80)) return;
      drawRocket(rocket.x, rocket.y + shift, rocket.angle, rocket.size * (flying || game.screen === 'end' || view.tall ? 1 : 1.7), rocket.thrust * (0.55 + (0.45 * speed) / TOP_SPEED));
      if (game.screen !== 'menu' && game.screen !== 'wait') drawTank(rocket.x, rocket.y + shift, game.shownEnergy, 0.95);
    });
  }

  game.rings = game.rings.filter((ring) => {
    ring.age += dt / 0.75;
    if (ring.age >= 1) return false;
    arcLine(ring.x, ring.y, ring.far * (1 - (1 - ring.age) ** 3), `rgba(${ring.colour},${(0.8 * (1 - ring.age)).toFixed(2)})`, 4);
    return true;
  });
  c.globalCompositeOperation = 'lighter';
  game.particles = game.particles.filter((p) => { p.update(dt); if (p.isDead()) return false; p.draw(); return true; });
  c.globalCompositeOperation = 'source-over';
  game.notes = game.notes.filter((note) => {
    note.age += dt;
    if (note.age > 1.2) return false;
    c.globalAlpha = Math.min(1, (1.2 - note.age) / 0.5);
    const rise = 78 + 40 * smooth(note.age / 0.8);
    label(note.text, note.x + (view.tall ? rise : 0), note.y - (view.tall ? 0 : rise), 38, '#ff9a8a', 500);
    c.globalAlpha = 1;
    return true;
  });
  c.restore();

  // --- controls on the screen ---
  if (flying && game.phase === 'fly') {
    if (game.input === 'hand') {
      const hand = pilotHand();
      const [ox, oy] = [width * stick.x, height * 0.55];
      if (hand) { drawStick(ox, oy, hand.wrist.x - ox, hand.wrist.y - oy, Math.min(width, height) * 0.16); drawHand(hand, FLAME); }
      if (helper.hand) drawHand(helper.hand, '#96f79b');
    } else if (pointer.touch && pointer.down) drawStick(pointer.fromX, pointer.fromY, pointer.x - pointer.fromX, pointer.y - pointer.fromY, 54);
  }
  if (game.screen === 'wait') {
    hands.list.forEach((hand) => drawHand(hand, FLAME));
    if (game.waitingForHand && hands.list.some((hand) => hand.age > 0.7)) { game.waitingForHand = false; fly('hand'); }
  }

  const health = $('health');
  const shown = `${say('health')} ${Math.round(game.health)}`;
  if (health.firstElementChild.textContent !== shown) {
    health.firstElementChild.textContent = shown;
    health.lastElementChild.style.transform = `scaleX(${Math.max(0.5, game.health / 100)})`;
    health.classList.toggle('low', game.health <= 45);
  }
  sound.thrust(flying && !broken ? rocket.thrust * (0.4 + 0.6 * (speed / TOP_SPEED)) : 0);
}

// ---------------------------------------------------------------- buttons, mouse, keys
function setUpPage() {
  const setSound = () => { $('sound').textContent = say(sound.on ? 'soundOn' : 'soundOff'); $('sound').setAttribute('aria-pressed', sound.on); };
  setSound();
  $('lang').onclick = () => {
    setLanguage(!chinese, true);
    setSound();
    writeResult();
    if (game.mission) $('mission').textContent = say(game.mission);
    if (game.waitStep) onStep(game.waitStep);
  };
  $('sound').onclick = () => { sound.toggle(); setSound(); };

  const onStep = (step) => { game.waitStep = step; $('waitTitle').textContent = say(step); $('waitText').textContent = say(step + 'Text'); };
  $('byHand').onclick = () => {
    sound.start();
    show('wait');
    game.input = 'hand';
    hands.start(onStep)
      .then(() => { if (game.screen === 'wait') { onStep('waitHand'); game.waitingForHand = true; } })
      .catch(() => { if (game.screen === 'wait') { onStep('cameraOff'); } });
  };
  const byPointer = () => { game.waitingForHand = false; hands.stop(); sound.start(); fly('pointer'); };
  $('byPointer').onclick = byPointer;
  $('noCamera').onclick = byPointer;
  $('again').onclick = () => fly(game.input);
  $('toMenu').onclick = toMenu;

  const canvas = $('sky');
  const move = (e) => { Object.assign(pointer, { x: e.clientX, y: e.clientY, known: true, touch: e.pointerType === 'touch' }); };
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' && (!pointer.down || e.pointerId !== pointer.id)) return;
    move(e);
    // The stick follows a finger that wanders off
    const [dx, dy] = [pointer.x - pointer.fromX, pointer.y - pointer.fromY];
    const far = Math.hypot(dx, dy);
    if (pointer.touch && far > 70) { pointer.fromX = pointer.x - (dx / far) * 70; pointer.fromY = pointer.y - (dy / far) * 70; }
  });
  // On the window, because the menu may still be fading out over the sky
  window.addEventListener('pointerdown', (e) => {
    if (pointer.down || e.target.closest('button, a')) return;
    move(e);
    Object.assign(pointer, { down: true, id: e.pointerId, fromX: e.clientX, fromY: e.clientY });
  });
  const up = (e) => { if (e.pointerId === pointer.id) pointer.down = false; };
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  window.addEventListener('keydown', (e) => {
    if (game.screen === 'flight' && /^(Arrow|Space)/.test(e.code)) e.preventDefault();
    keys.add(e.code);
    if (e.code === 'Escape' && game.screen !== 'menu') toMenu();
    if (e.code === 'KeyM') $('sound').click();
    if (e.code === 'KeyB' && !e.repeat) toggleSky();
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', () => { keys.clear(); pointer.down = false; });
  document.addEventListener('visibilitychange', () => {
    if (!sound.context) return;
    if (document.hidden) { sound.music.pause(); sound.context.suspend(); } else { sound.context.resume(); sound.apply(); }
  });
}

function toMenu() {
  hands.stop();
  Object.assign(game, { waitingForHand: false, waitStep: null, input: 'pointer', result: null });
  launch();
  show('menu');
}

// B swaps the sky for image/bg-texture.png, if you made one with tools/generate-bg-texture.html
function toggleSky() {
  if (customSky) { customSky = null; paintSkies(); return; }
  loadImage('image/bg-texture.png', (img) => { customSky = img; paintSkies(); }, () => console.log('No image/bg-texture.png. See tools/BACKGROUND_TEXTURE_GUIDE.md'));
}
