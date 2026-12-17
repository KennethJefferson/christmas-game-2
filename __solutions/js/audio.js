window.Blitz = {};
(() => {
  let ctx,
    sound = true,
    music = false,
    beat = 0;
  function unlock() {
    if (!window.AudioContext) return;
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") ctx.resume();
  }
  function tone(note, delay, duration, type, volume) {
    const osc = ctx.createOscillator(),
      gain = ctx.createGain(),
      start = ctx.currentTime + delay;
    osc.type = type;
    osc.frequency.value = 440 * 2 ** ((note - 69) / 12);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration);
  }
  const cues = {
    throw: [84, 76],
    jump: [60, 67],
    dash: [55, 62, 74],
    hit: [45],
    hurt: [43, 36, 30],
    gift: [72, 76, 79, 84],
    chain: [79, 86],
    wave: [60, 67, 72],
    boss: [40, 39, 36, 28],
    win: [60, 64, 67, 72, 76, 79, 84],
    loss: [60, 56, 53, 48],
  };
  function play(name) {
    if (!sound || !ctx) return;
    const quick = ["throw", "hit", "jump", "dash"].includes(name);
    cues[name].forEach((n, i) =>
      tone(
        n,
        i * (quick ? 0.03 : 0.095),
        quick ? 0.1 : 0.33,
        quick ? "square" : "triangle",
        quick ? 0.022 : 0.13,
      ),
    );
  }
  const melody = [
    76, 76, 76, 0, 76, 76, 76, 0, 76, 79, 72, 74, 76, 0, 0, 0, 77, 77, 77, 77,
    77, 76, 76, 76, 76, 74, 74, 76, 74, 0, 79, 0,
  ];
  setInterval(() => {
    if (
      !ctx ||
      !music ||
      !sound ||
      document.hidden ||
      Blitz.state?.mode === "pause"
    )
      return;
    const n = melody[beat];
    if (n) {
      tone(n, 0, 0.34, "sine", 0.055);
      tone(n + 12, 0, 0.16, "sine", 0.019);
    }
    if (beat % 2 === 0)
      tone([48, 48, 53, 55][beat >> 3], 0, 0.39, "triangle", 0.065);
    beat = (beat + 1) % melody.length;
  }, 215);
  function labels() {
    document.querySelector("#sound").textContent =
      "M SOUND " + (sound ? "ON" : "OFF");
    document.querySelector("#music").textContent =
      "N MUSIC " + (music ? "ON" : "OFF");
  }
  function toggle(key) {
    unlock();
    if (key === "m") sound = !sound;
    else {
      music = !music;
      if (music) sound = true;
    }
    labels();
  }
  document.querySelector("#sound").onclick = () => toggle("m");
  document.querySelector("#music").onclick = () => toggle("n");
  labels();
  Blitz.audio = { play, unlock, toggle };
})();
