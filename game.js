'use strict';

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const W = 800;
const H = 600;

// ── Input ─────────────────────────────────────────────────────────────────────
const keys = {};
const justPressed = {};

window.addEventListener('keydown', e => {
  justPressed[e.code] = !keys[e.code];
  keys[e.code] = true;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code))
    e.preventDefault();
});
window.addEventListener('keyup', e => { keys[e.code] = false; });

function pressed(code) {
  const val = justPressed[code];
  justPressed[code] = false;
  return val;
}

// ── Utils ─────────────────────────────────────────────────────────────────────
const wrap  = (v, max) => ((v % max) + max) % max;
const dist  = (a, b)   => Math.hypot(a.x - b.x, a.y - b.y);
const rand  = (min, max) => min + Math.random() * (max - min);
const randInt = (min, max) => Math.floor(rand(min, max + 1));

// ── Bullet ────────────────────────────────────────────────────────────────────
class Bullet {
  constructor(x, y, angle) {
    this.x = x;
    this.y = y;
    const SPEED = 520;
    this.vx = Math.cos(angle) * SPEED;
    this.vy = Math.sin(angle) * SPEED;
    this.ttl  = 1.1;
    this.radius = 2;
    this.dead = false;
  }

  update(dt) {
    this.x = wrap(this.x + this.vx * dt, W);
    this.y = wrap(this.y + this.vy * dt, H);
    this.ttl -= dt;
    if (this.ttl <= 0) this.dead = true;
  }

  draw() {
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ── Asteroid ──────────────────────────────────────────────────────────────────
const RADII  = [0, 16, 30, 50];   // por tamaño 1, 2, 3
const SPEEDS = [0, 85, 55, 32];   // velocidad base por tamaño
const POINTS = [0, 100, 50, 20];  // puntos por tamaño

class Asteroid {
  constructor(x, y, size = 3) {
    this.x      = x;
    this.y      = y;
    this.size   = size;
    this.radius = RADII[size];
    this.points = POINTS[size];
    this.color  = '#fff';
    this.glow   = 0;
    this.dead   = false;

    const angle = rand(0, Math.PI * 2);
    const speed = SPEEDS[size] + rand(-15, 15);
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.rotSpeed = rand(-1.2, 1.2);
    this.rot = rand(0, Math.PI * 2);

    // Polígono irregular
    const n = randInt(8, 13);
    this.verts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const r = this.radius * rand(0.6, 1.0);
      this.verts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
  }

  update(dt) {
    this.x   = wrap(this.x + this.vx * dt, W);
    this.y   = wrap(this.y + this.vy * dt, H);
    this.rot += this.rotSpeed * dt;
  }

  split() {
    if (this.size <= 1) return [];
    return [
      new Asteroid(this.x, this.y, this.size - 1),
      new Asteroid(this.x, this.y, this.size - 1),
    ];
  }

  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rot);
    ctx.strokeStyle = this.color;
    if (this.glow > 0) {
      ctx.shadowColor = this.color;
      ctx.shadowBlur  = this.glow;
    }
    ctx.lineWidth   = 1.5;
    ctx.lineJoin    = 'round';
    ctx.beginPath();
    ctx.moveTo(this.verts[0][0], this.verts[0][1]);
    for (let i = 1; i < this.verts.length; i++)
      ctx.lineTo(this.verts[i][0], this.verts[i][1]);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }
}

// ── Estrella fugaz ────────────────────────────────────────────────────────────
const STAR_SPAWN_CHANCE = 0.35;
const STAR_TTL          = 6;
const STAR_SPEED        = 180;
const STAR_POINTS       = 150;
const STAR_COLOR        = '#ffc94d';

class ShootingStar extends Asteroid {
  constructor(x, y) {
    super(x, y, 3);
    this.points = STAR_POINTS;
    this.color  = STAR_COLOR;
    this.glow   = 12;
    this.ttl    = STAR_TTL;

    // Vuela mucho más rápido que un asteroide normal
    const angle = Math.atan2(this.vy, this.vx);
    this.vx = Math.cos(angle) * STAR_SPEED;
    this.vy = Math.sin(angle) * STAR_SPEED;
  }

  update(dt) {
    super.update(dt);
    this.ttl -= dt;
    if (this.ttl <= 0) this.dead = true;
  }

