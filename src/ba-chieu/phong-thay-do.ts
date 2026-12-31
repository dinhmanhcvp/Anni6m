// Phòng thay đồ váy cưới: bục tròn giữa phòng có đèn quanh, vòng đèn treo, ba gương vòm soi được, giá treo áo, chỗ trang điểm.
// Váy trên giá và váy mặc trên người dùng chung một bộ lưới (tệp vay-cuoi.glb), mỗi phần một lưới nên phối tự do.
import * as T from 'three';
import { LOP_GUONG } from './nhe';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { BUC_CUOI, CHAN_CUOI, HOA_CUOI, KHAN_CUOI, MAU_CUOI, TAY_CUOI, THAN_CUOI, type PhanCuoi } from '../du-lieu/vay-cuoi';
import type { BoCuoi } from '../luu';
import { amThanh } from '../am-thanh';
import { cacTab, h, hangMau, nut } from '../giao-dien/chung';
import { Khoi, matCong, tron, type V3 } from './khoi';
import { hoaHong, hoaNho } from './do';
import { coKhach, dungMon, napKhach, type Vat } from './do-dat';
import { SAN2 } from './nha';
import { phanCuoi } from './phan-cuoi';
import { coGlb, saoGlb } from './kho-glb';
import type { Quang } from './quang';
import { nhuomDang, TEP_THAY, TEP_THAY_KEM } from './kieu-do';
import type { NguoiMoi } from './nguoi-glb';

/** Tâm bục trong toạ độ nhà, và độ cao mặt bục so với sàn. */
export const TAM = { x: 5.94, z: -0.4 };
export const caoBuc = (x: number, z: number) => {
  const d = Math.hypot(x - TAM.x, z - TAM.z);
  return d < 0.7 ? BUC : d < 0.97 ? 0.135 : 0;
};
const nua = Math.PI / 2,
  VANG = '#e6b45c',
  SANG = '#fff2cf',
  BUC = 0.26;
/** Đường viền gương vòm: từ chân trái vòng lên rồi xuống chân phải. */
const vomGuong = (w: number, cao: number, n = 22): V3[] => {
  const r = w / 2,
    ds: V3[] = [
      [-r, 0, 0],
      [-r, (cao - r) * 0.33, 0],
      [-r, (cao - r) * 0.66, 0],
    ];
  for (let i = 0; i <= n; i++) {
    const a = Math.PI - (i / n) * Math.PI;
    ds.push([Math.cos(a) * r, cao - r + Math.sin(a) * r, 0]);
  }
  ds.push([r, (cao - r) * 0.66, 0], [r, (cao - r) * 0.33, 0], [r, 0, 0]);
  return ds;
};
const GUONG: [number, number, number][] = [
  [-1.06, 0.78, 1.74],
  [0, 0.98, 2.16],
  [1.06, 0.78, 1.74],
];

