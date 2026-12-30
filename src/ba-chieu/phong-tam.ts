// Phòng tắm sau phòng ngủ (tầng trên, chỉ ở nhà hiện đại): khối nhà nhô ra phía bắc trên hai cột, đồ tạm, va chạm.
// Tường, sàn, trần của phòng do `nha.ts` dựng như mọi phòng khác; ở đây chỉ có phần riêng.
import * as T from 'three';
import { Khoi } from './khoi';
import { gomBong } from './nhe';
import type { NhaMoi } from './nha-moi';
import type { Vat } from './do-dat';
import { CUA_TAM, moiPhong } from '../du-lieu/nha-3d';

const DAY = 0.17,
  SAN2 = 3.12,
  CAO = 2.72,
  RZ = 2.6,
  RX = 3.2;
const KEM = '#fffaf0',
  TUONG = '#fbefdf',
  GO = '#d9b487';

/** Khung gỗ trắng lót hết bề dày hai lớp tường ở cửa sang phòng tắm; gắn vào tường bắc phòng ngủ để ẩn hiện cùng. */
export function khungCuaTam(cha: T.Group, hinh: T.Shape) {
  const k = new Khoi();
  k.tam(hinh, 0.2, { at: [CUA_TAM.x, 0, -DAY * 2 - 0.015], mau: KEM, vat: 0.004 });
  const g = k.ra();
  g.name = 'khung-cua-tam';
  cha.add(g);
}

