(() => {
  const B = window.Blitz,
    canvas = document.querySelector("canvas"),
    keys = new Set(),
    { play, unlock, toggle } = B.audio;
  const floor = 478,
    platforms = [
      [100, 368, 204],
      [378, 272, 204],
      [656, 368, 204],
    ];
  const waves = [
    "gggggg",
    "gbggbggbg",
    "ygybgbggbygbgy",
    "bgybgybgybgygbbygy",
    "k",
  ];
  const gifts = [
    ["FLURRY", "Throw 25% faster", (p) => (p.interval /= 1.25)],
    ["SPLIT SHOT", "Add two angled shots", (p) => p.split++],
    ["COCOA", "Add a heart and heal fully", (p) => (p.hp = ++p.max)],
    ["DEEP FREEZE", "Add 1 damage per ball", (p) => p.power++],
    ["SKATES", "Dash 30% sooner", (p) => (p.cooldown *= 0.7)],
  ];
  let best = 0,
    aim = null;
  try {
    best = Math.max(0, Number(localStorage.getItem("jingleBlitzBest")) || 0);
  } catch (_) {}
  const s = (B.state = {
    mode: "title",
    best,
    platforms,
    gifts,
    particles: [],
  });
  const clamp = (x, a, b) => Math.max(a, Math.min(x, b));
  const distance = (x, y) => Math.hypot(x, y);
  function wave() {
    s.mode = "play";
    s.queue = [...waves[s.wave]];
    s.fall = 3.1;
    s.mark = null;
    s.spawn = 0.75;
    s.age = 0;
    s.balls = [];
    s.ice = [];
    s.enemies = [];
    s.particles = [];
    Object.assign(s.p, {
      x: 480,
      y: floor,
      v: 0,
      dir: 1,
      jumps: 2,
      dash: 0,
      ready: 0,
      inv: 0,
      fire: 0,
    });
    s.chain = 0;
    s.timer = 0;
    s.freeze = 0;
    s.shake = 0;
    aim = null;
    play(s.wave === 4 ? "boss" : "wave");
  }
  function start() {
    Object.assign(s, {
      p: { hp: 5, max: 5, interval: 0.23, split: 0, power: 1, cooldown: 1.4 },
      wave: 0,
      kills: 0,
      score: 0,
      longest: 0,
      time: 0,
    });
    wave();
  }
  function finish(mode) {
    s.mode = mode;
    play(mode);
    s.best = Math.max(s.score, s.best);
    try {
      localStorage.setItem("jingleBlitzBest", s.best);
    } catch (_) {}
  }
  function choose(i) {
    gifts[s.options[i]][2](s.p);
    s.wave++;
    wave();
    play("gift");
  }
  function pause() {
    if (s.mode === "play") s.mode = "pause";
    else if (s.mode === "pause") s.mode = "play";
    keys.clear();
    aim = null;
  }
  function burst(x, y, color, n = 10) {
    for (let i = 0; i < n; i++)
      s.particles.push({
        x,
        y,
        vx: Math.random() * 380 - 190,
        vy: -Math.random() * 320,
        color,
        life: 0.18 + Math.random() * 0.42,
      });
  }
  function action(key) {
    const p = s.p;
    if (["w", "arrowup"].includes(key) && p.jumps && p.dash <= 0) {
      p.jumps--;
      p.v = -575;
      burst(p.x, p.y, "#cffaff");
      play("jump");
    }
    if (key === "shift" && p.ready <= 0) {
      p.dir = direction() || p.dir;
      s.timeDash = s.time;
      p.dash = 0.18;
      p.v = 0;
      p.ready = p.cooldown;
      p.inv = Math.max(0.31, p.inv);
      play("dash");
    }
  }
  function direction() {
    return (
      Number(keys.has("d") || keys.has("arrowright")) -
      Number(keys.has("a") || keys.has("arrowleft"))
    );
  }
  window.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if ([" ", "arrowup", "arrowleft", "arrowright", "enter"].includes(k))
      e.preventDefault();
    if (e.repeat) return;
    unlock();
    keys.add(k);
    if (k === "m" || k === "n") toggle(k);
    else if (k === "r") start();
    else if (k === "p" || k === "escape") pause();
    else if (k === "enter" && ["title", "win", "loss"].includes(s.mode))
      start();
    else if (s.mode === "gift" && ["1", "2", "3"].includes(k))
      choose(Number(k) - 1);
    else if (s.mode === "play") action(k);
  });
  window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
  window.addEventListener("blur", () => {
    keys.clear();
    aim = null;
    if (s.mode === "play") pause();
  });
  function pointer(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) * 960) / r.width,
      y: ((e.clientY - r.top) * 540) / r.height,
    };
  }
  canvas.onpointerdown = (e) => {
    unlock();
    const pos = pointer(e);
    if (s.mode === "play") aim = pos;
    else if (s.mode === "gift") {
      const i = Math.floor((pos.x - 63) / 282);
      if (
        i >= 0 &&
        i < 3 &&
        pos.x - 63 - i * 282 < 270 &&
        pos.y >= 194 &&
        pos.y <= 360
      )
        choose(i);
    } else if (s.mode === "pause") pause();
    else start();
  };
  canvas.onpointermove = (e) => {
    if (aim) aim = pointer(e);
  };
  window.onpointerup = window.onpointercancel = () => (aim = null);
  function spawn(kind) {
    const left = Math.random() < 0.5;
    const [hp, r, speed] = {
      g: [2, 19, 103],
      b: [2, 20, 76],
      y: [5, 26, 83],
      k: [137, 53, 68],
    }[kind];
    s.enemies.push({
      kind,
      x: left ? -r : 960 + r,
      y: kind === "b" ? 180 : floor - r,
      hp,
      max: hp,
      r,
      speed: speed + s.wave * 9,
      v: 0,
      wait: 1.1,
      flash: 0,
      age: 0,
      dir: left ? 1 : -1,
    });
  }
  function fire(p) {
    let angle = p.dir === 1 ? 0 : Math.PI,
      near = Infinity;
    if (aim) angle = Math.atan2(aim.y - p.y + 24, aim.x - p.x);
    else
      for (const e of s.enemies) {
        const x = e.x - p.x,
          y = e.y - p.y + 24,
          d = distance(x, y);
        if (d < near) {
          angle = Math.atan2(y, x);
          near = d;
        }
      }
    for (let i = -p.split; i <= p.split; i++) {
      const a = angle + i * 0.16;
      s.balls.push({
        x: p.x,
        y: p.y - 24,
        vx: Math.cos(a) * 720,
        vy: Math.sin(a) * 720,
      });
    }
    p.fire = p.interval;
    play("throw");
  }
  function hurt(p) {
    if (p.inv > 0) return;
    p.inv = 1.35;
    p.hp--;
    s.chain = 0;
    s.shake = 9;
    s.freeze = 0.065;
    play("hurt");
    burst(p.x, p.y - 24, "#ff596b", 22);
  }
  function strike(e, n) {
    e.hp -= n;
    e.flash = 0.09;
    burst(e.x, e.y, "#fff7bb", 5);
    if (e.hp > 0) {
      play("hit");
      return;
    }
    s.kills++;
    s.chain = Math.min(8, s.chain + 1);
    s.longest = Math.max(s.longest, s.chain);
    s.timer = 2.3;
    const points = { g: 100, b: 150, y: 250, k: 1500 }[e.kind] * s.chain;
    s.score += points;
    s.shake = 4;
    s.freeze = 0.033;
    burst(e.x, e.y, "#ffce46", 22);
    s.particles.push({
      x: e.x,
      y: e.y - 20,
      vx: 0,
      vy: -75,
      color: "#ffe46c",
      life: 0.68,
      label: "+" + points,
    });
    play(s.chain > 1 ? "chain" : "gift");
  }
  function moveEnemy(e, p, dt) {
    e.age += dt;
    e.wait -= dt;
    e.flash -= dt;
    const dx = p.x - e.x,
      dy = p.y - 24 - e.y;
    e.dir = dx < 0 ? -1 : 1;
    const boss = e.kind === "k",
      angry = boss && e.hp < e.max / 2;
    if (e.kind === "b" || boss) {
      e.x += e.dir * Math.min(Math.abs(dx), dt * e.speed * (angry ? 1.6 : 1));
      e.y = (boss ? 258 : 220) + Math.sin(e.age * 2) * (boss ? 122 : 63);
      if (e.wait <= 0) {
        const count = boss ? (angry ? 3 : 2) : 0;
        for (let i = -count; i <= count; i++) {
          const a = Math.atan2(dy, dx) + i * 0.32;
          s.ice.push({
            x: e.x,
            y: e.y,
            vx: Math.cos(a) * 225,
            vy: Math.sin(a) * 225,
          });
        }
        e.wait = boss ? (angry ? 0.89 : 1.28) : 2.4;
      }
    } else {
      if (e.kind === "y" && e.wait <= 0) {
        e.v = -660;
        e.wait = 1.65;
      }
      e.v += 1200 * dt;
      e.y += e.v * dt;
      if (e.y >= floor - e.r) {
        e.y = floor - e.r;
        e.v = 0;
      }
      e.x += e.dir * Math.min(Math.abs(dx), dt * e.speed * (e.v ? 2 : 1));
    }
    if (distance(e.x - p.x, e.y - p.y + 24) < e.r + 16) {
      if (p.dash > 0 && e.lastDash !== s.timeDash) {
        strike(e, 5);
        e.lastDash = s.timeDash;
      } else hurt(p);
    }
  }
  function update(dt) {
    if (s.mode !== "play") return;
    if (s.freeze > 0) {
      s.freeze -= dt;
      return;
    }
    const p = s.p;
    s.fall -= dt;
    if (s.fall < 1 && s.mark === null) s.mark = p.x;
    if (s.fall <= 0) {
      for (let i = -1; i <= 1; i++)
        s.ice.push({ x: s.mark + i * 22, y: 63, vx: 0, vy: 520 });
      s.mark = null;
      s.fall = 3.6 - 0.41 * s.wave;
    }
    s.age += dt;
    s.time += dt;
    s.timer -= dt;
    s.spawn -= dt;
    s.shake = Math.max(0, s.shake - 38 * dt);
    if (s.timer <= 0) s.chain = 0;
    if (s.spawn <= 0 && s.queue.length) {
      spawn(s.queue.shift());
      s.spawn = s.wave >= 2 && s.queue.length % 2 ? 0.23 : 1.52 - s.wave * 0.11;
    }
    for (const k of ["dash", "inv", "ready", "fire"]) p[k] -= dt;
    const dir = direction();
    if (p.dash > 0) {
      p.x += p.dir * dt * 920;
      burst(p.x, p.y - 12, "#65fff5", 2);
    } else {
      s.timeDash = s.time;
      if (dir) p.dir = dir;
      p.x += dir * dt * 285;
      const old = p.y;
      p.v += 1420 * dt;
      p.y += p.v * dt;
      for (const [x, y, w] of [...platforms, [0, floor, 960]]) {
        if (old <= y && p.y >= y && p.x >= x && p.x <= x + w) {
          p.y = y;
          p.v = 0;
          p.jumps = 2;
        }
      }
    }
    p.x = clamp(p.x, 21, 939);
    p.moving = !!dir;
    if ((keys.has(" ") || aim) && p.fire <= 0) fire(p);
    for (const e of s.enemies) moveEnemy(e, p, dt);
    for (const list of [s.balls, s.ice, s.particles])
      for (const b of list) {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (list === s.particles) {
          b.life -= dt;
          if (!b.label) b.vy += 690 * dt;
          continue;
        }
        if (list === s.ice) {
          if (distance(b.x - p.x, b.y - p.y + 24) < 23) {
            hurt(p);
            b.dead = true;
          }
        } else
          for (const e of s.enemies) {
            if (e.hp > 0 && distance(b.x - e.x, b.y - e.y) < e.r + 8) {
              strike(e, p.power);
              b.dead = true;
              break;
            }
          }
      }
    const visible = (b) =>
      !b.dead && b.x > -60 && b.x < 1020 && b.y > -60 && b.y < 550;
    s.ice = s.ice.filter(visible);
    s.balls = s.balls.filter(visible);
    s.particles = s.particles.filter((b) => b.life > 0);
    s.enemies = s.enemies.filter((e) => e.hp > 0);
    if (p.hp <= 0) finish("loss");
    else if (!s.queue.length && !s.enemies.length) {
      if (s.wave === 4) finish("win");
      else {
        s.mode = "gift";
        play("gift");
        const pool = gifts.map((_, i) => i);
        s.options = Array.from(
          { length: 3 },
          () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0],
        );
      }
    }
  }
  B.update = update;
})();
