// Chuyển động của nhân vật: hoà các động tác, khớp bước chân với mặt đất, chân đặt đúng nền, lò xo tóc và váy, dáng sống động khi đứng yên.
// Mọi phép làm mượt đều tính theo thời gian nên 30 hay 60 hình một giây trông như nhau.
import * as T from 'three';

const kep = T.MathUtils.clamp,
  muot = T.MathUtils.smoothstep,
  tron = T.MathUtils.lerp;
/** Phần quãng đường còn lại đi được trong dt, không phụ thuộc số khung hình. */
export const dan = (k: number, dt: number) => 1 - Math.exp(-k * dt);
/** Đưa một góc về khoảng -π tới π. */
export const gocGon = (a: number) => {
  a = (a + Math.PI) % (Math.PI * 2);
  return (a < 0 ? a + Math.PI * 2 : a) - Math.PI;
};

/** Giới hạn đuôi tóc buộc cao: ra trước ít vì có gáy, ra sau và sang hai bên nhiều hơn. */
const DUOI_LUI: [number, number] = [-0.05, 0.34],
  DUOI_NGANG: [number, number] = [-0.3, 0.3];
/** Lò xo tính đúng nghiệm, bước dài hay ngắn đều ra cùng kết quả. */
export class LoXo {
  x = 0;
  v = 0;
  constructor(
    private w = 8,
    private z = 0.5,
  ) {}
  toi(d: number, dt: number) {
    const { w, z } = this,
      y = this.x - d,
      e = Math.exp(-z * w * dt);
    if (z >= 1) {
      const b = this.v + w * y,
        q = Math.exp(-w * dt);
      this.x = d + (y + b * dt) * q;
      this.v = (this.v - b * w * dt) * q;
      return this.x;
    }
    const k = w * Math.sqrt(1 - z * z),
      c = Math.cos(k * dt),
      s = Math.sin(k * dt);
    this.x = d + e * (y * c + ((this.v + z * w * y) / k) * s);
    this.v = e * (this.v * c - ((z * w * this.v + w * w * y) / k) * s);
    return this.x;
  }
  dat(x: number) {
    this.x = x;
    this.v = 0;
  }
}
/** Chặn mềm: gần tới giới hạn thì chậm dần, không khựng. */
const chan = (x: number, a: number, b: number) => (x >= 0 ? b * Math.tanh(x / Math.max(1e-4, b)) : a * Math.tanh(x / Math.min(-1e-4, a)));

export interface NhipDi {
  /** Vận tốc thật trên mặt đất (m/s) và tốc độ xoay người (rad/s). */
  vx: number;
  vz: number;
  quay: number;
  /** Độ cao mặt đất dưới từng bàn chân. */
  cao?: (x: number, z: number) => number;
  /** Chỗ camera đứng, và món đồ gần nhất đáng nhìn. */
  may?: T.Vector3;
  gan?: T.Vector3 | null;
  /** Đang soi gương hay thay đồ: nhìn về phía camera. */
  soi?: boolean;
  /** Đang ngồi xuống hoặc đứng lên: 0 là đứng, 1 là ngồi hẳn. */
  ngoi?: number;
  ngoiHuong?: 1 | -1;
}
interface Chuoi {
  dot: T.Object3D[];
  loai: 'toc' | 'vay';
  lui: LoXo[];
  ngang: LoXo[];
  gLui: [number, number];
  gNgang: [number, number];
}
const TRON_VONG = new Set(['dung_yen', 'di', 'chay', 'ngoi', 'om_hoa', 'tuoi_hoa', 'vay_tay']);
const _q = new T.Quaternion(),
  _p = new T.Quaternion(),
  _r = new T.Quaternion(),
  _a = new T.Vector3(),
  _b = new T.Vector3(),
  _c = new T.Vector3(),
  _d = new T.Vector3(),
  _e = new T.Vector3(),
  _f = new T.Vector3(),
  X = new T.Vector3(1, 0, 0),
  Y = new T.Vector3(0, 1, 0),
  Z = new T.Vector3(0, 0, 1);