export class PhongTam {
  readonly nhom = new T.Group();
  /** Vỏ nhìn từ ngoài vườn và sân thượng: tường, mái bằng, cột đỡ. */
  private vo = new T.Group();
  /** Đồ tạm trong phòng. */
  private do = new T.Group();
  /** Hai cột đỡ dưới đất. */
  readonly vatDuoi: Vat[];
  private vatTren: Vat[];
  /** Ánh đèn sau gương, tạm. */
  readonly den: { p: T.Vector3; mau: string; luc: number; xa: number; deu?: boolean }[] = [{ p: new T.Vector3(-2.2, SAN2 + 1.9, -3.9), mau: '#ffd9a4', luc: 3.6, xa: 5 }];
  private p = moiPhong.find((q) => q.id === 'tam')!;
  constructor(nha: NhaMoi) {
    const { x0, x1, z0, z1 } = this.p,
      cx = (x0 + x1) / 2;
    this.nhom.name = 'phong-tam';
    this.nhom.add(this.vo, this.do);
    nha.bo('tang2_tuong_bac_ngu');
    this.vatDuoi = [x0 + 0.1, x1 - 0.1].map((x) => ({ x, z: z0 + 0.1, w: 0, d: 0, a: 0, r: 0.12 }));
    {
      const k = new Khoi(),
        X0 = x0 - DAY,
        X1 = x1 + DAY,
        Z0 = z0 - DAY,
        W = X1 - X0,
        y0 = SAN2 - 0.19,
        y1 = SAN2 + CAO + 0.02,
        H = y1 - y0,
        ym = (y0 + y1) / 2,
        D = -RZ - DAY - Z0,
        zc = Z0 + D / 2;
      const kinh = (x: number, y: number, z: number, w: number, h: number) => {
        k.hop(w + 0.14, h + 0.14, 0.05, { at: [x, y, z], mau: GO, vl: 'go', bo: 0.012 });
        k.hop(w, h, 0.02, { at: [x, y, z - 0.022], mau: '#e9dcc6', vl: 'bong', bo: 0.004 });
        k.hop(0.03, h, 0.03, { at: [x, y, z - 0.026], mau: GO, vl: 'go', bo: 0.008 });
      };
      // tường bắc phòng ngủ, phần không bị phòng tắm che, có cửa sổ phía đông
      k.hop(RX * 2 + DAY * 2, CAO + 0.02, 0.05, { at: [0, SAN2 + CAO / 2, -RZ - DAY + 0.02], mau: TUONG, vl: 'vua', bo: 0.004 });
      kinh(1.9, SAN2 + 1.55, -RZ - DAY - 0.01, 0.95, 1.3);
      // khối phòng tắm
      k.hop(W, H, 0.06, { at: [cx, ym, Z0 + 0.03], mau: TUONG, vl: 'vua', bo: 0.01 });
      for (const x of [X0 + 0.03, X1 - 0.03]) k.hop(0.06, H, D, { at: [x, ym, zc], mau: TUONG, vl: 'vua', bo: 0.01 });
      kinh(cx + 0.3, SAN2 + 1.12 + 0.525, Z0 - 0.01, 1.5, 1.05);
      k.hop(W - 0.02, 0.08, D, { at: [cx, y0 + 0.04, zc], mau: GO, vl: 'go', bo: 0.01 });
      // mái bằng có gờ, thấp hơn mép sân thượng
      k.hop(W + 0.24, 0.16, D + 0.14, { at: [cx, y1 + 0.08, zc - 0.05], mau: KEM, vl: 'vua', bo: 0.025 });
      k.hop(W + 0.1, 0.03, D, { at: [cx, y1 + 0.165, zc - 0.05], mau: '#cdbda8', vl: 'vua', bo: 0.01 });
      for (const v of this.vatDuoi) {
        k.tru(0.07, y0, { at: [v.x, 0, v.z], mau: GO, vl: 'go', seg: 20 });
        k.tru(0.13, 0.08, { at: [v.x, 0, v.z], mau: '#d8c3ac', vl: 'vua', seg: 24 });
      }
      const g = k.ra();
      gomBong(g, 0.05);
      this.vo.add(g);
    }
    {
      // đồ tạm: bồn nằm dưới cửa sổ, kệ chậu rửa và gương tròn ở tường tây, bồn cầu ở tường đông
      const k = new Khoi(),
        s = SAN2;
      k.nhom({ at: [cx + 0.3, s, z0 + 0.52] }, () => {
        k.hop(1.7, 0.56, 0.8, { at: [0, 0.3, 0], mau: '#fffdf8', vl: 'bong', bo: 0.2, seg: 6 });
        k.hop(1.46, 0.03, 0.56, { at: [0, 0.575, 0], mau: '#d9ecec', vl: 'bong', bo: 0.014 });
      });
      k.nhom({ at: [x0 + 0.27, s, z0 + 1.35] }, () => {
        k.hop(0.52, 0.34, 1.3, { at: [0, 0.62, 0], mau: GO, vl: 'go', bo: 0.03 });
        k.hop(0.54, 0.04, 1.34, { at: [0, 0.81, 0], mau: '#fffaf2', vl: 'bong', bo: 0.014 });
        k.hop(0.36, 0.12, 0.52, { at: [0.02, 0.88, 0], mau: '#ffffff', vl: 'bong', bo: 0.05, seg: 4 });
        k.tru(0.36, 0.03, { at: [-0.262, 1.55, 0], xoay: [0, 0, -Math.PI / 2], mau: GO, vl: 'go', seg: 40 });
        k.tru(0.33, 0.034, { at: [-0.262, 1.55, 0], xoay: [0, 0, -Math.PI / 2], mau: '#e4f0ee', vl: 'bong', seg: 40 });
      });
      const g = k.ra();
      gomBong(g, 0.04);
      this.do.add(g);
    }
    this.vatTren = [
      { x: cx + 0.3, z: z0 + 0.52, w: 1.7, d: 0.8, a: 0 },
      { x: x0 + 0.27, z: z0 + 1.35, w: 0.54, d: 1.34, a: 0 },
    ];
    void z1;
  }
  /** Tường bắc tầng trên nay chừa một cửa, thêm ba tường của phòng tắm. `hop` ghi vào danh sách va chạm tầng trên. */
  vaCham(hop: (x0: number, z0: number, x1: number, z1: number) => void, tay: number, dong: number) {
    const { x0, x1, z0, z1 } = this.p,
      { x, w } = CUA_TAM;
    hop(tay, z1, x - w / 2, -RZ);
    hop(x + w / 2, z1, dong, -RZ);
    hop(x0 - DAY, z0 - DAY, x1 + DAY, z0);
    hop(x0 - DAY, z0, x0, z1);
    hop(x1, z0, x1 + DAY, z1);
    for (const v of this.vatTren) hop(v.x - v.w / 2, v.z - v.d / 2, v.x + v.w / 2, v.z + v.d / 2);
  }
  /** Máy quay ngoài vườn không chui vào khối phòng tắm. */
  che(x: number, y: number, z: number) {
    const { x0, x1, z0 } = this.p;
    return x > x0 - 0.35 && x < x1 + 0.35 && z > z0 - 0.35 && z < -2.6 && y > 2.75 && y < 6.2;
  }
  hien(ngoai: boolean, tang: number, che: boolean) {
    this.vo.visible = ngoai;
    this.do.visible = !ngoai && !!tang && !che;
  }
}
