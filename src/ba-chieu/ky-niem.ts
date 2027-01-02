// Sáu cảnh kỷ niệm trong nhà và vườn: món đồ, ánh sao dẫn chỗ, thẻ ảnh, hộp kỷ niệm và lá thư trong hòm thư ngoài cổng.
import * as T from 'three';
import type { Mon3, TienTrinh } from '../luu';
import { canhKyNiem, thuTam } from '../du-lieu/ky-niem-3d';
import { goiRieng, moGoi } from '../rieng';
import { h, hinhNho, nut } from '../giao-dien/chung';
import { amThanh } from '../am-thanh';
import { napHop, napThu, veHop, veThu } from './giay-hoa';
import { Khoi } from './khoi';
import { gopGlb, napGlb, saoGlb } from './kho-glb';
import { LOP_NGHI } from './gop-tinh';
import { batBong, LOP_BONG } from './nhe';
import { no, SAN, SAN2 } from './nha';
import { CONG, RAO } from './dat';
import type { Quang } from './quang';

export interface NoiKN {
  tt: () => TienTrinh;
  canh: T.Scene;
  nhomMon: (i: number) => T.Group | undefined;
  moi: boolean;
  cao: (x: number, z: number) => number;
  hien: number;
  sanNoc: number;
  /** Chỗ trống trên sàn gần (x, z) mà người đi tới được; không có thì trả lại đúng chỗ đó. */
  trong?: (x: number, z: number, tang: 0 | 1) => [number, number];
}
/** Tầng: 0 dưới đất và ngoài vườn, 1 trên lầu, 2 sân thượng. */
export interface ChoKN {
  x: number;
  y: number;
  z: number;
  a: number;
  tang: 0 | 1 | 2;
  /** Món đỡ vật chưa dựng xong: chỗ tạm, dò lại cho tới khi món hiện ra. */
  tam?: boolean;
  /** Đặt trên sàn vì món đỡ đã cất: đồ nào dời cũng phải xem lại. */
  duoiSan?: boolean;
}
export const CAY_THONG = { x: 3.0, z: 10.1 };
export const HOM_THU = { x: CONG.x + CONG.w / 2 + 0.55, z: RAO.z1 + 0.42 };
let saoAnh: T.CanvasTexture | null = null;
const anhSao = () => {
  if (saoAnh) return saoAnh;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!,
    r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,246,214,1)');
  r.addColorStop(0.25, 'rgba(255,226,160,.75)');
  r.addColorStop(1, 'rgba(255,206,130,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  g.fillStyle = '#fffdf2';
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2,
      d = i % 2 ? 4 : 27;
    g.lineTo(32 + Math.sin(a) * d, 32 - Math.cos(a) * d);
  }
  g.closePath();
  g.fill();
  saoAnh = new T.CanvasTexture(c);
  saoAnh.colorSpace = T.SRGBColorSpace;
  return saoAnh;
};

function daiAnh(): T.Group {
  const k = new Khoi();
  k.hop(0.075, 0.006, 0.25, { mau: '#fffdf8', bo: 0.002 });
  for (let i = 0; i < 4; i++) {
    k.hop(0.061, 0.002, 0.05, { at: [0, 0.004, -0.09 + i * 0.06], mau: ['#f3c8bd', '#c9dccb', '#f6dfae', '#cfc3e4'][i], bo: 0.001 });
    for (const s of [-1, 1]) {
      k.cau(0.011, { at: [s * 0.013, 0.006, -0.093 + i * 0.06], co: [1, 0.25, 1], mau: '#fbe3d3', seg: 10 });
      k.cau(0.0125, { at: [s * 0.013, 0.0052, -0.097 + i * 0.06], co: [1, 0.22, 1], mau: s < 0 ? '#5b3a30' : '#3b2b2a', seg: 10 });
    }
  }
  k.hop(0.02, 0.008, 0.03, { at: [0.01, 0.008, -0.122], xoay: [0, 0.2, 0], mau: '#e9b9b3', bo: 0.002 });
  return k.ra();
}
function diaHat(): T.Group {
  const k = new Khoi();
  k.nhom({ xoay: [-0.22, 0, 0], at: [0, 0.155, 0] }, () => {
    k.hop(0.31, 0.31, 0.008, { mau: '#f1dcc0', vl: 'vai', bo: 0.003 });
    k.them(new T.CylinderGeometry(0.15, 0.15, 0.004, 48), { at: [0.075, 0, -0.002], xoay: [Math.PI / 2, 0, 0], mau: '#3a3036', vl: 'bong' });
    for (const r of [0.075, 0.1, 0.125]) k.them(new T.TorusGeometry(r, 0.0009, 4, 48), { at: [0.075, 0, 0.0015], mau: '#5b4e55', vl: 'bong' });
    k.them(new T.CylinderGeometry(0.045, 0.045, 0.005, 32), { at: [0.075, 0, -0.0015], xoay: [Math.PI / 2, 0, 0], mau: '#fffaf0' });
    no(k, [-0.09, 0.09, 0.012], 0.04, '#d9697e');
  });
  return k.ra();
}

