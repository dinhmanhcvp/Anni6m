// Tiếng và nhạc nền được tạo ngay trong trình duyệt, chưa cần file. Khi có nhạc thật thì thay ở choiNhac().
export type Tieng = 'cham' | 'dat' | 'nhac-len' | 'vai' | 'nuoc' | 'no' | 'giay' | 'cat' | 'den' | 'gieo' | 'meo' | 'gu' | 'thoi' | 'keo-rem';
const nota = (m: number) => 440 * 2 ** ((m - 69) / 12);
class AmThanh {
  private ac: AudioContext | null = null;
  private nhac!: GainNode;
  private tieng!: GainNode;
  private mua!: GainNode;
  private vong!: ConvolverNode;
  private hen = 0;
  private ke = 0;
  private nhip = 0;
  private mucNhac = 0.6;
  private mucTieng = 0.8;
  private dangMua = 0;
  private nhanh = 0;

  /** Gọi trong cú chạm đầu tiên, vì điện thoại chỉ cho phát tiếng sau đó. */
  bat() {
    if (this.ac) {
      void this.ac.resume();
      return;
    }
    try {
      const ac = (this.ac = new AudioContext());
      const ra = ac.createDynamicsCompressor();
      ra.connect(ac.destination);
      this.nhac = ac.createGain();
      this.tieng = ac.createGain();
      this.mua = ac.createGain();
      this.vong = ac.createConvolver();
      const n = ac.sampleRate * 2.6,
        dem = ac.createBuffer(2, n, ac.sampleRate);
      for (let c = 0; c < 2; c++) {
        const d = dem.getChannelData(c);
        for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
      }
      this.vong.buffer = dem;
      const am = ac.createGain();
      am.gain.value = 0.32;
      this.nhac.connect(ra);
      this.nhac.connect(am);
      this.tieng.connect(ra);
      am.connect(this.vong);
      this.vong.connect(ra);
      const on = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate),
        o = on.getChannelData(0);
      let l = 0;
      for (let i = 0; i < o.length; i++) {
        l = l * 0.86 + (Math.random() * 2 - 1) * 0.14;
        o[i] = l * 2.4 * (0.8 + 0.2 * Math.sin((i / o.length) * 6.283));
      }
      const s = ac.createBufferSource();
      s.buffer = on;
      s.loop = true;
      const f = ac.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 1500;
      this.mua.gain.value = 0;
      s.connect(f);
      f.connect(this.mua);
      this.mua.connect(this.tieng);
      s.start();
      this.muc(this.mucNhac, this.mucTieng);
      this.troiMua(this.dangMua > 0);
      this.ke = ac.currentTime + 0.4;
      this.hen = window.setInterval(() => this.choiNhac(), 250);
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) void ac.suspend();
        else void ac.resume();
      });
    } catch {
      this.ac = null;
    }
  }
  muc(nhac: number, tieng: number) {
    this.mucNhac = nhac;
    this.mucTieng = tieng;
    if (!this.ac) return;
    this.nhac.gain.setTargetAtTime(nhac * 0.5, this.ac.currentTime, 0.3);
    this.tieng.gain.setTargetAtTime(tieng * 0.7, this.ac.currentTime, 0.1);
  }
  troiMua(co: boolean) {
    this.dangMua = co ? 1 : 0;
    if (this.ac) this.mua.gain.setTargetAtTime(co ? 0.5 : 0, this.ac.currentTime, 1.2);
  }
  /** Máy hát đĩa bật thì nhạc rộn hơn một chút. */
  mayHat(co: boolean) {
    this.nhanh = co ? 1 : 0;
  }

  private not(m: number, luc: number, dai: number, to: number, kieu: OscillatorType = 'sine', ra: AudioNode = this.nhac) {
    const ac = this.ac!,
      o = ac.createOscillator(),
      g = ac.createGain();
    o.type = kieu;
    o.frequency.value = nota(m);
    g.gain.setValueAtTime(0, luc);
    g.gain.linearRampToValueAtTime(to, luc + Math.min(0.02, dai / 4));
    g.gain.exponentialRampToValueAtTime(0.0001, luc + dai);
    o.connect(g);
    g.connect(ra);
    o.start(luc);
    o.stop(luc + dai + 0.05);
  }
  private choiNhac() {
    const ac = this.ac!;
    if (ac.state !== 'running' || this.mucNhac === 0) {
      this.ke = Math.max(this.ke, ac.currentTime + 0.1);
      return;
    }
    const hop = [
        [48, 55, 64, 71],
        [45, 52, 60, 67],
        [41, 53, 57, 64],
        [43, 55, 59, 62],
      ],
      cao = [72, 74, 76, 79, 81, 84];
    while (this.ke < ac.currentTime + 0.7) {
      const p = this.nhip % 16,
        h = hop[Math.floor(this.nhip / 16) % 4];
      if (p === 0) h.forEach((m, i) => this.not(m, this.ke + i * 0.05, 7, 0.07, 'sine'));
      if (p % 4 === 2) this.not(h[1 + ((p >> 2) % 3)] + 12, this.ke, 2.6, 0.05, 'triangle');
      if (Math.random() < (p % 2 ? 0.1 : 0.3) + this.nhanh * 0.22) {
        const m = cao[Math.floor(Math.random() * cao.length)];
        this.not(m, this.ke, 2.2, 0.06);
        this.not(m + 12, this.ke, 1.1, 0.014);
      }
      this.nhip++;
      this.ke += 0.42;
    }
  }
  private on(luc: number, dai: number, tan: number, to: number, q = 1) {
    const ac = this.ac!,
      n = Math.floor(ac.sampleRate * dai),
      b = ac.createBuffer(1, n, ac.sampleRate),
      d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((i / n) * 3.14) ** 1.5;
    const s = ac.createBufferSource();
    s.buffer = b;
    const f = ac.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = tan;
    f.Q.value = q;
    const g = ac.createGain();
    g.gain.value = to;
    s.connect(f);
    f.connect(g);
    g.connect(this.tieng);
    s.start(luc);
  }
  phat(k: Tieng) {
    const ac = this.ac;
    if (!ac || ac.state !== 'running') return;
    const t = ac.currentTime + 0.005,
      r = this.tieng;
    if (k === 'cham') this.not(84, t, 0.12, 0.1, 'sine', r);
    if (k === 'nhac-len') {
      this.not(72, t, 0.16, 0.12, 'sine', r);
      this.not(79, t + 0.05, 0.16, 0.09, 'sine', r);
    }
    if (k === 'dat') {
      this.not(45, t, 0.2, 0.42, 'sine', r);
      this.on(t, 0.05, 900, 0.3);
    }
    if (k === 'cat') {
      this.not(76, t, 0.16, 0.1, 'sine', r);
      this.not(69, t + 0.06, 0.2, 0.1, 'sine', r);
    }
    if (k === 'vai') {
      this.on(t, 0.22, 2600, 0.34, 0.7);
      this.on(t + 0.09, 0.2, 3400, 0.2, 0.7);
    }
    if (k === 'giay') {
      this.on(t, 0.3, 4200, 0.3, 0.6);
      this.on(t + 0.16, 0.24, 3000, 0.22, 0.6);
    }
    if (k === 'nuoc') this.not(78 + Math.random() * 12, t, 0.1, 0.09, 'sine', r);
    if (k === 'gieo') {
      this.on(t, 0.12, 1200, 0.3);
      this.not(67, t + 0.04, 0.2, 0.1, 'sine', r);
    }
    if (k === 'den') {
      this.not(64, t, 0.07, 0.16, 'triangle', r);
      this.not(88, t + 0.03, 0.5, 0.04, 'sine', r);
    }
    if (k === 'meo') {
      const o = ac.createOscillator(),
        g = ac.createGain(),
        f = ac.createBiquadFilter();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(560, t);
      o.frequency.linearRampToValueAtTime(860, t + 0.13);
      o.frequency.exponentialRampToValueAtTime(480, t + 0.46);
      f.type = 'bandpass';
      f.Q.value = 2.2;
      f.frequency.setValueAtTime(900, t);
      f.frequency.linearRampToValueAtTime(1900, t + 0.16);
      f.frequency.linearRampToValueAtTime(800, t + 0.46);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.07);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.48);
      o.connect(f);
      f.connect(g);
      g.connect(r);
      o.start(t);
      o.stop(t + 0.52);
    }
    if (k === 'gu') {
      const o = ac.createOscillator(),
        g = ac.createGain(),
        l = ac.createOscillator(),
        lg = ac.createGain(),
        f = ac.createBiquadFilter();
      o.type = 'sawtooth';
      o.frequency.value = 52;
      f.type = 'lowpass';
      f.frequency.value = 420;
      l.frequency.value = 23;
      lg.gain.value = 0.09;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.12, t + 0.3);
      g.gain.linearRampToValueAtTime(0.0001, t + 2.3);
      l.connect(lg);
      lg.connect(g.gain);
      o.connect(f);
      f.connect(g);
      g.connect(r);
      for (const q of [o, l]) {
        q.start(t);
        q.stop(t + 2.35);
      }
    }
    if (k === 'thoi') {
      this.on(t, 0.5, 1500, 0.3, 0.5);
      this.on(t + 0.12, 0.42, 820, 0.26, 0.6);
    }
    if (k === 'keo-rem') {
      this.on(t, 0.62, 2100, 0.2, 0.6);
      for (let i = 0; i < 6; i++) this.not(93 + (i % 3) * 2, t + 0.08 + i * 0.075, 0.07, 0.018, 'sine', r);
    }
    if (k === 'no')
      [72, 76, 79, 84].forEach((m, i) => {
        this.not(m, t + i * 0.09, 1.3, 0.12, 'sine', r);
        this.not(m, t + i * 0.09, 1.3, 0.05, 'sine', this.nhac);
      });
  }
  dung() {
    clearInterval(this.hen);
  }
}
export const amThanh = new AmThanh();
