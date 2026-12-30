// Cảnh trong nhà: vỏ phòng, đồ đạc, ánh đèn, kéo thả.
import { anhSang, mauDen, voPhong, type Buoi } from './phong-cach';
import { timDo, type LoaiDo } from './du-lieu/do-dac';
import { ghep, giayVe, laHinhTam, taiHinh } from './hinh';
import { phongDang, type Mon, type TienTrinh } from './luu';
import type { Khung, LoaiPhong } from './du-lieu/phong';
import { itChuyenDong, mem, type Canh, type Diem, type SanKhau } from './san-khau';
import type { NguoiTrongCanh } from './nhan-vat';
import { DamHat } from './hat';

export const CAO = 1360,
  CHAN_TUONG = 1000;
const TRUOC = 1012,
  GAN = 1348; // vùng sàn đặt được đồ

interface Than {
  mon: Mon;
  loai: LoaiDo;
  hinh: HTMLCanvasElement | null;
  khoa: string;
  cao: number;
  hx: number;
  hc: number;
  nay: number;
  co: boolean;
}
interface DangKeo {
  t: Than;
  lx: number;
  ly: number;
  man: Diem;
  moi: boolean;
  daDi: boolean;
  dich: { x: number; chan: number; tren?: number };
}

export interface NoiPhong {
  sanKhau: SanKhau;
  tt: () => TienTrinh;
  buoi: () => Buoi;
  nguoi: NguoiTrongCanh;
  bayDo: () => boolean; // đang ở chế độ bày đồ?
  chon(m: Mon | null): void;
  daDoi(): void;
  truocKhiDoi(): void;
  trenKhay(man: Diem): boolean;
  baoKeo(tt: 'khong' | 'keo' | 'tren-khay'): void;
  chamMon(m: Mon, d: LoaiDo): void;
  chamCua(c: LoaiPhong['cua'][number]): void;
  chamCuaSo(): void;
  chamSan(p: Diem): void;
  chamNguoi(): void;
  tiengDat(): void;
}

export class Phong implements Canh {
  readonly rong: number;
  readonly cao = CAO;
  readonly hat = new DamHat();
  chon: number | null = null;
  /** Xong khi cửa sổ, cửa ra vườn và cảnh bên ngoài đã về. */
  readonly sanSang: Promise<unknown>;
  private than = new Map<number, Than>();
  private keo_: DangKeo | null = null;
  private nen: { tuong?: CanvasPattern; san?: CanvasPattern; khoa: string } = { khoa: '' };
  private vo: { cuaSo?: HTMLImageElement | null; cua: Record<string, HTMLCanvasElement> } = { cua: {} };
  private canhNgoai = new Map<Buoi, HTMLImageElement | null>();
  private sang = giayVe(8, 8);
  private thu = giayVe(1, 1);
  private demHat = 0;

  constructor(
    private noi: NoiPhong,
    readonly loai: LoaiPhong,
  ) {
    this.rong = loai.rong;
    this.sanSang = Promise.all([
      taiHinh('nha_khung-cua-so_net').then((h) => (this.vo.cuaSo = h)),
      ...loai.cua.map((c) =>
        ghep([{ k: `nha_${c.hinh}_mau`, mau: c.toi === 'vuon' ? '#a5bb9f' : '#dba39b' }, { k: `nha_${c.hinh}_net` }], [300, 730], 1.6, {
          mem: laHinhTam(`nha_${c.hinh}_mau`),
        }).then((h) => {
          this.vo.cua[c.hinh] = h;
        }),
      ),
      taiHinh(`canh_${noi.buoi()}_net`),
    ]);
  }

  // ---------- Đồng bộ với tiến trình ----------
  async capNhat(): Promise<void> {
    const p = phongDang(this.noi.tt());
    const con = new Set(p.mon.map((m) => m.i));
    for (const i of [...this.than.keys()]) if (!con.has(i)) this.than.delete(i);
    const viec: Promise<unknown>[] = [];
    for (const m of p.mon) {
      const loai = timDo.get(m.id);
      if (!loai) continue; // món của bản game khác: giữ trong bản lưu, chỉ không vẽ
      let t = this.than.get(m.i);
      if (!t) {
        t = { mon: m, loai, hinh: null, khoa: '', cao: loai.cao, hx: NaN, hc: NaN, nay: 0, co: false };
        this.than.set(m.i, t);
      }
      t.mon = m;
      viec.push(this.nap(t));
    }
    if (this.chon !== null && !con.has(this.chon)) this.chon = null;
    viec.push(this.napNen());
    await Promise.all(viec);
  }
  private async nap(t: Than) {
    const mau = t.loai.mau[t.mon.mau % Math.max(1, t.loai.mau.length)] ?? '';
    const khoa = t.mon.id + mau;
    if (t.khoa === khoa) return;
    t.khoa = khoa;
    const h = await hinhMon(t.loai, mau);
    if (t.khoa === khoa) {
      t.hinh = h.hinh;
      t.cao = h.cao;
    }
  }
  private async napNen() {
    const { tuong, san } = phongDang(this.noi.tt());
    const khoa = JSON.stringify([tuong, san]);
    if (this.nen.khoa === khoa) return;
    this.nen.khoa = khoa;
    const k = 1.5,
      g = this.noi.sanKhau.g;
    const [a, b] = await Promise.all([
      ghep([{ k: `tuong_${tuong.id}_mau`, mau: tuong.mau }, { k: `tuong_${tuong.id}_net` }], [256, 256], k),
      ghep([{ k: `san_${san.id}_mau`, mau: san.mau }, { k: `san_${san.id}_net` }], [256, 256], k),
    ]);
    if (this.nen.khoa !== khoa) return;
    const pa = g.createPattern(a, 'repeat')!,
      pb = g.createPattern(b, 'repeat')!;
    pa.setTransform(new DOMMatrix([0.75 / k, 0, 0, 0.75 / k, 0, 8]));
    pb.setTransform(new DOMMatrix([1 / k, 0, 0, 0.62 / k, 0, CHAN_TUONG]));
    this.nen = { tuong: pa, san: pb, khoa };
  }

