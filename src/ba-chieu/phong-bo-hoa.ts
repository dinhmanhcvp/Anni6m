// Phòng hoa 3D: hai kệ lớn giữ các bó đã tặng, bó đặc biệt trên bệ giữa phòng, một lọ trống chờ bó kế tiếp.
import { goiRieng } from '../rieng';
import * as T from 'three';
import { gomBong } from './nhe';
import { boHoa3, type BoHoa3 } from '../du-lieu/phong-hoa';
import { h, nut } from '../giao-dien/chung';
import { amThanh } from '../am-thanh';
import { gopGlb, napGlb, saoGlb } from './kho-glb';
import { SAN } from './nha';
import type { Vat } from './do-dat';

const KE: [number, number][] = [
    [4.75, -2.32],
    [7.13, -2.32],
  ],
  TANG = [1.42, 0.76, 0.1],
  BE = { x: 5.94, z: -0.72 };
export interface Cho {
  bo: BoHoa3 | null;
  x: number;
  y: number;
  z: number;
}
export class PhongBoHoa {
  readonly nhom = new T.Group();
  readonly vat: Vat[] = [...KE.map(([x, z]) => ({ x, z, w: 2.02, d: 0.56, a: 0 })), { x: BE.x, z: BE.z, w: 0, d: 0, a: 0, r: 0.42 }];
  readonly cho: Cho[] = [];
  private hinh: (T.Group | null)[] = [];
  private xongNhe: Promise<void> | null = null;
  private tay: T.Mesh[] = [];
  ngam = -1;
  goc = 0;
  private dich = 0;
  readonly tam = new T.Vector3();
  private vl = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.72 });
  private an = new T.MeshBasicMaterial({ visible: false });
  constructor() {
    this.nhom.name = 'phong-hoa';
    const ds: (BoHoa3 | null)[] = [...boHoa3.filter((b) => !b.giua), null],
      o: [number, number, number][] = [];
    KE.forEach(([x, z]) => {
      for (const [t, n] of [
        [0, 2],
        [1, 3],
        [2, 2],
      ] as const)
        for (let i = 0; i < n; i++) o.push([x + (i - (n - 1) / 2) * (n === 3 ? 0.61 : 0.8), SAN + TANG[t] * 1.0 - 0.01, z + 0.06]);
    });
    ds.forEach((bo, i) => this.cho.push({ bo, x: o[i][0], y: o[i][1], z: o[i][2] }));
    this.cho.push({ bo: boHoa3.find((b) => b.giua)!, x: BE.x, y: SAN + 0.45, z: BE.z });
    this.cho.forEach((c, i) => {
      const m = new T.Mesh(new T.BoxGeometry(c.bo ? 0.52 : 0.24, 0.62, 0.46), this.an);
      m.position.set(c.x, c.y + 0.31, c.z);
      m.userData.cho = i;
      this.tay.push(m);
      this.nhom.add(m);
      this.hinh.push(null);
    });
  }
  /** Nạp kệ và các bó bản nhẹ; gọi khi máy rảnh hoặc lúc sắp vào phòng. */
  /** Cách làm từng mẩu việc; lúc đang chơi thì đổi thành việc nền để rải ra nhiều khung. */
  lam: <R>(f: () => R) => Promise<R> = async (f) => f();
  nap(): Promise<void> {
    return (this.xongNhe ??= (async () => {
      await Promise.all(['do/ke_hoa', 'do/be_trung_bay', 'do/lo_trong', 'do/the_loi_nhan'].map(napGlb));
      for (const [x, z] of KE) {
        const g = saoGlb('do/ke_hoa');
        g.position.set(x, SAN, z);
        this.nhom.add(g);
      }
      const b = saoGlb('do/be_trung_bay');
      b.scale.set(1.12, 1.3, 1.12);
      b.position.set(BE.x, SAN, BE.z);
      this.nhom.add(b);
      /* gộp lưới từng bó một, nghỉ giữa hai bó để khung hình không bị chặn */ for (const [i, c] of this.cho.entries()) {
        await new Promise((r) => setTimeout(r, 24));
        const g = new T.Group();
        g.position.set(c.x, c.y, c.z);
        if (c.bo) {
          await napGlb(`bo-hoa/bo-${c.bo.ma}-nhe`);
          const ma = c.bo.ma,
            m = await this.lam(() => new T.Mesh(gopGlb(`bo-hoa/bo-${ma}-nhe`), this.vl));
          m.castShadow = m.receiveShadow = true;
          m.name = 'nhe';
          g.add(m);
          g.scale.setScalar(c.bo.giua ? 1.18 : c.bo.ma === 'l' ? 0.8 : 0.9);
          const the = saoGlb('do/the_loi_nhan');
          the.position.set(c.x + (c.bo.giua ? 0.3 : 0.19), c.y + 0.01, c.z + (c.bo.giua ? 0.3 : 0.14));
          the.rotation.y = -0.25;
          if (!c.bo.giua) this.nhom.add(the);
        } else {
          g.add(saoGlb('do/lo_trong'));
          g.scale.setScalar(1.5);
        }
        this.hinh[i] = g;
        this.nhom.add(g);
      }
      for (const c of [...this.nhom.children])
        if (!c.userData.bongRieng) {
          c.userData.bongRieng = true;
          await this.lam(() => gomBong(c, 0.03));
        }
    })());
  }
  cham(tia: T.Raycaster): number {
    const c = tia.intersectObjects(this.tay, false)[0];
    return c ? c.object.userData.cho : -1;
  }
  gan(x: number, z: number): number {
    const b = this.cho.length - 1;
    if (Math.hypot(x - BE.x, z - BE.z) < 1.05) return b;
    if (z > -1.35 || z < -2.6) return -1;
    let r = -1,
      g = 0.75;
    this.cho.forEach((c, i) => {
      if (i === b) return;
      const d = Math.abs(c.x - x) + Math.abs(c.y - 1) * 0.1;
      if (d < g) {
        g = d;
        r = i;
      }
    });
    return r;
  }
  xoay(dx: number) {
    this.dich += dx * 0.012;
  }
  async xem(i: number) {
    this.thoi();
    this.ngam = i;
    const c = this.cho[i];
    this.dich = this.goc = 0;
    this.tam.set(c.x, c.y + (c.bo ? (c.bo.giua ? 0.4 : 0.32) : 0.16), c.z);
    if (!c.bo) return;
    const g = this.hinh[i];
    if (!g) return;
    const t = `bo-hoa/bo-${c.bo.ma}`;
    try {
      await napGlb(t);
      if (!g.getObjectByName('day')) {
        const m = new T.Mesh(gopGlb(t), this.vl);
        m.castShadow = m.receiveShadow = true;
        m.name = 'day';
        g.add(m);
      }
      if (this.ngam === i) this.doi(g, true);
    } catch {
      /* giữ bản nhẹ */
    }
  }
  private doi(g: T.Group, day: boolean) {
    const a = g.getObjectByName('nhe'),
      b = g.getObjectByName('day');
    if (b) b.visible = day;
    if (a) a.visible = !day || !b;
  }
  thoi() {
    if (this.ngam < 0) return;
    const g = this.hinh[this.ngam],
      b = this.ngam === this.cho.length - 1;
    if (g) {
      if (!b) this.doi(g, false);
      g.rotation.y = 0;
    }
    this.ngam = -1;
  }
  cap(dt: number, t: number, ganBe: boolean) {
    if (this.ngam >= 0) {
      this.goc += (this.dich - this.goc) * Math.min(1, dt * 8);
      const g = this.hinh[this.ngam];
      if (g) g.rotation.y = this.goc + Math.sin(t * 0.6) * 0.1;
    }
    void ganBe;
  }
  the(i: number, noi: { dong(): void; chon(i: number): void }): HTMLElement {
    const c = this.cho[i],
      rieng = c.bo ? goiRieng()?.hoa?.[c.bo.ma] : undefined,
      ngay = rieng?.ngay || c.bo?.ngay,
      thu = [...boHoa3.map((b) => this.cho.findIndex((q) => q.bo === b)), this.cho.findIndex((q) => !q.bo)],
      k = thu.indexOf(i),
      n = thu.length,
      toi = (d: number) => {
        amThanh.phat('giay');
        noi.chon(thu[(k + d + n) % n]);
      };
    return h(
      'section',
      { class: 'khay3 the-bo', role: 'dialog', 'aria-label': c.bo?.ten ?? 'Lọ hoa trống' },
      h('header', {}, h('span', { class: 'ten-tay' }, c.bo?.ten ?? 'Chỗ cho bó tiếp theo'), nut('xong', 'Đóng', noi.dong, 'chinh')),
      h(
        'div',
        { class: 'khay3-than' },
        ngay ? h('p', { class: 'ngay-bo' }, ngay) : '',
        h('p', { class: 'loi-bo' }, (rieng?.loi || c.bo?.loi) ?? 'Lọ này đang đợi một bó hoa mới.'),
        h(
          'div',
          { class: 'hang-nut' },
          h('button', { type: 'button', class: 'nut-dai phu', onclick: () => toi(-1) }, 'Bó trước'),
          h('span', { class: 'dem-hoa' }, c.bo ? `Bó thứ ${k + 1} trên ${boHoa3.length}` : ''),
          h('button', { type: 'button', class: 'nut-dai phu', onclick: () => toi(1) }, 'Bó sau'),
        ),
      ),
    );
  }
}
