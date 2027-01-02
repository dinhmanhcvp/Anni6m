// Cảnh vườn: gieo, tưới, hoa lớn qua bốn chặng, dời hoa.
import { anhSang, mauDat, type Buoi } from './phong-cach';
import { PHUT_TU_LON, timHoa } from './du-lieu/vuon';
import { ghep, giayVe, taiHinh } from './hinh';
import type { Cay, TienTrinh } from './luu';
import { itChuyenDong, mem, type Canh, type Diem, type SanKhau } from './san-khau';
import type { NguoiTrongCanh } from './nhan-vat';
import { DamHat } from './hat';
import { veMua } from './phong';

export const RONG = 2400,
  CAO = 1360;
const XA = 930,
  GAN = 1330;
// dáng căn nhà (mái, ống khói, tường) để ánh trời phủ đúng lên nhà mà không loang ra nền trời
const DANG_NHA = new Path2D('M250 580L360 402H772V360H848V402L950 580H884V890H316V580Z');
const coXa = (y: number) => 0.6 + (0.42 * (y - XA)) / (GAN - XA);
const SAO = (() => {
  let s = 77;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: 60 }, () => [r(), r()] as const);
})();
export type DungCu = 'dao' | 'gieo' | 'tuoi' | 'doi';
type Hinh = { nu: HTMLCanvasElement; no: HTMLCanvasElement };

export interface NoiVuon {
  sanKhau: SanKhau;
  tt: () => TienTrinh;
  buoi: () => Buoi;
  nguoi: NguoiTrongCanh;
  dungCu: () => DungCu;
  hatGiong: () => { loai: string; mau: number };
  maMoi(): number;
  truocKhiDoi(): void;
  daDoi(): void;
  tieng(k: 'gieo' | 'nuoc' | 'no' | 'cat' | 'dat'): void;
  baoKeo(tt: 'khong' | 'keo' | 'tren-khay'): void;
  trenKhay(m: Diem): boolean;
  chamNha(): void;
  chamNguoi(): void;
  chamHoa(c: Cay): void;
}

export class Vuon implements Canh {
  readonly rong = RONG;
  readonly cao = CAO;
  readonly hat = new DamHat();
  private hoa = new Map<string, Hinh | null>();
  private chung: { hat?: HTMLCanvasElement; mam?: HTMLCanvasElement } = {};
  private canh: Record<string, HTMLImageElement | null> = {};
  private nay = new Map<number, number>();
  private vuaTuoi = new Map<number, number>();
  private tay: { p: Diem; man: Diem; cuoi: Diem | null; doi: boolean; cay: Cay | null; dau: Diem } | null = null;
  private demCanh = 0;
  private demGiot = 0;
  private sang = giayVe(4, 4);
  private co: { x: number; y: number; k: number }[] = [];