  // ---------- Vị trí ----------
  private cua(i: number | undefined) {
    return i === undefined ? undefined : this.than.get(i);
  }
  private con(t: Than) {
    return [...this.than.values()].filter((c) => c.mon.tren === t.mon.i).sort((a, b) => a.mon.lop - b.mon.lop || a.mon.i - b.mon.i);
  }
  private w(t: Than) {
    return t.loai.rong * t.mon.co;
  }
  private h(t: Than) {
    return t.cao * t.mon.co;
  }
  /** Toạ độ chân món đồ (cạnh dưới). */
  private chan(t: Than): number {
    const m = t.mon,
      h = this.h(t);
    const me = t.loai.be === 'nho' ? this.cua(m.tren) : undefined;
    if (me?.loai.mat) return this.chan(me) - this.h(me) * (1 - me.loai.mat[2]);
    if (t.loai.be === 'tran') return h - 26;
    if (t.loai.be === 'tuong' || t.loai.be === 'tham') return m.y * CAO + h / 2;
    return m.y * CAO;
  }
  /** Tìm chỗ hợp lệ gần nhất cho một món khi thả ở (x, chân). */
  private hut(t: Than, x: number, chan: number): { x: number; chan: number; tren?: number } {
    const w = this.w(t),
      h = this.h(t);
    const X = Math.min(this.rong - w * 0.32, Math.max(w * 0.32, x));
    switch (t.loai.be) {
      case 'tran':
        return { x: X, chan: h - 26 };
      case 'tuong':
        return { x: X, chan: Math.min(CHAN_TUONG - 46, Math.max(h + 14, chan)) };
      case 'tham':
        return { x: X, chan: Math.min(GAN + 6, Math.max(CHAN_TUONG + h + 6, chan)) };
      case 'nho': {
        let tot: { x: number; chan: number; tren?: number } | null = null,
          gan = 1e9;
        for (const o of this.than.values()) {
          if (!o.loai.mat || o === t || this.laConChau(o, t)) continue;
          const [a, b, my] = o.loai.mat,
            ow = this.w(o),
            oc = this.chan(o) - this.h(o) * (1 - my);
          const l = o.mon.x * this.rong - ow / 2 + ow * (o.mon.lat ? 1 - b : a),
            r = l + ow * (b - a);
          if (x < l - 10 || x > r + 10 || chan < oc - 190 || chan > oc + 90) continue;
          const d = Math.abs(chan - oc);
          if (d < gan) {
            gan = d;
            tot = { x: Math.min(r - w * 0.2, Math.max(l + w * 0.2, x)), chan: oc, tren: o.mon.i };
          }
        }
        if (tot) return tot;
      }
    }
    return { x: X, chan: Math.min(GAN, Math.max(TRUOC, chan)) };
  }
  private laConChau(o: Than, goc: Than): boolean {
    let c: Than | undefined = o;
    for (let i = 0; c && i < 9; i++) {
      if (c === goc) return true;
      c = this.cua(c.mon.tren);
    }
    return false;
  }
  private dat(t: Than, d: { x: number; chan: number; tren?: number }) {
    const dx = d.x - t.mon.x * this.rong;
    t.mon.x = d.x / this.rong;
    const g = t.loai.be === 'tuong' || t.loai.be === 'tham' ? d.chan - this.h(t) / 2 : d.chan;
    if (t.loai.be !== 'tran') t.mon.y = Math.min(1, Math.max(0, g / CAO));
    if (d.tren === undefined) delete t.mon.tren;
    else t.mon.tren = d.tren;
    const doiCon = (c: Than) => {
      c.mon.x = Math.min(1, Math.max(0, c.mon.x + dx / this.rong));
      this.con(c).forEach(doiCon);
    };
    this.con(t).forEach(doiCon);
  }