/** Sửa động tác lúc nạp: dời khung đầu về giây 0 (không thì mỗi vòng lặp khựng một khung), và làm mềm tóc, váy ở chỗ đổi hướng gắt. */
function suaClip(a: T.AnimationClip) {
  const t0 = Math.min(...a.tracks.map((k) => k.times[0]));
  if (t0 > 0) {
    for (const k of a.tracks) k.times = k.times.map((t) => Math.max(0, t - t0));
    a.duration -= t0;
  }
  const vong = TRON_VONG.has(a.name),
    D = a.duration,
    N = Math.max(8, Math.round(D * 60)),
    G = [0.05, 0.1, 0.14, 0.16, 0.1]; // cửa sổ mềm chừng 0,12 giây
  a.tracks = a.tracks.map((k) => {
    if (!/^(toc|vay)[\w]*\.quaternion$/.test(k.name)) return k;
    const f = (k as unknown as { createInterpolant(): { evaluate(t: number): ArrayLike<number> } }).createInterpolant(),
      m: number[][] = [];
    for (let i = 0; i <= N; i++) {
      const v = f.evaluate((D * i) / N),
        l = Math.hypot(v[0], v[1], v[2], v[3]);
      m.push([v[0] / l, v[1] / l, v[2] / l, v[3] / l]);
    }
    const t = new Float32Array(N + 1),
      v = new Float32Array((N + 1) * 4),
      lay = (i: number) => m[vong ? ((i % N) + N) % N : kep(i, 0, N)];
    for (let i = 0; i <= N; i++) {
      t[i] = (D * i) / N;
      const g = m[vong ? i % N : i],
        q = [0, 0, 0, 0];
      for (let j = -4; j <= 4; j++) {
        const r = !vong && (i + j < 0 || i + j > N) ? g : lay(i + j),
          w = G[4 - Math.abs(j)] * (g[0] * r[0] + g[1] * r[1] + g[2] * r[2] + g[3] * r[3] < 0 ? -1 : 1);
        for (let c = 0; c < 4; c++) q[c] += r[c] * w;
      }
      const l = Math.hypot(...q);
      for (let c = 0; c < 4; c++) v[i * 4 + c] = q[c] / l;
    }
    return new T.QuaternionKeyframeTrack(k.name, t as unknown as number[], v as unknown as number[]);
  });
}

export class ChuyenDong {
  private may: T.AnimationMixer;
  private dt = new Map<string, T.AnimationAction>();
  private w = new Map<string, [number, number]>();
  private xuong = new Map<string, T.Object3D>();
  private giu: { x: T.Object3D; q: T.Quaternion; p: T.Vector3 }[] = [];
  private chuoi: Chuoi[] = [];
  private pha = 0;
  private buocW = 0;
  private lam: { ten: string; con: number } | null = null;
  private yen = 0;
  private henYen = 6;
  private trai: { ten: 'chan' | 'nhin' | 'clip'; t: number; dai: number; dau: number; clip?: string } | null = null;
  private lanTruoc = '';
  /** Tốc độ tự nhiên của dáng đi và dáng chạy (m/s), đo thẳng từ động tác. */
  tocDi = 0.95;
  tocChay = 2.6;
  private ga = new LoXo(9, 1);
  private ngaTruoc = new LoXo(9, 0.8);
  private ngaBen = new LoXo(8, 0.8);
  private coNgang = new LoXo(5.2, 1);
  private coDoc = new LoXo(5.2, 1);
  private hongNgang = new LoXo(3.4, 1);
  private lech = [new LoXo(14, 1), new LoXo(14, 1)];
  private ha = new LoXo(12, 1);
  private vTruoc = new T.Vector2();
  private aLoc = new T.Vector2();
  private nhinLuc = 0;
  private nhinKieu: 'thang' | 'may' | 'vat' = 'thang';
  private gio = 0;
  private tho = 0;
  /** Máy yếu: bỏ tính chân theo nền và lò xo đốt ngọn. */
  nhe = false;
  /** Tóc và váy đã đung đưa sẵn trong động tác: lò xo chỉ thêm phần do tăng tốc và xoay người. */
  private coSan = false;
  /** Đang mặc áo dài: tà sau bay ra thêm lúc đi và chạy để gót không chạm vải. */
  taDai = false;
  /** Tóc buộc cao: đuôi tóc treo xa lưng nên được đưa rộng hơn. */
  duoiNgua = false;
  /** Độ cao hông khi ngồi. */
  hong = 0.4;