  draw() {
    // Parpadeo durante el último segundo y medio
    if (this.ttl < 1.5 && Math.floor(this.ttl * 8) % 2 === 0) return;

    // Estela en sentido contrario al movimiento
    const speed = Math.hypot(this.vx, this.vy) || 1;
    const nx    = this.vx / speed;
    const ny    = this.vy / speed;
    const tail  = 64;
    const x0    = this.x - nx * this.radius;
    const y0    = this.y - ny * this.radius;
    const x1    = this.x - nx * (this.radius + tail);
    const y1    = this.y - ny * (this.radius + tail);
    const grad  = ctx.createLinearGradient(x0, y0, x1, y1);
    grad.addColorStop(0, 'rgba(255, 201, 77, 0.8)');
    grad.addColorStop(1, 'rgba(255, 201, 77, 0)');

    ctx.save();
    ctx.strokeStyle = grad;
    ctx.lineWidth   = 4;
    ctx.lineCap     = 'round';
    ctx.shadowColor = this.color;
    ctx.shadowBlur  = 8;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    ctx.restore();

    super.draw();
  }
}

// ── Skins de la nave ──────────────────────────────────────────────────────────
const SKIN_STORAGE_KEY = 'asteroids.skin';

const SKINS = [
  {
    id: 'clasica',
    nombre: 'CLÁSICA',
    color: '#ffffff',
    glow: 0,
    flameX: -8,
    flameY: 4,
    drawHull(c) {
      c.beginPath();
      c.moveTo( 20,  0);
      c.lineTo(-12, -9);
      c.lineTo( -7,  0);
      c.lineTo(-12,  9);
      c.closePath();
      c.stroke();
    },
  },
  {
    id: 'caza',
    nombre: 'CAZA',
    color: '#7dff8a',
    glow: 0,
    flameX: -13,
    flameY: 3.5,
    drawHull(c) {
      c.beginPath();
      c.moveTo( 21,  0);
      c.lineTo(  2, -4);
      c.lineTo(-10, -12);
      c.lineTo( -6, -3);
      c.lineTo(-13,  0);
      c.lineTo( -6,  3);
      c.lineTo(-10, 12);
      c.lineTo(  2,  4);
      c.closePath();
      c.stroke();
    },
  },
  {
    id: 'platillo',
    nombre: 'PLATILLO',
    color: '#c792ff',
    glow: 0,
    flameX: -18,
    flameY: 3,
    drawHull(c) {
      c.beginPath();
      c.moveTo( 20, 0);
      c.quadraticCurveTo( 14, -8, 0, -9);
      c.quadraticCurveTo(-14, -8, -18, 0);
      c.quadraticCurveTo(-14, 8, 0, 9);
      c.quadraticCurveTo(14, 8, 20, 0);
      c.closePath();
      c.stroke();

      c.beginPath();
      c.ellipse(-1, 0, 7, 4.5, 0, 0, Math.PI * 2);
      c.stroke();
    },
  },
  {
    id: 'neon',
    nombre: 'NEÓN',
    color: '#ff4fd8',
    glow: 10,
    flameX: -8,
    flameY: 4,
    drawHull(c) {
      c.beginPath();
      c.moveTo( 21,  0);
      c.lineTo(-13, -10);
      c.lineTo( -8,  0);
      c.lineTo(-13, 10);
      c.closePath();
      c.stroke();

      c.beginPath();
      c.moveTo( 14,  0);
      c.lineTo( -7, -5.5);
      c.lineTo( -4,  0);
      c.lineTo( -7,  5.5);
      c.closePath();
      c.stroke();
    },
  },
];

let skinIndex      = loadSkinIndex();
let skinToastTimer = 0;

function loadSkinIndex() {
  try {
    const id    = localStorage.getItem(SKIN_STORAGE_KEY);
    const index = SKINS.findIndex(skin => skin.id === id);
    if (index !== -1) return index;
  } catch (e) {
    // localStorage puede estar bloqueado; se usa la skin clásica
  }
  return 0;
}

function saveSkin() {
  try {
    localStorage.setItem(SKIN_STORAGE_KEY, SKINS[skinIndex].id);
  } catch (e) {
    // Sin persistencia disponible: el cambio sigue funcionando en la sesión
  }
}

function cycleSkin() {
  skinIndex      = (skinIndex + 1) % SKINS.length;
  skinToastTimer = 2;
  saveSkin();
}

// ── Ship ──────────────────────────────────────────────────────────────────────
class Ship {
  constructor() { this.reset(); }