  // ---------- Thao tác từ giao diện ----------
  /** Đặt một món mới vào giữa chỗ đang nhìn. */
  them(m: Mon) {
    const loai = timDo.get(m.id)!;
    const t: Than = { mon: m, loai, hinh: null, khoa: '', cao: loai.cao, hx: NaN, hc: NaN, nay: 1, co: false };
    this.than.set(m.i, t);
    void this.nap(t);
    const giua = this.noi.sanKhau.giuaMan();
    this.dat(t, this.hut(t, giua, loai.be === 'tuong' ? 520 : loai.be === 'tham' ? 1300 : loai.be === 'nho' ? 1180 : 1240));
  }
  /** Bắt đầu kéo một món mới từ khay. */
  keoTuKhay(m: Mon, man: Diem) {
    const loai = timDo.get(m.id)!;
    const t: Than = { mon: m, loai, hinh: null, khoa: '', cao: loai.cao, hx: NaN, hc: NaN, nay: 0, co: false };
    this.than.set(m.i, t);
    void this.nap(t);
    const p = this.noi.sanKhau.sangCanh(man);
    this.keo_ = {
      t,
      lx: 0,
      ly: loai.be === 'tuong' ? 40 - this.h(t) * 0.4 : 34, // món nằm trên đầu ngón tay cho khỏi bị che
      man,
      moi: true,
      daDi: true,
      dich: this.hut(t, p.x, p.y),
    };
    t.hx = p.x;
    t.hc = p.y;
    this.noi.baoKeo('tren-khay');
  }
  cat(i: number) {
    const t = this.than.get(i);
    if (!t) return;
    for (const c of this.con(t)) {
      delete c.mon.tren;
      c.mon.y = Math.min(GAN, Math.max(TRUOC, this.chan(t))) / CAO;
    }
    this.than.delete(i);
    if (this.chon === i) this.chon = null;
    const p = phongDang(this.noi.tt());
    p.mon = p.mon.filter((m) => m.i !== i);
  }
  nay(i: number) {
    const t = this.than.get(i);
    if (t) t.nay = 1;
  }
  giuLai(i: number) {
    const t = this.than.get(i);
    if (t) this.dat(t, { ...this.hut(t, t.mon.x * this.rong, this.chan(t)), ...(t.mon.tren !== undefined ? { tren: t.mon.tren } : {}) });
  }
  timMon(id: string) {
    return [...this.than.values()].find((t) => t.mon.id === id)?.mon;
  }
  viTri(i: number) {
    const t = this.than.get(i);
    return t ? { x: t.mon.x * this.rong, chan: this.chan(t), w: this.w(t), h: this.h(t) } : null;
  }

