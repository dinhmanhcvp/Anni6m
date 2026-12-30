// nhân vật: ghép các lớp cơ thể, trang điểm, quần áo, tóc thành một hình, rồi đi lại, chớp mắt trong cảnh.
import { ghep, type CachGhep, type Lop } from './hinh';
import type { Mac, NhanVat } from './luu';
import { mem } from './san-khau';
import type { DamHat } from './hat';

export const KHUNG: [number, number] = [600, 1200];
export type Mat = 'thuong' | 'nham' | 'cuoi-hip' | 'ngac-nhien';
export type Mieng = 'thuong' | 'cuoi' | 'o';

const tron = (a: string, b: string, t: number) =>
  '#' +
  [1, 3, 5]
    .map((i) =>
      Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');

/** Thứ tự lớp từ sau ra trước. Hình thật chỉ cần theo đúng khung 600 x 1200 là khớp. */
export function cacLop(n: NhanVat, mat: Mat, mieng: Mieng): Lop[] {
  const doi = (ten: string, m?: Mac): Lop[] => (m ? [{ k: `${ten}_${m.id}_mau`, mau: m.mau }, { k: `${ten}_${m.id}_net` }] : []);
  return [
    { k: `toc_${n.toc.id}_sau_mau`, mau: n.toc.mau },
    { k: `toc_${n.toc.id}_sau_net` },
    { k: 'nguoi_co-the_mau', mau: n.da },
    { k: 'nguoi_co-the_net' },
    { k: 'trang-diem_ma_mau', mau: n.ma.mau, dam: n.ma.dam },
    { k: 'trang-diem_phan-mat_mau', mau: n.mat.mau, dam: n.mat.dam },
    { k: `mat_${mat}_net` },
    { k: `mieng_${mieng}_mau`, mau: tron('#e39a90', n.moi.mau, n.moi.dam) },
    { k: `mieng_${mieng}_net` },
    ...(n.diem.id ? [{ k: `trang-diem_${n.diem.id}_mau`, mau: n.diem.mau }] : []),
    ...doi('giay', n.giay),
    ...doi('duoi', n.duoi),
    ...doi('ao', n.ao),
    ...doi('vay', n.vay),
    ...doi('khoac', n.khoac),
    { k: `toc_${n.toc.id}_truoc_mau`, mau: n.toc.mau },
    { k: `toc_${n.toc.id}_truoc_net` },
    ...n.phuKien.flatMap((p) => doi('phu-kien', p)),
  ];
}
export const veNhanVat = (n: NhanVat, tl: number, mat: Mat = 'thuong', mieng: Mieng = 'cuoi', cach?: CachGhep) => ghep(cacLop(n, mat, mieng), KHUNG, tl, cach);

export class NguoiTrongCanh {
  x: number;
  y: number;
  xDich: number;
  yDich: number;
  tl: number;
  private hinh: Partial<Record<'mo' | 'nham' | 'vui', HTMLCanvasElement>> = {};
  private luot = 0;
  private chop = 2;
  private vui = 0;
  private buoc = 0;
  toiNoi: (() => void) | null = null;
  constructor(x: number, y: number, tl = 0.56) {
    this.x = this.xDich = x;
    this.y = this.yDich = y;
    this.tl = tl;
  }

  async thayDo(n: NhanVat) {
    const l = ++this.luot;
    const k = 1.05;
    const [mo, nham, vui] = await Promise.all([veNhanVat(n, k), veNhanVat(n, k, 'nham', 'cuoi'), veNhanVat(n, k, 'cuoi-hip', 'cuoi')]);
    if (l === this.luot) this.hinh = { mo, nham, vui };
  }
  diToi(x: number, y: number, xong: (() => void) | null = null) {
    this.xDich = x;
    this.yDich = y;
    this.toiNoi = xong;
  }
  cuoi(giay = 1.8) {
    this.vui = giay;
  }
  dangDi() {
    return Math.hypot(this.xDich - this.x, this.yDich - this.y) > 3;
  }
  trung(x: number, y: number, co = 1) {
    const w = 90 * co,
      h = 610 * co;
    return Math.abs(x - this.x) < w && y < this.y + 10 && y > this.y - h;
  }
  dau(co = 1) {
    return { x: this.x, y: this.y - 1010 * this.tl * co };
  }

  ve(g: CanvasRenderingContext2D, t: number, dt: number, co = 1) {
    const dx = this.xDich - this.x,
      dy = this.yDich - this.y,
      d = Math.hypot(dx, dy);
    const di = d > 3;
    if (di) {
      const v = Math.min(d, 300 * dt);
      this.x += (dx / d) * v;
      this.y += (dy / d) * v;
      this.buoc += dt * 9;
    } else {
      this.buoc = mem(this.buoc % 6.283, 0, dt, 8);
      if (this.toiNoi) {
        const f = this.toiNoi;
        this.toiNoi = null;
        f();
      }
    }
    this.vui = Math.max(0, this.vui - dt);
    this.chop -= dt;
    if (this.chop < -0.13) this.chop = 2.2 + Math.random() * 3.4;
    const im = this.vui > 0 ? this.hinh.vui : this.chop < 0 ? this.hinh.nham : this.hinh.mo;
    if (!im) return;
    const s = this.tl * co,
      nhip = di ? Math.abs(Math.sin(this.buoc)) * 11 * co : 0;
    g.save();
    g.fillStyle = 'rgba(90,55,40,.16)';
    g.beginPath();
    g.ellipse(this.x, this.y - 3, 74 * co, 13 * co, 0, 0, 6.283);
    g.fill();
    g.translate(this.x, this.y - nhip);
    g.rotate(di ? Math.sin(this.buoc) * 0.028 : Math.sin(t * 0.9) * 0.004);
    g.scale(1, 1 + Math.sin(t * 1.9) * 0.0045);
    g.drawImage(im, -300 * s, -1128 * s, 600 * s, 1200 * s);
    g.restore();
  }
  thuong(hat: DamHat, co = 1) {
    this.cuoi();
    const d = this.dau(co);
    hat.them('tim', d.x, d.y + 40, 5, '#e9a39b');
  }
}