  constructor(private noi: NoiVuon) {
    for (const k of ['doi-xa', 'nha-mai-ngoi', 'hang-rao', 'xich-du', 'da-lat', 'co-bui', 'binh-tuoi'])
      void taiHinh(`vuon_${k}_net`).then((i) => (this.canh[k] = i));
    void ghep([{ k: 'hoa_chung_hat_duoi' }], [200, 300], 1).then((c) => (this.chung.hat = c));
    void ghep([{ k: 'hoa_chung_mam_duoi' }], [200, 300], 1).then((c) => (this.chung.mam = c));
    let s = 11;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 46; i++) this.co.push({ x: r() * RONG, y: XA - 30 + r() * (GAN - XA + 60), k: 0.5 + r() * 0.5 });
  }
  private hinhHoa(c: Cay): Hinh | null {
    const l = timHoa.get(c.loai);
    if (!l) return null;
    const mau = l.mau[c.mau % l.mau.length],
      khoa = c.loai + mau;
    if (!this.hoa.has(khoa)) {
      this.hoa.set(khoa, null);
      void Promise.all([hinhHoa(l.thay ?? c.loai, mau, 'nu'), hinhHoa(l.thay ?? c.loai, mau, 'no')]).then(([nu, no]) => this.hoa.set(khoa, { nu, no }));
    }
    return this.hoa.get(khoa) ?? null;
  }
  /** Hoa tự lớn theo thời gian thật, kể cả lúc tắt game. Mưa thì lớn nhanh gấp ba. */
  tuLon(): boolean {
    const nay = Date.now(),
      chang = (PHUT_TU_LON * 60000) / (this.noi.buoi() === 'mua' ? 3 : 1);
    let doi = false;
    for (const c of this.noi.tt().vuon)
      while (c.chang < 3 && nay - c.luc > chang) {
        c.chang++;
        c.luc += chang;
        doi = true;
        if (c.chang === 3) this.nay.set(c.i, 1);
      }
    return doi;
  }
  private lonLen(c: Cay) {
    c.chang = Math.min(3, c.chang + 1);
    c.luc = Date.now();
    this.nay.set(c.i, 1);
    if (c.chang === 3) {
      const h = c.y * CAO,
        k = coXa(h) * (timHoa.get(c.loai)?.co ?? 1);
      this.hat.them('sao', c.x * RONG, h - 190 * k, 12, '#fff3c4');
      this.noi.tieng('no');
    }
  }
  private gan(p: Diem, r: number): Cay | null {
    let tot: Cay | null = null,
      g = r;
    for (const c of this.noi.tt().vuon) {
      const k = coXa(c.y * CAO),
        d = Math.hypot(c.x * RONG - p.x, (c.y * CAO - (c.chang > 1 ? 110 : 20) * k - p.y) * 0.7);
      if (d < g) {
        g = d;
        tot = c;
      }
    }
    return tot;
  }
  private gieo(p: Diem): boolean {
    const y = Math.min(GAN, Math.max(XA, p.y)),
      v = this.noi.tt().vuon,
      h = this.noi.hatGiong(),
      cach = 60 * (timHoa.get(h.loai)?.co ?? 1);
    if (v.length >= 400 || v.some((c) => Math.hypot(c.x * RONG - p.x, (c.y * CAO - y) * 1.5) < cach)) return false;
    const i = this.noi.maMoi();
    v.push({ i, loai: h.loai, mau: h.mau, x: Math.min(0.985, Math.max(0.015, p.x / RONG)), y: y / CAO, chang: 0, luc: Date.now() });
    this.nay.set(i, 1);
    this.noi.tieng('gieo');
    return true;
  }

  // ---------- Chạm ----------
  nhan(p: Diem): boolean {
    const d = this.noi.dungCu();
    if (d === 'dao' || p.y < XA - (d === 'gieo' ? 70 : 190)) return false;
    const man = this.noi.sanKhau.sangMan(p);
    let cay: Cay | null = null;
    if (d === 'doi') {
      cay = this.gan(p, 110);
      if (!cay) return false;
    }
    this.noi.truocKhiDoi();
    this.tay = { p, man, cuoi: null, doi: false, cay, dau: man };
    if (d === 'gieo') {
      this.tay.doi = this.gieo(p);
      this.tay.cuoi = p;
    }
    return true;
  }
  keo(p: Diem, man: Diem) {
    const t = this.tay;
    if (!t) return;
    t.p = p;
    t.man = man;
    if (
      this.noi.dungCu() === 'gieo' &&
      t.cuoi &&
      Math.hypot(p.x - t.cuoi.x, (p.y - t.cuoi.y) * 1.5) > 98 * (timHoa.get(this.noi.hatGiong().loai)?.co ?? 1) &&
      p.y > XA - 70
    ) {
      t.doi = this.gieo(p) || t.doi;
      t.cuoi = p;
    }
    if (t.cay && Math.hypot(man.x - t.dau.x, man.y - t.dau.y) > 6) {
      t.doi = true;
      this.noi.baoKeo(this.noi.trenKhay(man) ? 'tren-khay' : 'keo');
    }
  }
  tha(p: Diem, man: Diem) {
    const t = this.tay;
    this.tay = null;
    if (!t) return;
    if (t.cay) {
      this.noi.baoKeo('khong');
      if (!t.doi) return;
      const v = this.noi.tt();
      if (this.noi.trenKhay(man)) {
        v.vuon = v.vuon.filter((c) => c !== t.cay);
        this.noi.tieng('cat');
      } else {
        t.cay.x = Math.min(0.985, Math.max(0.015, p.x / RONG));
        t.cay.y = Math.min(GAN, Math.max(XA, p.y + 60)) / CAO;
        this.nay.set(t.cay.i, 1);
        this.noi.tieng('dat');
      }
    }
    if (t.doi) this.noi.daDoi();
  }
  cham(p: Diem) {
    if (this.noi.nguoi.trung(p.x, p.y, this.coNguoi())) return this.noi.chamNguoi();
    if (p.x > 270 && p.x < 930 && p.y > 330 && p.y < 880) return this.noi.chamNha();
    const c = this.gan(p, 90);
    if (c) {
      this.nay.set(c.i, 1);
      this.noi.chamHoa(c);
      return;
    }
    if (p.y > XA - 60) this.noi.nguoi.diToi(p.x, Math.min(GAN - 10, Math.max(XA + 10, p.y)));
  }
  private coNguoi() {
    return 0.72 + (0.3 * (this.noi.nguoi.y - XA)) / (GAN - XA);
  }

  // ---------- Vẽ ----------
  ve(g: CanvasRenderingContext2D, t: number, dt: number) {
    const v = this.noi.sanKhau.vung(),
      buoi = this.noi.buoi(),
      as = anhSang[buoi],
      X = v.x - 4,
      W = v.w + 8,
      day = Math.max(CAO, v.y + v.h) + 20;
    const tr = g.createLinearGradient(0, Math.min(v.y, -100), 0, 760);
    as.troi.forEach((m, i) => tr.addColorStop(i / (as.troi.length - 1), m));
    g.fillStyle = tr;
    g.fillRect(X, v.y - 4, W, 780 - v.y);
    this.veTroi(g, v, buoi, t);
    const ve = (k: string, x: number, y: number, w: number, h: number) => {
      const im = this.canh[k];
      if (im) g.drawImage(im, x, y, w, h);
    };
    g.save();
    if (buoi === 'dem') g.globalAlpha = 0.55;
    ve('doi-xa', v.x * 0.3 - 60, 300, 2640, 572);
    g.restore();
    const d = g.createLinearGradient(0, 740, 0, CAO);
    d.addColorStop(0, mauDat.xa);
    d.addColorStop(1, mauDat.gan);
    g.fillStyle = d;
    g.beginPath();
    g.moveTo(X, day);
    g.lineTo(X, 770);
    for (let x = X; x <= X + W + 40; x += 40) g.lineTo(x, 768 + Math.sin(x * 0.004) * 16);
    g.lineTo(X + W + 40, day);
    g.fill();
    for (let x = 960; x < RONG + 100; x += 330) ve('hang-rao', x, 700, 332, 94);
    ve('hang-rao', -60, 700, 332, 94);
    ve('nha-mai-ngoi', 220, 330, 760, 560);
    [
      [630, 905, 1],
      [600, 950, 1.1],
      [660, 1002, 1.2],
      [610, 1062, 1.35],
      [690, 1130, 1.5],
      [640, 1206, 1.65],
      [720, 1290, 1.8],
    ].forEach(([x, y, k]) => ve('da-lat', x - 80 * k, y - 22 * k, 160 * k, 50 * k));
    for (const c of this.co)
      if (c.x > X - 60 && c.x < X + W + 60) {
        g.globalAlpha = 0.7;
        ve('co-bui', c.x - 40 * c.k, c.y - 40 * c.k, 80 * c.k, 40 * c.k);
        g.globalAlpha = 1;
      }

    const ds: { y: number; f: () => void }[] = this.noi
      .tt()
      .vuon.filter((c) => c !== this.tay?.cay || !this.tay.doi)
      .map((c) => ({ y: c.y * CAO, f: () => this.veCay(g, c, c.x * RONG, c.y * CAO, t, dt) }));
    ds.push({ y: 985, f: () => ve('xich-du', 1500, 985 - 420, 368, 420) });
    const ng = this.noi.nguoi;
    ds.push({ y: ng.y, f: () => ng.ve(g, t, dt, this.coNguoi()) });
    ds.sort((a, b) => a.y - b.y).forEach((o) => o.f());

    this.veToi(g, v, buoi);
    if (buoi === 'mua') veMua(g, v.x, v.y, v.w, v.h, t, 70, 40);
    const k = this.tay;
    if (k?.cay && k.doi) this.veCay(g, k.cay, k.p.x, k.p.y + 60, t, dt, true);
    if (k && this.noi.dungCu() === 'tuoi') this.tuoi(g, k, t, dt);
    if (k && (k.cay || this.noi.dungCu() === 'gieo')) this.noi.sanKhau.troiMep(k.man, dt * 0.6);
    if (!itChuyenDong() && (this.demCanh -= dt) < 0 && buoi !== 'mua') {
      this.demCanh = 1.6;
      this.hat.them('canh', v.x + v.w * (0.3 + Math.random()), 200 + Math.random() * 300, 1, ['#f6c6c0', '#fbe0d0', '#f3b3b0'][Math.floor(Math.random() * 3)]);
    }
    this.hat.ve(g, dt);
    if (buoi !== 'mua') this.veKhach(g, t, buoi);
  }
  private veTroi(g: CanvasRenderingContext2D, v: { x: number; y: number; w: number; h: number }, buoi: Buoi, t: number) {
    const x = v.x + v.w * 0.74;
    if (buoi === 'dem') {
      for (let i = 0; i < 60; i++) {
        const [a, b] = SAO[i];
        g.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin(t * 0.7 + i));
        g.fillStyle = '#fff';
        g.beginPath();
        g.arc(v.x + a * v.w, v.y + b * (560 - v.y), 1.6 + (i % 3), 0, 6.283);
        g.fill();
      }
      g.globalAlpha = 1;
      g.fillStyle = 'rgba(253,243,211,.18)';
      g.beginPath();
      g.arc(x, 150, 92, 0, 6.283);
      g.fill();
      g.fillStyle = '#fdf3d3';
      g.beginPath();
      g.arc(x, 150, 52, 0, 6.283);
      g.fill();
    } else if (buoi !== 'mua') {
      const y = buoi === 'chieu' ? 330 : 130;
      g.fillStyle = 'rgba(255,240,195,.4)';
      g.beginPath();
      g.arc(x, y, 104, 0, 6.283);
      g.fill();
      g.fillStyle = '#fff2c8';
      g.beginPath();
      g.arc(x, y, 62, 0, 6.283);
      g.fill();
    }
    g.fillStyle = buoi === 'dem' ? 'rgba(180,185,225,.16)' : buoi === 'mua' ? 'rgba(255,255,255,.4)' : 'rgba(255,255,255,.72)';
    for (let i = 0; i < 4; i++) {
      const cx = v.x * 0.8 + ((i * 430 + t * (5 + i)) % 1500) - 200,
        cy = 90 + i * 62,
        s = 1 + (i % 2) * 0.4;
      g.beginPath();
      for (const [a, b, r] of [
        [0, 0, 40],
        [-46, 12, 30],
        [44, 8, 34],
        [84, 18, 22],
        [-82, 20, 18],
      ]) {
        g.moveTo(cx + a * s + r * s, cy + b * s);
        g.arc(cx + a * s, cy + b * s, r * s, 0, 6.283);
      }
      g.fill();
    }
  }
  private veCay(g: CanvasRenderingContext2D, c: Cay, x: number, y: number, t: number, dt: number, keo = false) {
    const h = this.hinhHoa(c),
      im = c.chang === 0 ? this.chung.hat : c.chang === 1 ? this.chung.mam : c.chang === 2 ? h?.nu : h?.no;
    if (!im) return;
    const n = this.nay.get(c.i) ?? 0;
    if (n > 0.01) this.nay.set(c.i, mem(n, 0, dt, 3.4));
    else this.nay.delete(c.i);
    const k = coXa(Math.min(GAN, Math.max(XA, y))) * (c.chang > 1 ? (timHoa.get(c.loai)?.co ?? 1) : 1) * 0.86,
      gio = itChuyenDong() ? 0 : Math.sin(t * 1.3 + x * 0.013) * 0.035 + Math.sin(t * 2.9 + x * 0.04) * 0.012;
    g.save();
    g.fillStyle = 'rgba(70,95,55,.16)';
    g.beginPath();
    g.ellipse(x, y, 40 * k, 9 * k, 0, 0, 6.283);
    g.fill();
    g.translate(x, y);
    g.rotate(c.chang ? gio + (keo ? Math.sin(t * 5) * 0.04 : 0) : 0);
    const q = Math.sin(n * 10) * n * 0.16;
    g.scale(k * (1 - q), k * (1 + q));
    g.drawImage(im, -100, -296, 200, 300);
    g.restore();
  }
  private tuoi(g: CanvasRenderingContext2D, k: { p: Diem; doi: boolean }, t: number, dt: number) {
    const im = this.canh['binh-tuoi'],
      x = k.p.x,
      y = k.p.y;
    if ((this.demGiot -= dt) < 0) {
      this.demGiot = 0.055;
      this.hat.them('nuoc', x - 74, y - 110, 1, '#b9dcec');
      if (Math.random() < 0.4) this.noi.tieng('nuoc');
    }
    if (im) {
      g.save();
      g.translate(x + 20, y - 170);
      g.scale(-1, 1);
      g.rotate(0.42 + Math.sin(t * 4) * 0.03);
      g.drawImage(im, -82, -70, 165, 142);
      g.restore();
    }
    const nay = performance.now();
    for (const c of this.noi.tt().vuon) {
      if (c.chang >= 3 || Math.abs(c.x * RONG - (x - 90)) > 84 || Math.abs(c.y * CAO - (y + 12)) > 84) continue;
      if (nay - (this.vuaTuoi.get(c.i) ?? -1e4) < 850) continue;
      this.vuaTuoi.set(c.i, nay);
      this.lonLen(c);
      k.doi = true;
    }
  }
  private veToi(g: CanvasRenderingContext2D, v: { x: number; y: number; w: number; h: number }, buoi: Buoi) {
    const as = anhSang[buoi];
    if (as.ngoai === '#ffffff') return;
    const [c, q] = this.sang,
      W = 240,
      H = Math.round((240 * v.h) / v.w),
      k = W / v.w;
    if (c.width !== W || c.height !== H) {
      c.width = W;
      c.height = H;
    }
    q.setTransform(1, 0, 0, 1, 0, 0);
    q.globalCompositeOperation = 'source-over';
    const s = q.createLinearGradient(0, (560 - v.y) * k, 0, (800 - v.y) * k);
    s.addColorStop(0, '#ffffff');
    s.addColorStop(1, as.ngoai);
    q.fillStyle = s;
    q.fillRect(0, 0, W, H);
    q.setTransform(k, 0, 0, k, -v.x * k, -v.y * k);
    q.fillStyle = as.ngoai;
    q.fill(DANG_NHA);
    q.globalCompositeOperation = 'lighter';
    if (buoi === 'dem' || buoi === 'mua')
      for (const [x, y, r] of [
        [425, 700, 330],
        [775, 700, 330],
        [605, 720, 420],
      ]) {
        const z = q.createRadialGradient(x, y, 0, x, y, r);
        z.addColorStop(0, 'rgba(255,214,150,.5)');
        z.addColorStop(1, 'rgba(255,214,150,0)');
        q.fillStyle = z;
        q.fillRect(x - r, y - r, r * 2, r * 2);
      }
    g.save();
    g.globalCompositeOperation = 'multiply';
    g.drawImage(c, v.x, v.y, v.w, v.h);
    g.restore();
  }
  /** Bướm ban ngày, đom đóm ban đêm; ghé quanh những bông đã nở. */
  private veKhach(g: CanvasRenderingContext2D, t: number, buoi: Buoi) {
    const no = this.noi.tt().vuon.filter((c) => c.chang === 3),
      n = buoi === 'dem' ? 16 : Math.min(4, Math.ceil(no.length / 3));
    for (let i = 0; i < n; i++) {
      const h = no.length ? no[(i * 7 + Math.floor((t + i * 5) / 14)) % no.length] : null;
      const bx = buoi === 'dem' ? (i * 331) % RONG : (h?.x ?? 0.5) * RONG,
        by = buoi === 'dem' ? 860 + ((i * 71) % 380) : (h?.y ?? 0.8) * CAO - 190;
      const x = bx + Math.sin(t * 0.5 + i * 2.1) * 120,
        y = by + Math.sin(t * 0.83 + i) * 50;
      if (buoi === 'dem') {
        const a = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.1 + i * 1.7));
        const s = g.createRadialGradient(x, y, 0, x, y, 26);
        s.addColorStop(0, `rgba(255,240,160,${a * 0.8})`);
        s.addColorStop(0.2, `rgba(250,230,140,${a * 0.4})`);
        s.addColorStop(1, 'rgba(250,230,140,0)');
        g.fillStyle = s;
        g.fillRect(x - 26, y - 26, 52, 52);
        continue;
      }
      const canh = 0.35 + 0.65 * Math.abs(Math.sin(t * 9 + i));
      g.save();
      g.translate(x, y);
      g.rotate(Math.sin(t + i) * 0.3);
      g.fillStyle = ['#f2b6a8', '#f6d58c', '#b9c8ea', '#d9b8e4'][i % 4];
      for (const s of [-1, 1]) {
        g.save();
        g.scale(s * canh, 1);
        g.beginPath();
        g.ellipse(11, -6, 12, 9, -0.5, 0, 6.283);
        g.ellipse(8, 7, 8, 7, 0.4, 0, 6.283);
        g.fill();
        g.restore();
      }
      g.fillStyle = '#6b4c3f';
      g.beginPath();
      g.ellipse(0, 0, 1.8, 9, 0, 0, 6.283);
      g.fill();
      g.restore();
    }
  }
}
export const hinhHoa = (loai: string, mau: string, chang: 'nu' | 'no') =>
  ghep([{ k: `hoa_${loai}_${chang}_duoi` }, { k: `hoa_${loai}_${chang}_mau`, mau }, { k: `hoa_${loai}_${chang}_net` }], [200, 300], 1.3);