  // ---------- Chạm ----------
  private thuTu(): Than[] {
    const ds: Than[] = [];
    const vao = (t: Than) => {
      ds.push(t);
      this.con(t).forEach(vao);
    };
    const goc = [...this.than.values()].filter((t) => !(t.loai.be === 'nho' && this.cua(t.mon.tren)));
    const lop = { tham: 0, tuong: 1, tran: 2, san: 3, nho: 3 };
    goc.sort(
      (a, b) =>
        lop[a.loai.be] - lop[b.loai.be] ||
        (lop[a.loai.be] === 3 ? this.chan(a) - this.chan(b) + (a.mon.lop - b.mon.lop) * 40 : a.mon.lop - b.mon.lop) ||
        a.mon.i - b.mon.i,
    );
    goc.forEach(vao);
    return ds;
  }
  private trung(p: Diem): Than | null {
    const ds = this.thuTu().reverse(),
      [, q] = this.thu;
    for (const t of ds) {
      const w = this.w(t),
        h = this.h(t),
        x = p.x - (t.mon.x * this.rong - w / 2),
        y = p.y - (this.chan(t) - h);
      if (!t.hinh || x < -8 || y < -8 || x > w + 8 || y > h + 8) continue;
      // chạm trúng phần có hình (cho rộng tay một chút) mới tính, để không vướng khoảng trống của đèn hay ghế treo
      const k = t.hinh.width / (t.loai.rong + 2 * LE),
        r = 14 / t.mon.co,
        lx = (t.mon.lat ? w - x : x) / t.mon.co,
        ly = y / t.mon.co;
      q.clearRect(0, 0, 1, 1);
      q.drawImage(t.hinh, (lx + LE - r) * k, (ly + LE - r) * k, r * 2 * k, r * 2 * k, 0, 0, 1, 1);
      if (q.getImageData(0, 0, 1, 1).data[3] > 90) return t;
    }
    return null;
  }
  nhan(p: Diem): boolean {
    if (!this.noi.bayDo()) return false;
    const t = this.trung(p);
    if (!t) return false;
    this.keo_ = {
      t,
      lx: t.mon.x * this.rong - p.x,
      ly: p.y - this.chan(t),
      man: this.noi.sanKhau.sangMan(p),
      moi: false,
      daDi: false,
      dich: { x: t.mon.x * this.rong, chan: this.chan(t), tren: t.mon.tren },
    };
    return true;
  }
  private xetKeo(k: DangKeo) {
    const p = this.noi.sanKhau.sangCanh(k.man),
      x = p.x + k.lx,
      c = p.y - k.ly;
    k.dich = this.hut(k.t, x, c);
    k.t.co = true;
    k.t.hx = mem(k.t.hx, x, 0.016, 30);
    k.t.hc = mem(k.t.hc, c, 0.016, 30);
  }
  keo(_p: Diem, man: Diem) {
    const k = this.keo_;
    if (!k) return;
    if (!k.daDi) {
      if (Math.hypot(man.x - k.man.x, man.y - k.man.y) < 6) return;
      k.daDi = true;
      this.chon = k.t.mon.i;
      this.noi.chon(k.t.mon);
    }
    k.man = man;
    this.noi.baoKeo(this.noi.trenKhay(man) ? 'tren-khay' : 'keo');
  }
  tha(_p: Diem, man: Diem) {
    const k = this.keo_;
    if (!k) return;
    this.keo_ = null;
    k.t.co = false;
    this.noi.baoKeo('khong');
    if (!k.daDi) {
      const c = this.chon === k.t.mon.i ? null : k.t.mon;
      this.chon = c?.i ?? null;
      k.t.nay = c ? 0.5 : 0;
      this.noi.chon(c);
      return;
    }
    this.noi.truocKhiDoi();
    if (this.noi.trenKhay(man)) {
      if (k.moi) {
        this.than.delete(k.t.mon.i);
        this.chon = null;
        this.noi.chon(null);
        return;
      }
      this.cat(k.t.mon.i);
      this.noi.chon(null);
      this.noi.daDoi();
      return;
    }
    if (k.moi) phongDang(this.noi.tt()).mon.push(k.t.mon);
    this.dat(k.t, k.dich);
    k.t.nay = 1;
    this.chon = k.t.mon.i;
    this.noi.chon(k.t.mon);
    this.noi.tiengDat();
    this.noi.daDoi();
  }
  cham(p: Diem) {
    if (this.noi.bayDo()) {
      this.chon = null;
      this.noi.chon(null);
      return;
    }
    if (this.noi.nguoi.trung(p.x, p.y)) return this.noi.chamNguoi();
    const t = this.trung(p);
    if (t && t.loai.be !== 'tham') {
      t.nay = 0.6;
      return this.noi.chamMon(t.mon, t.loai);
    }
    const trong = (o?: Khung) => !!o && p.x > o.x && p.x < o.x + o.w && p.y > o.y && p.y < o.y + o.h;
    for (const c of this.loai.cua) if (trong(c)) return this.noi.chamCua(c);
    if (trong(this.loai.cuaSo)) return this.noi.chamCuaSo();
    if (p.y > CHAN_TUONG - 20) this.noi.chamSan({ x: p.x, y: Math.min(1322, Math.max(1070, p.y)) });
  }

  // ---------- Vẽ ----------
  ve(g: CanvasRenderingContext2D, t: number, dt: number) {
    const v = this.noi.sanKhau.vung(),
      buoi = this.noi.buoi(),
      as = anhSang[buoi];
    this.veVo(g, v, buoi, t);
    const ds = this.thuTu(),
      ng = this.noi.nguoi;
    const keo = this.keo_;
    if (keo?.daDi) {
      this.noi.sanKhau.troiMep(keo.man, dt);
      this.xetKeo(keo);
    }
    let daVeNguoi = false;
    const veNguoi = () => {
      daVeNguoi = true;
      ng.ve(g, t, dt);
    };
    for (const m of ds) {
      if (keo?.daDi && this.laConChau(m, keo.t)) continue;
      const goc = this.gocCua(m);
      if (!daVeNguoi && (goc.loai.be === 'san' || goc.loai.be === 'nho') && this.chan(goc) + goc.mon.lop * 40 > ng.y) veNguoi();
      this.veMon(g, m, t, dt);
    }
    if (!daVeNguoi) veNguoi();
    this.veSang(g, v, as, buoi, t);
    if (keo?.daDi) this.veKeo(g, keo, t, dt);
    if (this.chon !== null && !keo?.daDi && this.noi.bayDo()) this.veVien(g, t);
    if (!itChuyenDong() && buoi !== 'dem' && this.loai.cuaSo && (this.demHat -= dt) < 0) {
      this.demHat = 0.9;
      this.hat.them('bui', this.loai.cuaSo.x + Math.random() * 420, 700 + Math.random() * 400, 1, '#fff3cf');
    }
    const ph = this.loai.cua.find((c) => c.toi === 'phong-hoa'); // vài cánh hồng bay ra qua khe cửa
    if (ph && !itChuyenDong() && Math.random() < dt * 0.55)
      this.hat.them('canh', ph.x + Math.random() * 60, 900 - Math.random() * 200, 1, ['#eba9a2', '#f3c6c0', '#d98f86'][Math.floor(Math.random() * 3)]);
    this.hat.ve(g, dt);
  }
  private gocCua(t: Than): Than {
    let c = t;
    for (let i = 0; i < 9; i++) {
      const m = c.loai.be === 'nho' ? this.cua(c.mon.tren) : undefined;
      if (!m) break;
      c = m;
    }
    return c;
  }