/** Phong thư ló ra ở miệng hòm thư khi đã đủ sáu kỷ niệm. */
function thuHom(): T.Group {
  const k = new Khoi();
  k.nhom({ at: [0, 1.225, 0.222], xoay: [0.16, 0, 0.07] }, () => {
    k.hop(0.17, 0.125, 0.008, { mau: '#fffaf2', bo: 0.003 });
    for (const s of [-1, 1])
      k.ong(
        [
          [s * 0.082, 0.058, 0.006],
          [0, -0.012, 0.0075],
        ],
        0.0022,
        { mau: '#e9b9a8', seg: 6, doan: 2 },
      );
    k.cau(0.021, { at: [0, -0.006, 0.006], co: [1, 1, 0.35], mau: '#d9697e', mauTren: '#ef97a2', vl: 'bong', seg: 16 });
    no(k, [0.058, 0.036, 0.008], 0.016, '#d9697e');
  });
  const g = k.ra();
  g.position.set(HOM_THU.x, 0, HOM_THU.z);
  g.rotation.y = 0.25;
  return g;
}

export class KyNiem {
  readonly nhom = new T.Group();
  private vat: (T.Object3D | null)[] = canhKyNiem.map(() => null);
  private cho: (ChoKN | null)[] = canhKyNiem.map(() => null);
  private sao = new T.Group();
  private cot: T.Sprite;
  private lapLanh: T.Sprite[] = [];
  private no2 = 0;
  private den: T.MeshStandardMaterial | null = null;
  private sang = 0;
  private lac = 0;
  private phong: T.Group | null = null;
  private tia = new T.Raycaster();
  private khoa = '';
  private daN = -1;
  private dem = 1;
  private cu = new Map<number, ChoKN>();
  constructor(private noi: NoiKN) {
    this.nhom.name = 'ky-niem';
    noi.canh.add(this.nhom, this.sao);
    const v = (o: number) =>
      new T.SpriteMaterial({ map: anhSao(), transparent: true, depthWrite: false, opacity: o, blending: T.AdditiveBlending, fog: false });
    this.cot = new T.Sprite(v(0.5));
    this.sao.add(this.cot);
    for (let i = 0; i < 6; i++) {
      const s = new T.Sprite(v(0.9));
      this.lapLanh.push(s);
      this.sao.add(s);
    }
    this.sao.traverse((o) => {
      o.raycast = () => {};
    });
    this.sao.visible = false;
  }
  /** Gợi ý chỗ của cảnh n; nhà kiểu cũ không có sân thượng nên quả cầu nằm trên lầu. */
  goiY(n: number) {
    return canhKyNiem[n].id === 'cau' && !this.noi.moi ? 'Ở góc đọc sách trên lầu, trên chiếc tủ mây thấp.' : canhKyNiem[n].goiY;
  }
  /** Số cảnh đã mở, theo thứ tự. */
  get xong() {
    const k = this.noi.tt().kyNiem;
    let n = 0;
    while (n < canhKyNiem.length && k.includes(100 + n)) n++;
    return n;
  }
  get docThu() {
    return this.noi.tt().kyNiem.includes(200);
  }
  async nap() {
    const dat = (i: number, o: T.Object3D) => {
      const g = new T.Group();
      g.add(o);
      batBong(g);
      const ds: T.Mesh[] = [];
      g.traverse((q) => {
        if (q instanceof T.Mesh) ds.push(q);
      });
      const dem2 = (q: T.Mesh) => q.geometry.index?.count ?? 0;
      ds.sort((a, b) => dem2(b) - dem2(a))
        .slice(1)
        .forEach((q) => q.layers.disable(LOP_BONG));
      g.visible = false;
      this.vat[i] = g;
      this.nhom.add(g);
    };
    dat(3, daiAnh());
    dat(4, diaHat());
    this.phong = thuHom();
    batBong(this.phong);
    this.phong.visible = false;
    this.nhom.add(this.phong);
    const lam = [
      napGlb('bo-hoa/bo-f-nhe').then(() => {
        const m = new T.Mesh(gopGlb('bo-hoa/bo-f-nhe'), new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.8 }));
        m.castShadow = true;
        dat(0, m);
      }),
      napGlb('ky-niem/ly_dua_hau').then(() => {
        const g = saoGlb('ky-niem/ly_dua_hau');
        g.scale.setScalar(1.35);
        dat(1, g);
      }),
      napGlb('ky-niem/cay_thong').then(() => {
        const g = saoGlb('ky-niem/cay_thong');
        g.traverse((o) => {
          if (!(o instanceof T.Mesh)) return;
          const m = o.material as T.MeshStandardMaterial;
          if (o.name.startsWith('den_day')) {
            this.den = m;
            m.emissive.set('#ffbe5c');
            m.emissiveIntensity = 0;
            o.castShadow = false;
          }
        });
        dat(2, g);
      }),
      napGlb('ky-niem/qua_cau').then(() => {
        const g = saoGlb('ky-niem/qua_cau');
        g.scale.setScalar(1.5);
        dat(5, g);
      }),
    ];
    await Promise.allSettled(lam);
    this.timLai();
  }
  /** Đồ trong nhà vừa dựng thêm: tìm lại chỗ đặt vật kỷ niệm. */
  timLai() {
    this.daN = -1;
    this.cu.clear();
  }
  /** Mặt trên của một món đồ ở đúng chỗ đang đứng, để đặt vật lên. */
  private mat(m: Mon3, x: number, z: number): ChoKN {
    const g = this.noi.nhomMon(m.i);
    const c = Math.cos(m.a),
      s = Math.sin(m.a),
      X = m.x + (x * c + z * s) * m.co,
      Z = m.z + (-x * s + z * c) * m.co,
      san = m.tang ? SAN2 : SAN;
    // đồ tới muộn hoặc tệp hình lỗi: vẫn phải có chỗ để ánh sao dẫn tới và nhặt được
    if (!g) return { x: X, y: san, z: Z, a: m.a, tang: m.tang ? 1 : 0, tam: true };
    g.updateMatrixWorld(true);
    // mặt nhỏ, mặt tròn thì chỗ định đặt có khi ra ngoài mép: lùi dần vào giữa món
    for (const k of [1, 0.7, 0.4, 0]) {
      const x2 = m.x + (X - m.x) * k,
        z2 = m.z + (Z - m.z) * k;
      this.tia.layers.enable(LOP_NGHI);
      this.tia.set(new T.Vector3(x2, san + 1.15, z2), new T.Vector3(0, -1, 0));
      const q = this.tia.intersectObject(g, true).find((e) => e.object.name !== 'bong-tho' && e.point.y > san + 0.12); // mặt đá, mặt sơn cũng tên 'bong' nên đừng lọc tên đó
      if (q) return { x: x2, y: q.point.y, z: z2, a: m.a, tang: m.tang ? 1 : 0 };
    }
    const [x3, z3] = this.noi.trong?.(X, Z, m.tang ? 1 : 0) ?? [X, Z];
    return { x: x3, y: san, z: z3, a: m.a, tang: m.tang ? 1 : 0, duoiSan: true };
  }
  private tim(i: number): ChoKN {
    const n = this.noi,
      ds = n.tt().nha3.mon,
      mon = (id: string, tang: number) => ds.find((m) => m.id === id && (m.tang ?? 0) === tang && !(tang && m.z < -2.75)),
      id = canhKyNiem[i].id,
      san = (x: number, z: number, tang: 0 | 1): ChoKN => {
        const [X, Z] = n.trong?.(x, z, tang) ?? [x, z];
        return { x: X, y: tang ? SAN2 : SAN, z: Z, a: 0, tang, duoiSan: true };
      };
    if (id === 'hoa') return { x: n.moi ? 0.72 : 2.2, y: n.hien, z: n.moi ? 3.84 : 3.2, a: 0.35, tang: 0 };
    if (id === 'ly') {
      const m = mon('ban-tra', 0);
      return m ? this.mat(m, 0.16, -0.2) : san(0, 1.2, 0);
    }
    if (id === 'thong') return { x: CAY_THONG.x, y: n.cao(CAY_THONG.x, CAY_THONG.z) - 0.02, z: CAY_THONG.z, a: 0.4, tang: 0 };
    if (id === 'anh') {
      const m = mon('tu-dau-giuong', 1);
      if (!m) return san(0, 1.0, 1);
      const c = this.mat(m, 0.02, 0.13);
      c.a += 1.42;
      return c;
    }
    if (id === 'dia') {
      const q = mon('may-hat', 0),
        ke = ds.filter((o) => o.id === 'tu-thap' && !o.tang).sort((a, b) => (q ? Math.hypot(a.x - q.x, a.z - q.z) - Math.hypot(b.x - q.x, b.z - q.z) : 0))[0];
      return ke ? this.mat(ke, q && (q.x - ke.x) * Math.cos(ke.a) - (q.z - ke.z) * Math.sin(ke.a) > 0.05 ? 0.32 : -0.3, 0.31) : san(1.6, -2.2, 0);
    }
    if (n.moi) return { x: 0.3, y: n.sanNoc + 0.357, z: 1.75, a: 0, tang: 2 };
    const m = mon('tu-thap', 1);
    return m ? this.mat(m, 0.3, 0) : san(-5.6, 0.6, 1);
  }
  /** Xếp lại vật theo tiến trình; gọi thưa vì có dò mặt bàn. */
  dat() {
    const n = this.xong;
    if (n === this.daN && !--this.dem) {
      const tren = this.cho.some((c) => c?.duoiSan);
      const k = JSON.stringify(
        this.noi
          .tt()
          .nha3.mon.filter((m) => tren || /^(ban-tra|tu-dau-giuong|may-hat|tu-thap)$/.test(m.id))
          .map((m) => [m.x, m.z, m.a, m.y, m.co, m.kieu]),
      );
      this.dem = 4;
      if (k !== this.khoa) {
        this.khoa = k;
        this.cu.clear();
      } else if (!this.cho.some((c) => c?.tam)) return;
    } else if (n === this.daN) return;
    this.daN = n;
    this.dem ||= 4;
    for (let i = 0; i < canhKyNiem.length; i++) {
      const con = i === n || (i < n && !/^(hoa|anh)$/.test(canhKyNiem[i].id));
      if (con && (this.cu.get(i)?.tam ?? true)) this.cu.set(i, this.tim(i));
      this.cho[i] = con ? this.cu.get(i)! : null;
      const v = this.vat[i],
        c = this.cho[i];
      if (v && c) {
        v.position.set(c.x, c.y, c.z);
        v.rotation.y = c.a;
      }
    }
  }
  /** Cảnh đang chờ, nếu đứng gần và cùng tầng. */
  gan(x: number, z: number, tang: number): number {
    const n = this.xong,
      c = this.cho[n];
    return c && this.vat[n] && c.tang === tang && Math.hypot(c.x - x, c.z - z) < (canhKyNiem[n].id === 'thong' ? 2 : 1.6) ? n : -1;
  }
  ganThu(x: number, z: number) {
    return Math.hypot(HOM_THU.x - x, HOM_THU.z - z) < 1.7;
  }
  noiDung(i: number) {
    const g = goiRieng()?.kyNiem?.[i],
      c = canhKyNiem[i];
    return { tieuDe: g?.tieuDe || c.ten, ngay: g?.ngay ?? '', loi: g?.loi || c.loi, anh: g?.anh };
  }
  giu(i: number) {
    const k = this.noi.tt().kyNiem;
    if (!k.includes(100 + i)) k.push(100 + i);
  }
  cho3(i: number) {
    return this.cho[i];
  }
  bungSang() {
    this.no2 = 1;
    if (canhKyNiem[this.xong]?.id === 'cau') this.lac = 1.6;
  }
  quang(toi: number): Quang[] {
    const c = this.cho[2];
    if (!c || this.xong < 3 || toi < 0.1) return [];
    return [
      [0, 1.9, 0, 1.1],
      [0.3, 0.8, 0.3, 0.7],
      [-0.35, 0.9, 0.1, 0.7],
      [0.05, 1.3, 0.3, 0.6],
    ].map(([x, y, z, r]) => ({ x: c.x + x, y: c.y + y, z: c.z + z, r: r * 1.35, mau: '#ffc277', k: 0.85 }));
  }
  cap(dt: number, t: number, o: { x: number; z: number; tang: number; trong: boolean; toi: number; may: T.Vector3 }) {
    const n = this.xong;
    this.vat.forEach((v, i) => {
      const c = this.cho[i];
      if (!v) return;
      v.visible =
        !!c &&
        (c.tang === o.tang || (c.tang === 2 && !o.trong)) &&
        (canhKyNiem[i].id === 'thong' || canhKyNiem[i].id === 'hoa' ? !o.trong : o.trong || c.tang === 2 || Math.hypot(o.x, o.z) < 6);
    });
    this.sang += ((n >= 3 ? 1 : 0) - this.sang) * Math.min(1, dt * 1.4);
    if (this.den) this.den.emissiveIntensity = this.sang * (1.1 + 3.2 * o.toi) * (0.9 + 0.1 * Math.sin(t * 3.1));
    if (this.lac > 0) {
      this.lac -= dt;
      const v = this.vat[5];
      if (v) v.rotation.z = this.lac > 0 ? Math.sin(t * 26) * 0.16 * Math.min(1, this.lac) : 0;
    }
    this.no2 = Math.max(0, this.no2 - dt / 1.3);
    if (this.phong) this.phong.visible = n >= canhKyNiem.length && !this.docThu && !o.trong && o.tang === 0;
    const thu = n >= canhKyNiem.length && !this.docThu,
      c = thu ? { x: HOM_THU.x, y: 1.1, z: HOM_THU.z, tang: 0 } : this.cho[n],
      cao = canhKyNiem[n]?.id === 'thong' ? 1.75 : thu ? 0.35 : 0.3;
    const v = !!c && c.tang === o.tang && (thu || canhKyNiem[n].id === 'thong' || canhKyNiem[n].id === 'hoa' ? !o.trong : o.trong || o.tang === 2);
    this.sao.visible = v;
    if (!v || !c) return;
    const b = 1 - Math.pow(1 - this.no2, 3),
      xa = Math.min(1.7, Math.max(1, o.may.distanceTo(this.sao.position) / 5));
    this.sao.position.set(c.x, c.y + cao, c.z);
    this.cot.scale.set(0.34 * xa + b * 0.9, 0.5 * xa + b * 1.1, 1);
    this.cot.material.opacity = 0.34 + 0.16 * Math.sin(t * 2.2) + b * 0.4;
    this.lapLanh.forEach((s, i) => {
      const p = (t * 0.32 + i / 6) % 1,
        a = i * 2.1 + t * 0.5,
        r = (0.13 + 0.05 * Math.sin(i * 5)) * (1 + b * 2.4);
      s.position.set(Math.cos(a) * r, -0.12 + p * 0.55 + b * 0.3, Math.sin(a) * r);
      const k = Math.sin(p * Math.PI) * (0.055 + 0.02 * (i % 3)) * xa * (1 + b);
      s.scale.setScalar(k);
      s.material.rotation = t * 0.4 + i;
    });
  }
  // ---------- Giấy tờ ----------
  the(i: number, moi: boolean, dong: () => void, hat: HTMLElement | string = ''): HTMLElement {
    const c = this.noiDung(i);
    // hộp và thư vẽ sẵn: tải trước lúc đang đọc thẻ
    void (i + 1 < canhKyNiem.length ? napHop() : Promise.all([napHop(), napThu()])).catch(() => {});
    return h(
      'div',
      { class: 'the the-kn', role: 'dialog', 'aria-label': c.tieuDe },
      h('div', { class: 'anh' }, ...(c.anh ? [h('img', { src: c.anh, alt: c.tieuDe })] : [hinhNho('tim'), 'Ảnh của hai đứa'])),
      h('div', { class: 'ten-tay' }, c.tieuDe),
      c.ngay ? h('div', { class: 'ngay' }, c.ngay) : '',
      h('div', { class: 'loi' }, c.loi),
      hat,
      h(
        'button',
        {
          type: 'button',
          class: 'nut-dai ' + (moi ? 'chinh' : 'phu'),
          onclick: () => {
            amThanh.phat('giay');
            dong();
          },
        },
        moi ? 'Cất vào hộp kỷ niệm' : 'Cất lại',
      ),
    );
  }
  /** Hộp kỷ niệm: những gì đã gặp, gợi ý cho cái tiếp theo, và lá thư. */
  hop(noi: { dong(): void; xem(i: number): void; thu(): void; /** Có gói riêng mà chưa mở khoá trên máy này. */ cau?: (() => void) | null }): HTMLElement {
    const n = this.xong,
      du = n >= canhKyNiem.length,
      nhan = h(
        'p',
        { class: 'goi-y-kn' },
        du ? (this.docThu ? 'Đủ sáu kỷ niệm rồi. Muốn xem lại lúc nào cũng được.' : 'Đủ sáu kỷ niệm rồi. Ngoài cổng, hòm thư vừa có thư.') : this.goiY(n),
      );
    return veHop(
      h(
        'div',
        { class: 'tam hop-kn', role: 'dialog', 'aria-label': 'Hộp kỷ niệm' },
        h('header', {}, h('h2', {}, 'Hộp kỷ niệm'), nut('dong', 'Đóng', noi.dong)),
        h(
          'div',
          { class: 'day-kn' },
          ...canhKyNiem.map((_, i) => {
            const co = i < n,
              b = h(
                'button',
                { type: 'button', class: 'o-kn' + (co ? ' co' : i === n ? ' cho' : ''), disabled: !co },
                h('i', {}, hinhNho(co ? 'tim' : i === n ? 'ngay' : 'dem')),
                h('span', {}, co ? this.noiDung(i).tieuDe : i === n ? 'Đang chờ' : 'Chưa tới'),
              );
            if (co)
              b.addEventListener('click', () => {
                amThanh.phat('giay');
                noi.xem(i);
              });
            return b;
          }),
        ),
        h(
          'div',
          { class: 'duoi-kn' },
          nhan,
          du && this.docThu
            ? h(
                'button',
                {
                  type: 'button',
                  class: 'nut-dai chinh',
                  onclick: () => {
                    amThanh.phat('giay');
                    noi.thu();
                  },
                },
                'Đọc lại lá thư',
              )
            : '',
          noi.cau ? h('button', { type: 'button', class: 'nut-dai phu cau-kn', onclick: noi.cau }, 'Nhập câu mật khẩu để thấy ảnh và lời') : '',
        ),
      ),
    );
  }
  thu(dong: () => void): HTMLElement {
    const g = goiRieng(),
      ds = g?.thu?.length ? g.thu : thuTam,
      k = this.noi.tt().kyNiem;
    if (!k.includes(200)) k.push(200);
    return veThu(
      h(
        'div',
        { class: 'la-thu', role: 'dialog', 'aria-label': 'Lá thư' },
        h(
          'div',
          { class: 'giay-thu' },
          ...(g?.nguoiNhan ? [h('p', { class: 'ten-tay' }, `Gửi ${g.nguoiNhan},`)] : []),
          ...ds.map((s, i) => h('p', { style: `animation-delay:${0.6 + i * 1.5}s` }, s)),
          ...(g?.nguoiGui ? [h('p', { class: 'ky-ten', style: `animation-delay:${0.6 + ds.length * 1.5}s` }, g.nguoiGui)] : []),
          h(
            'button',
            {
              type: 'button',
              class: 'nut-dai phu',
              style: `animation-delay:${1.2 + ds.length * 1.5}s`,
              onclick: () => {
                amThanh.phat('giay');
                dong();
              },
            },
            'Gấp thư lại',
          ),
        ),
      ),
    );
  }
}
/** Dòng hạt hoa hiếm trên thẻ kỷ niệm. */
export const dongHat = (ten: string, hinh: HTMLElement) =>
  h('div', { class: 'kn-hat' }, h('span', {}, hinh), h('p', {}, h('b', {}, `Tặng một hạt ${ten}`), 'Gieo ở luống hoa ngoài vườn'));