  reset() {
    this.x      = W / 2;
    this.y      = H / 2;
    this.angle  = -Math.PI / 2;
    this.vx     = 0;
    this.vy     = 0;
    this.radius = 12;
    this.thrusting     = false;
    this.invincible    = 3;
    this.shootCooldown = 0;
    this.speedTimer    = 0;
    this.tripleTimer   = 0;
    this.hasShield     = false;
    this.shieldPulse   = 0;
    this.dead          = false;
  }

  update(dt) {
    if (this.dead) return;
    if (this.invincible    > 0) this.invincible    -= dt;
    if (this.shootCooldown > 0) this.shootCooldown -= dt;
    if (this.speedTimer    > 0) this.speedTimer    -= dt;
    if (this.tripleTimer   > 0) this.tripleTimer   -= dt;
    if (this.hasShield) this.shieldPulse = (this.shieldPulse + dt) % (Math.PI * 2);

    const ROT   = 3.5;   // rad/s
    const THRUST = 260;  // px/s²
    const DRAG   = 0.987;
    const boost  = this.speedTimer > 0 ? 2 : 1;

    if (keys['ArrowLeft'])  this.angle -= ROT * dt;
    if (keys['ArrowRight']) this.angle += ROT * dt;

    this.thrusting = !!keys['ArrowUp'];
    if (this.thrusting) {
      this.vx += Math.cos(this.angle) * THRUST * boost * dt;
      this.vy += Math.sin(this.angle) * THRUST * boost * dt;
    }

    this.vx *= DRAG;
    this.vy *= DRAG;
    this.x = wrap(this.x + this.vx * dt, W);
    this.y = wrap(this.y + this.vy * dt, H);
  }

  tryShoot() {
    if (this.shootCooldown > 0 || this.dead) return [];
    this.shootCooldown = 0.2;
    const NOSE = 21;
    const ox = this.x + Math.cos(this.angle) * NOSE;
    const oy = this.y + Math.sin(this.angle) * NOSE;

    if (this.tripleTimer <= 0) return [new Bullet(ox, oy, this.angle)];

    // Tres balas paralelas: mismo ángulo, separadas en perpendicular
    const nx  = -Math.sin(this.angle);
    const ny  =  Math.cos(this.angle);
    const GAP = 8;
    return [-GAP, 0, GAP].map(off =>
      new Bullet(ox + nx * off, oy + ny * off, this.angle)
    );
  }

  // Bloquea un impacto si el escudo está activo. Reutilizable para
  // futuros proyectiles enemigos.
  consumeShield() {
    if (!this.hasShield) return false;
    this.hasShield = false;
    this.invincible = Math.max(this.invincible, SHIELD_GRACE);
    return true;
  }