  private veVo(g: CanvasRenderingContext2D, v: { x: number; y: number; w: number; h: number }, buoi: Buoi, t: number) {
    const { tuong, san } = phongDang(this.noi.tt());
    const X = v.x - 4,
      W = v.w + 8;
    // trần
    g.fillStyle = voPhong.tran;
    g.fillRect(X, v.y - 4, W, -v.y);
    if (v.y < -60) {
      g.fillStyle = voPhong.xaGo;
      for (let i = 0; i <= 9; i++) g.fillRect(i * 270 - 20, v.y - 4, 34, -v.y - 40);
      g.fillStyle = 'rgba(120,80,50,.10)';
      for (let i = 0; i <= 9; i++) g.fillRect(i * 270 + 14, v.y - 4, 12, -v.y - 40);
    }
    // tường
    g.fillStyle = this.nen.tuong ?? tuong.mau;
    g.fillRect(X, 0, W, CHAN_TUONG);
    const bt = g.createLinearGradient(0, 0, 0, CHAN_TUONG);
    bt.addColorStop(0, 'rgba(120,80,60,.13)');
    bt.addColorStop(0.16, 'rgba(120,80,60,.02)');
    bt.addColorStop(0.7, 'rgba(255,248,235,.10)');
    bt.addColorStop(1, 'rgba(120,80,60,.09)');
    g.fillStyle = bt;
    g.fillRect(X, 0, W, CHAN_TUONG);
    g.fillStyle = voPhong.xaGo;
    g.fillRect(X, -44, W, 30);
    g.fillStyle = voPhong.xaGoDam;
    g.fillRect(X, -20, W, 8);
    g.fillStyle = voPhong.len;
    g.fillRect(X, -12, W, 14);
    g.fillStyle = 'rgba(120,80,60,.10)';
    g.fillRect(X, 2, W, 9);
    // cửa sổ và cảnh ngoài vườn
    const { cuaSo: CS, cua } = this.loai;
    if (CS) this.veNgoai(g, buoi, CS.x + 14, CS.y + 14, CS.w - 28, CS.h - 52, 178, t);
    if (CS && this.vo.cuaSo) {
      g.save();
      g.shadowColor = 'rgba(105,65,45,.22)';
      g.shadowBlur = 18 * g.getTransform().a;
      g.shadowOffsetY = 7 * g.getTransform().a;
      g.drawImage(this.vo.cuaSo, CS.x, CS.y, CS.w, CS.h);
      g.restore();
    }
    // cửa ra vườn
    for (const c of cua) {
      if (c.x > X + W || c.x + c.w < X) continue;
      if (c.kinh) this.veNgoai(g, buoi, c.x + c.kinh.x, c.y + c.kinh.y, c.kinh.w, c.kinh.h, c.kinh.vom, t);
      const im = this.vo.cua[c.hinh];
      if (im) g.drawImage(im, c.x, c.y, c.w, c.h);
    }
    // sàn
    g.fillStyle = this.nen.san ?? san.mau;
    g.fillRect(X, CHAN_TUONG, W, CAO - CHAN_TUONG);
    const bs = g.createLinearGradient(0, CHAN_TUONG, 0, CAO);
    bs.addColorStop(0, 'rgba(95,55,35,.24)');
    bs.addColorStop(0.22, 'rgba(95,55,35,.05)');
    bs.addColorStop(1, 'rgba(255,244,225,.14)');
    g.fillStyle = bs;
    g.fillRect(X, CHAN_TUONG, W, CAO - CHAN_TUONG);
    g.fillStyle = voPhong.len;
    let truoc = X; // len chân tường chừa chỗ các cửa
    for (const c of [...cua].sort((p, q) => p.x - q.x)) {
      if (c.x > truoc) g.fillRect(truoc, CHAN_TUONG - 34, Math.min(c.x, X + W) - truoc, 36);
      truoc = Math.max(truoc, c.x + c.w);
    }
    if (truoc < X + W) g.fillRect(truoc, CHAN_TUONG - 34, X + W - truoc, 36);
    g.fillStyle = voPhong.lenBong;
    g.fillRect(X, CHAN_TUONG - 1, W, 4);
    // nắng rọi từ cửa sổ xuống sàn
    const n = anhSang[buoi].nang;
    if (n && CS) {
      g.save();
      g.globalCompositeOperation = 'soft-light';
      g.globalAlpha = n * 1.9 * (0.92 + 0.08 * Math.sin(t * 0.5));
      for (const [a, b] of [
        [0, 0.46],
        [0.54, 1],
      ]) {
        g.fillStyle = buoi === 'chieu' ? '#ffd79a' : '#fff6d8';
        g.beginPath();
        const x0 = CS.x + 40,
          w = CS.w - 80;
        g.moveTo(x0 + a * w + 130, 1016);
        g.lineTo(x0 + b * w + 130, 1016);
        g.lineTo(x0 + b * w + 330, 1300);
        g.lineTo(x0 + a * w + 330, 1300);
        g.fill();
      }
      g.restore();
    }
    // mép sàn và đất dưới nhà
    g.fillStyle = voPhong.mepSan;
    g.fillRect(X, CAO, W, 18);
    g.fillStyle = voPhong.dat;
    g.fillRect(X, CAO + 18, W, Math.max(0, v.y + v.h - CAO));
    g.fillStyle = voPhong.datDam;
    g.fillRect(X, CAO + 18, W, 12);
  }
  private veNgoai(g: CanvasRenderingContext2D, buoi: Buoi, x: number, y: number, w: number, h: number, vom: number, t: number) {
    if (!this.canhNgoai.has(buoi)) {
      this.canhNgoai.set(buoi, null);
      void taiHinh(`canh_${buoi}_net`).then((i) => this.canhNgoai.set(buoi, i));
    }
    const im = this.canhNgoai.get(buoi);
    g.save();
    g.beginPath();
    g.moveTo(x, y + h);
    g.lineTo(x, y + vom);
    g.ellipse(x + w / 2, y + vom, w / 2, vom, 0, Math.PI, 0);
    g.lineTo(x + w, y + h);
    g.closePath();
    g.clip();
    g.fillStyle = anhSang[buoi].troi[0];
    g.fillRect(x, y, w, h);
    // cảnh trôi nhẹ khi vuốt, cho có chiều sâu
    if (im) {
      const s = Math.max(w * 1.25, h),
        lech = (this.noi.sanKhau.giuaMan() - x - w / 2) * 0.05;
      g.drawImage(im, x + w / 2 - s / 2 + Math.max(-w * 0.12, Math.min(w * 0.12, lech)), y + h - s, s, s);
    }
    if (buoi === 'mua') veMua(g, x, y, w, h, t, 26);
    g.fillStyle = 'rgba(255,255,255,.13)';
    g.beginPath();
    g.moveTo(x + w * 0.1, y + h);
    g.lineTo(x + w * 0.5, y);
    g.lineTo(x + w * 0.68, y);
    g.lineTo(x + w * 0.28, y + h);
    g.fill();
    g.restore();
  }

