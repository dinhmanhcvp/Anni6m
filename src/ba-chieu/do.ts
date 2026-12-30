// Đồ đạc 3D. Mỗi món là một hàm nặn, gốc toạ độ ở giữa chân món đồ, mặt trước hướng +Z.
import * as T from 'three';
import { nan2 } from './do-ngu';
import { nan3 } from './do-kieu';
import { kinhMat } from './do-nho';
import { no } from './nha';
import { bong, goi, Khoi, matCong, ngau, phien, tron, type V2, type V3 } from './khoi';

const GO = '#b9835a',
  GO_DAM = '#8a5a3f',
  VANG = '#e2ad55';
const nua = Math.PI / 2;
export type Nan = (k: Khoi, mau: string, hat?: number) => void;

// ---------- Chi tiết dùng lại ----------
/** Nút bọc vải lõm trên nệm. */
const nutBoc = (k: Khoi, x: number, y: number, z: number, mau: string, r = 0.018) =>
  k.cau(r, { at: [x, y, z], mau: tron(mau, '#6b2f38', 0.22), vl: 'vai', co: [1, 1, 0.5], seg: 8 });
/** Đường chỉ may nổi. */
export function duongChi(k: Khoi, ds: V3[], mau: string, r = 0.004, dai = 0.028) {
  const c = new T.CatmullRomCurve3(ds.map((d) => new T.Vector3(...d))),
    L = c.getLength(),
    n = Math.max(2, Math.round(L / (dai * 1.8)));
  for (let i = 0; i < n; i++) {
    const a = c.getPointAt(i / n),
      b = c.getPointAt(Math.min(1, i / n + dai / L));
    k.ong([a.toArray(), b.toArray()], r, { mau, doan: 1, seg: 5 });
  }
}
/** Bông hoa nhỏ năm cánh úp trên mặt phẳng, mặt hoa hướng +Y. */
export function hoaNho(k: Khoi, r: number, mau: string, tt: { at?: V3; xoay?: V3; nhuy?: string; n?: number } = {}) {
  const n = tt.n ?? 5;
  k.nhom({ at: tt.at, xoay: tt.xoay }, () => {
    for (let i = 0; i < n; i++)
      k.nhom({ xoay: [0, (i / n) * nua * 4, 0] }, () =>
        k.them(phien(r, r * 0.95, 0.5, 0.25, { nu: 2, nv: 3, bung: 0.62 }), { mau, xoay: [1.25, 0, 0], vl: 'la' }),
      );
    k.cau(r * 0.24, { at: [0, r * 0.1, 0], mau: tt.nhuy ?? '#efbf52', co: [1, 0.7, 1], seg: 6 });
  });
}
/** Hoa hồng: các lớp cánh cuộn. */
export function hoaHong(k: Khoi, r: number, mau: string, tt: { at?: V3; xoay?: V3; lop?: number } = {}) {
  k.nhom({ at: tt.at, xoay: tt.xoay }, () => {
    const L = tt.lop ?? 3;
    for (let l = 0; l < L; l++) {
      const n = 3 + l,
        R = r * (0.28 + (0.72 * l) / Math.max(1, L - 1)),
        m = tron(tron(mau, '#7d1f35', 0.28), tron(mau, '#fff0ea', 0.25), l / Math.max(1, L - 1));
      for (let i = 0; i < n; i++)
        k.nhom({ xoay: [0, ((i + l * 0.5) / n) * nua * 4, 0] }, () =>
          k.them(
            matCong(
              (u, v) => {
                const a = (u - 0.5) * 2.4 * (l ? 1 : 1.5),
                  rr = R * (0.45 + 0.55 * Math.pow(v, 0.7)) * (1 + 0.22 * Math.pow(v, 4));
                return [Math.sin(a) * rr, (v * (1.15 - l * 0.22) - 0.25 - 0.16 * Math.pow(u * 2 - 1, 2) * v) * r, Math.cos(a) * rr];
              },
              3,
              3,
              false,
              (_u, v) => {
                const s = 0.72 + 0.34 * v;
                return [s, s, s];
              },
            ),
            { mau: m, vl: 'la' },
          ),
        );
    }
    k.cau(r * 0.3, { at: [0, r * 0.32, 0], mau: tron(mau, '#8d2440', 0.35), seg: 6 });
  });
}
/** Cành lá: vài phiến lá so le quanh cuống. */
export function canhLa(k: Khoi, ds: V3[], mau: string, n = 6, dai = 0.06, tt: { rong?: number; cuong?: number } = {}) {
  const c = new T.CatmullRomCurve3(ds.map((d) => new T.Vector3(...d)));
  k.ong(ds, tt.cuong ?? 0.004, { mau: tron(mau, '#4d5a34', 0.3), seg: 5, vl: 'la' });
  const r = ngau(ds.length * 31 + n);
  for (let i = 0; i < n; i++) {
    const t = (i + 1) / (n + 0.3),
      p = c.getPointAt(t),
      g = c.getTangentAt(t);
    const a = Math.atan2(g.x, g.z) + (i % 2 ? 1 : -1) * (1 + r() * 0.4);
    k.them(phien(dai * (0.8 + r() * 0.4), dai * (tt.rong ?? 0.55), 0.5, 0.2, { nu: 2, nv: 3 }), {
      mau: tron(mau, i % 2 ? '#cfe0a0' : '#3f6b45', r() * 0.3),
      at: p.toArray(),
      xoay: [1 - g.y * 0.4 + r() * 0.5, a, 0],
      vl: 'la',
    });
  }
}
export const sachMau = ['#cf7f86', '#f5e4cb', '#83ac9f', '#b3a5cf', '#e6b478', '#8fabc0', '#ecc1b7', '#a3b98a'];
/** Một cuốn sách đứng, gáy hướng +Z. */
export function sach(k: Khoi, w: number, h: number, d: number, mau: string, tt: { at?: V3; xoay?: V3 } = {}) {
  k.nhom(tt, () => {
    k.hop(w, h, d, { at: [0, h / 2, 0], mau, bo: Math.min(0.012, w * 0.3), toi: 0.15, vl: 'vai' });
    k.hop(w * 0.78, h * 0.965, d * 0.97, { at: [0, h / 2, -d * 0.03], mau: '#fff6e4', bo: 0.002 });
    for (const y of [0.14, 0.2, 0.84]) k.hop(w * 1.02, 0.006, d * 0.3, { at: [0, h * y, d * 0.36], mau: y === 0.14 ? '#f4dca0' : VANG, bo: 0.003, vl: 'kim' });
    if (w > 0.03) k.hop(w * 0.55, h * 0.16, 0.004, { at: [0, h * 0.6, d / 2], mau: '#fbeed5', bo: 0.002 });
  });
}
export function chauHoa(k: Khoi, r: number, h: number, mau: string, hoaTiet = '#4d7fae') {
  k.tien(
    [
      [0, 0],
      [r * 0.72, 0],
      [r * 0.76, 0.012],
      [r * 0.97, h * 0.82],
      [r * 0.98, h * 0.84],
      [r * 1.1, h * 0.85],
      [r * 1.12, h * 0.87],
      [r * 1.12, h * 0.98],
      [r * 1.08, h],
      [r * 0.98, h],
      [r * 0.95, h * 0.9],
      [0, h * 0.88],
    ],
    { mau, toi: 0.22, vl: 'bong', seg: 28 },
  );
  k.tru(r * 0.95, 0.02, { at: [0, h * 0.885, 0], mau: '#6b4a37', seg: 20 });
  for (const y of [0.22, 0.7])
    k.tien(
      [
        [r * (0.76 + y * 0.25) + 0.001, h * y],
        [r * (0.765 + y * 0.25) + 0.004, h * y + 0.006],
        [r * (0.77 + y * 0.25) + 0.001, h * y + 0.012],
      ],
      { mau: hoaTiet, seg: 28, vl: 'bong' },
    );
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * nua * 4,
      R = r * 0.885;
    k.nhom({ at: [Math.sin(a) * R, h * 0.46, Math.cos(a) * R], xoay: [nua - 0.18, a, 0] }, () => hoaNho(k, h * 0.085, hoaTiet));
  }
}