  draw() {
    if (this.dead) return;
    // Parpadeo durante invencibilidad de reaparición
    if (this.invincible > 0 && Math.floor(this.invincible * 8) % 2 === 0) return;

    const boosted = this.speedTimer > 0;
    const triple  = this.tripleTimer > 0;
    const skin    = SKINS[skinIndex];
    const color   = triple
      ? POWERUP_TYPES.triple.color
      : boosted ? POWERUP_TYPES.speed.color : skin.color;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    ctx.strokeStyle = color;
    ctx.lineWidth   = 1.5;
    ctx.lineJoin    = 'round';

    if (boosted || skin.glow > 0) {
      ctx.shadowColor = color;
      ctx.shadowBlur  = boosted ? 8 : skin.glow;
    }

    // Silueta de la skin seleccionada
    skin.drawHull(ctx);

    // Llama del propulsor
    if (this.thrusting && Math.random() > 0.35) {
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.moveTo(skin.flameX, -skin.flameY);
      ctx.lineTo(skin.flameX - (boosted ? rand(10, 20) : rand(6, 14)), 0);
      ctx.lineTo(skin.flameX, skin.flameY);
      ctx.strokeStyle = boosted
        ? 'rgba(0, 229, 255, 0.9)'
        : 'rgba(255, 130, 0, 0.85)';
      ctx.stroke();
    }

    ctx.restore();

    // Escudo activo: anillo pulsante alrededor de la nave
    if (this.hasShield) {
      const pulse = 1 + Math.sin(this.shieldPulse * 6) * 0.06;
      const r     = 25 * pulse;

      ctx.save();
      ctx.strokeStyle = SHIELD_COLOR;
      ctx.shadowColor = SHIELD_COLOR;
      ctx.shadowBlur  = 14;
      ctx.globalAlpha = 0.85;
      ctx.lineWidth   = 2;
      ctx.beginPath();
      ctx.arc(this.x, this.y, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalAlpha = 0.35;
      ctx.lineWidth   = 1;
      ctx.beginPath();
      ctx.arc(this.x, this.y, r - 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
}

// ── Partículas (explosión) ────────────────────────────────────────────────────
class Particle {
  constructor(x, y, color = '#fff') {
    this.x  = x;
    this.y  = y;
    this.color = color;
    const angle = rand(0, Math.PI * 2);
    const speed = rand(30, 130);
    this.vx   = Math.cos(angle) * speed;
    this.vy   = Math.sin(angle) * speed;
    this.life = rand(0.4, 1.1);
    this.ttl  = this.life;
    this.dead = false;
  }

  update(dt) {
    this.x  += this.vx * dt;
    this.y  += this.vy * dt;
    this.ttl -= dt;
    if (this.ttl <= 0) this.dead = true;
  }

  draw() {
    const prevAlpha = ctx.globalAlpha;
    ctx.globalAlpha = this.ttl / this.life;
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(this.x - this.vx * 0.05, this.y - this.vy * 0.05);
    ctx.stroke();
    ctx.globalAlpha = prevAlpha;
  }
}

// ── Power-ups ─────────────────────────────────────────────────────────────────
const POWERUP_DURATION    = 5;    // segundos de efecto de velocidad y triple disparo
const POWERUP_DROP_CHANCE = 0.2;  // probabilidad por asteroide destruido
const POWERUP_TTL         = 12;   // segundos que permanece en el campo
const SHIELD_GRACE        = 1;    // invencibilidad tras romperse el escudo

const POWERUP_TYPES = {
  speed:  { color: '#00e5ff', label: 'VELOCIDAD' },
  triple: { color: '#ff4dd2', label: 'TRIPLE' },
  shield: { color: '#5dff9b', label: 'ESCUDO' },
};

const SHIELD_COLOR = POWERUP_TYPES.shield.color;

class PowerUp {
  constructor(x, y, type = 'speed') {
    this.x      = x;
    this.y      = y;
    this.type   = type;
    this.color  = POWERUP_TYPES[type].color;
    this.radius = 15;
    this.rot    = rand(0, Math.PI * 2);
    this.ttl    = POWERUP_TTL;
    this.dead   = false;
  }

  update(dt) {
    this.rot += 1.5 * dt;
    this.ttl -= dt;
    if (this.ttl <= 0) this.dead = true;
  }

  draw() {
    // Parpadeo en los últimos segundos antes de desaparecer
    if (this.ttl < 3 && Math.floor(this.ttl * 8) % 2 === 0) return;

    const pulse = 1 + Math.sin(this.rot * 2) * 0.08;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rot);
    ctx.scale(pulse, pulse);

    // Aro exterior
    ctx.strokeStyle = this.color;
    ctx.lineWidth   = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = this.color;

    if (this.type === 'shield') {
      // Insignia de escudo
      ctx.beginPath();
      ctx.moveTo( 0, -9);
      ctx.lineTo( 7, -6);
      ctx.lineTo( 7,  1);
      ctx.quadraticCurveTo( 7,  7, 0, 10);
      ctx.quadraticCurveTo(-7,  7, -7, 1);
      ctx.lineTo(-7, -6);
      ctx.closePath();
      ctx.stroke();
    } else if (this.type === 'triple') {
      // Tres proyectiles paralelos
      for (const dx of [-6, 0, 6]) {
        ctx.beginPath();
        ctx.moveTo(dx, -9);
        ctx.lineTo(dx - 3, -3);
        ctx.lineTo(dx - 1.5, -3);
        ctx.lineTo(dx - 1.5, 7);
        ctx.lineTo(dx + 1.5, 7);
        ctx.lineTo(dx + 1.5, -3);
        ctx.lineTo(dx + 3, -3);
        ctx.closePath();
        ctx.fill();
      }
    } else {
      // Rayo
      ctx.beginPath();
      ctx.moveTo( 2, -9);
      ctx.lineTo(-5,  1);
      ctx.lineTo(-1,  1);
      ctx.lineTo(-2,  9);
      ctx.lineTo( 5, -2);
      ctx.lineTo( 1, -2);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }
}

// ── Estado del juego ──────────────────────────────────────────────────────────
let ship, bullets, asteroids, particles, powerUps;
let score, lives, level;
let state;      // 'playing' | 'dead' | 'gameover'
let deadTimer;

function randomSafePoint() {
  const SAFE_DIST = 130;
  let x, y;
  do {
    x = rand(0, W);
    y = rand(0, H);
  } while (Math.hypot(x - W / 2, y - H / 2) < SAFE_DIST);
  return { x, y };
}

function spawnAsteroids(count) {
  for (let i = 0; i < count; i++) {
    const p = randomSafePoint();
    asteroids.push(new Asteroid(p.x, p.y, 3));
  }

  // Estrella fugaz ocasional, además de los asteroides normales
  if (Math.random() < STAR_SPAWN_CHANCE) {
    const p = randomSafePoint();
    asteroids.push(new ShootingStar(p.x, p.y));
  }
}

function initGame() {
  ship          = new Ship();
  bullets   = [];
  asteroids = [];
  particles = [];
  powerUps  = [];
  score  = 0;
  lives  = 3;
  level  = 1;
  state  = 'playing';
  spawnAsteroids(4);
}

function nextLevel() {
  level++;
  bullets   = [];
  particles = [];
  ship.reset();
  spawnAsteroids(3 + level);
}

function explode(x, y, count = 8, color = '#fff') {
  for (let i = 0; i < count; i++) particles.push(new Particle(x, y, color));
}

function killShip() {
  explode(ship.x, ship.y, 14);
  ship.dead = true;
  lives--;
  if (lives <= 0) {
    state = 'gameover';
  } else {
    state     = 'dead';
    deadTimer = 2;
  }
}

// ── Update ────────────────────────────────────────────────────────────────────
function update(dt) {
  if (skinToastTimer > 0) skinToastTimer -= dt;
  if (pressed('KeyS')) cycleSkin();

  if (state === 'gameover') {
    if (pressed('Space')) initGame();
    particles.forEach(p => p.update(dt));
    particles = particles.filter(p => !p.dead);
    return;
  }

  if (state === 'dead') {
    deadTimer -= dt;
    particles.forEach(p => p.update(dt));
    particles = particles.filter(p => !p.dead);
    powerUps.forEach(p => p.update(dt));
    powerUps = powerUps.filter(p => !p.dead);
    asteroids.forEach(a => a.update(dt));
    asteroids = asteroids.filter(a => !a.dead);
    if (deadTimer <= 0) { state = 'playing'; ship.reset(); }
    return;
  }

  // Disparar
  if (pressed('Space')) {
    bullets.push(...ship.tryShoot());
  }

  ship.update(dt);
  bullets.forEach(b => b.update(dt));
  asteroids.forEach(a => a.update(dt));
  particles.forEach(p => p.update(dt));
  powerUps.forEach(p => p.update(dt));

  bullets   = bullets.filter(b => !b.dead);
  particles = particles.filter(p => !p.dead);
  powerUps  = powerUps.filter(p => !p.dead);

  // Bala vs asteroide
  const newAsteroids = [];
  for (const b of bullets) {
    for (const a of asteroids) {
      if (!a.dead && !b.dead && dist(b, a) < a.radius) {
        b.dead = true;
        a.dead = true;
        score += a.points;
        explode(a.x, a.y, a.size * 5, a.color);
        if (powerUps.length === 0 && Math.random() < POWERUP_DROP_CHANCE) {
          // Tipo aleatorio: velocidad, triple disparo o escudo
          const type = ['speed', 'triple', 'shield'][randInt(0, 2)];
          powerUps.push(new PowerUp(a.x, a.y, type));
        }
        newAsteroids.push(...a.split());
      }
    }
  }
  asteroids = asteroids.filter(a => !a.dead).concat(newAsteroids);
  bullets   = bullets.filter(b => !b.dead);

  // Nave vs asteroide
  if (ship.invincible <= 0) {
    for (const a of asteroids) {
      if (dist(ship, a) < ship.radius + a.radius * 0.82) {
        if (ship.consumeShield()) {
          // El escudo absorbe el impacto y desintegra el asteroide
          a.dead = true;
          score += a.points;
          explode(a.x, a.y, a.size * 6, SHIELD_COLOR);
          explode(a.x, a.y, a.size * 4, a.color);
        } else {
          killShip();
        }
        break;
      }
    }
    asteroids = asteroids.filter(a => !a.dead);
  }

  // Nave vs power-up
  if (!ship.dead) {
    for (const p of powerUps) {
      if (!p.dead && dist(ship, p) < ship.radius + p.radius) {
        p.dead = true;
        if (p.type === 'shield')      ship.hasShield   = true;
        else if (p.type === 'triple') ship.tripleTimer = POWERUP_DURATION;
        else                          ship.speedTimer  = POWERUP_DURATION;
        explode(p.x, p.y, 10, p.color);
      }
    }
    powerUps = powerUps.filter(p => !p.dead);
  }

  // Nivel completado
  if (asteroids.length === 0) nextLevel();
}

// ── Draw ──────────────────────────────────────────────────────────────────────
function drawLifeIcon(x, y) {
  const skin = SKINS[skinIndex];

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-Math.PI / 2);
  ctx.scale(0.45, 0.45);
  ctx.strokeStyle = skin.color;
  ctx.lineWidth   = 2.5;
  ctx.lineJoin    = 'round';
  skin.drawHull(ctx);
  ctx.restore();
}

function drawEffectRow(label, timer, color, y) {
  ctx.fillStyle = color;
  ctx.fillText(`${label} ${timer.toFixed(1)}s`, 14, y);

  // Barra de duración
  ctx.save();
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = color;
  ctx.fillRect(14, y + 8, 140, 4);
  ctx.restore();

  ctx.fillStyle = color;
  ctx.fillRect(14, y + 8, 140 * Math.min(timer / POWERUP_DURATION, 1), 4);
}

function drawHUD() {
  const skin = SKINS[skinIndex];

  ctx.fillStyle = '#fff';
  ctx.font = '15px monospace';

  ctx.textAlign = 'left';
  ctx.fillText(`SCORE  ${score}`, 14, 26);

  if (!ship.dead) {
    let powerUpY = 48;

    if (ship.speedTimer > 0) {
      drawEffectRow(POWERUP_TYPES.speed.label, ship.speedTimer, POWERUP_TYPES.speed.color, powerUpY);
      powerUpY += 26;
    }

    if (ship.tripleTimer > 0) {
      drawEffectRow(POWERUP_TYPES.triple.label, ship.tripleTimer, POWERUP_TYPES.triple.color, powerUpY);
      powerUpY += 26;
    }

    if (ship.hasShield) {
      ctx.save();
      ctx.fillStyle   = SHIELD_COLOR;
      ctx.shadowColor = SHIELD_COLOR;
      ctx.shadowBlur  = 8;
      ctx.fillText('ESCUDO', 14, powerUpY);
      ctx.restore();
    }
  }

  ctx.textAlign = 'center';
  ctx.fillText(`NIVEL ${level}`, W / 2, 26);

  for (let i = 0; i < lives; i++)
    drawLifeIcon(W - 16 - i * 22, 18);

  // Aviso temporal al cambiar de skin
  if (skinToastTimer > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, skinToastTimer * 2);
    ctx.textAlign   = 'center';
    ctx.fillStyle   = skin.color;
    ctx.font        = '14px monospace';
    ctx.fillText(`SKIN: ${skin.nombre}`, W / 2, 48);
    ctx.restore();
  }

  ctx.save();
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.font      = '12px monospace';
  ctx.fillText('S: SKIN', W - 14, H - 12);
  ctx.restore();
}

function drawOverlay(title, sub) {
  ctx.textAlign   = 'center';
  ctx.fillStyle   = '#fff';
  ctx.font        = 'bold 46px monospace';
  ctx.fillText(title, W / 2, H / 2 - 18);
  ctx.font        = '18px monospace';
  ctx.fillStyle   = 'rgba(255,255,255,0.65)';
  ctx.fillText(sub, W / 2, H / 2 + 22);
}

function draw() {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);

  particles.forEach(p => p.draw());
  asteroids.forEach(a => a.draw());
  bullets.forEach(b => b.draw());
  powerUps.forEach(p => p.draw());
  ship.draw();

  drawHUD();

  if (state === 'gameover')
    drawOverlay('GAME OVER', `PUNTAJE: ${score}   —   ESPACIO PARA REINICIAR`);
}

// ── Loop principal ────────────────────────────────────────────────────────────
let lastTime = null;

function loop(ts) {
  const dt = lastTime === null ? 0 : Math.min((ts - lastTime) / 1000, 0.05);
  lastTime = ts;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

initGame();
requestAnimationFrame(loop);