  constructor(
    private goc: T.Object3D,
    canh: T.Object3D,
    clips: T.AnimationClip[],
  ) {
    this.may = new T.AnimationMixer(canh);
    canh.traverse((x) => {
      if ((x as T.Bone).isBone) this.xuong.set(x.name, x);
    });
    this.coSan = this.xuong.has('toc_BL1');
    for (const a of clips) {
      suaClip(a);
      const q = this.may.clipAction(a);
      q.play();
      if (!TRON_VONG.has(a.name)) {
        q.setLoop(T.LoopOnce, 1);
        q.clampWhenFinished = true;
      }
      q.setEffectiveWeight(a.name === 'dung_yen' ? 1 : 0);
      this.dt.set(a.name, q);
      this.w.set(a.name, a.name === 'dung_yen' ? [1, 1] : [0, 0]);
    }
    this.doBuoc();
    this.dungChuoi();
    const dong = [
      'hips',
      'spine',
      'chest',
      'neck',
      'head',
      'leg_L',
      'shin_L',
      'foot_L',
      'leg_R',
      'shin_R',
      'foot_R',
      'arm_L',
      'arm_R',
      ...this.chuoi.flatMap((c) => c.dot.map((d) => d.name)),
    ];
    this.may.update(0);
    for (const t of new Set(dong)) {
      const x = this.xuong.get(t);
      if (x) this.giu.push({ x, q: x.quaternion.clone(), p: x.position.clone() });
    }
  }
  co(ten: string) {
    return this.dt.has(ten);
  }
  dai(ten: string) {
    return this.dt.get(ten)?.getClip().duration ?? 0;
  }

  /** Đo tốc độ tự nhiên của `di`, `chay` từ bàn chân đang chạm đất, và độ cao hông lúc ngồi. */
  private doBuoc() {
    const mot = (ten: string, tai: number) => {
      this.dt.forEach((a, k) => {
        a.setEffectiveWeight(k === ten ? 1 : 0);
        if (k === ten) {
          a.paused = false;
          a.time = tai;
        }
      });
      this.may.update(0);
      this.goc.updateMatrixWorld(true);
    };
    const chanZ = (n: string) => this.goc.worldToLocal(this.xuong.get(n)!.getWorldPosition(new T.Vector3()));
    // mũi chân và gót nằm sát nền lúc đứng: nhớ chỗ của chúng trong hệ của xương bàn chân
    mot('dung_yen', 0);
    this.mui = ['L', 'R'].map((q) => {
      const f = this.xuong.get('foot_' + q)!,
        p = f.getWorldPosition(new T.Vector3()),
        nen = this.goc.position.y;
      return [
        [0, 0.085],
        [0, -0.035],
      ].map(([x, z]) => f.worldToLocal(new T.Vector3(p.x + x, nen, p.z + z)));
    });
    for (const ten of ['di', 'chay'] as const) {
      const d = this.dai(ten);
      if (!d) continue;
      const N = 64,
        m: { y: number; z: number }[] = [];
      for (let i = 0; i < N; i++) {
        mot(ten, (d * i) / N);
        const f = this.xuong.get('foot_L')!,
          [a, b] = this.mui[0].map((q) => this.goc.worldToLocal(f.localToWorld(q.clone())));
        m.push({ y: Math.min(a.y, b.y), z: a.z });
      }
      // tốc độ mặt đất là tốc độ mũi chân lùi về sau trong lúc bàn chân chạm nền
      const day = Math.min(...m.map((q) => q.y)),
        vs = m
          .map((q, i) => ({ v: (m[(i + N - 1) % N].z - m[(i + 1) % N].z) / ((2 * d) / N), y: q.y - day }))
          .filter((q) => q.y < 0.018 && q.v > 0.05)
          .map((q) => q.v)
          .sort((x, y) => x - y),
        v = vs.length ? vs[vs.length >> 1] : 1;
      if (ten === 'di') this.tocDi = kep(v, 0.5, 2.2);
      else this.tocChay = kep(v, 1.4, 5);
    }
    if (this.co('ngoi')) {
      mot('ngoi', 0.5);
      this.hong = chanZ('hips').y - 0.09;
    }
    if (this.co('om_hoa')) {
      mot('om_hoa', this.dai('om_hoa') * 0.5);
      this.xuong.forEach((x, k) => {
        if (/^(vai_|arm_|forearm_|hand_|nua_khuyu|nua_vai)/.test(k)) this.dangOm.push([x, x.quaternion.clone()]);
      });
    }
    this.dt.forEach((a, k) => {
      a.setEffectiveWeight(k === 'dung_yen' ? 1 : 0);
      a.time = 0;
    });
  }
  /** Hai tay ôm bó hoa trong lúc chân vẫn đi hay đứng. */
  omHoa = false;
  private kOm = 0;
  private dangOm: [T.Object3D, T.Quaternion][] = [];
  /** Tìm các chuỗi xương tóc và váy theo tên, bao nhiêu đốt cũng được. */
  private dungChuoi() {
    const noi = (ten: string[]) => ten.map((t) => this.xuong.get(t)).filter((x): x is T.Object3D => !!x);
    const them = (ten: string[], loai: 'toc' | 'vay', gLui: [number, number], gNgang: [number, number]) => {
      const dot = noi(ten);
      if (!dot.length) return;
      const f = loai === 'toc' ? [8.5, 7, 6] : [11, 9, 8],
        z = loai === 'toc' ? 0.32 : 0.42;
      this.chuoi.push({ dot, loai, lui: dot.map((_, i) => new LoXo(f[i] ?? 6, z)), ngang: dot.map((_, i) => new LoXo((f[i] ?? 6) * 0.94, z)), gLui, gNgang });
    };
    for (const [b, s] of [
      ['toc_B', 0],
      ['toc_BL', 1],
      ['toc_BR', -1],
    ] as const)
      them([b + 1, b + 2, b + 3], 'toc', this.coSan ? [-0.02, 0.06] : [-0.035, 0.34], s ? (s > 0 ? [-0.06, 0.22] : [-0.22, 0.06]) : [-0.16, 0.16]);
    them(['toc_L', 'toc2_L', 'toc3_L'], 'toc', [-0.22, 0.09], [-0.05, 0.24]);
    them(['toc_R', 'toc2_R', 'toc3_R'], 'toc', [-0.22, 0.09], [-0.24, 0.05]);
    const v = (b: string, gl: [number, number], gn: [number, number]) => them(['vay_' + b, `vay_${b}2`], 'vay', gl, gn);
    v('F', [-0.2, 0.025], [-0.06, 0.06]);
    v('B', [-0.025, 0.24], [-0.06, 0.06]);
    v('L', [-0.08, 0.08], [-0.025, 0.18]);
    v('R', [-0.08, 0.08], [-0.18, 0.025]);
    v('FL', [-0.15, 0.025], [-0.025, 0.13]);
    v('FR', [-0.15, 0.025], [-0.13, 0.025]);
    v('BL', [-0.025, 0.18], [-0.025, 0.13]);
    v('BR', [-0.025, 0.18], [-0.13, 0.025]);
  }