/** Khung để trống chờ lồng ảnh; mẫu tranh đã chọn truyền vào là -1 đến -4, số khác là số thứ tự món. */
export const KHUNG_TRONG = -9;
export const mauTranh = (hat: number) => (hat < 0 ? (-1 - hat) % 4 : hat % 4);
export const NEN_TRANH = ['#cfe3d8', '#f6e3cf', '#dde3f0', '#f7dcd6'];
/** Bốn tranh nặn: hồng, oải hương, ngôi nhà trên đồi, bình tulip; nằm trong ô 0,31 × 0,44. */
export function veTranh(k: Khoi, kieu: number, bau = false) {
  if (kieu === 1) {
    for (const [x, h, n] of [
      [-0.075, 0.1, -0.12],
      [0, 0.15, 0],
      [0.075, 0.09, 0.12],
    ] as const) {
      k.ong(
        [
          [x * 0.25, -0.19, 0.05],
          [x * 0.7, -0.06, 0.052],
          [x, h - 0.02, 0.05],
        ],
        0.004,
        { mau: '#7a9a6a' },
      );
      for (let i = 0; i < 9; i++)
        k.cau(0.013 - i * 0.0008, {
          at: [x + (i % 2 ? 0.011 : -0.011) + n * i * 0.01, h - 0.06 + i * 0.016, 0.054],
          co: [1, 1.1, 0.6],
          mau: tron('#a893cf', '#d6c4e8', i / 9),
          seg: 8,
        });
    }
    for (const [x, a] of [
      [-0.03, 1.1],
      [0.035, -1.1],
      [0.01, 0.7],
    ] as const)
      k.them(phien(0.09, 0.02, 0.3), { at: [x, -0.13, 0.05], xoay: [0, 0, a], mau: '#94b088', vl: 'la' });
    return;
  }
  if (kieu === 2) {
    k.them(new T.CircleGeometry(0.034, 24), { at: [0.085, 0.15, 0.0485], mau: '#fff3cf' });
    // hai lớp đồi phủ kín chân tranh, ôm theo khung vuông hoặc bầu dục
    for (const [x0, y0, cong, c, z] of [
      [0.13, -0.03, 1.5, '#bcd6ac', 0.0476],
      [-0.06, -0.068, 1.9, '#a9c79b', 0.0482],
      [0.1, -0.1, 2.6, '#93b78c', 0.0488],
    ] as const) {
      const X = bau ? 0.232 : 0.154,
        tren: T.Vector2[] = [],
        duoi: T.Vector2[] = [];
      for (let i = 0; i <= 24; i++) {
        const x = -X + (i / 24) * X * 2,
          d = bau ? -0.294 * Math.sqrt(Math.max(0, 1 - (x / 0.236) ** 2)) : -0.219;
        tren.push(new T.Vector2(x, Math.max(d, y0 - cong * (x - x0) ** 2)));
        duoi.unshift(new T.Vector2(x, d));
      }
      k.them(new T.ShapeGeometry(new T.Shape([...tren, ...duoi])), { at: [0, 0, z], mau: c });
    }
    k.hop(0.11, 0.075, 0.012, { at: [-0.03, -0.045, 0.052], mau: '#fff3e0', bo: 0.003 });
    k.tam(new T.Shape([new T.Vector2(-0.072, 0), new T.Vector2(0.072, 0), new T.Vector2(0, 0.062)]), 0.014, { at: [-0.03, -0.01, 0.046], mau: '#d9785a' });
    k.hop(0.022, 0.036, 0.004, { at: [-0.03, -0.063, 0.059], mau: '#7fa68e', bo: 0.001 });
    for (const x of [-0.063, 0.003]) k.hop(0.02, 0.02, 0.004, { at: [x, -0.04, 0.059], mau: '#f3c983', bo: 0.001 });
    for (const [x, y] of [
      [-0.11, -0.1],
      [0.05, -0.1],
      [0.1, -0.08],
    ] as const) {
      k.cau(0.024, { at: [x, y + 0.02, 0.052], co: [1, 1.15, 0.4], mau: '#7da073', seg: 12 });
    }
    return;
  }
  if (kieu === 3) {
    k.tien(
      [
        [0, 0],
        [0.03, 0],
        [0.042, 0.02],
        [0.046, 0.06],
        [0.03, 0.1],
        [0.026, 0.115],
        [0.034, 0.125],
      ],
      { at: [0, -0.19, 0.055], mau: '#9db9d2', vl: 'bong', seg: 20 },
    );
    for (const [x, y, c] of [
      [-0.07, 0.06, '#e58f8a'],
      [0.0, 0.12, '#f0b98a'],
      [0.072, 0.05, '#e9a9b8'],
    ] as const) {
      k.ong(
        [
          [x * 0.1, -0.07, 0.052],
          [x * 0.7, 0, 0.054],
          [x, y, 0.052],
        ],
        0.0045,
        { mau: '#6f9a68' },
      );
      for (const q of [-1, 0, 1])
        k.cau(0.021, {
          at: [x + q * 0.013, y + 0.012 + (q ? 0 : 0.006), 0.056 - Math.abs(q) * 0.003],
          co: [0.62, 1.35, 0.5],
          mau: tron(c, '#fff', q ? 0.12 : 0),
          xoay: [0, 0, -q * 0.22],
          seg: 10,
        });
    }
    for (const [x, a] of [
      [-0.02, 0.8],
      [0.03, -0.8],
    ] as const)
      k.them(phien(0.11, 0.03, 0.4), { at: [x, -0.07, 0.05], xoay: [0, 0, a], mau: '#8fb07e', vl: 'la' });
    return;
  }
  k.ong(
    [
      [0, -0.19, 0.05],
      [0.01, -0.05, 0.052],
      [0, 0.06, 0.05],
    ],
    0.005,
    { mau: '#5c8458' },
  );
  hoaHong(k, 0.06, '#d9697e', { at: [0, 0.07, 0.05], xoay: [nua, 0, 0] });
  hoaNho(k, 0.035, '#fff6ea', { at: [0.07, 0.0, 0.05], xoay: [nua, 0, 0] });
  for (const [x, y, a] of [
    [-0.01, -0.08, 1],
    [0.01, -0.12, -1],
    [0, -0.03, 1.2],
  ] as const)
    k.them(phien(0.085, 0.045, 0.3), { at: [x, y, 0.05], xoay: [0, 0, a], mau: '#7da073', vl: 'la' });
}

