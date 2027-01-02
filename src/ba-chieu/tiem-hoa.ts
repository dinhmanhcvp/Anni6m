// Tiệm hoa ở cuối lối đá: mô hình pho/*.glb, tự tách mặt tiền, trần và từng vách để khi vào trong thì nhìn thấy được.
import * as T from 'three';
import { Khoi, matCong, ngau, tron, type V3 } from './khoi';
import { nanBonHoa, leoHong } from './nha';
import { chauHoa, hoaHong, hoaNho } from './do';
import { TIEM } from './dat';
import { napGlb, saoGlb } from './kho-glb';
import { gomBongDan } from './nhe';
import type { Vat } from './do-dat';

const SX = TIEM.x,
  ZT = TIEM.z + 2.2,
  NEN2 = 0.06; // ZT: mặt tiền; lòng tiệm 6 x 5 m về phía -Z
export const trongTiem = (x: number, z: number) => Math.abs(x - SX) < 2.9 && z > ZT - 4.95 && z < ZT + 0.02;
export const caoTiem = (x: number, z: number): number | null => (trongTiem(x, z) ? NEN2 : Math.abs(x - SX) < 5.2 && z >= ZT && z < ZT + 1.75 ? 0.03 : null);
function bang(chu: string, w: number, h: number, co: number, nen = '#fff6e6', muc = '#a4594f'): T.Mesh {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = Math.round((1024 * h) / w);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  const ve = () => {
    const g = c.getContext('2d')!;
    g.fillStyle = nen;
    g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = '#d9a06a';
    g.lineWidth = 7;
    g.strokeRect(20, 20, c.width - 40, c.height - 40);
    g.fillStyle = muc;
    g.font = `500 ${co}px Mali, "Quicksand", cursive`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(chu, c.width / 2, c.height / 2 + co * 0.04);
    t.needsUpdate = true;
  };
  ve();
  void document.fonts?.load?.(`500 ${co}px Mali`, chu).then(ve);
  return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: 0.9 }));
}