  /** Làm một động tác; giay = 0 là giữ tới khi gọi thoi(). */
  dien(ten: string, giay = 0) {
    const a = this.dt.get(ten);
    if (!a) return;
    if (this.w.get(ten)![1] < 0.06) {
      a.reset();
      a.play();
      a.time = 0;
    }
    this.lam = { ten, con: giay || 1e9 };
    this.trai = null;
    this.yen = 0;
  }
  thoi() {
    this.lam = null;
  }
  doan(ten: string) {
    return this.dt.get(ten)?.getClip() ?? null;
  }
  dangDien() {
    return this.lam?.ten ?? null;
  }

  /** Xoay một xương quanh trục tính theo hệ của thân (X ngang, Y lên, Z ra trước). */
  private xoay(x: T.Object3D | undefined, truc: T.Vector3, goc: number) {
    if (!x || Math.abs(goc) < 1e-5) return;
    _p.identity();
    for (let c = x.parent; c && c !== this.goc; c = c.parent) _p.premultiply(c.quaternion);
    _q.setFromAxisAngle(truc, goc);
    _r.copy(_p).invert().multiply(_q).multiply(_p);
    x.quaternion.premultiply(_r);
  }

  cap(dt: number, n: NhipDi) {
    if (dt <= 0) return;
    const g = this.goc.rotation.y,
      si = Math.sin(g),
      co = Math.cos(g),
      toc = Math.hypot(n.vx, n.vz),
      lx = n.vx * co - n.vz * si,
      lz = n.vx * si + n.vz * co,
      ng = n.ngoi ?? 0;
    this.gio += dt;
    if (this.lam) {
      this.lam.con -= dt;
      if (this.lam.con <= 0 || (toc > 0.5 && this.lam.ten !== 'ngoi')) this.lam = null;
    }
    // ---- 1. Chọn dáng: tổng trọng số luôn bằng 1, đổi êm hai lớp nên không giật khi bấm liên tục ----
    const dong = Math.max(toc, Math.min(0.42, Math.abs(n.quay) * 0.16) * (ng ? 0 : 1)),
      chay = muot(dong, this.tocDi * 1.45, this.tocDi * 1.45 + 0.75),
      di = muot(dong, 0.04, 0.85),
      dich: Record<string, number> = {};
    if (this.trai?.ten === 'clip' && (toc > 0.1 || this.lam || ng)) this.trai = null;
    const clipYen = this.trai?.ten === 'clip' ? this.trai.clip! : '';
    const coNgoi = this.co('ngoi_xuong') && this.co('dung_len'),
      k = ng;
    let sNhanh = 13;
    if (ng > 0) {
      const ten = n.ngoiHuong === 1 ? 'ngoi_xuong' : 'dung_len';
      if (coNgoi && k < 1) {
        dich[ten] = 1;
        const a = this.dt.get(ten)!;
        a.paused = true;
        a.time = (n.ngoiHuong === 1 ? k : 1 - k) * a.getClip().duration * 0.9999;
        sNhanh = 22;
      } else {
        const e = this.nua(k);
        dich.ngoi = e;
        dich.dung_yen = 1 - e;
        sNhanh = 40;
      }
    } else if (this.lam) dich[this.lam.ten] = 1;
    else if (clipYen) dich[clipYen] = 1;
    else {
      dich.dung_yen = 1 - di;
      dich.di = di * (1 - chay);
      dich.chay = di * chay;
    }
    const s = dan(sNhanh, dt);
    let tong = 0;
    this.w.forEach((c, t) => {
      const d = dich[t] ?? 0;
      c[0] += (d - c[0]) * s;
      c[1] += (c[0] - c[1]) * s;
      if (c[1] < 0.001 && !d) c[1] = 0;
      tong += c[1];
    });
    this.w.forEach((c, t) => {
      this.dt.get(t)!.setEffectiveWeight(c[1] / (tong || 1));
    });
    // ---- 2. Bước chân khớp mặt đất: đi và chạy dùng chung một pha ----
    {
      const wd = this.w.get('di')?.[1] ?? 0,
        wc = this.w.get('chay')?.[1] ?? 0,
        a = this.dt.get('di'),
        c = this.dt.get('chay'),
        dd = this.dai('di') || 1,
        dc = this.dai('chay') || 1;
      const q = wd + wc > 0.01 ? wc / (wd + wc) : 0,
        buoc = tron(this.tocDi * dd, this.tocChay * dc, q) * Math.max(0.45, Math.min(1, wd + wc));
      const nhip = kep(dong / Math.max(0.2, buoc), 0, 2.7);
      this.ga.toi(nhip, dt);
      this.pha = (this.pha + this.ga.x * dt) % 1;
      this.buocW = wd + wc;
      if (wd + wc < 0.004) this.pha = this.pha > 0.25 && this.pha < 0.75 ? 0.5 : 0;
      for (const [x, l] of [
        [a, dd],
        [c, dc],
      ] as const)
        if (x) {
          x.timeScale = 0;
          x.time = this.pha * l * 0.9999;
        }
    }
    for (const o of this.giu) {
      o.x.quaternion.copy(o.q);
      o.x.position.copy(o.p);
    }
    this.may.update(dt);
    for (const o of this.giu) {
      o.q.copy(o.x.quaternion.normalize());
      o.p.copy(o.x.position);
    }
    this.kOm += ((this.omHoa && !ng && !this.lam ? 1 : 0) - this.kOm) * dan(6, dt);
    if (this.kOm > 0.002) for (const [x, q] of this.dangOm) x.quaternion.slerp(q, this.kOm);

    // ---- 3. Phần cộng thêm lên thân ----
    const X_ = this.xuong,
      hong = X_.get('hips')!,
      nguc = X_.get('chest'),
      lung = X_.get('spine'),
      co_ = X_.get('neck'),
      dau = X_.get('head'),
      yen = kep(1 - toc * 3, 0, 1);
    const ax = (lx - this.vTruoc.x) / dt,
      az = (lz - this.vTruoc.y) / dt;
    this.vTruoc.set(lx, lz);
    this.aLoc.x += (kep(ax, -14, 14) - this.aLoc.x) * dan(18, dt);
    this.aLoc.y += (kep(az, -14, 14) - this.aLoc.y) * dan(18, dt);
    const truoc = this.ngaTruoc.toi(this.coSan ? kep(this.aLoc.y * 0.006, -0.05, 0.045) : kep(this.aLoc.y * 0.012, -0.09, 0.11) + chay * di * 0.03, dt),
      ben = this.ngaBen.toi(kep(-n.quay * toc * 0.016, -0.09, 0.09), dt);
    this.xoay(lung, X, truoc);
    this.xoay(lung, Z, ben);
    this.tho += dt * (1.45 + di * 1.3 + chay * 1.2);
    const th = Math.sin(this.tho) * (0.011 + 0.006 * di);
    this.xoay(nguc, X, -th);
    this.xoay(co_, X, th * 0.8);
    for (const [t, d] of [
      ['arm_L', 1],
      ['arm_R', -1],
    ] as const)
      this.xoay(X_.get(t), Z, d * (th * 0.7 + 0.007) * (1 - ng));
    if (ng > 0 && !coNgoi) {
      const cui = Math.sin(Math.PI * kep(k, 0, 1)) * 0.34;
      this.xoay(lung, X, cui);
      this.xoay(co_, X, -cui * 0.55);
    }
    // đứng yên: đổi chân trụ, nhìn quanh, vén tóc
    if (toc < 0.08 && !this.lam && !ng && !n.soi) {
      this.yen += dt;
      this.henYen -= dt;
      if (this.henYen <= 0 && !this.trai) {
        const ds = ['chan', 'nhin', ...['ven_toc', 'nhin_quanh'].filter((c) => this.co(c))].filter((c) => c !== this.lanTruoc),
          c = ds[Math.floor(Math.random() * ds.length)];
        this.lanTruoc = c;
        if (c === 'chan' || c === 'nhin') this.trai = { ten: c, t: 0, dai: 4.5 + Math.random() * 3, dau: Math.random() < 0.5 ? -1 : 1 };
        else {
          const a = this.dt.get(c)!;
          a.reset();
          a.play();
          this.trai = { ten: 'clip', clip: c, t: 0, dai: Math.max(0.5, this.dai(c) - 0.22), dau: 1 };
        }
      }
    } else {
      this.yen = 0;
      this.henYen = 4 + Math.random() * 4;
      if (this.trai?.ten !== 'clip') this.trai = null;
    }
    let ty = 0,
      nhinDau = 0;
    if (this.trai) {
      this.trai.t += dt;
      const q = this.trai.t / this.trai.dai;
      if (this.trai.ten === 'chan') ty = this.trai.dau * muot(q, 0, 0.2) * (1 - muot(q, 0.78, 1));
      if (this.trai.ten === 'nhin') nhinDau = this.trai.dau * (q < 0.5 ? 0.5 : -0.42) * (q > 0.92 ? 0 : 1);
      if (q >= 1) {
        this.trai = null;
        this.henYen = 5 + Math.random() * 8;
      }
    }
    const tru = this.hongNgang.toi(ty, dt) * yen * (1 - ng);
    this.xoay(lung, Z, tru * 0.05);
    this.xoay(nguc, Z, -tru * 0.035);
    this.xoay(co_, Z, -tru * 0.03);

    // ---- 4. Ngoái nhìn: về camera, về món đồ gần, hoặc theo hướng rẽ ----
    this.nhinLuc -= dt;
    if (this.nhinLuc <= 0) {
      const r = Math.random();
      this.nhinKieu = n.gan && r < 0.45 ? 'vat' : r < 0.78 ? 'may' : 'thang';
      this.nhinLuc = 2.2 + Math.random() * 3.6;
    }
    let qy = 0,
      qx = 0;
    const dich2 = n.soi ? n.may : di > 0.25 ? null : this.nhinKieu === 'may' ? n.may : this.nhinKieu === 'vat' ? n.gan : null;
    if (dich2 && dau && !nhinDau) {
      _a.setFromMatrixPosition(dau.matrixWorld);
      _a.y += 0.13;
      _b.copy(dich2).sub(_a);
      const yw = gocGon(Math.atan2(_b.x, _b.z) - g),
        pt = -Math.atan2(_b.y, Math.hypot(_b.x, _b.z));
      if (Math.abs(yw) < 1.75) {
        qy = kep(yw, -0.72, 0.72) * (1 - muot(Math.abs(yw), 1.25, 1.75));
        qx = kep(pt, -0.24, 0.2) * 0.75;
        /* cúi bằng đầu, cổ vẫn thẳng */ if (n.soi) {
          qy *= 0.55;
          qx *= 0.4;
        }
      }
    } else if (di > 0.25) qy = kep(n.quay * 0.11, -0.35, 0.35);
    if (nhinDau) qy = nhinDau;
    if ((this.lam && this.lam.ten !== 'ngoi') || clipYen) {
      qy *= 0.25;
      qx *= 0.25;
    }
    const cy = this.coNgang.toi(qy, dt),
      cx = this.coDoc.toi(qx, dt);
    this.xoay(nguc, Y, cy * 0.12);
    this.xoay(co_, Y, cy * 0.34);
    this.xoay(co_, X, Math.min(cx, 0) * 0.4);
    this.xoay(dau, Y, cy * 0.54);
    this.xoay(dau, X, cx > 0 ? cx : cx * 0.6);
    this.xoay(dau, Z, -cy * 0.06);

    // ---- 5. Chân: đặt đúng độ cao nền, giữ nguyên chỗ khi đổi trụ, đi theo khi ngồi xuống ----
    if (!this.nhe || ng) this.chan(dt, n, ng, tru, hong);

    // ---- 6. Tóc và váy: phần đưa thêm theo đà, chặn để không xuyên người ----
    const gio = Math.sin(this.gio * 1.6) * 0.014 + Math.sin(this.gio * 0.67 + 1) * 0.011,
      s0 = this.coSan ? 0.3 : 1,
      xoc = this.coSan ? 0 : Math.sin(this.pha * Math.PI * 4) * 0.02 * di;
    for (const c of this.chuoi) {
      const toc_ = c.loai === 'toc',
        m = toc_ ? 1 : 0.8,
        giam = toc_ ? 1 : 1 - 0.85 * Math.max(ng, this.lam?.ten === 'ngoi' ? 1 : 0),
        dL = (this.aLoc.y * 0.017 + lz * 0.02 * s0 + gio * (0.4 + 0.6 * s0) + xoc) * m,
        dN = (-this.aLoc.x * 0.017 - lx * 0.03 * s0 - n.quay * 0.034 + gio * 0.6) * m;
      const dn = this.duoiNgua && c.dot[0].name === 'toc_B1',
        gL = dn ? DUOI_LUI : c.gLui,
        gN = dn ? DUOI_NGANG : c.gNgang;
      const ta = this.taDai && c.dot[0].name.startsWith('vay_B') ? di * (0.05 + 0.17 * chay) * (1 - ng) : 0;
      let tL = 0,
        tN = 0;
      c.dot.forEach((x, i) => {
        if (this.nhe && i > 0) return;
        const l = c.lui[i].toi(dL * (1 + i * 0.3), dt),
          q = c.ngang[i].toi(dN * (1 + i * 0.3), dt),
          f = i ? 1.35 : 1,
          L = chan(l * (dn ? 2.6 : 1), gL[0] * f, gL[1] * f) * giam + ta * (i ? 1.5 : 1),
          N = chan(q * (dn ? 2.2 : 1), gN[0] * f, gN[1] * f) * giam;
        this.xoay(x, X, L - tL * 0.5);
        this.xoay(x, Z, N - tN * 0.5);
        tL = L;
        tN = N;
      });
    }
  }
  /** Nhịp ngồi: chậm lúc bắt đầu và lúc chạm ghế. */
  nua(k: number) {
    return k * k * k * (k * (k * 6 - 15) + 10);
  }

