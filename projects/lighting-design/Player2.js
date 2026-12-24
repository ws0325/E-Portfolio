// Player 2 and everything that flies towards the rocket. Speeds are in world units per second.

const P2_FIRE_COOLDOWN = 4; // seconds between two laser shots
const BLAST_RADIUS = 215; // an exploding orb hurts the rocket within this distance

// On the way out things come from the moon's side (towards x = 0), on the way home from Earth's side
const heading = () => (game.homeward ? 1 : -1);

class Player2Ship {
  constructor() {
    this.size = 62;
    this.reset();
  }

  reset() {
    const out = view.tall ? 430 : 330; // from the end of the world
    this.x = game.homeward ? out : LONG - out;
    this.y = view.high / 2;
    this.lasers = [];
    this.wait = 1.5;
    this.plan = null;
    this.tilt = 0;
    this.shown = 0;
  }

  // by: { y, fire } from a person, or nothing. Then the computer flies.
  update(dt, by) {
    const before = this.y;
    const order = by || this.think(dt);
    const step = (order.y - this.y) * (1 - Math.exp(-dt * (by ? 9 : 4)));
    const top = (by ? 900 : 270) * dt;
    this.y = constrain(this.y + constrain(step, -top, top), 60, view.high - 60);
    this.tilt = lerp(this.tilt, constrain((this.y - before) / dt / 900, -0.3, 0.3), 1 - Math.exp(-dt * 8));
    this.shown = Math.min(1, this.shown + dt * 1.6);
    this.wait = Math.max(0, this.wait - dt);
    if (order.fire && this.wait === 0) this.fire();
    this.lasers.forEach((laser) => laser.update(dt));
    this.lasers = this.lasers.filter((laser) => laser.x > -80 && laser.x < LONG + 80);
  }

  // The computer prefers an orb next to the rocket to the rocket itself. It thinks before every move and aims a little off,
  // so that there is always time to get away.
  think(dt) {
    if (!this.plan || (this.plan.time -= dt) <= 0) {
      const ahead = (thing) => (thing.x - this.x) * heading() > 40;
      const orb = game.orbs.find((o) => ahead(o) && dist(o.x, o.y, rocket.x, rocket.y) < BLAST_RADIUS * 0.9 && o.shown > 0.9);
      const target = orb || (ahead(rocket) ? rocket : null);
      this.plan = { target, off: random(-46, 46) * (orb ? 0.5 : 1), time: random(0.7, 1.3), aimed: 0 };
    }
    const { target, off } = this.plan;
    const y = target ? target.y + off : view.high / 2 + Math.sin(millis() / 900) * view.high * 0.3;
    this.plan.aimed = target && Math.abs(y - this.y) < 26 ? this.plan.aimed + dt : 0;
    return { y, fire: this.plan.aimed > 0.35 };
  }

  fire() {
    this.lasers.push(new Laser(this.x + heading() * 50, this.y));
    this.wait = P2_FIRE_COOLDOWN;
    this.plan = null;
    sound.play('lazer', 0.5);
  }

  draw(alpha) {
    const c = pen();
    this.lasers.forEach((laser) => laser.draw());
    c.globalAlpha = alpha * smooth(this.shown);
    c.lineCap = 'round';
    // The ring closes while the laser charges
    const ready = 1 - this.wait / P2_FIRE_COOLDOWN;
    arcLine(this.x, this.y, 66, 'rgba(238,241,251,.16)', 3);
    arcLine(this.x, this.y, 66, ready === 1 ? '#96f79b' : 'rgba(238,241,251,.8)', 3, -HALF_PI, -HALF_PI + TWO_PI * ready);
    c.save();
    c.translate(this.x, this.y);
    upright();
    c.rotate(view.tall ? this.tilt : -this.tilt * 0.4);
    const s = this.size;
    c.beginPath();
    c.arc(0, -s * 0.08, s * 0.42, PI, 0);
    c.fillStyle = 'rgba(205,250,255,.85)';
    c.fill();
    c.beginPath();
    c.ellipse(0, 0, s * 0.72, s * 0.25, 0, 0, TWO_PI);
    c.fillStyle = '#96f79b';
    c.fill();
    c.beginPath();
    c.ellipse(0, s * 0.05, s * 0.72, s * 0.2, 0, 0, PI);
    c.fillStyle = 'rgba(30,140,80,.35)';
    c.fill();
    for (let i = -1; i <= 1; i++) disc(i * s * 0.36, s * 0.06, s * 0.045, ready === 1 ? '#fff' : 'rgba(255,255,255,.4)');
    c.restore();
    c.globalAlpha = 1;
  }
}