/** Hỏi câu mật khẩu của hai đứa trước khi mở phong bì; để sau cũng được, game vẫn chạy với chữ tạm. */
export function hoiCau(goiY: string, xong: () => void): HTMLElement {
  const o = h('input', {
      type: 'text',
      autocomplete: 'off',
      autocapitalize: 'off',
      spellcheck: 'false',
      'aria-label': 'Câu mật khẩu',
      placeholder: 'Gõ ở đây',
    }),
    sai = h('p', { class: 'sai', role: 'status' });
  const f = h(
    'form',
    { class: 'the hoi-cau' },
    h('div', { class: 'ten-tay' }, 'Có một phong bì gửi riêng cho bạn'),
    h('p', {}, goiY || 'Câu mà chỉ hai đứa biết là gì nhỉ?'),
    o,
    sai,
    h('button', { type: 'submit', class: 'nut-dai chinh' }, 'Mở phong bì'),
    h('button', { type: 'button', class: 'nut-dai phu', onclick: xong }, 'Để sau'),
  );
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    amThanh.bat();
    sai.textContent = 'Đang mở...';
    void moGoi(o.value).then((g) => {
      if (g) {
        amThanh.phat('no');
        xong();
      } else sai.textContent = 'Chưa đúng rồi, thử lại nhé';
    });
  });
  return h('div', { class: 'phu-mo giua mo-dau-nen' }, f);
}