  private chan(dt: number, n: NhipDi, ng: number, tru: number, hong: T.Object3D) {
    // chỉ cần chỗ của xương, quần áo để lúc vẽ tính một lần
    hong.updateWorldMatrix(true, true);
    const C = ['L', 'R'].map((b) => ({ d: this.xuong.get('leg_' + b)!, g: this.xuong.get('shin_' + b)!, c: this.xuong.get('foot_' + b)! })),
      P = C.map((q) => q.c.getWorldPosition(new T.Vector3())),
      nen = this.goc.position.y;
    if (ng > 0 && ng < 1) {
      const f = this.nua(ng),
        sG = Math.sin(this.goc.rotation.y),
        cG = Math.cos(this.goc.rotation.y);
      // bàn chân đứng nguyên chỗ, chỉ nhích nhẹ; chỗ đặt chân tính từ dáng ngồi
      C.forEach((q, i) => {
        const s = i ? -1 : 1,
          dY = this.chanNgoiY ?? P[i].y,
          x0 = this.neo.x + cG * 0.05 * s,
          z0 = this.neo.z - sG * 0.05 * s,
          to = _d.set(
            tron(x0, this.neo.x + cG * 0.038 * s, f),
            Math.max(this.neo.y + 0.062, tron(this.neo.y + 0.062, dY, f)),
            tron(z0, this.neo.z - sG * 0.038 * s, f),
          );
        this.lNgoi[i].lerp(_f.subVectors(to, P[i]), dan(26, dt));
        this.ik(q.d, q.g, q.c, _d.copy(P[i]).add(this.lNgoi[i]));
      });
      return;
    }
    // vừa ngồi hẳn: phần lệch của bàn chân tan dần, gối không giật
    if (ng >= 1) {
      C.forEach((q, i) => {
        this.lNgoi[i].multiplyScalar(Math.exp(-7 * dt));
        if (this.lNgoi[i].lengthSq() > 1e-6) this.ik(q.d, q.g, q.c, _d.copy(P[i]).add(this.lNgoi[i]));
      });
      return;
    }
    for (const l of this.lNgoi) l.set(0, 0, 0);
    // bàn chân đang chạm nền thì ghim lại một chỗ trên mặt đất, nhấc lên mới thả ra
    this.bam.forEach((k, i) => {
      const f = C[i].c,
        a = f.localToWorld(_d.copy(this.mui[i][0])),
        ya = a.y,
        x = a.x,
        z = a.z,
        yb = f.localToWorld(_e.copy(this.mui[i][1])).y,
        h = Math.min(ya, yb) - nen,
        buoc = this.buocW > 0.25 && Math.abs(n.quay) < 4.5 && (k.on ? h < 0.03 : h < 0.014);
      if (buoc) {
        if (!k.on) {
          k.on = true;
          k.x = x + k.ox;
          k.z = z + k.oz;
        }
        let ox = k.x - x,
          oz = k.z - z;
        const l = Math.hypot(ox, oz),
          tr = 0.15;
        if (l > tr) {
          ox *= tr / l;
          oz *= tr / l;
          k.x = x + ox;
          k.z = z + oz;
        }
        k.ox = ox;
        k.oz = oz;
      } else {
        k.on = false;
        const e = Math.exp(-13 * dt);
        k.ox *= e;
        k.oz *= e;
      }
      P[i].x += k.ox;
      P[i].z += k.oz;
    });
    const l = P.map((p, i) => {
        const h = n.cao ? kep(n.cao(p.x, p.z) - nen, -0.14, 0.14) : 0;
        return this.lech[i].toi(h, dt);
      }),
      ha = this.ha.toi(Math.min(0, l[0], l[1]), dt),
      dx = tru * 0.019;
    hong.position.x += dx;
    hong.position.y += ha - Math.abs(dx) * 0.12;
    hong.updateWorldMatrix(true, true);
    C.forEach((q, i) => {
      _d.copy(P[i]);
      _d.y += l[i];
      this.ik(q.d, q.g, q.c, _d);
    });
  }
  private mui: T.Vector3[][] = [];
  private bam = [0, 1].map(() => ({ on: false, x: 0, z: 0, ox: 0, oz: 0 }));
  private lNgoi = [new T.Vector3(), new T.Vector3()];
  /** Chỗ hai bàn chân đứng khi ngồi xuống, và độ cao bàn chân lúc đã ngồi. */
  neo = new T.Vector3();
  chanNgoiY: number | null = null;