class Laser {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.speed = 640 * heading();
  }

  update(dt) { this.x += this.speed * dt; }

  draw() {
    const long = 48 * Math.sign(this.speed);
    pen().lineCap = 'round';
    stroke2(this.x - long, this.y, this.x, this.y, `rgba(${LASER},.3)`, 15);
    stroke2(this.x - long, this.y, this.x, this.y, `rgb(${LASER})`, 5.5);
    stroke2(this.x - long * 0.6, this.y, this.x, this.y, '#ffe1dc', 2);
  }
}

class Meteorite {
  constructor() { this.reset(); }

  reset() {
    this.x = game.homeward ? -random(80, 900) : LONG + random(80, 900);
    this.y = random(70, view.high - 70);
    this.speed = random(95, 190);
    this.size = random(20, 38); // radius
    this.angle = random(TWO_PI);
    this.spin = random(-1.4, 1.4);
    this.edge = Array.from({ length: 11 }, () => random(0.8, 1.08));
    this.holes = Array.from({ length: 3 }, (_, i) => ({ a: i * 2.1 + random(1), far: random(0.25, 0.5), r: random(0.13, 0.26) }));
  }

  update(dt) {
    this.x += heading() * this.speed * dt;
    this.angle += this.spin * dt;
    if (game.homeward ? this.x > LONG + 90 : this.x < -90) this.reset();
  }

  draw() {
    const c = pen();
    const r = this.size;
    const back = -heading();
    const g = c.createLinearGradient(this.x, 0, this.x + back * r * 5, 0);
    g.addColorStop(0, 'rgba(160,168,196,.38)');
    g.addColorStop(1, 'rgba(160,168,196,0)');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(this.x, this.y - r * 0.85);
    c.lineTo(this.x + back * r * 5, this.y);
    c.lineTo(this.x, this.y + r * 0.85);
    c.fill();
    c.save();
    c.translate(this.x, this.y);
    c.rotate(this.angle);
    c.beginPath();
    this.edge.forEach((k, i) => { const a = (i / this.edge.length) * TWO_PI; c.lineTo(Math.cos(a) * r * k, Math.sin(a) * r * k); });
    c.closePath();
    c.lineJoin = 'round';
    c.lineWidth = r * 0.3;
    c.strokeStyle = c.fillStyle = '#8d93a9';
    c.stroke();
    c.fill();
    this.holes.forEach((h) => disc(Math.cos(h.a) * r * h.far, Math.sin(h.a) * r * h.far, r * h.r, '#676d84'));
    c.restore();
  }
}

class EnergyOrb {
  constructor() { this.reset(); }

  reset() {
    this.x = game.homeward ? -random(60, 700) : LONG + random(60, 1000);
    this.base = random(110, view.high - 110);
    this.speed = random(45, 95);
    this.pulse = random(TWO_PI);
    this.r = 20;
    this.shown = 0;
    this.y = this.base;
  }

  update(dt) {
    this.x += heading() * this.speed * dt;
    this.pulse += dt * 3;
    this.y = this.base + Math.sin(this.pulse) * 16;
    if (this.x > 120 && this.x < LONG - 120) this.shown = Math.min(1, this.shown + dt * 1.5);
    if (game.homeward ? this.x > LONG + 60 : this.x < -60) this.reset();
  }

  draw() {
    const c = pen();
    const glow = calm.matches ? 0.8 : 0.7 + 0.3 * Math.sin(this.pulse);
    c.globalAlpha = 0.25 + 0.75 * this.shown;
    disc(this.x, this.y, this.r * 2.3, `rgba(${ORB},${0.1 * glow})`);
    disc(this.x, this.y, this.r * 1.6, `rgba(${ORB},${0.18 * glow})`);
    disc(this.x, this.y, this.r, `rgba(${ORB},${0.55 + 0.4 * glow})`);
    disc(this.x, this.y, this.r * 0.42, '#fff');
    c.globalAlpha = 1;
  }
}

class Particle {
  constructor(x, y, colour, power) {
    const [a, v] = [random(TWO_PI), random(50, 330) * power];
    Object.assign(this, { x, y, colour, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, life: random(0.4, 1), r: random(1.5, 4.5) });
  }

  update(dt) {
    this.age += dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    const drag = Math.exp(-dt * 2.2);
    this.vx *= drag;
    this.vy *= drag;
  }

  draw() { disc(this.x, this.y, this.r, `rgba(${this.colour},${(1 - this.age / this.life).toFixed(2)})`); }

  isDead() { return this.age >= this.life; }
}