// ---------- Món đồ ----------
export const nan: Record<string, Nan> = {
  'sofa-nhung': (k, m) => {
    const W = 2.05,
      D = 0.86,
      v = tron(m, '#fff', 0.06);
    for (const x of [-0.86, 0.86])
      for (const z of [-0.3, 0.3])
        k.tien(
          [
            [0, 0],
            [0.022, 0],
            [0.026, 0.01],
            [0.04, 0.13],
            [0.04, 0.15],
          ],
          { at: [x, 0, z], mau: GO_DAM, vl: 'go', seg: 12 },
        );
    k.hop(W - 0.1, 0.2, D - 0.06, { at: [0, 0.24, 0], mau: m, vl: 'vai', bo: 0.06, seg: 4, toi: 0.3 });
    // lưng tựa uốn, chần nút
    k.them(
      matCong(
        (u, w) => {
          const a = u * nua * 4,
            q = Math.pow(Math.abs(Math.cos(a)), 0.55) * Math.sign(Math.cos(a)),
            s = Math.pow(Math.abs(Math.sin(a)), 0.8) * Math.sign(Math.sin(a));
          const x = q * (W / 2 - 0.02),
            dinh = 0.98 - 0.13 * Math.pow(Math.abs(x) / (W / 2), 2.4),
            y = 0.22 + (dinh - 0.22) * w,
            ph = Math.sin(Math.min(1, w * 1.02) * Math.PI * 0.5 + 0.15);
          const z0 = s * 0.13 * (0.75 + 0.25 * ph);
          let lom = 0;
          if (s > 0)
            for (let r = 0; r < 2; r++)
              for (let i = -3; i <= 3; i++) {
                const bx = (i + (r % 2) * 0.5) * 0.27,
                  by = 0.62 + r * 0.16,
                  d2 = ((x - bx) ** 2 + (y - by) ** 2) / 0.0035;
                lom += Math.exp(-d2) * 0.035;
              }
          return [x, y + (w === 1 ? 0 : 0), -0.28 + z0 * (w > 0.93 ? Math.sqrt(Math.max(0, 1 - ((w - 0.93) / 0.07) ** 2)) * 0.98 + 0.02 : 1) - lom - 0.06 * w];
        },
        96,
        30,
        true,
      ),
      { mau: m, vl: 'vai', sang: 0.08 },
    );
    for (let r = 0; r < 2; r++)
      for (let i = -3; i <= 3; i++) {
        const bx = (i + (r % 2) * 0.5) * 0.27;
        if (Math.abs(bx) < 0.92) nutBoc(k, bx, 0.62 + r * 0.16, -0.215 - 0.04 * r, m);
      }
    // tay cuộn
    for (const s of [-1, 1]) {
      k.nhom({ at: [s * (W / 2 - 0.06), 0, 0.02] }, () => {
        k.hop(0.17, 0.42, D - 0.06, { at: [0, 0.38, 0], mau: m, vl: 'vai', bo: 0.06, seg: 4, toi: 0.25 });
        k.ong(
          [
            [0, 0.6, -0.36],
            [0, 0.61, 0],
            [0, 0.59, 0.39],
          ],
          0.115,
          { mau: v, vl: 'vai', seg: 16, doan: 8 },
        );
        k.tru(0.085, 0.012, { at: [0, 0.59, 0.5], xoay: [nua, 0, 0], mau: tron(m, '#fff', 0.18), vl: 'vai', seg: 18 });
        nutBoc(k, 0, 0.59, 0.515, m, 0.022);
      });
    }
    for (const s of [-1, 1]) {
      k.goi(0.88, 0.2, 0.74, { at: [s * 0.44, 0.42, 0.06], mau: v, vl: 'vai', phong: 0.35, bo: 5 });
      k.ong(
        [
          [s * 0.04, 0.435, 0.425],
          [s * 0.44, 0.44, 0.437],
          [s * 0.84, 0.435, 0.425],
        ],
        0.009,
        { mau: tron(m, '#fff', 0.3), seg: 6 },
      );
    }
    // viền chạy quanh chân ghế, chân váy xếp li nhỏ
    for (let i = 0; i < 46; i++) {
      const x = -W / 2 + 0.1 + (i * (W - 0.2)) / 45;
      k.them(phien(0.075, 0.062, 0.5, 0.6, { nu: 2, nv: 3, bung: 0.7 }), {
        at: [x, 0.17, D / 2 - 0.035],
        xoay: [0, 0, Math.PI],
        mau: tron(m, '#fff', i % 2 ? 0.12 : 0.02),
        vl: 'vai',
      });
    }
    k.ong(
      [
        [-W / 2 + 0.06, 0.175, D / 2 - 0.025],
        [0, 0.175, D / 2 - 0.02],
        [W / 2 - 0.06, 0.175, D / 2 - 0.025],
      ],
      0.008,
      { mau: tron(m, '#fff', 0.32), seg: 6 },
    );
    for (const s of [-1, 1]) {
      const ds: V3[] = [];
      for (let i = 0; i <= 20; i++) {
        const a = (i / 20) * nua * 4;
        ds.push([s * (W / 2 - 0.06) + Math.cos(a) * 0.106, 0.59 + Math.sin(a) * 0.106, 0.488]);
      }
      k.ong(ds, 0.0075, { mau: tron(m, '#fff', 0.32), seg: 6, doan: 40 });
    }
    // chăn len vắt tay ghế, có tua
    {
      const cx = -(W / 2 - 0.06),
        P = (v: number): [number, number] => {
          const L = [0.2, 0.41, 0.5],
            t = v * 1.11;
          if (t < L[0]) return [0.128, 0.4 + t];
          if (t < L[0] + L[1]) {
            const a = ((t - L[0]) / L[1]) * nua * 2;
            return [Math.cos(a) * 0.128, 0.6 + Math.sin(a) * 0.128];
          }
          return [-0.13, 0.6 - (t - L[0] - L[1])];
        };
      k.them(
        matCong(
          (u, v) => {
            const [x, y] = P(v),
              g = Math.sin(u * 17) * 0.007 * (v > 0.55 ? 1.6 : 1);
            return [cx + x + (x < 0 ? -g : g) * 1.1, y + (Math.abs(x) < 0.1 ? 0.006 : 0), 0.23 - u * 0.5 + Math.sin(v * 5) * 0.012];
          },
          26,
          34,
          false,
          (_u, v) => {
            const b = Math.floor(v * 17) % 5;
            return b === 1 ? [0.93, 0.6, 0.58] : b === 3 ? [0.62, 0.76, 0.66] : [1, 0.95, 0.86];
          },
        ),
        { mau: '#ffffff', vl: 'len' },
      );
      for (let i = 0; i < 24; i++) {
        const z = -0.265 + i * 0.0212;
        k.ong(
          [
            [cx - 0.132, 0.1, z],
            [cx - 0.14, 0.065, z + 0.003],
            [cx - 0.134, 0.02 + (i % 3) * 0.006, z],
          ],
          0.0045,
          { mau: i % 2 ? '#fbe9d2' : '#f1d3c4', seg: 5, doan: 3, vl: 'len' },
        );
      }
    }
    // gối
    k.nhom({ at: [-0.66, 0.66, -0.02], xoay: [-0.3, 0.35, 0.12] }, () => {
      k.goi(0.44, 0.15, 0.4, { xoay: [nua, 0, 0], mau: '#fdeedb', vl: 'vai', phong: 0.7 });
      hoaHong(k, 0.06, '#e58a8f', { at: [0, 0.02, 0.085], xoay: [nua, 0, 0] });
      for (const s of [-1, 1]) k.them(phien(0.09, 0.05, 0.4), { at: [s * 0.05, -0.01, 0.078], xoay: [0, 0, -s * 1.9], mau: '#8fae7e', vl: 'la' });
    });
    k.nhom({ at: [0.7, 0.64, 0], xoay: [-0.3, -0.4, -0.1] }, () => {
      k.goi(0.4, 0.15, 0.38, { xoay: [nua, 0, 0], mau: '#8fb2a4', vl: 'len', phong: 0.7 });
    });
    k.nhom({ at: [0.32, 0.62, -0.06], xoay: [-0.25, -0.1, 0.06] }, () => {
      k.goi(0.38, 0.14, 0.36, { xoay: [nua, 0, 0], mau: '#eebc6e', vl: 'vai', phong: 0.7 });
    });
  },
  'ghe-may-trung': (k, m) => {
    for (const x of [-1, 1])
      for (const z of [-1, 1])
        k.ong(
          [
            [x * 0.3, 0.02, z * 0.26],
            [x * 0.27, 0.16, z * 0.22],
            [x * 0.22, 0.3, z * 0.17],
          ],
          (t) => 0.02 + 0.008 * t,
          { mau: GO_DAM, vl: 'go', seg: 10 },
        );
    const R = 0.5;
    const vo = (r: number) =>
      matCong(
        (u, v) => {
          const a = (u - 0.5) * 4.55 + Math.PI,
            y = 0.3 + v * 1.05,
            q = Math.sin(Math.min(1, 0.3 + v * 0.86) * Math.PI) ** 0.62,
            rr = r * (0.62 + 0.42 * q) * (v > 0.8 ? 1 - ((v - 0.8) / 0.2) ** 2 * 0.45 : 1);
          return [Math.sin(a) * rr, y, Math.cos(a) * rr * 0.88 + 0.02];
        },
        40,
        22,
      );
    const g = vo(R);
    k.them(g, { mau: '#c98f55', vl: 'may', hoaVan: 0.62, uv: true, co: 1 });
    const vien: V3[] = [];
    for (const [u0, u1, v0, v1] of [
      [0, 0, 0, 1],
      [0, 1, 1, 1],
      [1, 1, 1, 0],
    ] as const)
      for (let i = 0; i < 9; i++) {
        const t = i / 9,
          a = (u0 + (u1 - u0) * t - 0.5) * 4.55 + Math.PI,
          v = v0 + (v1 - v0) * t,
          q = Math.sin(Math.min(1, 0.3 + v * 0.86) * Math.PI) ** 0.62,
          rr = R * (0.62 + 0.42 * q) * (v > 0.8 ? 1 - ((v - 0.8) / 0.2) ** 2 * 0.45 : 1);
        vien.push([Math.sin(a) * rr, 0.3 + v * 1.05, Math.cos(a) * rr * 0.88 + 0.02]);
      }
    vien.push([Math.sin(0.866) * 0.4, 0.3, Math.cos(0.866) * 0.36 + 0.03]);
    k.ong(vien, 0.034, { mau: '#d8a066', vl: 'go', seg: 10, doan: 70 });
    {
      const c = new T.CatmullRomCurve3(
        vien.map((p) => new T.Vector3(...p)),
        false,
        'centripetal',
      );
      for (let i = 1; i < 56; i++) {
        const p = c.getPointAt(i / 56),
          t = c.getTangentAt(i / 56),
          q = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), t), 'YXZ');
        k.tru(0.0385, 0.014, { at: p.toArray(), xoay: [q.x, q.y, q.z], mau: '#efc48c', seg: 9, bo: 0.004 });
      }
    }
    k.tien(
      [
        [0, 0.26],
        [0.3, 0.26],
        [0.36, 0.3],
        [0.4, 0.37],
        [0, 0.37],
      ],
      { mau: '#c98f55', vl: 'may', hoaVan: 0.62, seg: 28 },
    );
    k.goi(0.82, 0.17, 0.74, { at: [0, 0.43, 0.05], mau: tron(m, '#fff3ea', 0.55), vl: 'vai', phong: 0.4, bo: 2.2 });
    k.ong(
      Array.from({ length: 13 }, (_, i): V3 => {
        const a = (i / 12) * nua * 4;
        return [Math.cos(a) * 0.405, 0.43, 0.05 + Math.sin(a) * 0.365];
      }),
      0.009,
      { mau: m, seg: 6, doan: 48 },
    );
    k.nhom({ at: [0.02, 0.68, -0.17], xoay: [-0.28, 0, 0.1] }, () => {
      k.goi(0.42, 0.15, 0.36, { xoay: [nua, 0, 0], mau: m, vl: 'vai', phong: 0.65 });
      hoaNho(k, 0.075, '#fff6ea', { at: [0, 0, 0.083], xoay: [nua, 0, 0], n: 6 });
      for (const s of [-1, 1]) {
        hoaNho(k, 0.03, '#f6c9c2', { at: [s * 0.12, 0.05, 0.066], xoay: [nua, 0, 0] });
        k.them(phien(0.07, 0.035, 0.3), { at: [s * 0.07, -0.05, 0.07], xoay: [0, 0, -s * 1.7], mau: '#8fae7e', vl: 'la' });
      }
      duongChi(
        k,
        [
          [-0.17, 0.14, 0.035],
          [0.17, 0.14, 0.035],
        ],
        '#fff0e2',
      );
      duongChi(
        k,
        [
          [-0.17, -0.14, 0.035],
          [0.17, -0.14, 0.035],
        ],
        '#fff0e2',
      );
    });
  },
  'pouf-len': (k, m) => {
    const n = 12;
    k.them(
      matCong(
        (u, v) => {
          const a = u * nua * 4,
            f = (v - 0.5) * Math.PI,
            g = 1 + 0.055 * Math.cos(a * n);
          const c = Math.pow(Math.abs(Math.cos(f)), 0.55);
          return [
            Math.cos(-a) * 0.33 * c * g,
            0.2 + Math.sign(Math.sin(f)) * Math.pow(Math.abs(Math.sin(f)), 0.75) * 0.2 * (1 - 0.12 * (1 - c)),
            Math.sin(-a) * 0.33 * c * g,
          ];
        },
        96,
        16,
        true,
      ),
      { mau: m, vl: 'len', toi: 0.3, uv: false },
    );
    nutBoc(k, 0, 0.385, 0, m, 0.035);
  },
  'tham-det': (k, m) => {
    k.them(new T.CylinderGeometry(1.35, 1.35, 0.018, 72, 1), { at: [0, 0.01, 0], mau: '#e9d3ba' });
    const g = new T.CircleGeometry(1.34, 72);
    k.them(g, { at: [0, 0.0205, 0], xoay: [-nua, 0, 0], vl: `tham:${m}`, uv: true });
    const r = ngau(8);
    for (let i = 0; i < 150; i++) {
      const a = (i / 150) * nua * 4;
      k.ong(
        [
          [Math.cos(a) * 1.34, 0.012, Math.sin(a) * 1.34],
          [Math.cos(a + (r() - 0.5) * 0.03) * 1.42, 0.006, Math.sin(a + (r() - 0.5) * 0.03) * 1.42],
        ],
        0.0065,
        { mau: '#fbeedd', seg: 4, doan: 1 },
      );
    }
  },
  'ban-tra': (k, m) => {
    const GO = m,
      GO_DAM = tron(m, '#4a2a1c', 0.3);
    k.tien(
      [
        [0, 0.43],
        [0.4, 0.43],
        [0.435, 0.438],
        [0.45, 0.455],
        [0.44, 0.472],
        [0.42, 0.478],
        [0.415, 0.472],
        [0, 0.472],
      ],
      { mau: GO, vl: 'go', seg: 40 },
    );
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * nua * 4 + 0.5;
      k.ong(
        [
          [Math.cos(a) * 0.2, 0.44, Math.sin(a) * 0.2],
          [Math.cos(a) * 0.27, 0.22, Math.sin(a) * 0.27],
          [Math.cos(a) * 0.35, 0.01, Math.sin(a) * 0.35],
        ],
        (t) => 0.026 - 0.008 * t,
        { mau: GO_DAM, vl: 'go', seg: 10 },
      );
    }
    k.tien(
      [
        [0.2, 0.2],
        [0.25, 0.195],
        [0.262, 0.21],
        [0.25, 0.222],
        [0.2, 0.222],
      ],
      { mau: GO, vl: 'go', seg: 28 },
    );
    // khăn ren
    const n = 20;
    k.tien(
      [
        [0, 0.474],
        [0.2, 0.474],
        [0.2, 0.477],
        [0, 0.477],
      ],
      { mau: '#fffaf0', seg: 36, vl: 'vai' },
    );
    for (let i = 0; i < n; i++) {
      const a = (i / n) * nua * 4;
      k.tru(0.032, 0.004, { at: [Math.cos(a) * 0.2, 0.4735, Math.sin(a) * 0.2], mau: '#fffaf0', seg: 10, bo: 0.001 });
      k.cau(0.006, { at: [Math.cos(a) * 0.165, 0.478, Math.sin(a) * 0.165], mau: '#e9b7ae', seg: 6 });
    }
  },
  'ke-sach': (k, m) => {
    const W = 0.92,
      H = 1.95,
      D = 0.3;
    for (const s of [-1, 1]) k.hop(0.045, H, D, { at: [s * (W / 2 - 0.02), H / 2, 0], mau: m, vl: 'go', bo: 0.012 });
    k.hop(W, 0.05, D + 0.04, { at: [0, H, 0.01], mau: m, vl: 'go', bo: 0.018 });
    k.hop(W - 0.05, H - 0.05, 0.02, { at: [0, H / 2, -D / 2 + 0.01], mau: tron(m, '#5b3a2c', 0.22), vl: 'go', bo: 0.004 });
    k.hop(W, 0.09, D + 0.02, { at: [0, 0.045, 0.01], mau: m, vl: 'go', bo: 0.015 });
    {
      const s = new T.Shape();
      s.moveTo(-W / 2, 0);
      s.quadraticCurveTo(-W * 0.25, 0.04, 0, 0.15);
      s.quadraticCurveTo(W * 0.25, 0.04, W / 2, 0);
      s.closePath();
      k.tam(s, 0.03, { at: [0, H + 0.02, D / 2 - 0.02], mau: m, vl: 'go' });
      hoaNho(k, 0.045, '#fbe3d6', { at: [0, H + 0.085, D / 2 + 0.014], xoay: [nua, 0, 0], nhuy: VANG });
    }
    const r = ngau(12),
      tang = [0.09, 0.52, 0.94, 1.33, 1.67];
    for (let t = 0; t < 5; t++) {
      const y = tang[t];
      if (t) k.hop(W - 0.06, 0.03, D - 0.03, { at: [0, y - 0.015, 0], mau: m, vl: 'go', bo: 0.008 });
      const cao = (tang[t + 1] ?? H) - y - 0.08;
      let x = -W / 2 + 0.065;
      const het = W / 2 - 0.06 - (t === 1 ? 0.3 : t === 3 ? 0.26 : t === 0 ? 0 : 0.1);
      if (t === 0) {
        for (const s of [-1, 1]) {
          k.hop(0.38, 0.34, 0.25, { at: [s * 0.205, 0.27, 0.01], mau: '#d9a469', vl: 'may', bo: 0.03, hoaVan: 0.5 });
          k.hop(0.39, 0.03, 0.26, { at: [s * 0.205, 0.44, 0.01], mau: '#c08a52', vl: 'go', bo: 0.012 });
          k.hop(0.1, 0.06, 0.01, { at: [s * 0.205, 0.34, 0.14], mau: '#fff3e0', bo: 0.004 });
        }
        continue;
      }
      while (x < het) {
        const w = 0.025 + r() * 0.03,
          h = cao * (0.62 + r() * 0.36);
        if (x + w > het) break;
        const ng = r() < 0.08 && x > 0;
        sach(k, w, h, 0.19 + r() * 0.04, sachMau[Math.floor(r() * 8)], { at: [x + w / 2 + (ng ? 0.02 : 0), y, 0.01], xoay: [0, 0, ng ? 0.16 : 0] });
        x += w + 0.002 + (ng ? 0.05 : 0);
      }
      if (t === 1)
        k.nhom({ at: [0.27, y, 0.02] }, () => {
          chauHoa(k, 0.075, 0.12, '#fff3e0', '#c8566a');
          for (let i = 0; i < 6; i++) {
            const a = i * 1.05;
            const p: V3[] = [
              [0, 0.11, 0],
              [Math.cos(a) * 0.08, 0.16, Math.sin(a) * 0.07 + 0.03],
              [Math.cos(a) * 0.12, 0.06 - (i % 3) * 0.07, Math.sin(a) * 0.06 + 0.13],
            ];
            canhLa(k, p, '#7ba36c', 7, 0.05);
          }
        });
      if (t === 3)
        k.nhom({ at: [0.28, y, 0.03], xoay: [0, -0.3, 0] }, () => {
          k.hop(0.17, 0.21, 0.018, { at: [0, 0.11, 0], xoay: [-0.14, 0, 0], mau: '#e8b26a', vl: 'kim', bo: 0.008 });
          k.hop(0.135, 0.175, 0.012, { at: [0, 0.111, 0.008], xoay: [-0.14, 0, 0], mau: '#fff6e8', bo: 0.002 });
          k.hop(0.1, 0.13, 0.01, { at: [0, 0.112, 0.012], xoay: [-0.14, 0, 0], mau: '#b7d4cf', bo: 0.002 });
          k.cau(0.026, { at: [0, 0.1, 0.02], mau: '#e58a8f', co: [1, 1, 0.3], seg: 10 });
        });
      if (t === 4)
        k.nhom({ at: [0.33, y, 0.02] }, () => {
          k.tru(0.035, 0.1, { mau: '#fbe9d4', vl: 'bong', seg: 16 });
          k.tru(0.028, 0.02, { at: [0, 0.1, 0], mau: VANG, vl: 'kim', seg: 14 });
        });
    }
  },
  'dep-bong': (k, m) => {
    for (const s of [-1, 1])
      k.nhom({ at: [s * 0.075, 0, s * 0.012], xoay: [0, -s * 0.13, 0] }, () => {
        k.cau(0.06, { at: [0, 0.016, 0], co: [0.92, 0.24, 1.9], mau: tron(m, '#8a5a3f', 0.2), vl: 'vai', seg: 20 });
        k.cau(0.056, { at: [0, 0.03, 0.003], co: [0.86, 0.16, 1.8], mau: '#fff3e4', vl: 'len', seg: 18 });
        k.cau(0.06, { at: [0, 0.034, 0.055], co: [1, 0.72, 1.02], mau: m, vl: 'len', seg: 20 });
        for (const e of [-1, 1]) {
          k.cau(0.016, { at: [e * 0.024, 0.082, 0.035], co: [0.75, 2.1, 0.5], xoay: [-0.35, 0, -e * 0.25], mau: m, vl: 'len', seg: 10 });
          k.cau(0.009, { at: [e * 0.025, 0.084, 0.043], co: [0.7, 2.2, 0.4], xoay: [-0.35, 0, -e * 0.25], mau: '#f3b2b2', seg: 8 });
          k.cau(0.0055, { at: [e * 0.021, 0.052, 0.106], mau: '#4a3028', seg: 8, vl: 'bong' });
          k.cau(0.008, { at: [e * 0.034, 0.04, 0.098], co: [1, 0.6, 0.5], mau: '#f3b2b2', seg: 8 });
        }
        k.cau(0.006, { at: [0, 0.044, 0.114], co: [1.2, 0.8, 0.7], mau: '#d9697e', seg: 8, vl: 'bong' });
      });
  },
  'lo-suoi': (k, m) => {
    k.hop(1.5, 0.09, 0.52, { at: [0, 0.045, 0.06], mau: '#e8cdb0', vl: 'vua', bo: 0.025 });
    const r = ngau(3);
    for (const s of [-1, 1]) {
      k.hop(0.24, 0.98, 0.34, { at: [s * 0.53, 0.56, 0], mau: m, bo: 0.02, toi: 0.12 });
      k.hop(0.15, 0.72, 0.02, { at: [s * 0.53, 0.56, 0.17], mau: tron(m, '#fff', 0.35), bo: 0.012 });
      k.nhom({ at: [s * 0.53, 0.62, 0.185] }, () => {
        canhLa(
          k,
          [
            [0, -0.26, 0],
            [0.02, 0, 0.006],
            [0, 0.22, 0],
          ],
          '#d8b98d',
          8,
          0.055,
        );
      });
      hoaNho(k, 0.045, '#f3cbbd', { at: [s * 0.53, 0.9, 0.185], xoay: [nua, 0, 0], nhuy: VANG });
    }
    k.hop(1.3, 0.2, 0.34, { at: [0, 1.06, 0], mau: m, bo: 0.02 });
    k.hop(1.44, 0.035, 0.42, { at: [0, 1.17, 0.015], mau: m, bo: 0.015 });
    k.hop(1.56, 0.06, 0.47, { at: [0, 1.215, 0.02], mau: tron(m, '#fff', 0.3), bo: 0.025, seg: 3 });
    for (let i = 0; i < 21; i++) k.hop(0.03, 0.035, 0.03, { at: [-0.6 + i * 0.06, 1.135, 0.175], mau: tron(m, '#fff', 0.3), bo: 0.008 });
    hoaNho(k, 0.07, '#eeb3a6', { at: [0, 1.055, 0.175], xoay: [nua, 0, 0], n: 6, nhuy: VANG });
    for (const s of [-1, 1])
      canhLa(
        k,
        [
          [s * 0.07, 1.05, 0.175],
          [s * 0.2, 1.08, 0.18],
          [s * 0.33, 1.045, 0.175],
        ],
        '#c9b184',
        6,
        0.06,
      );
    k.hop(0.84, 0.9, 0.05, { at: [0, 0.5, -0.13], mau: '#6b4338' });
    for (let y = 0; y < 9; y++)
      for (let x = 0; x < 6; x++) {
        const X = -0.36 + x * 0.15 + (y % 2) * 0.07;
        if (Math.abs(X) > 0.4) continue;
        k.hop(0.14, 0.085, 0.03, { at: [X, 0.13 + y * 0.095, -0.1], mau: tron('#a4614d', '#7c4539', r()), bo: 0.01, vl: 'vua' });
      }
    for (const s of [-1, 1])
      for (let y = 0; y < 9; y++)
        k.hop(0.04, 0.085, 0.26, { at: [s * 0.4, 0.13 + y * 0.095, 0.02], mau: tron('#b06b54', '#8a4d3f', r()), bo: 0.008, vl: 'vua' });
    {
      const S = new T.Shape();
      S.moveTo(-0.42, 0.55);
      S.lineTo(-0.42, 0.42);
      S.lineTo(-0.4, 0.42);
      S.quadraticCurveTo(-0.4, 0.06 + 0.74, 0, 0.8 - 0.06 + 0.14);
      S.lineTo(0, 0);
      k.xo.size;
    }
    for (let i = -5; i <= 5; i++) {
      const a = i * 0.142;
      k.hop(0.115, 0.13, 0.3, {
        at: [Math.sin(a) * 0.56, 0.36 + Math.cos(a) * 0.52, 0.02],
        xoay: [0, 0, -a],
        mau: tron('#c07a5f', '#9b5846', r()),
        bo: 0.012,
        vl: 'vua',
      });
    }
    for (const [x, y, z, a] of [
      [-0.08, 0.15, 0.02, 0.2],
      [0.1, 0.15, 0.06, -0.25],
      [0, 0.22, 0.04, 0.05],
    ] as const)
      k.nhom({ at: [x, y, z], xoay: [0, a, 0] }, () => {
        k.ong(
          [
            [-0.2, 0, 0],
            [0, 0.008, 0],
            [0.2, 0, 0],
          ],
          0.042,
          { mau: '#7c5240', vl: 'go', seg: 12 },
        );
        for (const s of [-1, 1]) k.tru(0.034, 0.004, { at: [s * 0.222 + (s > 0 ? 0 : 0), 0, 0], xoay: [0, 0, -s * nua], mau: '#e3b88a', seg: 12 });
      });
    for (const s of [-1, 1])
      k.ong(
        [
          [s * 0.24, 0.09, 0.16],
          [s * 0.24, 0.2, 0.15],
          [s * 0.24, 0.24, 0.17],
        ],
        0.012,
        { mau: '#5a4238', vl: 'kim' },
      );
    k.ong(
      [
        [-0.26, 0.12, 0.15],
        [0.26, 0.12, 0.15],
      ],
      0.01,
      { mau: '#5a4238', vl: 'kim' },
    );
    // trên bệ
    k.nhom({ at: [-0.5, 1.245, 0] }, () => {
      chauHoa(k, 0.075, 0.13, '#fdf1e2', '#c98f55');
      for (let i = 0; i < 7; i++) {
        const a = i * 0.9 + 0.3,
          q = i ? 0.07 : 0,
          y = 0.25 - q * 0.6;
        k.ong(
          [
            [0, 0.11, 0],
            [Math.cos(a) * q, y, Math.sin(a) * q],
          ],
          0.004,
          { mau: '#6f9160', seg: 5, doan: 2 },
        );
        hoaHong(k, 0.036, ['#e58a8f', '#f6c9bd', '#fff0e2'][i % 3], {
          at: [Math.cos(a) * q, y, Math.sin(a) * q],
          xoay: [Math.sin(a) * 0.7 * (q ? 1 : 0), 0, -Math.cos(a) * 0.7 * (q ? 1 : 0)],
        });
      }
    });
    for (const [x, h] of [
      [0.36, 0.15],
      [0.46, 0.1],
      [0.55, 0.19],
    ] as const) {
      k.tru(0.045, 0.014, { at: [x, 1.245, 0.03], mau: VANG, vl: 'kim', seg: 16 });
      k.tru(0.026, h, { at: [x, 1.257, 0.03], mau: '#fff3dd', seg: 14, sang: 0.15 });
      k.ong(
        [
          [x, 1.257 + h, 0.03],
          [x, 1.27 + h, 0.03],
        ],
        0.002,
        { mau: '#5a4238', seg: 4, doan: 1 },
      );
      k.cau(0.011, { at: [x, 1.284 + h, 0.03], co: [0.8, 1.7, 0.8], mau: '#ffd27a', vl: 'den', seg: 8 });
    }
    k.nhom({ at: [0.06, 1.245, -0.05] }, () => {
      k.hop(0.3, 0.04, 0.1, { at: [0, 0.02, 0], mau: GO, vl: 'go', bo: 0.012 });
      k.tru(0.13, 0.07, { at: [0, 0.16, -0.035], xoay: [nua, 0, 0], mau: GO, vl: 'go', seg: 28 });
      k.tru(0.108, 0.006, { at: [0, 0.16, 0.032], xoay: [nua, 0, 0], mau: '#fff8ea', seg: 28 });
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * nua * 4;
        k.cau(i % 3 ? 0.004 : 0.007, { at: [Math.sin(a) * 0.088, 0.16 + Math.cos(a) * 0.088, 0.04], mau: '#8a5a3f', seg: 6 });
      }
      k.hop(0.007, 0.055, 0.004, { at: [-0.014, 0.182, 0.041], xoay: [0, 0, 0.6], mau: '#5a4238', bo: 0.002 });
      k.hop(0.006, 0.08, 0.004, { at: [0.03, 0.17, 0.042], xoay: [0, 0, -1.25], mau: '#5a4238', bo: 0.002 });
    });
  },
  'den-cay': (k, m) => {
    k.tien(
      [
        [0, 0],
        [0.17, 0],
        [0.18, 0.012],
        [0.17, 0.028],
        [0.06, 0.045],
        [0.03, 0.07],
        [0.014, 0.1],
        [0, 0.1],
      ],
      { mau: VANG, vl: 'kim', seg: 30 },
    );
    k.ong(
      [
        [0, 0.06, 0],
        [0, 0.9, 0],
        [0.01, 1.42, 0.02],
        [0.12, 1.64, 0.1],
        [0.26, 1.6, 0.19],
        [0.29, 1.5, 0.21],
      ],
      0.013,
      { mau: VANG, vl: 'kim', seg: 10, doan: 40 },
    );
    k.cau(0.026, { at: [0, 0.9, 0], mau: VANG, vl: 'kim' });
    k.nhom({ at: [0.29, 1.24, 0.21] }, () => {
      const n = 14;
      k.them(
        matCong(
          (u, v) => {
            const a = u * nua * 4,
              r = (0.225 - 0.115 * Math.pow(v, 1.35)) * (1 + 0.028 * Math.cos(a * n)) + (v < 0.03 ? 0.008 : 0);
            return [Math.cos(-a) * r, v * 0.26 + 0.014 * Math.cos(a * n) * (1 - v), Math.sin(-a) * r];
          },
          84,
          10,
          true,
          (_u, v) => {
            const s = 1.12 - 0.2 * v;
            return [s, s * 0.97, s * 0.9];
          },
        ),
        { mau: tron(m, '#ffe6bb', 0.45), vl: 'la' },
      );
      for (let i = 0; i < n; i++) {
        const a = (i / n) * nua * 4;
        k.cau(0.011, { at: [Math.cos(a) * 0.225, -0.012, Math.sin(a) * 0.225], mau: '#fff3dc', seg: 8 });
      }
      k.cau(0.06, { at: [0, 0.08, 0], mau: '#fff0c4', vl: 'den', seg: 12 });
      k.tru(0.03, 0.03, { at: [0, 0.255, 0], mau: VANG, vl: 'kim' });
      k.ong(
        [
          [0.13, 0.06, 0.13],
          [0.13, -0.12, 0.13],
        ],
        0.0025,
        { mau: VANG, vl: 'kim', seg: 5, doan: 1 },
      );
      k.cau(0.012, { at: [0.13, -0.13, 0.13], mau: '#e58a8f', seg: 8 });
    });
  },
  'cay-la': (k, m) => {
    chauHoa(k, 0.21, 0.38, tron(m, '#fff6e6', 0.75), '#4d7fae');
    const r = ngau(17);
    for (let i = 0; i < 13; i++) {
      const a = i * 2.399,
        t = i / 13,
        ng = 0.22 + t * 0.95,
        dai = 0.72 - t * 0.14;
      const m2 = tron('#4f8a5b', '#a9cc82', r() * 0.8);
      k.nhom({ at: [Math.cos(a) * 0.04, 0.33, Math.sin(a) * 0.04], xoay: [0, nua - a, 0] }, () => {
        k.them(phien(dai, 0.27, ng * 0.95, 0.16, { nu: 6, nv: 10, bung: 0.5 }), { xoay: [ng * 0.5, 0, 0], mau: m2, vl: 'la' });
        k.nhom({ xoay: [ng * 0.5, 0, 0] }, () => {
          const q: V3[] = [];
          for (let j = 0; j <= 6; j++) {
            const v = (j / 6) * 0.94;
            q.push([0, v * dai * Math.cos(ng * 0.95 * v) + 0.002, dai * Math.sin(ng * 0.95 * v) * v * 0.8 + 0.006]);
          }
          k.ong(q, (s) => 0.006 - 0.004 * s, { mau: tron(m2, '#eaf5c0', 0.6), seg: 5 });
        });
      });
    }
  },
  'chong-sach': (k) => {
    let y = 0;
    const r = ngau(6);
    for (let i = 0; i < 4; i++) {
      const w = 0.27 - i * 0.018;
      k.nhom({ at: [0, y, 0], xoay: [0, (r() - 0.5) * 0.5, 0] }, () => {
        k.hop(w, 0.042, 0.19, { at: [0, 0.021, 0], mau: sachMau[(i * 3 + 1) % 8], bo: 0.008, vl: 'vai' });
        k.hop(w * 0.975, 0.033, 0.184, { at: [0.004, 0.021, 0.005], mau: '#fff6e4', bo: 0.001 });
      });
      y += 0.043;
    }
    kinhMat(k, [0.01, 0.1705, 0.012], -0.35);
  },
  'cuon-so': (k, m) => {
    k.nhom({ xoay: [0, 0.3, 0] }, () => {
      k.hop(0.24, 0.05, 0.3, { at: [0, 0.025, 0], mau: m, bo: 0.012, vl: 'vai' });
      k.hop(0.232, 0.038, 0.285, { at: [0.006, 0.025, 0], mau: '#fff6e4', bo: 0.002 });
      k.hop(0.09, 0.004, 0.11, { at: [0.01, 0.052, -0.02], mau: '#fffaf0', bo: 0.002 });
      k.hop(0.07, 0.004, 0.07, { at: [0.01, 0.054, -0.03], mau: '#b7d4cf', bo: 0.002 });
      hoaNho(k, 0.022, '#fff0e2', { at: [-0.06, 0.056, 0.09] });
      k.ong(
        [
          [0.07, 0.052, 0.15],
          [0.075, 0.04, 0.19],
          [0.06, 0.02, 0.22],
        ],
        0.005,
        { mau: '#c8566a', dep: 0.3 },
      );
      for (let i = 0; i < 6; i++)
        k.ong(
          [
            [-0.115, 0.05, -0.12 + i * 0.048],
            [-0.135, 0.025, -0.12 + i * 0.048],
            [-0.115, 0, -0.12 + i * 0.048],
          ],
          0.004,
          { mau: VANG, vl: 'kim', seg: 5 },
        );
    });
  },
  'gio-len': (k) => {
    k.tien(
      [
        [0, 0],
        [0.17, 0],
        [0.2, 0.02],
        [0.235, 0.16],
        [0.24, 0.18],
        [0.225, 0.185],
        [0.21, 0.16],
        [0, 0.1],
      ],
      { mau: '#cf965a', vl: 'may', hoaVan: 0.5, seg: 28 },
    );
    k.ong(
      Array.from({ length: 13 }, (_, i): V3 => {
        const a = (i / 12) * nua * 4;
        return [Math.cos(a) * 0.236, 0.185, Math.sin(a) * 0.236];
      }),
      0.014,
      { mau: '#e0ab70', vl: 'go', doan: 40 },
    );
    for (const [x, y, z, r, m] of [
      [-0.08, 0.19, 0.03, 0.1, '#d3607a'],
      [0.09, 0.18, -0.03, 0.095, '#e9b24f'],
      [0.02, 0.26, 0.06, 0.085, '#6fa3a8'],
      [0, 0.17, -0.12, 0.08, '#f3d9cd'],
    ] as const)
      k.nhom({ at: [x, y, z] }, () => {
        k.cau(r, { mau: tron(m, '#3a2030', 0.12), vl: 'len' });
        const q = ngau(Math.floor(r * 1e4));
        for (let i = 0; i < 7; i++) {
          const e: V3 = [q() * 3, q() * 3, q() * 3];
          k.nhom({ xoay: e }, () => {
            for (let j = -2; j <= 2; j++) {
              const h = j * 0.017,
                rr = Math.sqrt(r * r - h * h) + 0.003;
              k.ong(
                Array.from({ length: 8 }, (_, w): V3 => {
                  const a = -1.1 + (w / 7) * 2.2;
                  return [Math.cos(a) * rr, h, Math.sin(a) * rr];
                }),
                0.006,
                { mau: m, seg: 5, doan: 10 },
              );
            }
          });
        }
      });
    for (const s of [0, 0.5]) {
      k.ong(
        [
          [0.02, 0.24, 0.04],
          [-0.12 + s * 0.4, 0.5, -0.1],
        ],
        0.006,
        { mau: '#e6bd86', vl: 'go', doan: 1 },
      );
      k.cau(0.014, { at: [-0.12 + s * 0.4, 0.5, -0.1], mau: '#c8566a', seg: 8 });
    }
  },
  'khung-anh': (k, m, hat = 0) => {
    k.hop(0.5, 0.64, 0.035, { at: [0, 0, 0.02], mau: m, vl: 'go', bo: 0.012 });
    k.hop(0.41, 0.55, 0.03, { at: [0, 0, 0.028], mau: '#fff8ec', bo: 0.004 });
    for (const x of [-1, 1]) for (const y of [-1, 1]) hoaNho(k, 0.03, tron(m, '#fff', 0.3), { at: [x * 0.22, y * 0.29, 0.042], xoay: [nua, 0, 0], nhuy: VANG });
    if (hat === KHUNG_TRONG) return;
    const kieu = mauTranh(hat);
    k.hop(0.31, 0.44, 0.01, { at: [0, 0, 0.042], mau: NEN_TRANH[kieu], bo: 0.002 });
    veTranh(k, kieu);
  },
  'ke-treo': (k, m) => {
    k.hop(0.9, 0.04, 0.22, { at: [0, 0, 0.11], mau: m, vl: 'go', bo: 0.012 });
    for (const s of [-1, 1])
      k.ong(
        [
          [s * 0.32, -0.02, 0.18],
          [s * 0.32, -0.08, 0.1],
          [s * 0.32, -0.17, 0.03],
          [s * 0.32, -0.2, 0.015],
        ],
        0.015,
        { mau: tron(m, '#5b3a2c', 0.3), vl: 'go' },
      );
    let x = -0.4;
    const r = ngau(31);
    for (let i = 0; i < 6; i++) {
      const w = 0.035 + r() * 0.02;
      sach(k, w, 0.2 + r() * 0.06, 0.15, sachMau[i], { at: [x + w / 2, 0.02, 0.11] });
      x += w + 0.003;
    }
    k.nhom({ at: [0.18, 0.02, 0.11] }, () => {
      chauHoa(k, 0.07, 0.1, '#fff3e0', '#c8566a');
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4;
        k.them(phien(0.12, 0.055, 0.7, 0.3), { at: [0, 0.085, 0], xoay: [0.3 + i * 0.08, a, 0], mau: tron('#5f9364', '#a9cc82', r()), vl: 'la' });
      }
      canhLa(
        k,
        [
          [0.05, 0.09, 0.03],
          [0.12, 0.08, 0.08],
          [0.14, -0.15, 0.1],
          [0.12, -0.38, 0.09],
        ],
        '#7ba36c',
        12,
        0.05,
      );
      canhLa(
        k,
        [
          [-0.04, 0.09, 0.04],
          [-0.09, 0.07, 0.1],
          [-0.1, -0.08, 0.12],
          [-0.08, -0.24, 0.11],
        ],
        '#8db07a',
        8,
        0.05,
      );
    });
    k.nhom({ at: [0.37, 0.02, 0.11] }, () => {
      k.tru(0.045, 0.06, { mau: '#e9b1a6', vl: 'bong' });
      k.tru(0.03, 0.05, { at: [0, 0.05, 0], mau: '#fff3dd' });
      k.cau(0.01, { at: [0, 0.115, 0], co: [0.8, 1.7, 0.8], mau: '#ffd27a', vl: 'den', seg: 8 });
    });
  },
  'day-den': (k) => {
    const p: V3[] = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      p.push([-1.1 + t * 2.2, -0.24 * Math.sin(t * Math.PI) * 1, 0.04]);
    }
    k.ong(p, 0.004, { mau: '#7a5a48', seg: 5, doan: 30 });
    for (let i = 1; i < 12; i++) {
      const [x, y, z] = p[i];
      k.tru(0.009, 0.022, { at: [x, y - 0.024, z], mau: '#7a5a48', seg: 8 });
      k.cau(0.017, { at: [x, y - 0.045, z], co: [1, 1.45, 1], mau: '#ffd88f', vl: 'den', seg: 10 });
    }
  },
  // đĩa, cần kim và nốt nhạc là phần cử động, xem do-song.ts
  'may-hat': (k, m) => {
    const toi = tron(m, '#6b2f38', 0.28);
    k.hop(0.42, 0.13, 0.36, { at: [0, 0.085, 0], mau: m, bo: 0.03, vl: 'vai', seg: 3 });
    for (const x of [-1, 1]) for (const z of [-1, 1]) k.tru(0.016, 0.025, { at: [x * 0.16, 0, z * 0.13], mau: VANG, vl: 'kim' });
    // nẹp da và góc vàng quanh thân vali
    k.hop(0.424, 0.012, 0.364, { at: [0, 0.128, 0], mau: toi, bo: 0.005 });
    for (const x of [-1, 1]) k.hop(0.03, 0.05, 0.03, { at: [x * 0.198, 0.045, 0.168], mau: VANG, vl: 'kim', bo: 0.012 });
    k.hop(0.39, 0.012, 0.33, { at: [0, 0.152, 0], mau: '#fbead2', bo: 0.006 });
    k.tru(0.146, 0.004, { at: [-0.04, 0.1575, 0], mau: '#e9cfae', seg: 40, bo: 0.002 });
    // màng loa vải kem, hai núm vặn ở mặt trước
    k.hop(0.2, 0.066, 0.006, { at: [-0.075, 0.076, 0.18], mau: '#fbead2', vl: 'may', bo: 0.003, hoaVan: 0.5 });
    for (const [w, h, x, y] of [
      [0.21, 0.006, -0.075, 0.11],
      [0.21, 0.006, -0.075, 0.042],
      [0.006, 0.07, -0.178, 0.076],
      [0.006, 0.07, 0.028, 0.076],
    ] as const)
      k.hop(w, h, 0.01, { at: [x, y, 0.182], mau: VANG, vl: 'kim', bo: 0.002 });
    for (const x of [0.075, 0.125]) {
      k.tru(0.016, 0.014, { at: [x, 0.076, 0.178], xoay: [nua, 0, 0], mau: VANG, vl: 'kim', seg: 16 });
      k.hop(0.0025, 0.012, 0.002, { at: [x, 0.083, 0.1925], mau: '#7a4f3a', bo: 0.001 });
    }
    // bệ cần kim, giá đỡ cần
    k.tru(0.021, 0.012, { at: [0.148, 0.157, -0.115], mau: '#fffaf0', vl: 'bong', seg: 20 });
    k.tru(0.009, 0.03, { at: [0.148, 0.166, -0.115], mau: VANG, vl: 'kim', seg: 12 });
    k.tru(0.004, 0.022, { at: [0.158, 0.157, 0.03], mau: VANG, vl: 'kim', seg: 8 });
    // nắp vali mở, lót hoa nhí, túi ruy băng cài một vỏ đĩa
    k.nhom({ at: [0, 0.15, -0.168], xoay: [1.4, 0, 0] }, () => {
      k.hop(0.42, 0.045, 0.32, { at: [0, 0, -0.16], mau: m, bo: 0.02, vl: 'vai', seg: 3 });
      k.hop(0.37, 0.006, 0.27, { at: [0, 0.0225, -0.16], mau: '#fff3e2', bo: 0.003 });
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 4; j++)
          hoaNho(k, 0.011, (i + j) % 2 ? tron(m, '#fff', 0.3) : '#f3cf8f', {
            at: [-0.148 + i * 0.074 + (j % 2 ? 0.018 : -0.018), 0.027, -0.052 - j * 0.072],
            n: 4,
            nhuy: '#fffaf0',
          });
      // vỏ đĩa cài sau dải ruy băng
      k.nhom({ at: [-0.075, 0.031, -0.135], xoay: [0, 0.08, 0] }, () => {
        k.hop(0.15, 0.006, 0.15, { mau: '#f6d9cf', bo: 0.002 });
        k.tru(0.05, 0.002, { at: [0, 0.003, 0], mau: '#fffaf0', seg: 28, bo: 0.001 });
        hoaHong(k, 0.03, '#e58a8f', { at: [0, 0.006, 0] });
      });
      k.hop(0.38, 0.004, 0.022, { at: [0, 0.0385, -0.095], mau: toi, bo: 0.002 });
      no(k, [0.105, 0.043, -0.095], 0.032, toi, [-nua, 0, 0]);
    });
  },
  'tu-thap': (k, m) => {
    const W = 1.05,
      H = 0.62,
      D = 0.42;
    for (const x of [-1, 1])
      for (const z of [-1, 1])
        k.tien(
          [
            [0, 0],
            [0.014, 0],
            [0.022, 0.14],
            [0.022, 0.15],
          ],
          { at: [x * 0.46, 0, z * 0.16], mau: GO_DAM, vl: 'go' },
        );
    k.hop(W, H - 0.14, D, { at: [0, 0.14 + (H - 0.14) / 2, 0], mau: m, vl: 'go', bo: 0.025 });
    k.hop(W + 0.05, 0.035, D + 0.04, { at: [0, H, 0], mau: tron(m, '#fff', 0.12), vl: 'go', bo: 0.014 });
    for (const s of [-1, 1]) {
      k.hop(W / 2 - 0.06, H - 0.23, 0.018, { at: [s * W * 0.245, 0.38, D / 2], mau: tron(m, '#fff', 0.16), vl: 'go', bo: 0.008 });
      k.hop(W / 2 - 0.14, H - 0.31, 0.014, { at: [s * W * 0.245, 0.38, D / 2 + 0.008], mau: '#d9a469', vl: 'may', bo: 0.004, hoaVan: 0.5 });
      k.cau(0.016, { at: [s * 0.045, 0.4, D / 2 + 0.024], mau: VANG, vl: 'kim', seg: 10 });
    }
  },
  'lo-hoa': (k, m) => {
    k.tien(
      [
        [0, 0],
        [0.05, 0],
        [0.075, 0.03],
        [0.085, 0.08],
        [0.065, 0.14],
        [0.04, 0.175],
        [0.045, 0.2],
        [0.052, 0.205],
        [0.044, 0.205],
        [0.034, 0.18],
        [0, 0.17],
      ],
      { mau: tron(m, '#fff', 0.35), vl: 'bong', toi: 0.15, seg: 28 },
    );
    const r = ngau(22);
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        q = i ? 0.05 + r() * 0.05 : 0,
        y = 0.38 - q * 0.5 + r() * 0.04;
      const p: V3 = [Math.cos(a) * q, y, Math.sin(a) * q];
      k.ong([[0, 0.18, 0], [p[0] * 0.5, (y + 0.18) / 2, p[2] * 0.5], p], 0.0045, { mau: '#6f9160', seg: 5, doan: 4 });
      const x: V3 = [Math.sin(a) * q * 7, 0, -Math.cos(a) * q * 7];
      if (i % 3 === 2) hoaNho(k, 0.045, '#fff8ee', { at: p, xoay: x, n: 8 });
      else hoaHong(k, 0.042, i % 3 ? '#f2b6ae' : '#d9697e', { at: p, xoay: x });
      if (i % 2) k.them(phien(0.09, 0.045, 0.6), { at: [p[0] * 0.5, y - 0.1, p[2] * 0.5], xoay: [0.9, nua - a, 0], mau: '#7da073', vl: 'la' });
    }
  },
  // nệm tròn của mèo, mèo thật ở meo-con.ts
  meo: (k, m) => {
    k.them(
      matCong(
        (u, v) => {
          const a = u * nua * 4,
            b = v * nua * 4,
            g = 1 + 0.05 * Math.cos(a * 10);
          return [Math.cos(-a) * (0.185 + Math.cos(b) * 0.05 * g), 0.05 + Math.sin(b) * 0.046 * g, Math.sin(-a) * (0.185 + Math.cos(b) * 0.05 * g)];
        },
        90,
        14,
        true,
      ),
      { mau: m, vl: 'len', toi: 0.22 },
    );
    k.tien(
      [
        [0, 0.012],
        [0.17, 0.012],
        [0.18, 0.03],
        [0.15, 0.052],
        [0.06, 0.046],
        [0, 0.045],
      ],
      { mau: '#fff3e6', vl: 'len', seg: 30 },
    );
    k.nhom({ at: [0, 0.047, 0.02] }, () => {
      k.cau(0.03, { at: [0, 0.003, 0.012], co: [1.2, 0.16, 1], mau: tron(m, '#fff', 0.1), vl: 'vai', seg: 12 });
      for (const [x, z] of [
        [-0.042, -0.018],
        [-0.016, -0.036],
        [0.016, -0.036],
        [0.042, -0.018],
      ] as const)
        k.cau(0.0135, { at: [x, 0.003, z], co: [0.9, 0.3, 1.15], mau: tron(m, '#fff', 0.1), vl: 'vai', seg: 9 });
    });
    for (const s of [-1, 1])
      k.them(phien(0.07, 0.055, 0.4, 0.3), { at: [s * 0.03, 0.085, 0.235], xoay: [1.1, s * 1.2, 0], mau: tron(m, '#a4434f', 0.3), vl: 'vai' });
    k.cau(0.014, { at: [0, 0.085, 0.236], mau: tron(m, '#a4434f', 0.2), vl: 'vai', seg: 8 });
  },
  'ban-cong': (k) => {
    k.cau(0.01);
  },
};
export function tachTra(k: Khoi) {
  k.tien(
    [
      [0, 0],
      [0.05, 0],
      [0.085, 0.008],
      [0.09, 0.013],
      [0.082, 0.013],
      [0.045, 0.006],
      [0, 0.006],
    ],
    { mau: '#fffaf0', vl: 'bong', seg: 28 },
  );
  k.tien(
    [
      [0.078, 0.0125],
      [0.082, 0.0145],
      [0.086, 0.0135],
    ],
    { mau: '#d9697e', vl: 'bong', seg: 28 },
  );
  k.tien(
    [
      [0, 0.006],
      [0.028, 0.006],
      [0.032, 0.014],
      [0.046, 0.04],
      [0.052, 0.075],
      [0.049, 0.076],
      [0.043, 0.042],
      [0.03, 0.02],
      [0, 0.018],
    ],
    { mau: '#fffaf0', vl: 'bong', seg: 28 },
  );
  k.tru(0.047, 0.002, { at: [0, 0.064, 0], mau: '#a8633f', vl: 'bong', seg: 24 });
  k.ong(
    [
      [0.046, 0.064, 0],
      [0.075, 0.064, 0],
      [0.078, 0.038, 0],
      [0.042, 0.03, 0],
    ],
    0.005,
    { mau: '#fffaf0', vl: 'bong', seg: 8 },
  );
  k.tien(
    [
      [0.0505, 0.068],
      [0.0525, 0.07],
      [0.0515, 0.072],
    ],
    { mau: '#d9697e', vl: 'bong', seg: 28 },
  );
  for (const a of [0, 0.6, -0.6])
    hoaNho(k, a ? 0.009 : 0.014, a ? '#8fae7e' : '#d9697e', { at: [Math.sin(a) * 0.049, 0.042, Math.cos(a) * 0.049], xoay: [nua - 0.25, a, 0] });
}

/** Dựng một món thành nhóm lưới. */
const daNan = new Map<string, Khoi>();
/** Nặn trước, chưa gộp lưới: chia đôi việc nặng cho lúc dựng rải ra nhiều khung. `dungDo` cùng tên, màu, hạt sẽ dùng lại. */
export function nanTruoc(id: string, mau: string, hat: number) {
  daNan.clear();
  const f = nan[id] ?? nan2[id] ?? nan3[id];
  if (!f) return;
  const k = new Khoi();
  f(k, mau, hat);
  daNan.set(`${id}|${mau}|${hat}`, k);
}
export function dungDo(id: string, mau = '#ffffff', hat = 0): T.Group {
  const kh = `${id}|${mau}|${hat}`,
    san = daNan.get(kh),
    k = san ?? new Khoi();
  daNan.delete(kh);
  if (!san)
    (nan[id] ?? nan2[id] ?? nan3[id] ?? ((q) => q.hop(0.3, 0.3, 0.3, { at: [0, 0.15, 0], mau: '#e8b4ae' })))(k, mau, hat);
  const n = k.ra();
  n.name = id;
  return n;
}
void goi;
void bong;
type _x = V2;
export type { _x };
