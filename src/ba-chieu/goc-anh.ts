// Góc chụp ảnh: rèm nền năm phông, ghế đôn, tủ máy ảnh in dải bốn tấm. Cả tệp chỉ tải khi lên tầng trên hoặc mở màn bày đồ.
import * as T from 'three';
import type { Mon3, TienTrinh } from '../luu';
import { khoAnh } from '../luu';
import type { Manh } from '../du-lieu/so';
import { timDo3 } from '../du-lieu/nha-3d';
import { amThanh } from '../am-thanh';
import { cacTab, h, nut } from '../giao-dien/chung';
import { vienMem } from './chat-lieu';
import { dan } from './chuyen-dong';
import { hoaNho } from './do';
import { tamBong } from './do-dat';
import { gopGlb, napGlb } from './kho-glb';
import { Khoi, matCong, ngau, tron } from './khoi';
import { no } from './nha';
import { batBong, gonMon } from './nhe';
import type { NguoiMoi } from './nguoi-glb';

// ---------- Năm phông nền, vẽ trên khung 512 x 704 ----------
type Ve = (g: CanvasRenderingContext2D) => void;
const RONG = 512,
  CAOP = 704;
const chuyen = (g: CanvasRenderingContext2D, ds: string[]) => {
  const n = g.createLinearGradient(0, 0, 0, CAOP);
  ds.forEach((m, i) => n.addColorStop(i / (ds.length - 1), m));
  g.fillStyle = n;
  g.fillRect(0, 0, RONG, CAOP);
};
const dom = (g: CanvasRenderingContext2D, x: number, y: number, r: number, mau: string, a: number) => {
  const q = g.createRadialGradient(x, y, 0, x, y, r);
  q.addColorStop(0, mau);
  q.addColorStop(1, mau.length === 7 ? mau + '00' : 'rgba(255,255,255,0)');
  g.globalAlpha = a;
  g.fillStyle = q;
  g.fillRect(x - r, y - r, r * 2, r * 2);
  g.globalAlpha = 1;
};
const hoaVe = (g: CanvasRenderingContext2D, x: number, y: number, r: number, a: number, mau: string, nhuy = '#eebf5c', n = 5) => {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.fillStyle = mau;
  for (let i = 0; i < n; i++) {
    g.rotate((Math.PI * 2) / n);
    g.beginPath();
    g.ellipse(0, -r * 0.6, r * 0.4, r * 0.52, 0, 0, 7);
    g.fill();
  }
  g.fillStyle = nhuy;
  g.beginPath();
  g.arc(0, 0, r * 0.28, 0, 7);
  g.fill();
  g.restore();
};
const laVe = (g: CanvasRenderingContext2D, x: number, y: number, dai: number, a: number, mau: string) => {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.fillStyle = mau;
  g.beginPath();
  g.moveTo(0, 0);
  g.quadraticCurveTo(dai * 0.36, -dai * 0.5, 0, -dai);
  g.quadraticCurveTo(-dai * 0.36, -dai * 0.5, 0, 0);
  g.fill();
  g.restore();
};
const saoVe = (g: CanvasRenderingContext2D, x: number, y: number, r: number, mau: string, canh = 5, lom = 0.46, a = 0) => {
  g.fillStyle = mau;
  g.beginPath();
  for (let i = 0; i < canh * 2; i++) {
    const q = (i / (canh * 2)) * Math.PI * 2 + a,
      d = i % 2 ? r * lom : r;
    g.lineTo(x + Math.sin(q) * d, y - Math.cos(q) * d);
  }
  g.closePath();
  g.lineJoin = 'round';
  g.lineWidth = r * 0.24;
  g.strokeStyle = mau;
  g.stroke();
  g.fill();
};
const timVe = (g: CanvasRenderingContext2D, x: number, y: number, r: number, mau: string, a = 0) => {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.fillStyle = mau;
  g.beginPath();
  g.moveTo(0, r * 0.95);
  g.bezierCurveTo(-r * 1.5, -r * 0.05, -r * 0.8, -r * 1.15, 0, -r * 0.4);
  g.bezierCurveTo(r * 0.8, -r * 1.15, r * 1.5, -r * 0.05, 0, r * 0.95);
  g.fill();
  g.restore();
};
const mayVe = (g: CanvasRenderingContext2D, x: number, y: number, w: number, mau: string) => {
  const lop = (dy: number, m: string) => {
    g.fillStyle = m;
    g.beginPath();
    for (const [a, b, r] of [
      [-0.36, 0.02, 0.15],
      [-0.17, -0.09, 0.2],
      [0.08, -0.13, 0.23],
      [0.3, -0.01, 0.17],
    ]) {
      g.moveTo(x + a * w + r * w, y + b * w + dy);
      g.arc(x + a * w, y + b * w + dy, r * w, 0, 7);
    }
    g.roundRect(x - w * 0.5, y - w * 0.02 + dy, w, w * 0.18, w * 0.09);
    g.fill();
  };
  lop(w * 0.035, tron('#a9cbe6', mau, 0.3));
  lop(0, mau);
};
const PHONG_VE: Ve[] = [
  (g) => {
    chuyen(g, ['#f8d3d2', '#f5c3c4', '#efb1b6']);
    dom(g, 256, 250, 330, '#fff4ee', 0.6);
  },
  (g) => {
    chuyen(g, ['#fff6e6', '#fdeed8', '#f8e3c8']);
    const r = ngau(11),
      cho: [number, number][] = [];
    for (let i = 0; i < 700 && cho.length < 62; i++) {
      const x = 14 + r() * 484,
        y = 14 + r() * 676;
      if (cho.some(([a, b]) => Math.hypot(a - x, b - y) < 58)) continue;
      const k = cho.length;
      cho.push([x, y]);
      const c = 13 + r() * 6,
        a = r() * 6;
      for (const s of [-1, 1]) laVe(g, x, y, c * 1.75, a + 2.6 + s * 0.55, s > 0 ? '#a9bf8d' : '#8fab7a');
      hoaVe(g, x, y, c, a, ['#ea9a92', '#f4b9a6', '#d7868d', '#f2c27a', '#b9a6d6'][k % 5], k % 5 === 3 ? '#c97b4a' : '#fbe2a0');
    }
    for (let i = 0; i < 90; i++) {
      const x = r() * RONG,
        y = r() * CAOP;
      if (cho.some(([a, b]) => Math.hypot(a - x, b - y) < 30)) continue;
      g.fillStyle = ['#efb9ae', '#c3cfa6', '#f0cf94'][i % 3];
      g.beginPath();
      g.arc(x, y, 2.6, 0, 7);
      g.fill();
    }
  },
  (g) => {
    chuyen(g, ['#8fc4e8', '#b7dcf0', '#e6f1ee', '#fde9dc']);
    dom(g, 400, 470, 260, '#fff3d8', 0.7);
    for (const [x, y, w, m] of [
      [120, 150, 190, '#ffffff'],
      [404, 236, 210, '#ffffff'],
      [70, 372, 170, '#fffaf4'],
      [318, 436, 150, '#fff6ee'],
      [440, 566, 200, '#fff3ea'],
      [150, 610, 260, '#fff5ee'],
      [350, 78, 96, '#fbfdff'],
    ] as [number, number, number, string][])
      mayVe(g, x, y, w, m);
  },
  (g) => {
    chuyen(g, ['#2b3566', '#46508c', '#7a6fa6', '#c493a8']);
    dom(g, 372, 150, 190, '#ffe9b8', 0.4);
    const r = ngau(5);
    for (let i = 0; i < 95; i++) {
      g.globalAlpha = 0.35 + r() * 0.6;
      g.fillStyle = '#fff6dc';
      g.beginPath();
      g.arc(r() * RONG, r() * CAOP * 0.92, 0.9 + r() * 1.7, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
    for (let i = 0; i < 19; i++) {
      const x = 26 + ((i * 197) % 462),
        y = 48 + ((i * 263) % 590);
      if (Math.hypot(x - 372, y - 150) < 84) continue;
      saoVe(g, x, y, 7 + r() * 8, i % 3 ? '#ffe6a6' : '#fff7e0', 5, 0.46, r() - 0.5);
    }
    // trăng khuyết: vẽ riêng một tấm rồi khoét
    const c = document.createElement('canvas');
    c.width = c.height = 120;
    const q = c.getContext('2d')!;
    q.fillStyle = '#ffeebf';
    q.beginPath();
    q.arc(60, 60, 52, 0, 7);
    q.fill();
    q.globalCompositeOperation = 'destination-out';
    q.beginPath();
    q.arc(86, 46, 46, 0, 7);
    q.fill();
    g.drawImage(c, 312, 90);
    for (const [x, y, w] of [
      [90, 640, 230],
      [330, 676, 280],
    ])
      mayVe(g, x, y, w, '#e8c5cf');
  },
  (g) => {
    g.fillStyle = '#fffaf0';
    g.fillRect(0, 0, RONG, CAOP);
    const o = 32;
    g.fillStyle = 'rgba(126,174,134,.54)';
    for (let i = 0; i < RONG / o; i += 2) g.fillRect(i * o, 0, o, CAOP);
    for (let i = 0; i < CAOP / o; i += 2) g.fillRect(0, i * o, RONG, o);
    // vài bông cúc nhỏ thêu ở giao ô
    for (let j = 0; j < 11; j += 1)
      for (let i = (j % 2) * 2; i < 8; i += 4) hoaVe(g, i * 64 + 48, j * 64 + 48, 13, 0.3, '#ffffff', '#f0bf5a', 7);
  },
];
export const SO_PHONG = PHONG_VE.length;
/** Màu giấy, màu nhấn, màu chữ của dải ảnh theo từng phông. */
const GIAY: [string, string, string][] = [
  ['#fff5f1', '#e59aa0', '#a4594f'],
  ['#fffaf0', '#e8a58f', '#8a6248'],
  ['#f3fafd', '#8fbfdf', '#5f7f8c'],
  ['#343d70', '#f7d98f', '#fff0cc'],
  ['#fbfdf5', '#a5c08f', '#6d8262'],
];
const vePhong = (kieu: number, w: number, cao: number, c = document.createElement('canvas')) => {
  c.width = w;
  c.height = cao;
  const g = c.getContext('2d')!,
    s = Math.max(w / RONG, cao / CAOP);
  g.scale(s, s);
  PHONG_VE[kieu % SO_PHONG](g);
  return c;
};
const khoPhong = new Map<number, T.MeshStandardMaterial>();
const chatPhong = (kieu: number) => {
  let m = khoPhong.get(kieu);
  if (!m) {
    const t = new T.CanvasTexture(vePhong(kieu, RONG, CAOP));
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    m = new T.MeshStandardMaterial({ map: t, vertexColors: true, side: T.DoubleSide, roughness: 0.95 });
    vienMem(m, 0.35, '#fff0dc');
    khoPhong.set(kieu, m);
  }
  return m;
};

// ---------- Hình ----------
/** Chỗ đứng chụp, chỗ kê ghế đôn khi chưa dùng, chỗ tủ máy, tính theo món. */
const CHO = [0, 0.1] as const,
  DON = [0.45, -0.1] as const,
  TU = [-0.6, 0.2] as const,
  NEN = -0.42,
  KHE = 0.655;
const DAI_W = 0.074;
const VANG = '#e6b45c',
  KEM = '#fdf0df';

function hinhReme(): T.BufferGeometry {
  const NEP = 13,
    W = 1.32;
  return matCong(
    (u, v) => {
      const s = (1 - v) * 2.02,
        r = 0.1;
      let y: number, z: number, nx: number, nz: number;
      if (s < 1.72) [y, z, nx, nz] = [1.83 - s, 0, 0, 1];
      else if (s < 1.72 + r * 1.571) {
        const a = (s - 1.72) / r;
        [y, z, nx, nz] = [0.012 + r * (1 - Math.sin(a)), r * (1 - Math.cos(a)), Math.sin(a), Math.cos(a)];
      } else [y, z, nx, nz] = [0.012, r + s - 1.72 - r * 1.571, 1, 0];
      const e = (0.017 + 0.006 * Math.sin(u * 9)) * (1 - 0.8 * T.MathUtils.smoothstep(s, 1.6, 1.95)) * (0.65 + 0.35 * v),
        p = Math.sin(u * Math.PI * 2 * NEP + Math.sin(s * 2.1) * 0.25) * e;
      return [(u - 0.5) * W, y + nx * (p + e), z + nz * p];
    },
    NEP * 8,
    16,
    false,
    (u, v) => {
      const p = Math.sin(u * Math.PI * 2 * NEP + Math.sin((1 - v) * 4.24) * 0.25),
        k = 0.9 + 0.1 * p - 0.06 * T.MathUtils.smoothstep(v, 0.9, 1);
      return [k, k * (0.985 + 0.015 * p), k * (0.97 + 0.03 * p)];
    },
  );
}
/** Máy ảnh đời cũ: thân vỏ bạc hà, bọc da nâu, ống kính viền đồng, chảo đèn. Ống kính quay về +Z. */
function mayAnh(k: Khoi) {
  const V = '#a9c9b6';
  k.hop(0.2, 0.118, 0.082, { at: [0, 0.075, 0], mau: '#7d5140', bo: 0.018, vl: 'mo' });
  k.hop(0.204, 0.03, 0.086, { at: [0, 0.133, 0], mau: V, bo: 0.012, vl: 'bong' });
  k.hop(0.204, 0.018, 0.086, { at: [0, 0.02, 0], mau: V, bo: 0.008, vl: 'bong' });
  for (const y of [0.031, 0.117]) k.hop(0.206, 0.004, 0.088, { at: [0, y, 0], mau: VANG, bo: 0.002, vl: 'kim' });
  k.nhom({ at: [0, 0.072, 0.04], xoay: [Math.PI / 2, 0, 0] }, () => {
    k.tien(
      [
        [0.054, 0],
        [0.054, 0.012],
        [0.047, 0.016],
        [0.047, 0.034],
        [0.05, 0.036],
        [0.05, 0.052],
        [0.043, 0.056],
        [0.039, 0.05],
      ],
      { mau: VANG, vl: 'kim', seg: 28 },
    );
    k.tien(
      [
        [0.0475, 0.018],
        [0.0485, 0.026],
        [0.0475, 0.034],
      ],
      { mau: '#5b3a30', seg: 28 },
    );
    k.cau(0.039, { at: [0, 0.04, 0], co: [1, 0.36, 1], mau: '#2f2a3c', mauTren: '#6f7fa6', vl: 'bong', seg: 18 });
    k.cau(0.008, { at: [-0.014, 0.053, -0.014], co: [1, 0.3, 1], mau: '#ffffff', vl: 'bong', seg: 8 });
  });
  k.hop(0.05, 0.028, 0.05, { at: [0, 0.158, 0], mau: V, bo: 0.008, vl: 'bong' });
  k.hop(0.032, 0.015, 0.006, { at: [0, 0.158, 0.025], mau: '#3a3850', bo: 0.002, vl: 'bong' });
  k.tru(0.0095, 0.014, { at: [-0.07, 0.147, 0], mau: VANG, vl: 'kim', seg: 14, bo: 0.003 });
  k.tru(0.014, 0.01, { at: [0.072, 0.147, 0], mau: '#fbe9d2', vl: 'kim', seg: 16, bo: 0.003 });
  // chảo đèn chớp bên hông
  k.ong(
    [
      [0.1, 0.07, 0],
      [0.128, 0.08, 0],
      [0.132, 0.15, 0.004],
      [0.132, 0.185, 0.01],
    ],
    0.0055,
    { mau: VANG, vl: 'kim', seg: 8, doan: 12 },
  );
  k.nhom({ at: [0.132, 0.2, 0.006], xoay: [Math.PI / 2, 0, 0] }, () => {
    k.tien(
      [
        [0.004, 0],
        [0.024, 0.005],
        [0.041, 0.018],
        [0.049, 0.034],
        [0.0465, 0.034],
        [0.038, 0.02],
        [0.02, 0.008],
        [0.0005, 0.006],
      ],
      { mau: '#f6dcae', vl: 'kim', seg: 24 },
    );
    k.cau(0.0125, { at: [0, 0.021, 0], mau: '#fff4d8', vl: 'den', seg: 10 });
  });
}
let mauGoc: T.Group | null = null;
/** Hình gốc nặn một lần, các bản sau dùng chung lưới. */
function hinhGoc(): T.Group {
  if (!mauGoc) for (const _ of nanGoc());
  return mauGoc!;
}
/** Nặn sẵn hình gốc từng chặng qua việc nền, để lúc góc chụp ảnh hiện ra không khựng. */
export async function nanSanGoc(viec: <R>(f: () => R) => Promise<R>) {
  const nan = nanGoc();
  while (!mauGoc && !(await viec(() => nan.next().done)));
}
/** Các chỗ `yield` chia việc nặn thành mẩu nhỏ. */
function* nanGoc(): Generator<undefined, void> {
  const goc = new T.Group(),
    k = new Khoi();
  // khung treo rèm
  for (const s of [-1, 1]) {
    k.tien(
      [
        [0, 0],
        [0.085, 0],
        [0.088, 0.012],
        [0.06, 0.026],
        [0.03, 0.038],
        [0.021, 0.06],
        [0.018, 0.3],
        [0.0225, 0.33],
        [0.018, 0.36],
        [0.017, 1.83],
        [0.024, 1.85],
        [0.016, 1.875],
        [0, 1.88],
      ],
      { at: [s * 0.71, 0, NEN], mau: KEM, seg: 18 },
    );
    k.cau(0.029, { at: [s * 0.71, 1.902, NEN], mau: VANG, vl: 'kim', seg: 14 });
    // đèn cầu nhỏ
    k.ong(
      [
        [s * 0.71, 1.4, NEN],
        [s * 0.71, 1.375, NEN + 0.07],
        [s * 0.7, 1.41, NEN + 0.11],
        [s * 0.7, 1.45, NEN + 0.11],
      ],
      0.0065,
      { mau: VANG, vl: 'kim', seg: 8, doan: 12 },
    );
    k.tien(
      [
        [0.004, 0],
        [0.03, 0.008],
        [0.034, 0.018],
        [0.028, 0.022],
      ],
      { at: [s * 0.7, 1.445, NEN + 0.11], mau: VANG, vl: 'kim', seg: 16 },
    );
    k.cau(0.05, { at: [s * 0.7, 1.508, NEN + 0.11], mau: '#ffe2b0', mauTren: '#fff6e2', vl: 'den', seg: 18 });
  }
  k.ong(
    [
      [-0.72, 1.842, NEN],
      [0.72, 1.842, NEN],
    ],
    0.011,
    { mau: VANG, vl: 'kim', seg: 10, doan: 2 },
  );
  yield;
  // diềm lượn sóng và dây bóng nhỏ ở các đỉnh
  const SONG = 7,
    MEP = 0.68;
  const diem = (hop: number, z: number, mau: string) =>
    k.them(
      matCong(
        (u, v) => {
          const x = (u * 2 - 1) * MEP,
            q = Math.abs(Math.sin(u * Math.PI * SONG));
          return [x, 1.856 - v * (hop + 0.055 * Math.pow(q, 0.7)), NEN + z + 0.007 * Math.sin(u * 150) * (0.4 + v) + 0.012 * v];
        },
        SONG * 16,
        4,
        false,
        (u, v) => {
          const e = 0.93 + 0.07 * Math.sin(u * 150) - 0.08 * (1 - v);
          return [e, e, e];
        },
      ),
      { mau, vl: 'rem' },
    );
  diem(0.115, 0.03, '#ffffff');
  diem(0.075, 0.046, '#f6c4c1');
  for (let i = 0; i <= SONG; i++) {
    const x = (i / SONG - 0.5) * 2 * MEP;
    k.ong(
      [
        [x, 1.79, NEN + 0.062],
        [x, 1.735, NEN + 0.066],
      ],
      0.0022,
      { mau: '#c98a5c', seg: 5, doan: 2 },
    );
    k.cau(0.0145, { at: [x, 1.722, NEN + 0.066], co: [1, 1.25, 1], mau: '#ffd9a0', mauTren: '#fff0d0', vl: 'den', seg: 10 });
  }
  no(k, [0, 1.845, NEN + 0.075], 0.085, '#e2858c');
  for (const s of [-1, 1]) no(k, [s * 0.655, 1.85, NEN + 0.07], 0.05, '#e2858c');
  yield;
  const khung = k.ra();
  khung.name = 'khung';
  goc.add(khung);
  yield;
  // rèm nền
  const rem = new T.Mesh(hinhReme());
  rem.name = 'phong';
  rem.position.z = NEN;
  rem.castShadow = rem.receiveShadow = true;
  goc.add(rem);
  yield;
  // tủ máy
  const t = new Khoi();
  for (const x of [-1, 1])
    for (const z of [-1, 1])
      t.ong(
        [
          [x * 0.13, 0.16, z * 0.1],
          [x * 0.148, 0, z * 0.118],
        ],
        (u) => 0.015 - 0.006 * u,
        { mau: VANG, vl: 'kim', seg: 10, doan: 3 },
      );
  t.hop(0.35, 0.6, 0.27, { at: [0, 0.455, 0], mau: '#f3bfbb', mauTren: '#f8d0ca', bo: 0.035, seg: 3 });
  t.hop(0.39, 0.026, 0.31, { at: [0, 0.768, 0], mau: '#c08a5e', bo: 0.012, vl: 'go', seg: 2 });
  t.hop(0.37, 0.018, 0.29, { at: [0, 0.166, 0], mau: '#c08a5e', bo: 0.008, vl: 'go' });
  t.hop(0.272, 0.49, 0.014, { at: [0, 0.462, 0.133], mau: '#fff6ea', bo: 0.007 });
  t.them(new T.TorusGeometry(0.052, 0.0045, 8, 32), { at: [0, 0.3, 0.142], mau: VANG, vl: 'kim' });
  hoaNho(t, 0.045, '#ffffff', { at: [0, 0.3, 0.15], xoay: [Math.PI / 2, 0.2, 0] });
  t.hop(0.128, 0.034, 0.018, { at: [0, KHE + 0.004, 0.14], mau: VANG, bo: 0.008, vl: 'kim' });
  t.hop(0.094, 0.0095, 0.008, { at: [0, KHE + 0.002, 0.1475], mau: '#4a2f2a', bo: 0.002 });
  for (const [x, m] of [
    [-0.098, '#e2858c'],
    [0.098, '#a9c9b6'],
  ] as [number, string][]) {
    t.nhom({ at: [x, KHE + 0.004, 0.14], xoay: [Math.PI / 2, 0, 0] }, () => {
      t.tru(0.0155, 0.007, { mau: VANG, vl: 'kim', seg: 18, bo: 0.002 });
      t.cau(0.011, { at: [0, 0.007, 0], co: [1, 0.6, 1], mau: m, vl: 'bong', seg: 12 });
    });
  }
  t.nhom({ at: [0.01, 0.781, 0], xoay: [0, Math.atan2(CHO[0] - TU[0], CHO[1] - TU[1]), 0] }, () => {
    t.hop(0.14, 0.022, 0.075, { at: [0, 0.011, 0], mau: '#a8714e', bo: 0.007, vl: 'go' });
    t.nhom({ at: [0, 0.02, 0], co: 1.12 }, () => mayAnh(t));
  });
  yield;
  const tu = t.ra();
  tu.name = 'tu-may';
  tu.position.set(TU[0], 0, TU[1]);
  goc.add(tu);
  yield;
  // ghế đôn nhung, chân đồng
  const d = new Khoi();
  d.tien(
    [
      [0, 0.262],
      [0.15, 0.262],
      [0.178, 0.272],
      [0.19, 0.3],
      [0.192, 0.33],
      [0.182, 0.368],
      [0.15, 0.394],
      [0.09, 0.402],
      [0.02, 0.396],
      [0, 0.392],
    ],
    { mau: '#dd9a98', mauTren: '#efb9b5', vl: 'vai', seg: 36 },
  );
  d.them(new T.TorusGeometry(0.19, 0.0055, 8, 44), { at: [0, 0.284, 0], xoay: [Math.PI / 2, 0, 0], mau: VANG, vl: 'kim' });
  for (let i = 0; i < 44; i++) {
    const a = (i / 44) * Math.PI * 2;
    d.ong(
      [
        [Math.cos(a) * 0.189, 0.28, Math.sin(a) * 0.189],
        [Math.cos(a) * 0.192, 0.226 - (i % 2) * 0.006, Math.sin(a) * 0.192],
      ],
      (u) => 0.0055 + 0.0035 * u,
      { mau: '#d18886', mauTren: '#f3c9c0', vl: 'vai', seg: 5, doan: 2 },
    );
  }
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.78;
    d.ong(
      [
        [Math.cos(a) * 0.12, 0.27, Math.sin(a) * 0.12],
        [Math.cos(a) * 0.155, 0, Math.sin(a) * 0.155],
      ],
      (u) => 0.0125 - 0.005 * u,
      { mau: VANG, vl: 'kim', seg: 10, doan: 3 },
    );
  }
  d.cau(0.012, { at: [0, 0.397, 0], co: [1, 0.5, 1], mau: '#fff0e4', vl: 'bong', seg: 10 });
  yield;
  const don = d.ra();
  don.name = 'don';
  don.position.set(DON[0], 0, DON[1]);
  don.userData.bongRieng = true;
  batBong(don);
  goc.add(don);
  for (const g of [khung, tu, don]) {
    yield;
    gonMon(g, 0.0045);
  }
  for (const [w, s, x, z, tr, cha] of [
    [0.33, 0.25, 0, 0, false, tu],
    [0.32, 0.32, 0, 0, true, don],
    [1.3, 0.1, 0, NEN, false, goc],
  ] as [number, number, number, number, boolean, T.Object3D][]) {
    const o = tamBong(w, s, tr, 0.12, 0.6);
    o.rotation.x = -Math.PI / 2;
    o.position.set(x, 0.026, z);
    cha.add(o);
  }
  mauGoc = goc;
}
/** Dựng một góc chụp ảnh với phông `kieu`. */
export function dungGocAnh(kieu = 0): T.Group {
  const g = hinhGoc().clone(true);
  (g.getObjectByName('phong') as T.Mesh).material = chatPhong(kieu);
  g.name = 'goc-anh';
  g.userData = { chung: true };
  return g;
}

// ---------- Dải ảnh ----------
const RA = 480,
  CA = 360,
  LE = 34,
  TREN = 38,
  KE = 16,
  CHAN = 124,
  DW = RA + LE * 2,
  DH = TREN + CA * 4 + KE * 3 + CHAN;
function veDai(anh: HTMLCanvasElement[], kieu: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = DW;
  c.height = DH;
  const g = c.getContext('2d')!,
    [giay, nhan, chu] = GIAY[kieu] ?? GIAY[0],
    r = ngau(kieu + 3);
  g.fillStyle = giay;
  g.fillRect(0, 0, DW, DH);
  // chấm nhỏ mờ trên giấy
  g.fillStyle = nhan;
  g.globalAlpha = 0.28;
  for (let y = 10, j = 0; y < DH; y += 17, j++)
    for (let x = 9 + (j % 2) * 8.5; x < DW; x += 17) {
      g.beginPath();
      g.arc(x, y, 1.9, 0, 7);
      g.fill();
    }
  g.globalAlpha = 1;
  const nho = (x: number, y: number, s: number, a: number, i: number) => {
    const ve = (R: number, m: string) =>
      kieu === 3 ? saoVe(g, x, y, R, m, 5, 0.48, a) : kieu === 1 || kieu === 4 ? hoaVe(g, x, y, R * 1.12, a, m, kieu === 4 ? '#f0bf5a' : '#fbe2a0', kieu === 4 ? 7 : 5) : timVe(g, x, y, R, m, a);
    if (kieu === 2) {
      mayVe(g, x, y, s * 2.7, '#ffffff');
      return;
    }
    ve(s * 1.22, giay);
    ve(s, kieu === 4 ? '#ffffff' : i % 2 ? tron(nhan, '#ffffff', 0.3) : nhan);
  };
  anh.forEach((q, i) => {
    const y = TREN + i * (CA + KE);
    g.save();
    g.beginPath();
    g.roundRect(LE, y, RA, CA, 20);
    g.clip();
    g.drawImage(q, LE, y, RA, CA);
    // hơi ấm và tối nhẹ ở góc, như ảnh in từ máy cũ
    const v = g.createRadialGradient(DW / 2, y + CA / 2, CA * 0.42, DW / 2, y + CA / 2, CA * 0.86);
    v.addColorStop(0, 'rgba(255,226,196,.05)');
    v.addColorStop(1, 'rgba(120,62,48,.2)');
    g.fillStyle = v;
    g.fillRect(LE, y, RA, CA);
    g.restore();
    g.strokeStyle = tron(giay, nhan, 0.55);
    g.lineWidth = 3;
    g.beginPath();
    g.roundRect(LE, y, RA, CA, 20);
    g.stroke();
  });
  anh.forEach((_, i) => {
    const y = TREN + i * (CA + KE),
      p = i % 2;
    nho(p ? LE + 14 : LE + RA - 14, y + 16, 23, (r() - 0.5) * 0.7, i);
    nho(p ? LE + 50 : LE + RA - 50, y + 8, 13, (r() - 0.5) * 0.9, i + 1);
  });
  const n = new Date(),
    ngay = `${String(n.getDate()).padStart(2, '0')}/${String(n.getMonth() + 1).padStart(2, '0')}/${n.getFullYear()}`,
    y = DH - CHAN / 2 + 4;
  g.fillStyle = chu;
  g.font = '500 46px Mali, cursive';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(ngay, DW / 2, y);
  for (const s of [-1, 1]) {
    timVe(g, DW / 2 + s * 172, y - 2, 15, nhan, s * 0.16);
    timVe(g, DW / 2 + s * 206, y + 3, 9, tron(nhan, giay, 0.35), s * 0.3);
  }
  return c;
}

// ---------- Màn chụp ----------
export interface NoiGocAnh {
  mon: Mon3;
  san: number;
  tt(): TienTrinh;
  daDoi(): void;
  maMoi(): number;
  bao(s: string, ms?: number): void;
  /** Đóng màn chụp. */ dong(): void;
  moSo(trang: number): void;
  nhom(): T.Group | undefined;
  /** Các món đang bày cùng hình của chúng. */ doTrong(): [Mon3, T.Group][];
  /** Dựng lại món theo phông vừa chọn. */ xepLai(): void;
  nguoi: NguoiMoi;
  ve: T.WebGLRenderer;
  canh: T.Scene;
  khung: HTMLElement;
  lop: HTMLElement;
  den: T.DirectionalLight;
  vt: T.Vector3;
  di(x: number, z: number): void;
  dangDi(): boolean;
  xoay(a: number): void;
  ngoi(x: number, y: number, z: number, a: number): void;
  dungDay(): void;
  /** 0 là đang đứng, 1 là đã ngồi hẳn. */ dangNgoi(): number;
}
type Dang = 'tron' | 'dung' | 'vay_tay' | 'ven_toc' | 'om_hoa' | 'ngoi';
const DANG: [Dang, string][] = [
  ['tron', 'Mỗi tấm một dáng'],
  ['dung', 'Đứng yên'],
  ['vay_tay', 'Vẫy tay'],
  ['ven_toc', 'Vén tóc'],
  ['om_hoa', 'Ôm hoa'],
  ['ngoi', 'Ngồi ghế'],
];
/** Bốn khuôn hình: tâm cao, khoảng cao thấy được, lệch ngang, nghiêng, có cười híp mắt không. */
const KHUON: [number, number, number, number, boolean][] = [
  [0.94, 0.84, 0, 0, false],
  [1.0, 0.73, 0.02, 0.04, true],
  [0.95, 0.82, 0, 0, false],
  [0.97, 0.74, -0.015, -0.045, true],
];
const _p = new T.Vector3(),
  _q = new T.Vector3(),
  _v4 = new T.Vector4();
let bo: T.Group | null = null;

export class GocAnh {
  /** Còn mở; đóng rồi thì ống kính vẫn lùi ra êm thêm một chút. */
  mo = true;
  /** Lùi ra xong, bỏ được. */
  het = false;
  private k = 0;
  private donK = 0;
  private soiK = 0;
  private san2 = false;
  private lau = 0;
  private dang: Dang = 'tron';
  private dangHien: Dang | '' = '';
  private lan = -1;
  private dem = 0;
  private soHien = 0;
  private can = -1;
  private inT = -1;
  private roi = 0;
  private anh: HTMLCanvasElement[] = [];
  private tep: Blob | null = null;
  private daDan = -1;
  private than = h('div', { class: 'khay3-than goc-anh-than' });
  private soTo = h('div', { class: 'dem-chup', 'aria-live': 'polite' });
  private kieu0 = -1;
  private chop = h('div', { class: 'chop-sang' });
  private may2 = new T.PerspectiveCamera(16, 4 / 3, 2.3, 60);
  private daiAnh: T.Mesh | null = null;
  readonly goc: HTMLElement;
  constructor(private noi: NoiGocAnh) {
    this.goc = h(
      'section',
      { class: 'khay3 goc-anh', 'aria-label': 'Góc chụp ảnh' },
      h('header', {}, h('span', { class: 'ten-tay' }, 'Góc chụp ảnh'), nut('xong', 'Xong', () => noi.dong(), 'chinh')),
      this.than,
    );
    noi.khung.append(this.chop, this.soTo);
    this.kieu0 = this.kieu;
    const [x, z] = this.ra(CHO[0], CHO[1]);
    noi.di(x, z);
    this.ve();
    if (!bo)
      void napGlb('bo-hoa/bo-f-nhe')
        .then(() => {
          const m = new T.Mesh(gopGlb('bo-hoa/bo-f-nhe'), new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.72 }));
          m.castShadow = true;
          m.geometry.computeBoundingBox();
          const b = m.geometry.boundingBox!,
            c = 0.3 / Math.max(0.01, b.max.y - b.min.y);
          m.scale.setScalar(c);
          m.position.y = -b.min.y * c - 0.11;
          bo = new T.Group();
          bo.add(m);
          bo.visible = false;
          batBong(bo);
          noi.canh.add(bo);
        })
        .catch(() => {});
    else noi.canh.add(bo);
  }
  /** Từ chỗ trong món ra toạ độ căn nhà. */
  private ra(x: number, z: number): [number, number] {
    const m = this.noi.mon,
      c = Math.cos(m.a),
      s = Math.sin(m.a);
    return [m.x + (x * c + z * s) * m.co, m.z + (-x * s + z * c) * m.co];
  }
  private get kieu() {
    return (this.noi.mon.kieu ?? 0) % SO_PHONG;
  }
  // ---------- Bảng nút ----------
  private ve() {
    const l = timDo3.get('goc-anh')!,
      ten = [l.tenKieu!, ...l.kieu!.map((q) => q.ten)],
      hang = h('div', { class: 'day' });
    ten.forEach((t, i) => {
      const c = vePhong(i, 88, 88);
      c.className = 'day-kin';
      const o = h(
        'button',
        { type: 'button', class: 'o nho', 'aria-pressed': String(i === this.kieu) },
        h('span', { class: 'o-hinh' }, c),
        h('span', { class: 'o-ten' }, t),
      );
      o.addEventListener('click', () => {
        if (i === this.kieu) return;
        amThanh.phat('vai');
        this.doiPhong(i);
        hang.querySelectorAll('.o').forEach((q, j) => q.setAttribute('aria-pressed', String(j === i)));
      });
      hang.append(o);
    });
    const chup = h('button', { type: 'button', class: 'nut-dai chinh' }, 'Chụp bốn tấm');
    chup.addEventListener('click', () => {
      amThanh.phat('cham');
      this.batDau();
    });
    this.than.replaceChildren(
      hang,
      cacTab<Dang>(DANG, this.dang, (d) => {
        this.dang = d;
        this.dangHien = '';
      }),
      h('div', { class: 'hang-chup' }, chup),
    );
  }
  private veO() {
    this.than.replaceChildren(
      h(
        'div',
        { class: 'bon-o' },
        ...KHUON.map((_, i) => {
          const o = h('div', { class: 'o-chup' + (i === this.lan ? ' dang' : '') });
          if (this.anh[i]) o.append(this.anh[i]);
          else o.textContent = String(i + 1);
          return o;
        }),
      ),
      h('p', { class: 'loi-vuon' }, this.lan < 4 ? 'Nhìn vào ống kính nhé' : 'Máy đang in dải ảnh'),
    );
  }
  private doiPhong(i: number) {
    const m = this.noi.mon;
    if (i) m.kieu = i;
    else delete m.kieu;
    const o = this.noi.nhom()?.getObjectByName('phong') as T.Mesh | undefined;
    if (o) o.material = chatPhong(i);
    this.roi = 1;
    this.noi.daDoi();
  }
  private batDau() {
    this.anh = [];
    this.tep = null;
    this.daDan = -1;
    this.lan = 0;
    this.dem = 3.3;
    this.soHien = 0;
    this.dangHien = '';
    this.veO();
  }
  // ---------- Dáng ----------
  private get dangCan(): Dang {
    if (this.dang !== 'tron') return this.dang;
    return this.lan < 0 || this.lan > 3 ? 'dung' : (['dung', 'vay_tay', 'ven_toc', 'om_hoa'] as Dang[])[this.lan];
  }
  private datDang() {
    const n = this.noi,
      d = this.dangCan;
    if (d === 'ngoi') {
      if (this.dangHien !== 'ngoi' && this.donK > 0.97) {
        const [x, z] = this.ra(CHO[0], CHO[1]);
        n.nguoi.thoi();
        n.ngoi(x, n.san + 0.4 * n.mon.co, z, n.mon.a);
        this.dangHien = 'ngoi';
      }
      return;
    }
    if (n.dangNgoi() > 0) {
      n.dungDay();
      return;
    }
    if (d === this.dangHien) return;
    this.dangHien = d;
    if (d === 'dung') n.nguoi.thoi();
    else if (d === 'ven_toc') {
      // vén tóc chỉ diễn một lượt: canh cho tay đang ở trên tóc đúng lúc bấm máy
      n.nguoi.thoi();
      if (this.lan < 0) n.nguoi.dien('ven_toc', 1.8);
    } else n.nguoi.dien(d, 0);
  }
  /** Mỗi khung hình, sau khi đã tính ống kính thường: đưa ống kính vào góc chụp, canh chỗ đứng, đếm ngược. */
  cap(dt: number, may: T.PerspectiveCamera, nhin: T.Vector3) {
    const n = this.noi,
      m = n.mon,
      g = n.nhom(),
      co = m.co;
    this.k += ((this.mo ? 1 : 0) - this.k) * dan(3.1, dt);
    if (!this.mo && this.k < 0.004) {
      this.het = true;
      this.k = this.donK = 0;
    }
    const e = T.MathUtils.smootherstep(this.k, 0, 1),
      [cx, cz] = this.ra(-0.05, CHO[1]),
      [fx, fz] = [Math.sin(m.a), Math.cos(m.a)];
    if (this.mo) this.dung(dt, g);
    this.keDon(dt, g);
    // ống kính chính: trước mặt, lùi đủ thấy cả rèm lẫn tủ máy; lúc in ảnh thì ghé lại gần khe
    this.soiK += ((this.inT >= 0 && this.inT < 3.1 ? 1 : 0) - this.soiK) * dan(3.4, dt);
    const doc = may.aspect < 1,
      D = (doc ? 4.15 : 3.3) * co;
    _p.set(cx + fx * D, n.san + 1.32 * co, cz + fz * D);
    _q.set(cx, n.san + (doc ? 0.38 : 0.6) * co, cz);
    if (this.soiK > 0.002) {
      const s = T.MathUtils.smootherstep(this.soiK, 0, 1),
        [tx, tz] = this.ra(TU[0] + 0.04, TU[1] + 0.13);
      _p.lerp(nhin2.set(tx + (fx * 1.55 + fz * 0.12) * co, n.san + 0.98 * co, tz + (fz * 1.55 - fx * 0.12) * co), s);
      _q.lerp(nhin2.set(tx, n.san + 0.45 * co, tz), s);
    }
    may.position.lerp(_p, e);
    nhin.lerp(_q, e);
    if (this.k > 0.35) this.anChe();
    n.den.intensity = Math.max(n.den.intensity, 0.55 * e);
    if (bo) {
      const a = this.mo && this.dangHien === 'om_hoa' ? n.nguoi.tay('hand_L')?.clone() : null,
        b = a && n.nguoi.tay('hand_R');
      bo.visible = !!b;
      if (a && b) {
        bo.position.copy(a.add(b).multiplyScalar(0.5));
        bo.rotation.set(0.35, n.nguoi.goc.rotation.y, 0, 'YXZ');
      }
    }
  }
  /** Đồ đứng giữa ống kính và chỗ chụp thì ẩn tạm; mỗi khung game tự tính lại nên đóng màn là hiện lại. */
  private anChe() {
    for (const g of (this.che ??= this.timChe())) g.visible = false;
  }
  private che: T.Group[] | null = null;
  private timChe(): T.Group[] {
    const m = this.noi.mon,
      r: T.Group[] = [],
      c = Math.cos(m.a),
      s = Math.sin(m.a);
    for (const [q, g] of this.noi.doTrong()) {
      const b = timDo3.get(q.id)?.be;
      if (q === m || (q.tang ?? 0) !== (m.tang ?? 0) || b === 'tham' || b === 'tuong') continue;
      const dx = q.x - m.x,
        dz = q.z - m.z,
        z = (dx * s + dz * c) / m.co;
      if (z > 0.7 && z < 5 && Math.abs(dx * c - dz * s) < 1.5 * m.co) r.push(g);
    }
    return r;
  }
  private dung(dt: number, g: T.Group | undefined) {
    const n = this.noi,
      [x, z] = this.ra(CHO[0], CHO[1]);
    // đi tới nơi rồi nhích nốt vài phân cho đúng chỗ
    if (!this.san2) {
      this.lau += dt;
      const d = Math.hypot(x - n.vt.x, z - n.vt.z);
      if (!n.dangDi() || this.lau > 7) {
        if (d > 0.7) n.vt.set(x, n.vt.y, z);
        n.vt.x += (x - n.vt.x) * dan(5, dt);
        n.vt.z += (z - n.vt.z) * dan(5, dt);
        if (d < 0.4) n.xoay(n.mon.a);
        if (d < 0.03) this.san2 = true;
      }
    }
    // phông mới buông xuống
    const rem = g?.getObjectByName('phong');
    if (rem && (this.roi > 0 || rem.scale.y !== 1)) {
      this.roi = Math.max(0, this.roi - dt / 0.75);
      const t = 1 - this.roi,
        s = 1 - Math.pow(1 - t, 3) * Math.cos(t * 5.5);
      rem.scale.y = this.roi ? Math.max(0.06, s) : 1;
      rem.position.y = 1.83 * (1 - rem.scale.y);
    }
    if (!this.san2) return;
    if (this.lan < 4) this.datDang();
    if (this.lan >= 0 && this.lan < 4) this.demNguoc(dt);
    if (this.inT >= 0) this.inRa(dt, g);
  }
  /** Ghế đôn trượt vào giữa khi cần ngồi, đứng lên rồi thì về chỗ cũ. */
  private keDon(dt: number, g: T.Group | undefined) {
    const ngoi = (this.mo && this.san2 && this.dangCan === 'ngoi') || this.noi.dangNgoi() > 0.02;
    this.donK = T.MathUtils.clamp(this.donK + (ngoi ? dt : -dt) / 0.55, 0, 1);
    const don = g?.getObjectByName('don'),
      s = T.MathUtils.smoothstep(this.donK, 0, 1);
    don?.position.set(DON[0] * (1 - s) + CHO[0] * s, 0, DON[1] * (1 - s) + (CHO[1] - 0.08) * s);
  }
  private demNguoc(dt: number) {
    const n = this.noi;
    if (this.dangCan === 'ngoi' && n.dangNgoi() < 1) return;
    const cu = this.dem;
    this.dem -= dt;
    const q = this.dangCan === 'ven_toc' ? 0.95 : -1;
    if (cu > q && this.dem <= q) n.nguoi.dien('ven_toc', 1.7);
    const so = Math.min(3, Math.ceil(this.dem / 0.8));
    if (so !== this.soHien && so > 0) {
      this.soHien = so;
      this.soTo.replaceChildren(h('b', {}, String(so)));
      amThanh.phat('cham');
    }
    if (KHUON[this.lan][4]) {
      if (this.dem < 0.7) n.nguoi.cuoi(0.9);
    } else if (this.dem < 0.6) n.nguoi.moMat();
    if (this.dem <= 0) {
      this.can = this.lan;
      this.soTo.replaceChildren();
    }
  }
  /** Gọi ngay trước khi vẽ khung thường: chụp một tấm nhỏ bằng chính máy vẽ, khung thường vẽ đè lên sau đó. */
  chup(truocVe?: (m: T.PerspectiveCamera) => void) {
    if (this.can < 0 || !this.mo) return;
    const n = this.noi,
      v = n.ve,
      m = n.mon,
      i = this.can,
      [cao, H, dx, ng] = KHUON[i],
      p = n.nguoi.goc.position,
      ngoi = n.dangNgoi() > 0.5,
      /* ngồi thì đầu thấp hơn so với gốc nhân vật */ cy = cao - (ngoi ? 0.11 : 0);
    this.can = -1;
    const R = 3,
      fx = Math.sin(m.a),
      fz = Math.cos(m.a),
      M = this.may2,
      W = Math.min(RA, v.domElement.width),
      HH = Math.round(W * 0.75),
      dpr = v.getPixelRatio(),
      tu = n.nhom()?.getObjectByName('tu-may');
    M.fov = T.MathUtils.radToDeg(2 * Math.atan(H / 2 / R));
    M.position.set(p.x + fx * R + fz * dx, p.y + cy + 0.16, p.z + fz * R - fx * dx);
    M.up.set(Math.sin(ng) * fz, Math.cos(ng), -Math.sin(ng) * fx);
    M.lookAt(p.x + fz * dx, p.y + cy, p.z - fx * dx);
    M.updateProjectionMatrix();
    v.getViewport(_v4);
    const sang = n.den.intensity,
      dp = n.den.position.clone();
    n.den.position.copy(M.position).add(nhin2.set(0, 0.7, 0));
    n.den.intensity = 0.85;
    const don = ngoi ? null : n.nhom()?.getObjectByName('don');
    if (tu) tu.visible = false;
    if (don) don.visible = false;
    v.setViewport(0, 0, W / dpr, HH / dpr);
    M.updateMatrixWorld();
    truocVe?.(M);
    v.render(n.canh, M);
    const gl = v.getContext(),
      d = new Uint8Array(W * HH * 4);
    gl.readPixels(0, 0, W, HH, gl.RGBA, gl.UNSIGNED_BYTE, d);
    v.setViewport(_v4);
    if (tu) tu.visible = true;
    if (don) don.visible = true;
    n.den.intensity = sang;
    n.den.position.copy(dp);
    const c = document.createElement('canvas');
    c.width = W;
    c.height = HH;
    const g = c.getContext('2d')!,
      im = g.createImageData(W, HH);
    for (let y = 0; y < HH; y++) im.data.set(d.subarray((HH - 1 - y) * W * 4, (HH - y) * W * 4), y * W * 4);
    for (let j = 3; j < im.data.length; j += 4) im.data[j] = 255;
    g.putImageData(im, 0, 0);
    this.anh.push(c);
    amThanh.phat('den');
    this.chop.classList.remove('chop');
    void this.chop.offsetWidth;
    this.chop.classList.add('chop');
    this.lan++;
    this.dem = 2.5;
    this.soHien = 0;
    this.veO();
    if (this.lan > 3) {
      this.inT = 0;
      void this.xongDai();
    }
  }
  // ---------- In dải ảnh ----------
  private async xongDai() {
    try {
      await document.fonts?.load?.('500 46px Mali', '0123456789/');
    } catch {
      /* thiếu phông chữ thì dùng chữ có sẵn */
    }
    const c = veDai(this.anh, this.kieu);
    this.dai = c;
    // bản nhỏ dán lên tấm giấy ló ra ở khe
    const nho = document.createElement('canvas');
    nho.width = 128;
    nho.height = Math.round((128 * DH) / DW);
    nho.getContext('2d')!.drawImage(c, 0, 0, nho.width, nho.height);
    const t = new T.CanvasTexture(nho);
    t.colorSpace = T.SRGBColorSpace;
    const vl = new T.MeshStandardMaterial({ map: t, vertexColors: true, side: T.DoubleSide, roughness: 0.95 });
    vienMem(vl, 0.35, '#fff0dc');
    const H = (DAI_W * DH) / DW;
    const g = matCong((u, v) => [(u - 0.5) * DAI_W, (v - 1) * H, 0.012 * Math.pow(1 - v, 2)], 2, 6, false, () => [1, 1, 1]);
    this.daiAnh = new T.Mesh(g, vl);
    this.daiAnh.name = 'dai-anh';
    c.toBlob(
      (b) => {
        this.tep = b;
      },
      'image/jpeg',
      0.9,
    );
  }
  private dai: HTMLCanvasElement | null = null;
  private inRa(dt: number, g: T.Group | undefined) {
    const cu = this.inT;
    this.inT += dt;
    if (cu <= 0.5 && this.inT > 0.5) amThanh.phat('giay');
    const tu = g?.getObjectByName('tu-may'),
      o = this.daiAnh;
    if (tu && o && o.parent !== tu) {
      const truoc = tu.getObjectByName('dai-anh') as T.Mesh | undefined;
      if (truoc) boDai(truoc);
      tu.add(o);
    }
    if (o) {
      const t = T.MathUtils.clamp((this.inT - 0.55) / 1.7, 0, 1),
        s = Math.max(0.02, T.MathUtils.smoothstep(t, 0, 1));
      // giấy trượt xuống dần: phần còn trong máy thu lại trên khe
      const p = o.geometry.getAttribute('uv') as T.BufferAttribute;
      for (let i = 0; i <= 6; i++) for (let j = 0; j < 3; j++) p.setY(i * 3 + j, (i / 6) * s);
      p.needsUpdate = true;
      o.scale.y = s;
      o.position.set(0, KHE, 0.153);
    }
    if (this.inT > 3 && this.dai) {
      this.inT = -1;
      this.hienDai();
    }
  }
  private hienDai() {
    const c = this.dai!;
    c.className = 'dai-anh';
    amThanh.phat('no');
    this.noi.nguoi.cuoi(3);
    const dan2 = h('button', { type: 'button', class: 'nut-dai chinh' }, 'Dán vào sổ'),
      tai = h('button', { type: 'button', class: 'nut-dai phu' }, 'Tải ảnh'),
      lai = h('button', { type: 'button', class: 'nut-dai phu' }, 'Chụp lại'),
      xong = h('button', { type: 'button', class: 'nut-dai phu' }, 'Xong');
    dan2.addEventListener('click', async () => {
      amThanh.phat('cham');
      if (this.daDan >= 0) {
        this.noi.moSo(this.daDan);
        return;
      }
      dan2.disabled = true;
      const t = await this.danSo();
      dan2.disabled = false;
      if (t < 0) return;
      this.daDan = t;
      amThanh.phat('giay');
      dan2.textContent = 'Mở sổ xem';
      this.noi.bao('Dải ảnh đã nằm ở trang cuối cuốn sổ');
    });
    tai.addEventListener('click', () => {
      amThanh.phat('cham');
      void this.taiVe();
    });
    lai.addEventListener('click', () => {
      amThanh.phat('cham');
      this.lan = -1;
      this.dangHien = '';
      this.ve();
      this.noi.lop.replaceChildren(this.goc);
    });
    xong.addEventListener('click', () => {
      amThanh.phat('cham');
      this.noi.dong();
    });
    this.lan = 5;
    this.dangHien = '';
    this.noi.nguoi.thoi();
    this.noi.lop.replaceChildren(h('div', { class: 'phu-mo giua xem-dai', role: 'dialog', 'aria-label': 'Dải ảnh vừa chụp' }, h('div', { class: 'giua-dai' }, c), h('div', { class: 'nut-dai-anh' }, dan2, tai, lai, xong)));
  }
  private layTep(): Promise<Blob | null> {
    if (this.tep) return Promise.resolve(this.tep);
    return new Promise((r) => (this.dai ? this.dai.toBlob(r, 'image/jpeg', 0.9) : r(null)));
  }
  /** Cất ảnh vào kho của máy rồi dán vào sổ: ba dải một trang, đầy thì mở trang mới. Trả về số trang, âm là không cất được. */
  private async danSo(): Promise<number> {
    const n = this.noi,
      b = await this.layTep();
    const loi = () => {
      n.bao('Máy này chưa cất được ảnh. Bạn bấm Tải ảnh để giữ lại nhé.', 5000);
      return -1;
    };
    if (!b) return loi();
    const ma = 'may:' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    await khoAnh.cat(ma, b);
    if (!(await khoAnh.lay(ma))) return loi();
    const so = n.tt().so,
      cuoi = so.them[so.them.length - 1],
      laDai = (q: Manh) => q.k === 'anh' && (q.tl ?? 1) > 2.8,
      cuTrang = cuoi && so.sua[cuoi]?.manh.length && so.sua[cuoi].manh.length < 3 && so.sua[cuoi].manh.every(laDai) ? so.sua[cuoi] : null;
    let trang = cuTrang;
    if (!trang) {
      if (so.them.length >= 60) {
        void khoAnh.bo(ma);
        n.bao('Sổ đã dày 60 trang tự thêm rồi.');
        return -1;
      }
      const id = 'them-' + n.maMoi();
      trang = so.sua[id] = { nen: 'cham', manh: [], net: [] };
      so.them.push(id);
    }
    const i = trang.manh.length;
    trang.manh.push({ i: n.maMoi(), k: 'anh', x: [0.2, 0.5, 0.8][i], y: 0.5 + [-0.03, 0.03, -0.01][i], w: 0.27, goc: [-2.5, 1.5, 3][i], tl: DH / DW, khung: 'khong', anh: ma });
    n.daDoi();
    return so.them.length - 1;
  }
  private async taiVe() {
    const b = await this.layTep();
    if (!b) return;
    const f = new File([b], 'dai-anh.jpg', { type: 'image/jpeg' }),
      nv = navigator as Navigator & { canShare?(d: ShareData): boolean };
    if (nv.canShare?.({ files: [f] })) {
      try {
        await nv.share({ files: [f] });
        return;
      } catch (e) {
        if ((e as Error)?.name === 'AbortError') return;
      }
    }
    const u = URL.createObjectURL(b),
      a = h('a', { href: u, download: 'dai-anh.jpg', target: '_blank', rel: 'noopener' });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 60000);
  }
  /** Đóng màn: đứng dậy, cất bó hoa, ghế về chỗ cũ. */
  thoi() {
    if (!this.mo) return;
    const n = this.noi;
    this.mo = false;
    this.inT = -1;
    this.chop.remove();
    this.soTo.remove();
    n.nguoi.thoi();
    n.dungDay();
    const g = n.nhom();
    const rem = g?.getObjectByName('phong');
    if (rem) {
      rem.scale.y = 1;
      rem.position.y = 0;
    }
    if (this.kieu !== this.kieu0) n.xepLai();
    const g2 = n.nhom(),
      tu = g2?.getObjectByName('tu-may');
    if (this.daiAnh && tu && this.daiAnh.parent !== tu) {
      tu.add(this.daiAnh);
      this.daiAnh.position.set(0, KHE, 0.153);
    }
  }
}
const nhin2 = new T.Vector3();
const boDai = (o: T.Mesh) => {
  o.removeFromParent();
  o.geometry.dispose();
  const m = o.material as T.MeshStandardMaterial;
  m.map?.dispose();
  m.dispose();
};
