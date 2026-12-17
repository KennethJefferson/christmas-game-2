(() => {
  const B = window.Blitz,
    s = B.state,
    canvas = document.querySelector("canvas"),
    c = canvas.getContext("2d");
  const ink = "#111433",
    white = "#fffcec",
    gold = "#ffcf48",
    mint = "#63fff2",
    red = "#ff4354";
  let t = 0;
  function resize() {
    const scale = (canvas.clientWidth * devicePixelRatio) / 960;
    canvas.width = Math.round(960 * scale);
    canvas.height = Math.round(540 * scale);
    c.setTransform(canvas.width / 960, 0, 0, canvas.height / 540, 0, 0);
  }
  new ResizeObserver(resize).observe(canvas);
  resize();
  function box(x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function text(str, x, y, size = 18, color = white, align = "center") {
    c.font = "900 " + size + "px Consolas, monospace";
    c.textAlign = align;
    c.textBaseline = "middle";
    c.lineWidth = 4;
    c.strokeStyle = ink;
    c.lineJoin = "round";
    c.strokeText(str, x, y);
    c.fillStyle = color;
    c.fillText(str, x, y);
  }
  function glow(x, y, r, color) {
    const gradient = c.createRadialGradient(x, y, 0, x, y, r);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, "transparent");
    box(x - r, y - r, 2 * r, 2 * r, gradient);
  }
  const palette = {
    x: ink,
    w: white,
    b: "#99dafa",
    r: red,
    d: "#b31f41",
    o: "#fa9063",
    p: "#ffd18e",
    g: gold,
    m: mint,
    v: "#7355bd",
    i: "#3573ce",
    c: "#9d512e",
    a: "#eb9039",
    h: "#48b7e5",
  };
  const sprites = {
    santa: [
      "...xxxxxx....",
      "..xrrrrrrx...",
      ".xrdrrwrrrx..",
      "xwwxdddddddx.",
      "xwbwwwwwwwwx.",
      ".xxwpppxppx..",
      "..xwoppxoox..",
      "..xwwwwwwwx..",
      ".xrrwwxxwwx..",
      "xrdrbwwwwxwx.",
      "xwwrdbbbrrwx.",
      "xmmxxxggxxx..",
      ".xxdrxxxxrx..",
      "..xrrrxdrrx..",
      "..xxxx.xxxx..",
    ],
    g: [
      "..xxxxx..",
      ".xapppax.",
      ".xaxaxax.",
      ".xawwwax.",
      "xxaaaaaxx",
      "xwacgcawx",
      "xxaaraaxx",
      "..xagax..",
      ".xaaxaax.",
      ".xwxxxwx.",
      ".xxx.xxx.",
    ],
    b: [
      "....x...x....",
      "x...xx.xx...x",
      "xx.xvvvvvx.xx",
      "xvxxrrrrrxxvx",
      "xvvxgxvxgxvvx",
      ".xvxvwwwvxvx.",
      "..xxxvwvxxx..",
      ".....xxx.....",
    ],
    y: [
      ".xx......xx.",
      ".xgxxxxxxgx.",
      ".xbwwwwwwbx.",
      "..xiiiiiix..",
      ".xwxgxxgxwx.",
      "xwwbwwwwbwwx",
      "xwbbrdrrbbwx",
      "xbbwwwwwwbbx",
      ".xxbwwwbbxx.",
      "..xbbxxbbx..",
      "..xxx..xxx..",
    ],
    k: [
      "..x....x....x..",
      "..xg..xgx..gx..",
      "..xggxgggxggx..",
      "..xgggrgrgggx..",
      "..xaaaaaaaaax..",
      ".xbwwwwwwwwwbx.",
      ".xwhhiiiiihhwx.",
      "..xixxiiixxix..",
      "..xirgxixgrix..",
      ".xwbiiihiiibwx.",
      "xwbbwwwwwwwbbwx",
      "xhbwbxxxxxbwbhx",
      "xihbwbbbbbwbhix",
      ".xibwwbbbwwbix.",
      "..xiibwwwbiix..",
      "...xixxbxxix...",
      "....x..x..x....",
    ],
    gift: [
      "..xx.xx..",
      ".xggxggx.",
      "xxxxxxxxx",
      "xrrgggrrx",
      "xwwgggwwx",
      ".xrgggrx.",
      ".xdgggdx.",
      ".xxxxxxx.",
    ],
    heart: [
      ".rr.rr.",
      "rrrrrrr",
      "rwrrrrr",
      "rrrrrrr",
      ".rrrrr.",
      "..rrr..",
      "...r...",
    ],
  };
  function sprite(name, x, y, z, dir = 1, flash = false) {
    const rows = sprites[name];
    c.save();
    c.translate(Math.round(x), Math.round(y));
    c.scale(dir, 1);
    rows.forEach((row, j) =>
      [...row].forEach((ch, i) => {
        if (ch !== ".")
          box(
            (i - rows[0].length / 2) * z,
            (j - rows.length) * z,
            z + 0.6,
            z + 0.6,
            flash && ch !== "x" ? white : palette[ch],
          );
      }),
    );
    c.restore();
  }
  let seed = 91;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const stars = Array.from({ length: 138 }, () => [
    rand() * 960,
    rand() * 360,
    rand() * 6,
  ]);
  const snow = Array.from({ length: 126 }, () => [
    rand() * 960,
    rand() * 540,
    1 + Math.floor(rand() * 4),
  ]);
  function tree(x, y, z) {
    box(x - 4 * z, y - 14 * z, 8 * z, 14 * z, "#46294a");
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 8; j++) {
        const w = (j + 1) * (1 + i * 0.35) * z;
        box(
          x - w,
          y + (i * 10 + j * 2 - 39) * z,
          2 * w,
          3 * z,
          j < 3
            ? "#baefff"
            : j === 3
              ? "#598ad3"
              : j === 7
                ? "#11234b"
                : "#16516a",
        );
      }
  }
  function sky() {
    const sky = c.createLinearGradient(0, 0, 0, 480);
    ["#091039", "#222365", "#534390", "#fa8499"].forEach((color, i) =>
      sky.addColorStop(i / 3, color),
    );
    box(0, 0, 960, 540, sky);
    for (const [x, y, a] of stars) {
      box(x, y, 2, 2, "#bbdfff");
      if (Math.sin(t * 2 + a) > 0.94) {
        box(x - 3, y, 8, 2, white);
        box(x, y - 3, 2, 8, white);
      }
    }
    glow(786, 134, 114, "#ffe5a969");
    for (let i = -11; i <= 11; i++) {
      const w = 4 * Math.round(Math.sqrt(132 - i * i));
      box(786 - w, 134 + i * 4, 2 * w, 5, "#fff4c3");
    }
    for (let i = 0; i < 240; i++) {
      const y =
        4 *
        Math.round(
          80 +
            10 * Math.sin(i * 0.081) +
            6 * Math.sin(i * 0.17) +
            2 * Math.sin(i * 0.35),
        );
      box(i * 4, y, 5, 480 - y, "#504885");
      box(i * 4, y, 5, 9, "#a8b6ec");
      const h = 368 + 25 * Math.sin(i * 0.052);
      box(i * 4, h, 5, 110, "#2a3268");
    }
    for (let i = 0; i < 19; i++) {
      const x = i * 56 - 22,
        y = 395 + Math.sin(i * 17) * 19;
      box(x, y, 48, 66, "#412c55");
      box(x + 32, y - 22, 8, 22, "#39294a");
      for (let j = 0; j < 7; j++) {
        box(x - 6 + j * 4, y - j * 4, 60 - j * 8, 5, "#a4365b");
        box(x - 6 + j * 4, y - j * 4, 5, 4, white);
        box(x + 49 - j * 4, y - j * 4, 5, 4, white);
      }
      for (let j = 0; j < 3; j++) {
        box(x + 6 + j * 14, y + 10, 7, 12, gold);
        glow(x + 9 + j * 14, y + 16, 19, "#ff994da1");
      }
    }
    box(0, 438, 960, 40, "#7898d3");
    for (let i = 0; i < 26; i++)
      tree(39 * i, 456, 1.5 + Math.sin(12 * i) * 0.5);
    for (const x of [20, 940, 74, 877])
      tree(x, 480, x === 20 || x === 940 ? 5 : 3);
    ledge(0, 478, 960, 65);
  }
  function ledge(x, y, w, h = 22) {
    box(x, y, w, h, ink);
    box(x, y + 4, w, h - 8, "#3155a0");
    box(x, y + 4, w, 10, "#75bef6");
    for (let i = 0; i < w - 6; i += 13)
      box(x + i, y + 7, 6, 5 + (i % 11), "#75bef6");
    box(x, y, w, 8, white);
  }
  function flakes() {
    for (const [x, y, z] of snow)
      box(
        (x + Math.sin(t + y) * 11 + 960) % 960,
        (y + t * (14 + z * 12)) % 540,
        z,
        z,
        "#eafaffcc",
      );
  }
  function lights() {
    for (let i = 0; i < 960; i += 3) {
      const y = 8 + 31 * Math.abs(Math.sin((i * Math.PI) / 320));
      box(i, y, 4, 4, ink);
      if (i % 42 === 12) {
        const col = [red, gold, mint, "#ff89de"][Math.floor(i / 42) % 4];
        box(i, y, 5, 10, ink);
        glow(i + 2, y + 14, 21 + 4 * Math.sin(t * 3 + i), col + "88");
        box(i - 2, y + 8, 9, 10, col);
        box(i, y + 18, 5, 3, col);
        box(i, y + 9, 3, 4, white);
      }
    }
  }
  const letters = {
    J: "00111 00010 00010 00010 10010 10010 01100",
    I: "11111 00100 00100 00100 00100 00100 11111",
    N: "10001 11001 11001 10101 10011 10011 10001",
    G: "01111 10000 10000 10111 10001 10001 01110",
    L: "10000 10000 10000 10000 10000 10000 11111",
    E: "11111 10000 10000 11110 10000 10000 11111",
    B: "11110 10001 10001 11110 10001 10001 11110",
    T: "11111 00100 00100 00100 00100 00100 00100",
    Z: "11111 00001 00010 00100 01000 10000 11111",
  };
  function logo(word, y, z, colors) {
    for (let pass = 0; pass < 3; pass++)
      [...word].forEach((ch, i) =>
        letters[ch].split(" ").forEach((row, j) =>
          [...row].forEach((v, k) => {
            if (v === "0") return;
            const x = 480 + (i * 6 + k - (word.length * 6 - 1) / 2) * z,
              h = y + j * z;
            if (!pass) box(x - 6, h - 6, z + 12, z + 22, ink);
            else if (pass === 1) box(x - 2, h + 6, z + 4, z + 6, colors[3]);
            else
              box(x - 1, h, z + 2, z + 1, colors[j === 0 ? 0 : j < 4 ? 1 : 2]);
          }),
        ),
      );
  }
  function banner(label, y) {
    box(342, y + 6, 276, 48, ink);
    box(342, y, 276, 47, "#b34027");
    box(342, y, 276, 41, gold);
    box(342, y, 276, 4, "#fff6ae");
    c.font = "900 21px Consolas,monospace";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = ink;
    c.fillText(label, 480, y + 22);
  }
  function title() {
    lights();
    const bob = Math.round(3 * Math.sin(t * 2));
    sprite("santa", 146, 471 + bob, 10);
    sprite("k", 814, 447 - bob * 2, 10, -1);
    for (let i = 0; i < 3; i++) sprite("gift", 227 + i * 41, 478, 4 + (i % 2));
    flakes();
    logo("JINGLE", 78 + bob, 13, ["#fffcd7", "#ffdf58", "#ffac2d", "#bc5126"]);
    logo("BLITZ", 190 + bob, 15, ["#ffac93", "#ff4959", "#ef254b", "#941b44"]);
    text("Defend Christmas against the Frost King!", 480, 329, 19);
    banner("ENTER  >  PLAY", 355 + bob);
    text("BEST  " + s.best.toString().padStart(6, "0"), 480, 433, 17, gold);
    box(0, 493, 960, 47, ink);
    text(
      "A D  MOVE    W  DOUBLE JUMP    SHIFT  DASH    SPACE  AUTO FIRE    CLICK  AIM + FIRE",
      480,
      516,
      17,
    );
  }

  function arena() {
    const p = s.p;
    for (const a of s.platforms) ledge(...a);
    flakes();
    if (s.mark !== null) {
      const x = s.mark;
      box(x - 34, 61, 68, 417, "#ff365538");
      box(x - 34, 61, 3, 417, red);
      box(x + 31, 61, 3, 417, red);
      text("!", x, 122, 38, Math.sin(t * 20) > 0 ? gold : red);
      text("MOVE!", Math.max(46, Math.min(914, x)), 158, 21, gold);
    }
    for (const e of s.enemies) {
      const big = e.kind === "k";
      sprite(
        e.kind,
        e.x,
        e.y + e.r + Math.sin(t * 14) * 2,
        big ? 7 : 4,
        e.dir,
        e.flash > 0.048,
      );
      if (big) {
        text("FROST KING", 480, 75, 17, gold);
        box(320, 88, 320, 10, ink);
        box(322, 90, (316 * e.hp) / e.max, 6, red);
      } else if (e.hp < e.max) {
        box(e.x - 17, e.y - e.r - 11, 34, 5, ink);
        box(e.x - 16, e.y - e.r - 10, (32 * e.hp) / e.max, 3, gold);
      }
    }
    {
      c.save();
      if (p.inv > 0 && Math.floor(t * 14) % 3 === 0 && p.dash <= 0)
        c.globalAlpha = 0.55;
      glow(p.x, p.y - 22, 42, "#5bfffba6");
      sprite(
        "santa",
        p.x,
        p.y - (p.moving && !p.v ? Math.abs(Math.sin(t * 17)) * 4 : 0),
        3,
        p.dir,
      );
    }
    c.restore();
    for (const b of s.balls) {
      box(b.x - 8, b.y - 7, 16, 16, "#4da6de");
      box(b.x - 6, b.y - 6, 12, 12, white);
    }
    for (const b of s.ice) {
      glow(b.x, b.y, 24, "#ff255d");
      box(b.x - 10, b.y - 10, 20, 20, ink);
      box(b.x - 8, b.y - 8, 16, 16, red);
      box(b.x - 4, b.y - 4, 8, 8, gold);
    }
    for (const a of s.particles) {
      if (a.label) text(a.label, a.x, a.y, 18, a.color);
      else box(a.x, a.y, 5, 5, a.color);
    }
    box(0, 0, 960, 58, "#0e1636ed");
    for (let i = 0; i < p.max; i++)
      sprite("heart", 25 + i * 24, 38, 3, 1, i >= p.hp);
    text("WAVE " + (s.wave + 1) + "/5", 300, 30, 20);
    text(s.score.toString().padStart(6, "0"), 471, 30, 26, gold);
    if (s.chain > 1) text("x" + s.chain, 560, 30, 23, mint);
    text("DASH", 612, 29, 14);
    box(639, 24, 65, 10, "#464674");
    box(639, 24, 65 * (1 - Math.max(0, p.ready) / p.cooldown), 10, mint);
    text("P  PAUSE     R  RESTART", 480, 517, 16);
    if (s.age < 1.3 && s.mode === "play")
      text(
        [
          "TOY TROUBLE",
          "AIR RAID",
          "YETI RUSH",
          "MIDNIGHT SWARM",
          "THE FROST KING",
        ][s.wave],
        480,
        161,
        36,
        gold,
      );
    if (s.mode === "play") return;
    box(0, 0, 960, 540, "#090d2cdb");
    if (s.mode === "gift") {
      text("WAVE " + (s.wave + 1) + " CLEAR", 480, 95, 19, mint);
      text("Pick a present", 480, 143, 41);
      s.options.forEach((id, i) => {
        const x = 198 + i * 282;
        box(x - 135, 194, 270, 166, gold);
        box(x - 132, 197, 264, 160, "#202657");
        sprite("gift", x, 264 + Math.sin(t * 3 + i) * 3, 6);
        text(i + 1 + "  " + s.gifts[id][0], x, 295, 20, gold);
        text(s.gifts[id][1], x, 330, 15);
      });
      text("Press 1, 2 or 3   /   Click a gift", 480, 412, 20);
    } else if (s.mode === "pause") {
      text("PAUSED", 480, 192, 48, gold);
      text("P or ESC to resume   /   R to restart", 480, 267, 22);
      text(
        "A D  Move    W  Jump twice    Shift  Dash    Space  Fire",
        480,
        329,
        17,
      );
    } else {
      text(
        s.mode === "win" ? "CHRISTMAS SAVED!" : "OUT OF SNOW!",
        480,
        125,
        48,
        gold,
      );
      text(s.score + " POINTS", 480, 202, 35);
      text(
        "Wave " +
          (s.wave + 1) +
          " / 5     Defeated " +
          s.kills +
          "     Best chain x" +
          s.longest,
        480,
        261,
        21,
        mint,
      );
      text(
        "Time " + s.time.toFixed(1) + "s     High score " + s.best,
        480,
        307,
        21,
      );
      banner("ENTER  >  REPLAY", 370);
    }
  }
  let last = performance.now();
  function frame(now) {
    let dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
    last = now;
    if (s.mode !== "pause") t += dt;
    while (dt > 0) {
      const step = Math.min(dt, 1 / 120);
      B.update(step);
      dt -= step;
    }
    c.save();
    if (s.mode === "play" && s.shake)
      c.translate(Math.random() * s.shake - s.shake / 2, 0);
    sky();
    if (s.mode === "title") title();
    else arena();
    c.restore();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
