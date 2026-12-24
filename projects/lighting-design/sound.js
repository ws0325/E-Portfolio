// Music and sounds. Browsers only allow them after a click, so start() is called from the menu buttons.
const sound = {
  on: true,
  context: null,
  clips: {},
  music: null,
  engine: null,

  start() {
    if (this.context) { this.context.resume(); this.apply(); return; }
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    this.context = new Context();
    this.out = this.context.createGain();
    this.out.connect(this.context.destination);
    ['explosion', 'lazer'].forEach((name) => {
      fetch(`SoundEffect/${name}.mp3`)
        .then((answer) => answer.arrayBuffer())
        .then((data) => this.context.decodeAudioData(data))
        .then((clip) => { this.clips[name] = clip; })
        .catch(() => {}); // the game also works in silence
    });
    this.music = new Audio('SoundEffect/bgm.mp3');
    this.music.loop = true;
    this.music.volume = 0.5;

    // The engine is soft noise that gets louder and brighter with speed
    const noise = this.context.createBuffer(1, this.context.sampleRate * 2, this.context.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const source = this.context.createBufferSource();
    source.buffer = noise;
    source.loop = true;
    const filter = this.context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 120;
    const gain = this.context.createGain();
    gain.gain.value = 0;
    source.connect(filter).connect(gain).connect(this.out);
    source.start();
    this.engine = { filter, gain };
    this.apply();
  },

  apply() {
    if (!this.context) return;
    this.out.gain.value = this.on ? 1 : 0;
    if (this.on) this.music.play().catch(() => {}); else this.music.pause();
  },

  toggle() { this.on = !this.on; this.apply(); },

  play(name, volume = 1, rate = 1) {
    if (!this.context || !this.clips[name]) return;
    const source = this.context.createBufferSource();
    const gain = this.context.createGain();
    source.buffer = this.clips[name];
    source.playbackRate.value = rate * (0.94 + Math.random() * 0.12);
    gain.gain.value = volume;
    source.connect(gain).connect(this.out);
    source.start();
  },

  // A few soft notes, one after the other (frequencies in Hz)
  notes(list, gap = 0.09) {
    if (!this.context) return;
    list.forEach((pitch, i) => {
      const at = this.context.currentTime + i * gap;
      const tone = this.context.createOscillator();
      const gain = this.context.createGain();
      tone.type = 'sine';
      tone.frequency.value = pitch;
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(0.16, at + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, at + 0.55);
      tone.connect(gain).connect(this.out);
      tone.start(at);
      tone.stop(at + 0.6);
    });
  },

  thrust(amount) {
    if (!this.engine) return;
    const now = this.context.currentTime;
    this.engine.gain.gain.setTargetAtTime(amount * 0.11, now, 0.12);
    this.engine.filter.frequency.setTargetAtTime(110 + amount * 420, now, 0.12);
  },
};