export class PhongThayDo {
  readonly nhom = new T.Group();
  private vatCu: Vat[];
  private vatKem: Vat[];
  get vat() {
    return this.kem ? this.vatKem : this.vatCu;
  }
  readonly tam = new T.Vector3(TAM.x, SAN2 + BUC + 0.62, TAM.z);
  /** Giá treo váy: hình nhân và các phần váy đứng yên. */
  readonly gia = new T.Group();
  private phan = new Map<string, T.Object3D>();
  private guong: Reflector | null = null;
  private guongMo: T.Mesh;
  private bongDen: [number, number, number, number][] = [];
  private coVay = false;
  private xoayDich = 0;
  constructor(ve: T.WebGLRenderer, anKhiSoi: () => () => void) {
    const g = this.nhom;
    g.name = 'phong-thay-do';
    g.position.set(TAM.x, SAN2, TAM.z);
    g.visible = false;
    const k = new Khoi(),
      b = (x: number, y: number, z: number, r = 0.021, quang = 0) => {
        k.cau(r, { at: [x, y, z], mau: SANG, vl: 'den', seg: 8 });
        if (quang) this.bongDen.push([x, y, z, quang]);
      };
    // thảm tròn, bục hai bậc bọc satin, dải sáng dưới mép
    k.tien(
      [
        [0, 0],
        [1.34, 0],
        [1.36, 0.006],
        [1.34, 0.012],
        [0, 0.013],
      ],
      { mau: '#f0b6ae', vl: 'len', seg: 56 },
    );
    k.tien(
      [
        [0, 0],
        [1.24, 0],
        [1.24, 0.004],
        [0, 0.004],
      ],
      { at: [0, 0.012, 0], mau: '#fdeee0', vl: 'len', seg: 56 },
    );
    {
      const k = new Khoi(),
        b = (x: number, y: number, z: number, r = 0.021, quang = 0) => {
          k.cau(r, { at: [x, y, z], mau: SANG, vl: 'den', seg: 8 });
          if (quang) this.bongDen.push([x, y, z, quang]);
        };
      for (const [r, y0, y1, n] of [
        [0.94, 0.012, 0.135, 30],
        [0.68, 0.135, BUC, 22],
      ] as const) {
        k.tien(
          [
            [r - 0.012, y0],
            [r - 0.012, y0 + 0.02],
            [r, y0 + 0.024],
            [r, y1 - 0.033],
          ],
          { mau: '#f3b79a', mauTren: '#f7d3c0', vl: 'den', seg: 64 },
        );
        k.tien(
          [
            [r, y1 - 0.035],
            [r + 0.018, y1 - 0.03],
            [r + 0.022, y1 - 0.015],
            [r + 0.012, y1],
            [0, y1],
          ],
          { mau: '#f9ddd2', vl: 'vai', seg: 64 },
        );
        k.tien(
          [
            [r + 0.002, y0 + 0.006],
            [r + 0.004, y0 + 0.018],
          ],
          { mau: '#ffe3a6', vl: 'den', seg: 64 },
        );
        k.tien(
          [
            [r + 0.019, y1 - 0.034],
            [r + 0.027, y1 - 0.022],
            [r + 0.019, y1 - 0.01],
          ],
          { mau: VANG, vl: 'kim', seg: 64 },
        );
        for (let i = 0; i < n; i++) {
          const a = ((i + 0.5) / n) * Math.PI * 2;
          b(Math.cos(a) * (r + 0.012), y0 + 0.062, Math.sin(a) * (r + 0.012), 0.019, i % 2 ? 0 : 0.13);
        }
      }
      this.bucTron = k.ra();
      g.add(this.bucTron);
    }
    // vòng đèn hai tầng treo trên váy
    for (const [r, y, n] of [
      [0.6, 2.26, 22],
      [0.34, 2.5, 13],
    ] as const) {
      const v: V3[] = [];
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        v.push([Math.cos(a) * r, y, Math.sin(a) * r]);
      }
      k.ong(v, 0.013, { mau: VANG, vl: 'kim', kin: true, doan: 72, seg: 8 });
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2,
          x = Math.cos(a) * r,
          z = Math.sin(a) * r;
        b(x, y - 0.035, z, 0.024, i % 2 ? 0 : 0.17);
        for (let j = 0; j < 3 + (i % 2); j++)
          k.cau(0.0075 - j * 0.001, { at: [Math.cos(a + 0.14) * r, y - 0.03 - j * 0.026, Math.sin(a + 0.14) * r], mau: '#fff6e6', vl: 'bong', seg: 6 });
      }
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + 0.4;
        k.ong(
          [
            [Math.cos(a) * r, y, Math.sin(a) * r],
            [Math.cos(a) * r * 0.5, (y + 2.7) / 2 + 0.04, Math.sin(a) * r * 0.5],
            [0, 2.7, 0],
          ],
          0.0035,
          { mau: VANG, vl: 'kim', seg: 5 },
        );
      }
    }
    k.tien(
      [
        [0, 0],
        [0.02, 0],
        [0.07, 0.04],
        [0.075, 0.05],
        [0, 0.055],
      ],
      { at: [0, 2.665, 0], mau: VANG, vl: 'kim' },
    );
    // ba gương vòm viền bóng đèn
    const kinh: T.BufferGeometry[] = [];
    for (const [x, w, cao] of GUONG) {
      const ds = vomGuong(w, cao);
      k.nhom({ at: [x, 0.1, -2.125] }, () => {
        k.ong(ds, 0.024, { mau: VANG, vl: 'kim', doan: 64, seg: 8 });
        k.ong(
          [
            [-w / 2 - 0.02, 0, 0],
            [w / 2 + 0.02, 0, 0],
          ],
          0.026,
          { mau: VANG, vl: 'kim', seg: 8 },
        );
        for (const s of [-1, 1]) k.cau(0.036, { at: [(s * w) / 2, 0, 0], mau: VANG, vl: 'kim', seg: 12 });
      });
      const c = new T.CatmullRomCurve3(ds.map((d) => new T.Vector3(...d))),
        n = Math.round(c.getLength() / 0.135);
      for (let i = 1; i < n; i++) {
        const p = c.getPointAt(i / n);
        b(x + p.x, 0.1 + p.y, -2.098, 0.02, i % 2 ? 0 : 0.12);
      }
      const s = new T.Shape(ds.map((d) => new T.Vector2(d[0], d[1]))),
        q = new T.ShapeGeometry(s);
      q.translate(x, 0.1, 0);
      kinh.push(q);
    }
    // rèm nhung hai bên, thanh treo
    k.ong(
      [
        [-2.3, 2.5, -2.08],
        [2.3, 2.5, -2.08],
      ],
      0.016,
      { mau: VANG, vl: 'kim', seg: 8 },
    );
    for (const s of [-1, 1]) {
      k.cau(0.032, { at: [s * 2.3, 2.5, -2.08], mau: VANG, vl: 'kim', seg: 12 });
      k.them(
        matCong(
          (u, v) => {
            const that = Math.exp(-(((v - 0.42) / 0.16) ** 2)),
              rong = T.MathUtils.lerp(0.66, 0.3, that) * (v < 0.42 ? 1 : T.MathUtils.lerp(1, 0.9, v)),
              x = (u - 0.5) * rong + s * (that * 0.13),
              y = 2.48 - (1 - v) * 2.46;
            return [s * 1.88 + x, y, -2.07 + Math.sin(u * 44) * 0.034 * (1 - that * 0.45) + 0.02 * that];
          },
          72,
          26,
        ),
        { mau: '#e39b96', mauTren: '#f0b7ae', vl: 'rem' },
      );
      k.ong(
        [
          [s * 2.01 - 0.17, 1.06, -2.05],
          [s * 2.01, 1.0, -1.985],
          [s * 2.01 + 0.17, 1.06, -2.05],
        ],
        0.017,
        { mau: '#fbe6cf', vl: 'vai', seg: 8, dep: 0.5 },
      );
      hoaHong(k, 0.042, '#fff0e6', { at: [s * 2.01, 1.0, -1.96], xoay: [nua, 0, 0] });
    }
    // giá treo áo bên trái
    k.nhom({ at: [-2.0, 0, -1.22], xoay: [0, nua, 0] }, () => {
      for (const s of [-1, 1]) {
        k.ong(
          [
            [s * 0.62, 0.05, 0],
            [s * 0.62, 1.62, 0],
          ],
          0.014,
          { mau: VANG, vl: 'kim', seg: 8 },
        );
        k.ong(
          [
            [s * 0.62, 0.045, -0.2],
            [s * 0.62, 0.045, 0.2],
          ],
          0.014,
          { mau: VANG, vl: 'kim', seg: 8 },
        );
        for (const z of [-0.2, 0.2]) k.cau(0.022, { at: [s * 0.62, 0.024, z], mau: '#7a4f3a', vl: 'bong', seg: 10 });
        k.cau(0.022, { at: [s * 0.62, 1.64, 0], mau: VANG, vl: 'kim', seg: 10 });
      }
      k.ong(
        [
          [-0.62, 1.6, 0],
          [0.62, 1.6, 0],
        ],
        0.013,
        { mau: VANG, vl: 'kim', seg: 8 },
      );
      k.hop(1.2, 0.02, 0.36, { at: [0, 0.16, 0], mau: '#fbead6', vl: 'go', bo: 0.008 });
      for (const [x, m, no] of [
        [-0.4, '#fbe3dc', '#d98a86'],
        [0, '#fffaf0', '#e2ad55'],
        [0.38, '#e9b0aa', '#fffaf0'],
      ] as const) {
        k.hop(0.32, 0.17, 0.25, { at: [x, 0.256, 0], mau: m, bo: 0.012 });
        k.hop(0.335, 0.05, 0.265, { at: [x, 0.335, 0], mau: tron(m, '#fff', 0.3), bo: 0.012 });
        k.hop(0.03, 0.2, 0.268, { at: [x, 0.264, 0], mau: no, vl: 'vai', bo: 0.004 });
        hoaNho(k, 0.034, no, { at: [x, 0.366, 0] });
      }
      (
        [
          [-0.46, '#3b2f3a', 0.82, 0.17, 0],
          [-0.27, '#fff6ee', 0.62, 0.2, 1],
          [-0.08, '#e58f95', 0.6, 0.21, 1],
          [0.11, '#2f2833', 0.56, 0.2, 2],
          [0.3, '#f3dfae', 0.6, 0.18, 0],
          [0.47, '#cfdcea', 0.66, 0.19, 1],
        ] as const
      ).forEach(([x, m, dai, no, kieu], i) =>
        k.nhom({ at: [x, 1.6, 0], xoay: [0, i % 2 ? 0.07 : -0.06, 0] }, () => {
          k.ong(
            [
              [0, 0.02, 0],
              [0.014, 0.032, 0],
              [0, 0.044, 0],
              [0, -0.01, 0],
              [0, -0.045, 0],
            ],
            0.0035,
            { mau: VANG, vl: 'kim', seg: 5 },
          );
          k.ong(
            [
              [0, -0.085, -0.15],
              [0, -0.045, 0],
              [0, -0.085, 0.15],
            ],
            0.008,
            { mau: '#c9925f', vl: 'go', seg: 6 },
          );
          const eo = 0.33,
            R = (v: number) => {
              const y = v * dai;
              return y < eo
                ? T.MathUtils.lerp(0.142, 0.1, T.MathUtils.smoothstep(y, 0.02, eo))
                : T.MathUtils.lerp(0.1, no, Math.pow((y - eo) / (dai - eo), 0.8));
            };
          k.them(
            matCong(
              (u, v) => {
                const a = u * Math.PI * 2,
                  r = R(v),
                  y = v * dai,
                  gon = y > eo ? 1 + 0.1 * Math.sin(a * 11 + i) * ((y - eo) / (dai - eo)) : 1;
                return [Math.cos(a) * r * 0.34 * gon, -0.075 - y - (v < 0.06 ? 0 : 0), Math.sin(a) * r * gon];
              },
              66,
              18,
              true,
            ),
            { mau: m, vl: 'rem' },
          );
          k.ong(
            Array.from({ length: 14 }, (_, j): V3 => {
              const a = (j / 14) * Math.PI * 2;
              return [Math.cos(a) * 0.036, -0.075 - eo, Math.sin(a) * 0.104];
            }),
            0.009,
            { mau: tron(m, kieu === 1 ? '#d98a86' : '#fff', 0.3), vl: 'vai', kin: true, doan: 28, seg: 6 },
          );
          for (const s of [-1, 1])
            if (kieu) k.cau(0.05, { at: [0, -0.125, s * 0.135], co: [0.7, 0.85, 1], mau: m, vl: 'vai', seg: 12 });
            else
              k.ong(
                [
                  [0, -0.05, s * 0.1],
                  [0, -0.1, s * 0.1],
                ],
                0.005,
                { mau: m, seg: 5 },
              );
          if (kieu === 2) hoaHong(k, 0.02, '#fff0e6', { at: [0.045, -0.16, 0], xoay: [0, 0, -nua] });
        }),
      );
    });
    // khung ảnh hoa và bệ hoa ở góc trước
    k.nhom({ at: [2.36, 1.52, 0.22], xoay: [0, -nua, 0] }, () => {
      k.hop(0.5, 0.62, 0.03, { mau: VANG, vl: 'kim', bo: 0.012 });
      k.hop(0.42, 0.54, 0.034, { mau: '#fff6ea', bo: 0.004 });
      hoaHong(k, 0.06, '#e58f95', { at: [0, 0.04, 0.02], xoay: [nua, 0, 0] });
      hoaHong(k, 0.042, '#f3c0b4', { at: [-0.09, -0.05, 0.02], xoay: [nua, 0, 0] });
      hoaNho(k, 0.04, '#fffaf0', { at: [0.09, -0.04, 0.02], xoay: [nua, 0, 0] });
    });
    const than = (this.than = k.ra());
    g.add(than);
    for (const [id, m, x, z, a] of [
      ['tu-quan-ao', '#ffffff', 2.06, 1.32, -nua],
      ['ban-trang-diem', '#ffffff', 1.98, -0.72, -nua],
      ['pouf-len', '#eab0aa', 0.95, 1.72, 0],
      ['cay-la', '#e9b9b3', -2.02, 1.78, 0.5],
    ] as const) {
      this.doc.push([id, m, x, z, a]);
      this.datDo(id, m, x, z, a);
    }
    // gương: vẽ lại căn phòng một lần cho cả ba tấm; máy yếu thì thay bằng tấm bạc mờ
    const gop = new T.BufferGeometry();
    {
      const p: number[] = [],
        n: number[] = [],
        u: number[] = [],
        ix: number[] = [];
      for (const q of kinh) {
        const o = p.length / 3;
        p.push(...q.getAttribute('position').array);
        n.push(...q.getAttribute('normal').array);
        u.push(...q.getAttribute('uv').array);
        ix.push(...Array.from(q.index!.array, (i) => i + o));
      }
      gop.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      gop.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
      gop.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
      gop.setIndex(ix);
    }
    this.guongMo = new T.Mesh(
      gop,
      new T.MeshStandardMaterial({ color: '#e9dcd6', roughness: 0.2, metalness: 0.1, emissive: '#c9a79c', emissiveIntensity: 0.25 }),
    );
    this.guongMo.position.z = -2.137;
    g.add(this.guongMo);
    try {
      const r = new Reflector(gop, { textureWidth: 640, textureHeight: 640, multisample: 0, clipBias: 0.003, color: '#eee2da' });
      r.position.z = -2.135;
      const lay = r.getReflectionCamera.bind(r);
      r.getReflectionCamera = (c: T.Camera) => {
        const q = lay(c);
        q.layers.set(LOP_GUONG);
        return q;
      };
      const nen = new T.Color('#f7d9cf'),
        nenCu = new T.Color();
      const cu = r.onBeforeRender;
      r.onBeforeRender = (...a) => {
        const tra = anKhiSoi(),
          b2 = ve.localClippingEnabled,
          a2 = ve.getClearAlpha();
        ve.getClearColor(nenCu);
        ve.setClearColor(nen, 1);
        try {
          cu.apply(r, a);
        } finally {
          ve.localClippingEnabled = b2;
          ve.setClearColor(nenCu, a2);
          tra();
        }
      };
      this.guong = r;
      g.add(r);
      this.guongMo.visible = false;
    } catch (e) {
      console.warn('Không dựng được gương', e);
    }
    this.gia.scale.setScalar(1.12);
    this.gia.position.y = BUC;
    g.add(this.gia);
    const w = (x: number, z: number, W: number, D: number, r?: number): Vat => ({ x: TAM.x + x, z: TAM.z + z, w: W, d: D, a: 0, ...(r ? { r } : {}) });
    this.vatKem = [w(0, 0, 0, 0, 0.98), w(0, -2.12, 3.3, 0.16), w(2.1, 0, 0.62, 4.4), w(-2.23, 1.5, 0.34, 0.96)];
    this.vatCu = [
      w(0, 0, 0, 0, 0.98),
      w(0, -2.12, 4.6, 0.16),
      w(-2.02, -1.22, 0.5, 1.36),
      w(2.06, 1.32, 0.66, 1.24),
      w(1.98, -0.72, 0.84, 1.02),
      w(0.95, 1.72, 0, 0, 0.3),
      w(-2.02, 1.78, 0, 0, 0.28),
    ];
  }
  private doc: [string, string, number, number, number][] = [];
  private doRoi = new Map<string, T.Group>();
  private datDo(id: string, m: string, x: number, z: number, a: number, kieu = 0) {
    const cu = this.doRoi.get(id);
    if (cu) this.nhom.remove(cu);
    const o = dungMon(id, m, 0, kieu);
    o.position.set(x, 0, z);
    o.rotation.y = a;
    if (!kieu)
      o.traverse((q) => {
        if (q instanceof T.Mesh) q.castShadow = q.receiveShadow = true;
      });
    this.doRoi.set(id, o);
    if (!this.kem) this.nhom.add(o);
  }
  // ---- Kiểu kem gỗ sồi: bục, vòng đèn và khung gương khác; tủ áo ở vỏ phòng, đồ còn lại là món dời được ----
  private than!: T.Object3D;
  private kem = false;
  private bucKem: T.Group | null = null;
  private doKem: T.Group[] = [];
  get laKem() {
    return this.kem;
  }
  /** Đổi giữa phòng cũ và phòng kem; trả về có vừa đổi không. */
  datKem(b: boolean): boolean {
    if (b === this.kem) return false;
    const can = { id: 'tham-det', kieu: 10 };
    if (b && !coKhach(can)) {
      void napKhach(can).catch(() => {});
      return false;
    }
    if (b && !this.bucKem) {
      const lay = (nut: string, x: number, y: number, z: number) => {
        const o = nhuomDang(nhuomDang(saoGlb(TEP_THAY_KEM, '#ffffff', null, [nut]), /^vai_buc_mau/, '#f6ede0'), /^go_mau/, '#efd8b6');
        for (const ten of ['kinh_giua', 'kinh_ben']) o.getObjectByName(ten)?.removeFromParent(); // mặt gương đã có tấm soi thật
        o.position.set(x, y, z);
        return o;
      };
      this.bucKem = lay('buc_tron_kem', 0, 0, 0);
      this.bucKem.scale.set(1.02, BUC / 0.25, 1.02);
      this.doKem = [lay('vong_den_kem', 0, 2.26, 0), ...GUONG.map(([x], i) => lay(i === 1 ? 'guong_vom_kem_giua' : 'guong_vom_kem_ben', x, 0.1, -2.125))];
    }
    this.kem = b;
    // gỡ hẳn khỏi nhóm chứ không chỉ ẩn: lưới gộp của phòng nhận ra món theo gốc
    for (const o of [this.than, ...this.doRoi.values()]) b ? o.removeFromParent() : this.nhom.add(o);
    for (const o of this.doKem) b ? this.nhom.add(o) : o.removeFromParent();
    this.xepBuc();
    return true;
  }
  private xepBuc() {
    for (const [o, co] of [
      [this.bucTron, !this.bucDang && !this.kem],
      [this.bucKem, !this.bucDang && this.kem],
    ] as const)
      if (o) co ? this.nhom.add(o) : o.removeFromParent();
  }
  /** Tệp các dáng thêm đã nạp: tủ, bàn trang điểm và đôn đổi sang dáng viền vàng cho hợp phòng. */
  doiDo() {
    for (const [id, , x, z, a] of this.doc) if (id !== 'cay-la') this.datDo(id, '#f4b7bd', x, z, a, 2);
  }
  private bucTron!: T.Group;
  private bucKhac: T.Group | null = null;
  private bucDang = '';
  /** Đổi dáng bục giữa phòng. */
  doiBuc(ten = '') {
    if (ten === this.bucDang) return;
    if (ten && !coGlb(TEP_THAY)) return;
    this.bucDang = ten;
    if (this.bucKhac) this.nhom.remove(this.bucKhac);
    this.bucKhac = null;
    this.xepBuc();
    if (ten) {
      this.bucKhac = saoGlb(TEP_THAY, '#ffffff', null, [ten]);
      this.bucKhac.scale.set(1.02, BUC / 0.25, 1.02);
      this.nhom.add(this.bucKhac);
    }
  }
  hinhBuc(ten: string) {
    return ten ? (coGlb(TEP_THAY) ? saoGlb(TEP_THAY, '#ffffff', null, [ten]) : null) : (this.kem ? this.bucKem! : this.bucTron).clone(true);
  }
  /** Khung ảnh của gương, để hâm sẵn cách tô khi soi. */
  anhSoi(): T.WebGLRenderTarget | null {
    return this.guong instanceof Reflector ? this.guong.getRenderTarget() : null;
  }
  private yeu = false;
  /** Máy yếu: thôi soi gương. */
  nhe() {
    this.yeu = true;
  }
  /** Chỉ soi gương khi đứng trong phòng. */
  soi(trong: boolean) {
    const s = trong && !this.yeu && !!this.guong;
    if (this.guong) this.guong.visible = s;
    this.guongMo.visible = !s;
  }
  quang(): Quang[] {
    return this.bongDen
      .filter((q) => (!this.bucDang && !this.kem) || q[1] > 0.4 || q[2] < -1.5)
      .map(([x, y, z, r]) => ({ x: TAM.x + x, y: SAN2 + y, z: TAM.z + z, r, mau: '#ffcf86', k: 0.5 }));
  }
  /** Đèn điểm ở vòng treo và ở gương. */
  den() {
    return [
      { p: new T.Vector3(TAM.x, SAN2 + 2.1, TAM.z + 0.35), mau: '#ffe9d2', luc: 1.6, xa: 5.5, deu: true },
      { p: new T.Vector3(TAM.x, SAN2 + 1.3, TAM.z - 1.55), mau: '#ffcf94', luc: 1.1, xa: 3.6, deu: true },
    ];
  }
  xoay(dx: number) {
    this.xoayDich += dx * 0.012;
  }
  /** Nhận ma-nơ-canh và các phần váy, gọi sau khi tệp váy đã nạp. */
  nhanVay(nguoi: NguoiMoi, lai = false) {
    if (this.coVay && !lai) return;
    const ds = nguoi.phanTinh(/^(cuoi_|khan_gia|than_gia)/);
    if (!ds.length) return;
    this.coVay = true;
    this.phan.forEach((o) => this.gia.remove(o));
    this.phan.clear();
    for (const [ten, o] of ds) {
      o.visible = ten === 'than_gia';
      if (ten === 'cuoi_luoc_ngoc') o.position.set(0, -0.41, 0.11); // giá không có đầu, lược cài ở sau cổ như khăn
      this.phan.set(ten, o);
      this.gia.add(o);
    }
  }
  /** Mặc bộ đang phối lên giá, hoặc để trống khi Ngọc Anh đang mặc. */
  trung(bo: BoCuoi, dangMac: boolean) {
    const hien = new Set(['than_gia', ...(dangMac ? [] : phanCuoi(bo).map((t) => t.replace('cuoi_khan_', 'khan_gia_')))]);
    this.phan.forEach((o, t) => {
      o.visible = hien.has(t);
    });
  }
  /** Các phần rời để chụp hình nhỏ. */
  mot(ten: string) {
    return this.phan.get(ten) ?? null;
  }
  co(ten: string) {
    return ten === '' || this.phan.has(ten);
  }
  cap(dt: number) {
    this.gia.rotation.y += (this.xoayDich - this.gia.rotation.y) * Math.min(1, dt * 6);
  }
}
export interface NoiCuoi {
  sanKhau: () => void;
  bo(): BoCuoi;
  dangMac(): boolean;
  mac(on: boolean): void;
  doi(): void;
  dong(): void;
  chup(ten: string): HTMLCanvasElement | null;
  co(ten: string): boolean;
}
/** Tấm phối váy: năm hàng chọn, nút mặc thử và nút trưng lên giá. */
export function moPhoiVay(noi: NoiCuoi): HTMLElement {
  const HANG: [PhanCuoi | 'mau' | 'buc', string, { id: string; ten: string }[]][] = [
    ['than', 'Thân váy', THAN_CUOI],
    ['chan', 'Chân váy', CHAN_CUOI],
    ['tay', 'Tay áo', TAY_CUOI],
    ['khan', 'Khăn voan', KHAN_CUOI],
    ['hoa', 'Hoa', HOA_CUOI],
    ['buc', 'Bục', BUC_CUOI],
    ['mau', 'Màu', []],
  ];
  let tab: PhanCuoi | 'mau' | 'buc' = 'than';
  const day = h('div', { class: 'day' }),
    chan = h('div', { class: 'hang-cuoi' });
  const ve = () => {
    const b = noi.bo(),
      ds = HANG.find((x) => x[0] === tab)![2];
    day.replaceChildren();
    if (tab === 'mau')
      day.append(
        hangMau(MAU_CUOI, b.mau, (c) => {
          b.mau = c;
          noi.doi();
        }),
      );
    else
      for (const o of ds) {
        if (tab !== 'hoa' && tab !== 'buc' && !noi.co(o.id)) continue;
        const k = tab,
          a = tab === 'buc' ? noi.chup('buc:' + o.id) : o.id ? noi.chup(tab === 'hoa' ? 'hoa:' + o.id : o.id) : null,
          e = h(
            'button',
            { type: 'button', class: 'o', 'aria-pressed': String((b[k] ?? '') === o.id) },
            h('span', { class: 'o-hinh' }, ...(a ? [a] : [])),
            h('span', { class: 'o-ten' }, o.ten),
          );
        if (!a) (e.firstElementChild as HTMLElement).append(h('i', { class: 'khong' }));
        e.addEventListener('click', () => {
          b[k] = o.id;
          amThanh.phat('vai');
          noi.doi();
          ve();
        });
        day.append(e);
      }
    const m = noi.dangMac();
    chan.replaceChildren(
      nut(
        m ? 'xong' : 'ao',
        m ? 'Đang mặc' : 'Mặc thử',
        () => {
          if (!m) {
            amThanh.phat('vai');
            noi.mac(true);
            ve();
          }
        },
        m ? '' : 'chinh',
      ),
      nut(
        'lui',
        'Đặt lên giá',
        () => {
          if (m) {
            amThanh.phat('vai');
            noi.mac(false);
            ve();
          }
        },
        m ? 'chinh' : '',
      ),
      ...(m ? [nut('hoa', 'Ra sân khấu', noi.sanKhau, 'chinh')] : []),
    );
  };
  ve();
  return h(
    'section',
    { class: 'khay3', role: 'dialog', 'aria-label': 'Phối váy cưới' },
    h('header', {}, h('span', { class: 'ten-tay' }, 'Phối váy cưới'), nut('xong', 'Xong', noi.dong)),
    h(
      'div',
      { class: 'khay3-than' },
      cacTab<PhanCuoi | 'mau' | 'buc'>(
        HANG.map(([a, b]) => [a, b]),
        tab,
        (t) => {
          tab = t;
          day.scrollLeft = 0;
          ve();
        },
      ),
      day,
      chan,
    ),
  );
}