  /** Đưa bàn chân tới đúng chỗ bằng hai khớp hông và gối, giữ hướng gối và hướng bàn chân. */
  private ik(dui: T.Object3D, ong: T.Object3D, ban: T.Object3D, to: T.Vector3) {
    const H = _a.setFromMatrixPosition(dui.matrixWorld),
      K = _b.setFromMatrixPosition(ong.matrixWorld),
      F = _c.setFromMatrixPosition(ban.matrixWorld),
      a = H.distanceTo(K),
      b = K.distanceTo(F),
      qBan = new T.Quaternion().setFromRotationMatrix(ban.matrixWorld),
      qDui = new T.Quaternion().setFromRotationMatrix(dui.matrixWorld),
      qOng = new T.Quaternion().setFromRotationMatrix(ong.matrixWorld);
    const huong = _e.subVectors(to, H),
      L = a + b,
      mem = L * 0.02,
      xa = huong.length(),
      d = Math.max(Math.abs(a - b) + 0.01, xa > L - mem ? L - mem * Math.exp(-(xa - (L - mem)) / mem) : xa);
    /* gần duỗi thẳng thì chậm dần, gối không bật */ huong.normalize();
    const c = kep((a * a + d * d - b * b) / (2 * a * d), -1, 1),
      gy = this.goc.rotation.y,
      truoc = _f.crossVectors(huong, new T.Vector3(Math.cos(gy), 0, -Math.sin(gy))).normalize(); /* gối luôn gập về phía trước */
    const K2 = new T.Vector3()
        .copy(H)
        .addScaledVector(huong, a * c)
        .addScaledVector(truoc, a * Math.sqrt(1 - c * c)),
      F2 = new T.Vector3().copy(H).addScaledVector(huong, d),
      q1 = new T.Quaternion().setFromUnitVectors(K.clone().sub(H).normalize(), K2.clone().sub(H).normalize()),
      Fm = F.clone().sub(K).applyQuaternion(q1).normalize(),
      q2 = new T.Quaternion().setFromUnitVectors(Fm, F2.sub(K2).normalize());
    const cha = new T.Quaternion().setFromRotationMatrix(dui.parent!.matrixWorld);
    qDui.premultiply(q1);
    qOng.premultiply(q1).premultiply(q2);
    dui.quaternion.copy(cha.invert()).multiply(qDui);
    ong.quaternion.copy(qDui).invert().multiply(qOng);
    ban.quaternion.copy(qOng).invert().multiply(qBan);
  }
}