  private veMon(g: CanvasRenderingContext2D, t: Than, luc: number, dt: number, mo = false) {
    const w = this.w(t),
      h = this.h(t),
      X = t.mon.x * this.rong,
      C = this.chan(t);
    if (isNaN(t.hx)) {
      t.hx = X;
      t.hc = t.nay === 1 ? C - 34 : C;
    }
    if (!mo) {
      t.hx = mem(t.hx, X, dt, 16);
      t.hc = mem(t.hc, C, dt, 16);
    }
    t.nay = mem(t.nay, 0, dt, 5);
    if (!t.hinh) return;
    const be = t.loai.be;
    if (be === 'san' || be === 'nho') {
      g.fillStyle = `rgba(90,55,40,${mo ? 0.1 : 0.15})`;
      g.beginPath();
      g.ellipse(t.hx + w * 0.02, t.hc - 2, w * (be === 'san' ? 0.47 : 0.42), be === 'san' ? 14 : 7, 0, 0, 6.283);
      g.fill();
    }
    g.save();
    const nay = Math.sin(t.nay * 9) * t.nay * 0.05;
    if (be === 'tran' && !itChuyenDong()) {
      g.translate(t.hx, t.hc - h);
      g.rotate(Math.sin(luc * 0.8 + t.mon.i) * 0.014 + nay);
      g.translate(0, h);
    } else g.translate(t.hx, t.hc);
    g.scale((t.mon.lat ? -1 : 1) * (1 + nay), 1 - nay);
    const s = t.mon.co;
    g.drawImage(t.hinh, -w / 2 - LE * s, -h - LE * s, w + 2 * LE * s, h + 2 * LE * s);
    this.veSong(g, t, w, h, luc);
    g.restore();
    if (t.mon.id === 'may-hat' && t.mon.bat && Math.random() < dt * 1.1)
      this.hat.them('not', t.hx + w * 0.2, t.hc - h, 1, ['#d98f86', '#a5bb9f', '#b1c3d1'][Math.floor(Math.random() * 3)]);
    if (t.mon.id === 'cuon-so' && !this.noi.bayDo() && Math.random() < dt * 0.7) this.hat.them('bui', t.hx + (Math.random() - 0.5) * w, t.hc - h, 1, '#ffe9b0');
    if (t.mon.id === 'khung-anh' && !this.noi.bayDo() && !this.noi.tt().kyNiem.includes(1) && Math.random() < dt * 0.8)
      this.hat.them('tim', t.hx, t.hc - h * 0.4, 1, '#eeb0a8');
  }
  /** Những phần động: lửa, đĩa quay, kim đồng hồ. Gốc toạ độ ở giữa cạnh dưới món đồ. */
  private veSong(g: CanvasRenderingContext2D, t: Than, w: number, h: number, luc: number) {
    const m = t.mon;
    if (m.id === 'lo-suoi' && m.bat) {
      for (const [mau, k, d] of [
        ['#f08a4b', 1, 0],
        ['#f8b551', 0.72, 1],
        ['#ffe9a8', 0.42, 2],
      ] as const) {
        g.fillStyle = mau;
        for (let i = -1; i <= 1; i++) {
          const cao = h * (0.25 + 0.05 * Math.sin(luc * 7 + i * 2 + d)) * k * (i ? 0.72 : 1),
            r = w * 0.055 * k + 4,
            x = i * w * 0.075,
            y = -h * 0.105,
            l = Math.sin(luc * 5 + i + d) * 6;
          g.beginPath();
          g.moveTo(x - r, y);
          g.bezierCurveTo(x - r * 1.5, y - cao * 0.45, x + l - 3, y - cao * 0.7, x + l, y - cao);
          g.bezierCurveTo(x + l + 5, y - cao * 0.7, x + r * 1.5, y - cao * 0.45, x + r, y);
          g.fill();
        }
      }
    }
    if (m.id === 'may-hat' && m.bat) {
      g.save();
      g.translate(w * (0.432 - 0.5), -h * 0.567);
      g.scale(1, 0.22);
      g.strokeStyle = 'rgba(255,255,255,.35)';
      g.lineWidth = 6;
      g.lineCap = 'round';
      for (const r of [w * 0.16, w * 0.23]) {
        g.beginPath();
        g.arc(0, 0, r, luc * 2.4, luc * 2.4 + 0.9);
        g.stroke();
        g.beginPath();
        g.arc(0, 0, r, luc * 2.4 + 3.14, luc * 2.4 + 4);
        g.stroke();
      }
      g.restore();
    }
    if (m.id === 'dong-ho') {
      const n = new Date(),
        s = (m.co * t.loai.rong) / 150;
      g.save();
      g.translate(0, -h + 82 * s);
      if (m.lat) g.scale(-1, 1);
      g.strokeStyle = '#6b4c3f';
      g.lineCap = 'round';
      const kim = (goc: number, dai: number, day: number) => {
        g.lineWidth = day * s;
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(Math.sin(goc) * dai * s, -Math.cos(goc) * dai * s);
        g.stroke();
      };
      kim((((n.getHours() % 12) + n.getMinutes() / 60) / 12) * 6.283, 19, 4.5);
      kim((n.getMinutes() / 60) * 6.283, 29, 3);
      const q = Math.sin(luc * 3.14) * 0.2;
      g.translate(0, 62 * s);
      g.strokeStyle = '#c9a45c';
      kim(3.14 + q, 84, 3.5);
      g.fillStyle = '#dcb974';
      g.beginPath();
      g.arc(-Math.sin(q) * 84 * s, Math.cos(q) * 84 * s, 13 * s, 0, 6.283);
      g.fill();
      g.restore();
    }
  }
  private veKeo(g: CanvasRenderingContext2D, k: DangKeo, t: number, dt: number) {
    const x = k.dich.x,
      c = k.dich.chan,
      w = this.w(k.t),
      h = this.h(k.t);
    if (!this.noi.trenKhay(k.man)) {
      // bóng mờ báo chỗ món đồ sẽ đáp xuống
      g.save();
      g.globalAlpha = 0.3;
      if (k.t.hinh) {
        const s = k.t.mon.co;
        g.translate(x, c);
        g.scale(k.t.mon.lat ? -1 : 1, 1);
        g.drawImage(k.t.hinh, -w / 2 - LE * s, -h - LE * s, w + 2 * LE * s, h + 2 * LE * s);
      }
      g.restore();
    }
    const cu = { x: k.t.mon.x };
    const keoCon = this.con(k.t);
    g.save();
    g.translate(k.t.hx, k.t.hc);
    g.rotate(Math.sin(t * 5) * 0.008);
    g.scale(1.03, 1.03);
    g.translate(-k.t.hx, -k.t.hc);
    this.veMon(g, k.t, t, dt, true);
    for (const n of keoCon) {
      // đồ đang nằm trên thì đi theo
      const lx = (n.mon.x - cu.x) * this.rong;
      n.hx = k.t.hx + lx;
      n.hc = k.t.hc - h * (1 - (k.t.loai.mat?.[2] ?? 0));
      this.veMon(g, n, t, dt, true);
    }
    g.restore();
  }
  private veVien(g: CanvasRenderingContext2D, t: number) {
    const m = this.than.get(this.chon!);
    if (!m) return;
    const w = this.w(m) + 26,
      h = this.h(m) + 26,
      x = m.hx - w / 2,
      y = m.hc - h + 13;
    g.save();
    g.lineWidth = 5;
    g.setLineDash([16, 13]);
    g.lineDashOffset = -t * 14;
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(120,70,55,.25)';
    g.beginPath();
    g.roundRect(x + 1, y + 3, w, h, 26);
    g.stroke();
    g.strokeStyle = '#fffaf2';
    g.beginPath();
    g.roundRect(x, y, w, h, 26);
    g.stroke();
    g.restore();
  }