/** Món đặt quanh tiệm: tệp, x, z so với cửa, góc, bề ngang và sâu để cản. */
const MON: [string, number, number, number, number, number][] = [
  ['quay_bo_hoa', 1.35, -3.1, 0, 2, 0.7],
  ['ban_hoa_bac', -1.75, -4.1, 0, 1.5, 0.95],
  ['ban_hoa_bac', -2.2, -1.7, Math.PI / 2, 1.5, 0.95],
  ['ban_hoa_bac', 1.85, 0.68, 0, 1.5, 0.95],
  ['xe_dap_hoa', -2.1, 0.82, 0.12, 1.6, 0.4],
  ['bang_phan', 0.82, 1.0, -0.3, 0.4, 0.3],
  ['chau_hoa_lon', -3.6, 0.5, 0, 0.6, 0.6],
  ['chau_hoa_lon', 3.6, 0.5, 1.2, 0.6, 0.6],
  ['ghe_bang', 4.75, 0.75, -0.25, 1.4, 0.5],
  ['den_duong', -4.6, 1.5, 0, 0.22, 0.22],
  ['den_duong', 4.1, 1.7, Math.PI, 0.22, 0.22],
];
/** Kính cửa sổ sau tiệm: tối trời thì sáng đèn vàng. */
export const kinhTiem = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, emissive: '#ffb75e', emissiveIntensity: 0 });
/** Các chỗ `yield` chia việc nặn thành mẩu nhỏ để rải ra nhiều khung. Mái ngói, lưng và hai hông của tiệm: từ ban công và sân thượng nhìn xuống là thấy. Gốc là chân cửa tiệm. */
function* lungTiem(): Generator<undefined, { o: T.Group; ra: [number, number] | null }[]> {
  const KEM = '#fffaf0',
    GO = '#b9805a',
    NGOI = ['#cf8d78', '#d99c86', '#c4806c', '#dba793'],
    XANH = '#7f9f8b',
    r = ngau(733);
  // mái dốc ra sau, lợp ngói vảy
  const mai = new Khoi();
  {
    const y0 = 3.86,
      y1 = 2.98,
      z0 = -0.3,
      z1 = -5.42,
      W = 6.6,
      L = Math.hypot(y0 - y1, z0 - z1),
      g = Math.atan2(y0 - y1, z0 - z1),
      n = 17;
    mai.nhom({ at: [0, y0, z0], xoay: [-g, 0, 0] }, () => mai.hop(W, 0.07, L, { at: [0, -0.05, -L / 2], mau: '#e9cdb0', vl: 'go', bo: 0.012 }));
    for (let i = n - 1; i >= 0; i--) {
      if (i % 3 === 0) yield;
      mai.nhom({ at: [0, y0, z0], xoay: [-g, 0, 0] }, () => {
        const z = (-(i + 1) * L) / n,
          dl = (L / n) * 1.32,
          ph = i % 2 ? 0.5 : 0,
          N = 26;
        mai.them(
          matCong(
            (u, v) => {
              const a = (u * N + ph) % 1,
                bung = Math.sin(a * Math.PI);
              return [(u - 0.5) * W, 0.018 + 0.032 * bung + 0.022 * (1 - v), z - (v ? 0.035 * bung : 0) + (1 - v) * dl];
            },
            N * 6,
            1,
            false,
            (u) => {
              const c = new T.Color(NGOI[(Math.floor(u * N + ph) * 7 + i * 5) % 4]);
              return [c.r, c.g, c.b];
            },
          ),
          { vl: 'mo' },
        );
      });
    }
    yield;
    mai.nhom({ at: [0, y0, z0], xoay: [-g, 0, 0] }, () => {
      // ô kính trời
      for (const x of [-1.35, 1.35])
        mai.nhom({ at: [x, 0.1, -L * 0.5] }, () => {
          mai.hop(1.36, 0.12, 1.16, { mau: KEM, bo: 0.02 });
          mai.hop(1.2, 0.03, 1.0, { at: [0, 0.06, 0], mau: '#ffe9b8', vl: 'san', bo: 0.006 });
          for (const q of [-0.2, 0.2]) mai.hop(0.03, 0.035, 1.0, { at: [q, 0.068, 0], mau: KEM, bo: 0.006 });
          mai.hop(1.2, 0.035, 0.03, { at: [0, 0.068, 0], mau: KEM, bo: 0.006 });
        });
      mai.hop(W + 0.06, 0.1, 0.1, { at: [0, 0.02, -L - 0.02], mau: KEM, bo: 0.02 });
      for (const s of [-1, 1]) mai.hop(0.09, 0.13, L + 0.1, { at: [s * (W / 2 + 0.02), 0.015, -L / 2], mau: KEM, bo: 0.02 });
    });
    for (const s of [-1, 1]) {
      const q = new T.Shape();
      q.moveTo(0, 0);
      q.lineTo(0, y0 - 2.72);
      q.lineTo(-5.0, y1 - 2.72 + 0.06);
      q.lineTo(-5.0, 0);
      q.closePath();
      mai.nhom({ at: [s * 3, 2.7, -0.1], xoay: [0, -Math.PI / 2, 0] }, () => mai.tam(q, 0.05, { mau: '#f6e2c8', vl: 'vua', vat: 0 }));
    }
    yield;
    // nẹp góc trước, che chỗ ván mặt tiền giáp vách bên
    for (const s of [-1, 1]) mai.hop(0.07, 2.62, 0.2, { at: [s * 3.05, 1.41, -0.17], mau: KEM, bo: 0.015 });
    // ống khói nhỏ đội chậu hoa
    mai.nhom({ at: [2.35, 3.2, -4.1] }, () => {
      mai.hop(0.46, 0.95, 0.46, { at: [0, 0.3, 0], mau: '#d9a58f', vl: 'vua', bo: 0.02 });
      mai.hop(0.56, 0.08, 0.56, { at: [0, 0.8, 0], mau: KEM, bo: 0.02 });
      mai.nhom({ at: [0, 0.84, 0] }, () => {
        chauHoa(mai, 0.13, 0.2, '#a9c4d6');
        for (let i = 0; i < 9; i++)
          hoaNho(mai, 0.06, ['#fff4e6', '#f3b3ab', '#f6c06a'][i % 3], {
            at: [Math.sin(i * 2.4) * 0.12, 0.26 + (i % 3) * 0.05, Math.cos(i * 2.4) * 0.12],
            xoay: [0.5, i, 0],
          });
      });
    });
    yield;
    // vòng hoa treo lưng bảng hiệu
    mai.nhom({ at: [0, 4.12, -0.36], xoay: [0, Math.PI, 0] }, () => {
      for (let i = 0; i < 22; i++) {
        const a = (i / 22) * Math.PI * 2,
          x = Math.cos(a) * 0.25,
          y = Math.sin(a) * 0.25;
        mai.cau(0.05, { at: [x, y, 0], co: [1, 1, 0.6], mau: tron('#6f9c69', '#a3c284', r()), seg: 7 });
        if (i % 3 === 0) hoaHong(mai, 0.055, ['#e2738a', '#fff1e4', '#f3b3ab'][((i / 3) % 3) | 0], { at: [x, y, 0.04], xoay: [Math.PI / 2, 0, 0] });
      }
    });
  }
  const cuaSo = function* (k: Khoi, at: V3, w: number, c: number, xoay: V3, hat: number): Generator<undefined, void> {
    k.nhom({ at, xoay }, () => {
      k.hop(w + 0.16, c + 0.16, 0.05, { at: [0, 0, 0.01], mau: KEM, bo: 0.015 });
      k.hop(w, c, 0.03, { at: [0, 0, 0.03], mau: '#ffe6b0', mauTren: '#f8cf98', vl: 'san', bo: 0.005 });
      k.hop(0.035, c, 0.03, { at: [0, 0, 0.045], mau: KEM, bo: 0.008 });
      k.hop(w, 0.035, 0.03, { at: [0, c * 0.12, 0.045], mau: KEM, bo: 0.008 });
      for (const s of [-1, 1]) {
        k.nhom({ at: [s * (w / 2 + 0.26), 0, 0.045] }, () => {
          k.hop(0.34, c + 0.1, 0.045, { mau: XANH, vl: 'go', bo: 0.012 });
          for (let i = 0; i < 9; i++)
            k.hop(0.26, 0.035, 0.02, { at: [0, -c / 2 + 0.1 + (i * (c - 0.16)) / 8, 0.028], xoay: [0.5, 0, 0], mau: tron(XANH, '#a5c0ad', 0.35), bo: 0.006 });
        });
      }
      k.hop(w + 0.3, 0.05, 0.16, { at: [0, c / 2 + 0.12, 0.06], mau: KEM, bo: 0.015 });
    });
    const bon = nanBonHoa(k, w + 0.1, hat);
    for (let het = false; !het; ) {
      yield;
      k.nhom({ at, xoay }, () => k.nhom({ at: [0, -c / 2 - 0.12, 0.16] }, () => (het = !!bon.next().done)));
    }
  };
  const chanTuong = (k: Khoi, w: number, at: V3, xoay: V3) =>
    k.nhom({ at, xoay }, () => {
      k.hop(w, 0.5, 0.05, { at: [0, 0.27, 0.015], mau: '#e4c3a6', vl: 'vua', bo: 0.01 });
      k.hop(w, 0.05, 0.08, { at: [0, 0.54, 0.025], mau: KEM, bo: 0.015 });
    });
  const thung = (k: Khoi, at: V3, hat: number) =>
    k.nhom({ at }, () => {
      k.tien(
        [
          [0, 0],
          [0.17, 0],
          [0.21, 0.16],
          [0.2, 0.34],
          [0.175, 0.36],
          [0, 0.34],
        ],
        { mau: GO, vl: 'go', seg: 18 },
      );
      for (const y of [0.09, 0.27])
        k.tien(
          [
            [0.196, y - 0.014],
            [0.216, y],
            [0.196, y + 0.014],
          ],
          { mau: '#8a8f8c', vl: 'kim', seg: 18 },
        );
      const q = ngau(hat);
      for (let i = 0; i < 16; i++) {
        const a = q() * 6.28,
          d = q() * 0.16;
        k.cau(0.055, { at: [Math.cos(a) * d, 0.37 + q() * 0.1, Math.sin(a) * d], co: [1, 0.7, 1], mau: tron('#6b9a63', '#a6c783', q()), seg: 7 });
      }
      for (let i = 0; i < 11; i++) {
        const a = i * 2.4,
          d = 0.05 + (i % 4) * 0.04,
          m = ['#f2a7b4', '#fff3e2', '#c3a8e0', '#f6c878'][(i + hat) % 4];
        if (i % 2) hoaHong(k, 0.05, m, { at: [Math.cos(a) * d, 0.5 + (i % 3) * 0.035, Math.sin(a) * d], xoay: [0.35, a, 0] });
        else hoaNho(k, 0.055, m, { at: [Math.cos(a) * d, 0.5 + (i % 3) * 0.04, Math.sin(a) * d], xoay: [0.4, a, 0] });
      }
    });
  const sau = new Khoi();
  {
    const Z = -5.0,
      q: V3 = [0, Math.PI, 0];
    chanTuong(sau, 6.02, [0, 0, Z], q);
    for (const s of [-1, 1]) {
      yield;
      yield* cuaSo(sau, [s * 1.75, 1.55, Z], 0.95, 1.1, q, 61 + s);
      sau.hop(0.12, 2.8, 0.12, { at: [s * 2.98, 1.4, Z + 0.02], mau: KEM, bo: 0.02 });
    }
    yield;
    // giàn mắt cáo và hồng leo ở giữa
    sau.nhom({ at: [0, 0.5, Z - 0.05], xoay: q }, () => {
      for (let i = 0; i < 6; i++) {
        sau.hop(0.03, 2.1, 0.02, { at: [-0.4 + i * 0.16, 1.05, 0], mau: KEM, bo: 0.005 });
      }
      for (let i = 0; i < 12; i++) sau.hop(0.86, 0.03, 0.02, { at: [0, 0.1 + i * 0.175, 0.012], mau: KEM, bo: 0.005 });
    });
    leoHong(
      sau,
      [
        [-0.25, 0.05, Z - 0.1],
        [-0.35, 0.8, Z - 0.12],
        [0.1, 1.5, Z - 0.13],
        [-0.1, 2.3, Z - 0.12],
        [0.5, 2.75, Z - 0.14],
        [1.4, 2.82, Z - 0.16],
      ],
      81,
    );
    yield;
    leoHong(
      sau,
      [
        [0.25, 0.05, Z - 0.1],
        [0.38, 0.9, Z - 0.12],
        [-0.05, 1.7, Z - 0.14],
        [-0.6, 2.6, Z - 0.14],
        [-1.6, 2.82, Z - 0.16],
      ],
      82,
    );
    yield;
    thung(sau, [-2.55, 0, Z - 0.42], 3);
    yield;
    thung(sau, [-2.05, 0, Z - 0.36], 4);
    yield;
    thung(sau, [2.5, 0, Z - 0.4], 5);
    sau.nhom({ at: [1.0, 0, Z - 0.36], xoay: [0, 0.2, 0] }, () => {
      for (const [y, a] of [
        [0.11, 0],
        [0.33, 0.15],
      ]) {
        sau.hop(0.52, 0.2, 0.34, { at: [0, y, 0], xoay: [0, a, 0], mau: '#d3a57c', vl: 'go', bo: 0.012 });
      }
      for (let i = 0; i < 8; i++)
        hoaNho(sau, 0.055, ['#f2a7b4', '#fff3e2', '#f6c878'][i % 3], {
          at: [-0.18 + (i % 4) * 0.12, 0.48 + (i % 2) * 0.03, i < 4 ? -0.07 : 0.07],
          xoay: [0.2, i, 0],
        });
    });
  }
  const hong = function* (s: number): Generator<undefined, Khoi> {
    const k = new Khoi(),
      q: V3 = [0, (s * Math.PI) / 2, 0];
    chanTuong(k, 4.95, [s * 3, 0, -2.48], q);
    for (const z of [-1.35, -3.6]) {
      yield;
      yield* cuaSo(k, [s * 3, 1.55, z], 0.9, 1.1, q, 71 + z * 3);
    }
    yield;
    leoHong(
      k,
      [
        [s * 3.1, 0.05, -2.5],
        [s * 3.12, 0.9, -2.4],
        [s * 3.12, 1.7, -2.6],
        [s * 3.14, 2.55, -2.35],
        [s * 3.15, 2.72, -1.2],
      ],
      90 + s,
    );
    yield;
    leoHong(
      k,
      [
        [s * 3.1, 0.05, -2.45],
        [s * 3.12, 1.2, -2.6],
        [s * 3.12, 2.3, -2.45],
        [s * 3.14, 2.7, -3.7],
      ],
      94 + s,
    );
    yield;
    thung(k, [s * 3.4, 0, -4.5], 7 + s);
    yield;
    thung(k, [s * 3.36, 0, -2.0], 9 + s);
    return k;
  };
  const g = (k: Khoi) => {
    const o = k.ra();
    o.traverse((q) => {
      if (q instanceof T.Mesh && q.name === 'san') q.material = kinhTiem;
    });
    return o;
  };
  const trai = yield* hong(-1);
  yield;
  const phai = yield* hong(1),
    ra: { o: T.Group; ra: [number, number] | null }[] = [];
  for (const [k, h2] of [
    [mai, null],
    [sau, [0, -1]],
    [trai, [-1, 0]],
    [phai, [1, 0]],
  ] as [Khoi, [number, number] | null][]) {
    yield;
    ra.push({ o: g(k), ra: h2 });
  }
  return ra;
}
export class TiemHoa {
  readonly nhom = new T.Group();
  readonly vat: Vat[] = [];
  readonly den: [number, number, number][] = [
    [SX - 1.6, ZT + 1.6, 1.9],
    [SX + 1.6, ZT + 1.6, 1.9],
    [SX, ZT - 2.2, 2.3],
    [SX - 4.6, ZT + 1.5, 2.6],
    [SX + 4.1, ZT + 1.7, 2.6],
  ];
  readonly xo = [
    { x: SX - 1.75, z: ZT - 3.5, ten: 'hồng và cẩm chướng' },
    { x: SX - 1.6, z: ZT - 1.7, ten: 'tulip và oải hương' },
    { x: SX + 1.85, z: ZT + 1.2, ten: 'cẩm tú cầu và hướng dương' },
  ];
  private phan: { o: T.Object3D; ra: [number, number] | null }[] = [];
  private quanh = new T.Group();
  private cua: T.Object3D | null = null;
  private mo = 0;
  /** `doi`: đợi xong mới tải; `doiDung`: tải rồi nhưng đợi mới dựng; `lam`: cách làm từng mẩu việc, lúc đang chơi thì rải ra nhiều khung. */
  constructor(
    private doi: Promise<unknown> | null = null,
    private lam: <R>(f: () => R) => Promise<R> = async (f) => f(),
    private doiDung: Promise<unknown> | null = null,
  ) {
    this.nhom.name = 'tiem-hoa';
    const r = ngau(501);
    const hop = (x: number, z: number, w: number, d: number, a = 0) => this.vat.push({ x: SX + x, z: ZT + z, w, d, a });
    // vỉa hè lát đá
    {
      const k = new Khoi();
      for (let j = 0; j < 7; j++) {
        let x = -5.1 + (j % 2) * -0.16;
        while (x < 5.1) {
          const w = 0.34 + r() * 0.2;
          if (x + w / 2 < 5.2)
            k.hop(w - 0.02, 0.05, 0.235, {
              at: [SX + x + w / 2, 0.008 + r() * 0.006, ZT + 0.12 + j * 0.25],
              mau: tron('#d9c8b4', '#bfae9e', r()),
              vl: 'vua',
              bo: 0.014,
            });
          x += w;
        }
      }
      this.nhom.add(k.ra());
    }
    {
      const k = new Khoi(); // biển chỉ đường cạnh cổng
      k.nhom({ at: [2.05, 0, 14.7], xoay: [0, -0.25, 0] }, () => {
        k.hop(0.07, 1.05, 0.07, { at: [0, 0.52, 0], mau: '#fffaf2', bo: 0.015 });
        k.cau(0.05, { at: [0, 1.08, 0], mau: '#fffaf2' });
        const s = new T.Shape();
        s.moveTo(-0.36, -0.13);
        s.lineTo(0.3, -0.13);
        s.lineTo(0.44, 0);
        s.lineTo(0.3, 0.13);
        s.lineTo(-0.36, 0.13);
        s.closePath();
        k.tam(s, 0.03, { at: [0.06, 0.82, 0.04], mau: '#e8c49a', vl: 'go', vat: 0.006 });
      });
      this.nhom.add(k.ra());
      const b = bang('Tiệm hoa', 0.54, 0.19, 210, '#e8c49a', '#8a4a40');
      (b.material as T.MeshStandardMaterial).transparent = false;
      b.position.set(2.05 + 0.02, 0.82, 14.7 + 0.082);
      b.rotation.y = -0.25;
      this.nhom.add(b);
      this.vat.push({ x: 2.05, z: 14.7, w: 0, d: 0, a: 0, r: 0.1 });
    }
    for (const [x0, z0, x1, z1] of [
      [-3, 0, -2.84, -5],
      [2.84, 0, 3, -5],
      [-3, -4.84, 3, -5],
      [-3, 0.02, -0.56, -0.14],
      [0.56, 0.02, 3, -0.14],
    ])
      hop((x0 + x1) / 2, (z0 + z1) / 2, Math.abs(x1 - x0), Math.abs(z1 - z0));
    for (const [, x, z, a, w, d] of MON) hop(x, z, w, d, a);
    this.xong = this.nap().catch(() => {});
  }
  xong: Promise<void> = Promise.resolve();
  /** Dựng xong hết mới cho hiện. */
  san = false;
  private async nap() {
    if (this.doi) await this.doi;
    await Promise.all([...new Set(['tiem_hoa', ...MON.map((m) => m[0])])].map((f) => napGlb('pho/' + f)));
    if (this.doiDung) await this.doiDung;
    const g = await this.lam(() => saoGlb('pho/tiem_hoa'));
    g.position.set(SX, 0, ZT);
    this.nhom.add(g);
    this.nhom.updateMatrixWorld(true);
    await this.tach(g);
    this.cua = g.getObjectByName('canh_cua') ?? null;
    const hien = g.getObjectByName('mai_hien');
    if (hien) this.phan.push({ o: hien, ra: null });
    const nan = lungTiem();
    let b = nan.next();
    while (!b.done) b = await this.lam(() => nan.next());
    for (const p of b.value) {
      p.o.position.set(SX, 0, ZT);
      this.nhom.add(p.o);
      this.phan.push(p);
    }
    for (const [f, x, z, a] of MON) {
      const m = saoGlb('pho/' + f);
      m.position.set(SX + x, z < 0 ? 0.03 : 0.03, ZT + z);
      m.rotation.y = a;
      this.quanh.add(m);
    }
    this.nhom.add(this.quanh);
    await this.nheBot();
    // dựng rải ra lúc đang chơi thì nơi gọi tự bật, sau khi đã hâm máy vẽ
    if (!this.doi) this.san = true;
  }
  private async nheBot() {
    const k = [...this.phan.map((p) => p.o), this.quanh, ...(this.cua ? [this.cua] : [])];
    for (const g of k) g.userData.bongRieng = true;
    for (const g of [...k, this.nhom]) {
      const gom = gomBongDan(g, 0.05);
      while (
        !(await this.lam(() => {
          const a = performance.now();
          let b = gom.next();
          while (!b.done && performance.now() - a < 2.5) b = gom.next();
          return b.done;
        }))
      );
    }
    for (const g of [...this.nhom.children.filter((c) => c !== this.quanh), ...this.quanh.children]) {
      // từng lưới một: cả căn tiệm một lượt thì khựng thấy rõ
      const ds: T.Mesh[] = [];
      g.traverse((o) => {
        if (o instanceof T.Mesh && o.name !== 'bong-tho') ds.push(o);
      });
      for (const m of ds) await this.lam(() => this.khiXong(m));
    }
  }
  khiXong: (g: T.Object3D) => void = () => {};
  /** Chia lưới căn tiệm theo chỗ đứng của từng tam giác: phía trên, mặt tiền, ba vách, còn lại. */
  private async tach(g: T.Group) {
    const luoi: T.Mesh[] = [];
    g.traverse((o) => {
      if (o instanceof T.Mesh && !this.cuaCua(o)) luoi.push(o);
    });
    const nh: [string, [number, number] | null][] = [
        ['tren', null],
        ['truoc', [0, 1]],
        ['trai', [-1, 0]],
        ['phai', [1, 0]],
        ['sau', [0, -1]],
      ],
      cum = new Map(
        nh.map(([k, ra]) => {
          const o = new T.Group();
          this.nhom.add(o);
          this.phan.push({ o, ra });
          return [k, o];
        }),
      );
    const v = [new T.Vector3(), new T.Vector3(), new T.Vector3()];
    // tấm ốp vách sau trong tệp dài quá bề ngang tiệm, thò ra ngoài hai góc: thu lại cho vừa
    for (const m of luoi) {
      if ((m.material as T.Material).name !== 'go_xanh' || m.geometry.userData.vua) continue;
      m.geometry.userData.vua = true;
      const p = m.geometry.getAttribute('position'),
        ng = m.matrixWorld.clone().invert();
      for (let i = 0; i < p.count; i++) {
        v[0].fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld);
        const x = v[0].x - SX;
        if (Math.abs(x) > 2.86 && v[0].z - ZT < -0.7) {
          v[0].x = SX + Math.sign(x) * 2.86;
          v[0].applyMatrix4(ng);
          p.setX(i, v[0].x);
        }
      }
      p.needsUpdate = true;
    }
    const chia = function* (m: T.Mesh) {
      const ge = m.geometry as T.BufferGeometry,
        p = ge.getAttribute('position'),
        ix = ge.index!,
        ra: Record<string, number[]> = { tren: [], truoc: [], trai: [], phai: [], sau: [], con: [] };
      for (let i = 0; i < ix.count; i += 3) {
        if (i && i % 3600 === 0) yield;
        const id = [0, 1, 2].map((k) => ix.getX(i + k));
        id.forEach((q, k) => {
          v[k].fromBufferAttribute(p, q).applyMatrix4(m.matrixWorld);
          v[k].x -= SX;
          v[k].z -= ZT;
        });
        const tb = v[0].clone().add(v[1]).add(v[2]).divideScalar(3),
          daiX = Math.max(...v.map((q) => q.x)) - Math.min(...v.map((q) => q.x));
        const san = Math.max(...v.map((q) => q.y)) < 0.09;
        const k = san
          ? 'con'
          : Math.min(...v.map((q) => q.y)) > 2.72
            ? 'tren'
            : tb.z > -0.62 && tb.y > 0.1
              ? 'truoc'
              : tb.x < -2.72 && daiX < 0.6
                ? 'trai'
                : tb.x > 2.72 && daiX < 0.6
                  ? 'phai'
                  : tb.z < -4.55
                    ? 'sau'
                    : 'con';
        ra[k].push(...id);
      }
      for (const [k, ds] of Object.entries(ra)) {
        if (k === 'con' || !ds.length) continue;
        const n = new T.BufferGeometry();
        for (const [t, a] of Object.entries(ge.attributes)) n.setAttribute(t, a);
        n.setIndex(ds);
        const q = new T.Mesh(n, m.material);
        q.castShadow = q.receiveShadow = true;
        q.matrixAutoUpdate = false;
        q.matrix.copy(m.matrixWorld);
        cum.get(k)!.add(q);
      }
      const c = new T.BufferGeometry();
      for (const [t, a] of Object.entries(ge.attributes)) c.setAttribute(t, a);
      c.setIndex(ra.con);
      m.geometry = c;
      m.visible = ra.con.length > 0;
    };
    for (const m of luoi) {
      const q = chia(m);
      while (!(await this.lam(() => q.next())).done);
    }
  }
  private cuaCua(o: T.Object3D | null): boolean {
    while (o) {
      if (o.name === 'canh_cua' || o.name === 'mai_hien') return true;
      o = o.parent;
    }
    return false;
  }
  cap(trong: boolean, hx: number, hz: number, vt?: T.Vector3, dt = 0) {
    if (!this.san) this.nhom.visible = false;
    if (vt) this.quanh.visible = Math.hypot(vt.x - SX, vt.z - ZT) < 17;
    for (const t of this.phan) t.o.visible = !trong || (!!t.ra && t.ra[0] * hx + t.ra[1] * hz <= 0.12);
    if (this.cua) {
      this.cua.visible = !trong;
      if (vt) {
        const g = Math.hypot(vt.x - SX, vt.z - ZT) < 2 ? 1 : 0;
        this.mo += (g - this.mo) * Math.min(1, dt * 4);
        this.cua.rotation.y = 0.35 + this.mo * 1.2;
      }
    }
  }
  ganXo(x: number, z: number) {
    let r: { ten: string } | null = null,
      g = 1.15;
    for (const b of this.xo) {
      const d = Math.hypot(b.x - x, b.z - z);
      if (d < g) {
        g = d;
        r = b;
      }
    }
    return r as { ten: string } | null;
  }
}