  private nguonSang(): { x: number; y: number; r: number }[] {
    const ds: { x: number; y: number; r: number }[] = [];
    for (const t of this.than.values())
      if (t.mon.bat && t.loai.den)
        for (const [a, b, r] of t.loai.den)
          ds.push({ x: t.hx + (a - 0.5) * this.w(t) * (t.mon.lat ? -1 : 1), y: t.hc - this.h(t) * (1 - b), r: r * (0.6 + t.mon.co * 0.4) });
    return ds.filter((d) => !isNaN(d.x));
  }
  /** Tính ánh sáng trên một tấm nhỏ rồi nhân lên cả phòng, nên đèn thật sự soi sáng đồ xung quanh. */
  private veSang(g: CanvasRenderingContext2D, v: { x: number; y: number; w: number; h: number }, as: (typeof anhSang)[Buoi], buoi: Buoi, t: number) {
    const den = this.nguonSang(),
      [c, q] = this.sang;
    const W = 120,
      H = Math.round((120 * v.h) / v.w),
      k = W / v.w;
    if (c.width !== W || c.height !== H) {
      c.width = W;
      c.height = H;
    }
    q.setTransform(1, 0, 0, 1, 0, 0);
    q.globalCompositeOperation = 'source-over';
    q.fillStyle = as.trong;
    q.fillRect(0, 0, W, H);
    q.setTransform(k, 0, 0, k, -v.x * k, -v.y * k);
    q.globalCompositeOperation = 'lighter';
    const quang = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, mau: string, a: number) => {
      const s = ctx.createRadialGradient(x, y, 0, x, y, r);
      s.addColorStop(0, `rgba(${mau}, ${a})`);
      s.addColorStop(0.4, `rgba(${mau}, ${a * 0.5})`);
      s.addColorStop(1, `rgba(${mau}, 0)`);
      ctx.fillStyle = s;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    };
    const cs = this.loai.cuaSo;
    if (buoi === 'dem' && cs) quang(q, cs.x + cs.w / 2, cs.y + 230, 420, '170, 185, 255', 0.34);
    const rung = 1 + Math.sin(t * 9) * 0.012 + Math.sin(t * 5.3) * 0.014;
    for (const d of den) quang(q, d.x, d.y, d.r * rung, mauDen, as.den * 0.85);
    g.save();
    g.globalCompositeOperation = 'multiply';
    g.imageSmoothingEnabled = true;
    g.drawImage(c, v.x, v.y, v.w, v.h);
    g.globalCompositeOperation = 'screen';
    for (const d of den) quang(g, d.x, d.y, Math.min(d.r * 0.42, 230) * rung, mauDen, 0.16 + as.den * 0.34);
    g.restore();
  }
}

export function veMua(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, t: number, n: number, dai = 26) {
  g.strokeStyle = 'rgba(255,255,255,.5)';
  g.lineWidth = 2;
  g.lineCap = 'round';
  g.beginPath();
  for (let i = 0; i < n; i++) {
    const a = (i * 97.3) % w,
      p = ((t * (1.1 + (i % 5) * 0.13) + i * 0.37) % 1) * (h + dai);
    g.moveTo(x + a, y + p - dai);
    g.lineTo(x + a - dai * 0.14, y + p);
  }
  g.stroke();
}

/** Lề quanh mỗi hình món đồ, dành cho bóng đổ. */
const LE = 26;
const khoMon = new Map<string, Promise<{ hinh: HTMLCanvasElement; cao: number }>>();
export function hinhMon(d: LoaiDo, mau: string) {
  const khoa = d.id + mau;
  let h = khoMon.get(khoa);
  if (!h) {
    h = (async () => {
      const [a, b] = await Promise.all([taiHinh(`do_${d.id}_mau`), taiHinh(`do_${d.id}_net`)]);
      const im = a ?? b;
      const cao = im && im.naturalWidth ? (d.rong * im.naturalHeight) / im.naturalWidth : d.cao;
      const tl = Math.min(1.6, 900 / Math.max(d.rong, cao));
      const treo = d.be === 'tuong' || d.be === 'tran';
      const k = await ghep([{ k: `do_${d.id}_mau`, ...(mau ? { mau } : {}) }, { k: `do_${d.id}_net` }], [d.rong, cao], tl, {
        mem: laHinhTam(`do_${d.id}_net`) || laHinhTam(`do_${d.id}_mau`),
        ...(treo ? { bong: LE } : {}),
      });
      if (treo) return { hinh: k, cao };
      const [c, g] = giayVe((d.rong + 2 * LE) * tl, (cao + 2 * LE) * tl);
      g.drawImage(k, LE * tl, LE * tl);
      return { hinh: c, cao };
    })();
    khoMon.set(khoa, h);
  }
  return h;
}
