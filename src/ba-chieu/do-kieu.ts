// Các dáng thêm nặn bằng mã cho phòng khách: sofa, bàn trà, thảm, kệ sách. Khoá là mã món và số dáng.
import * as T from 'three';
import { matCong, ngau, phien, tron, type Khoi, type V3 } from './khoi';
import { canhLa, chauHoa, hoaHong, hoaNho, KHUNG_TRONG, mauTranh, NEN_TRANH, sach, sachMau, type Nan, veTranh } from './do';
import { nanNho } from './do-nho';

const VANG = '#e6b45c',
  nua = Math.PI / 2,
  MAY = '#cf9a5e',
  MAY_DAM = '#a8733f';
const vongTron = (r: number, y: number, n = 24, co = 1): V3[] =>
  Array.from({ length: n }, (_, i): V3 => {
    const a = (i / n) * Math.PI * 2;
    return [Math.cos(a) * r, y, Math.sin(a) * r * co];
  });
/** Nơ nhỏ hai cánh, mặt hướng +Z. */
const no2 = (k: Khoi, at: V3, w: number, mau: string) =>
  k.nhom({ at }, () => {
    for (const s of [-1, 1]) {
      k.goi(w, w * 0.3, w * 0.72, { at: [s * w * 0.52, w * 0.06, 0], xoay: [nua, 0, 0], mau, vl: 'vai', phong: 0.75 });
      k.ong(
        [
          [0, 0, 0.004],
          [s * w * 0.3, -w * 0.5, 0.006],
          [s * w * 0.42, -w * 1.05, 0.002],
        ],
        w * 0.1,
        { mau: tron(mau, '#fff', 0.15), vl: 'vai', seg: 6, dep: 0.35, doan: 8 },
      );
    }
    k.cau(w * 0.19, { at: [0, w * 0.04, w * 0.1], mau: tron(mau, '#fff', 0.2), vl: 'vai', seg: 10 });
  });
/** Gối vuông có hoa ở giữa. */
const goiHoa = (k: Khoi, at: V3, xoay: V3, mau: string, hoa: string, w = 0.4) =>
  k.nhom({ at, xoay }, () => {
    k.goi(w, 0.15, w * 0.92, { xoay: [nua, 0, 0], mau, vl: 'vai', phong: 0.68 });
    hoaHong(k, 0.045, hoa, { at: [0, 0.01, 0.084], xoay: [nua, 0, 0] });
  });

export const nan3: Record<string, Nan> = {
  ...nanNho,
  // sofa lưng vỏ sò, chân đồng
  'sofa-nhung#1': (k, m) => {
    const s = tron(m, '#fff', 0.12);
    for (const x of [-0.68, 0.68])
      for (const z of [-0.2, 0.28]) {
        k.ong(
          [
            [x, 0.16, z],
            [x * 1.06, 0, z * 1.1],
          ],
          (t) => 0.02 - 0.008 * t,
          { mau: VANG, vl: 'kim', seg: 10, doan: 2 },
        );
        k.cau(0.014, { at: [x * 1.06, 0.012, z * 1.1], mau: VANG, vl: 'kim', seg: 8 });
      }
    k.tien(
      [
        [0, 0.15],
        [0.93, 0.15],
        [0.95, 0.165],
        [0.95, 0.185],
        [0.93, 0.2],
        [0, 0.2],
      ],
      { mau: VANG, vl: 'kim', seg: 56, co: [1, 1, 0.47], at: [0, 0, 0.03] },
    );
    // thân dưới xếp múi
    k.them(
      matCong(
        (u, v) => {
          const a = -u * Math.PI * 2,
            r = 0.94 * (1 + 0.016 * Math.abs(Math.cos(a * 15)) * Math.sin(v * Math.PI)),
            b = 1 - Math.pow(Math.abs(v * 2 - 1), 6) * 0.03;
          return [Math.cos(a) * r * b, 0.2 + v * 0.19, Math.sin(a) * r * b * 0.47 + 0.03];
        },
        180,
        8,
        true,
      ),
      { mau: m, vl: 'vai', toi: 0.2 },
    );
    k.tien(
      [
        [0.0, 0.52],
        [0.6, 0.518],
        [0.84, 0.505],
        [0.925, 0.47],
        [0.945, 0.43],
        [0.93, 0.392],
        [0, 0.385],
      ].reverse() as [number, number][],
      { mau: s, vl: 'vai', seg: 56, co: [1, 1, 0.47], at: [0, 0, 0.035] },
    );
    k.ong(
      vongTron(0.94, 0.392, 36, 0.47).map(([x, y, z]): V3 => [x, y, z + 0.035]),
      0.009,
      { mau: tron(m, '#fff', 0.32), vl: 'vai', kin: true, doan: 90, seg: 6 },
    );
    // lưng: mười một múi toả từ giữa như vỏ sò
    const n = 11;
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1) - 0.5) * 2,
        a = t * 1.18,
        x = Math.sin(a),
        z = -0.3 + 0.3 * Math.pow(Math.abs(t), 2.4),
        cao = 0.64 * Math.cos(a * 0.62),
        y0 = 0.36;
      k.ong(
        [
          [x * 0.62, y0, z + 0.05],
          [x * 0.8, y0 + cao * 0.5, z - 0.02],
          [x * 0.99, y0 + cao * 0.96, z - 0.09],
        ],
        (q) => 0.062 + 0.062 * Math.sin(Math.min(1, q * 1.06) * nua),
        { mau: i % 2 ? m : tron(m, '#fff', 0.05), vl: 'vai', seg: 14, doan: 12, dep: 0.92, sang: 0.08 },
      );
    }
    k.cau(0.055, { at: [0, 0.5, -0.13], mau: tron(m, '#fff', 0.25), vl: 'vai', seg: 14 });
    goiHoa(k, [-0.56, 0.66, 0.02], [-0.32, 0.5, 0.08], '#fdeedb', '#e58a8f', 0.36);
    goiHoa(k, [0.56, 0.66, 0.02], [-0.32, -0.5, -0.08], tron(m, '#fff', 0.55), '#fff3ea', 0.36);
  },
  // sofa khung mây, nệm rời
  'sofa-nhung#2': (k, m) => {
    const W = 1.94,
      D = 0.8;
    const g = (ds: V3[], r = 0.026, mau = MAY, doan?: number) => k.ong(ds, r, { mau, vl: 'go', seg: 10, ...(doan ? { doan } : {}) });
    for (const s of [-1, 1]) {
      const x = s * (W / 2 - 0.03);
      g(
        [
          [x, 0, D / 2 - 0.06],
          [x, 0.34, D / 2 - 0.05],
          [x, 0.58, D / 2 - 0.1],
          [x, 0.64, D / 2 - 0.26],
          [x, 0.66, -0.1],
          [x, 0.8, -D / 2 + 0.08],
          [x * 0.985, 0.5, -D / 2 + 0.03],
          [x, 0, -D / 2 + 0.03],
        ],
        0.03,
        MAY,
        40,
      );
      g(
        [
          [x, 0.26, D / 2 - 0.06],
          [x, 0.26, -D / 2 + 0.04],
        ],
        0.02,
        MAY_DAM,
      );
      for (let i = 0; i < 5; i++) {
        const z = D / 2 - 0.15 - i * 0.12;
        k.ong(
          [
            [x, 0.27, z],
            [x, 0.64, z - 0.02],
          ],
          0.009,
          { mau: MAY, vl: 'go', seg: 6, doan: 2 },
        );
      }
      for (const y of [0.34, 0.56])
        k.tien(
          [
            [0.034, 0],
            [0.036, 0.03],
            [0.034, 0.06],
          ],
          { at: [x, y - 0.03, D / 2 - 0.06], mau: MAY_DAM, vl: 'may', hoaVan: 0.3, seg: 12 },
        );
    }
    k.hop(W - 0.08, 0.05, D - 0.1, { at: [0, 0.25, 0], mau: MAY_DAM, vl: 'may', bo: 0.015, hoaVan: 0.5 });
    g(
      [
        [-W / 2 + 0.03, 0.235, D / 2 - 0.05],
        [0, 0.235, D / 2 - 0.03],
        [W / 2 - 0.03, 0.235, D / 2 - 0.05],
      ],
      0.026,
    );
    // tựa lưng đan, viền vòm
    {
      const s = new T.Shape();
      s.moveTo(-W / 2 + 0.05, 0);
      s.lineTo(W / 2 - 0.05, 0);
      s.lineTo(W / 2 - 0.05, 0.36);
      s.bezierCurveTo(W * 0.36, 0.5, W * 0.2, 0.56, 0, 0.57);
      s.bezierCurveTo(-W * 0.2, 0.56, -W * 0.36, 0.5, -W / 2 + 0.05, 0.36);
      s.closePath();
      k.tam(s, 0.022, { at: [0, 0.4, -D / 2 + 0.02], xoay: [-0.1, 0, 0], mau: '#dcae74', vl: 'may', hoaVan: 0.42 });
    }
    g(
      [
        [-W / 2 + 0.04, 0.78, -D / 2 + 0.02],
        [-W * 0.3, 0.92, -D / 2 - 0.01],
        [0, 0.97, -D / 2 - 0.02],
        [W * 0.3, 0.92, -D / 2 - 0.01],
        [W / 2 - 0.04, 0.78, -D / 2 + 0.02],
      ],
      0.03,
      MAY,
      30,
    );
    for (const s of [-1, 1]) {
      k.goi(0.92, 0.2, 0.7, { at: [s * 0.45, 0.4, 0.03], mau: '#fff3e2', vl: 'vai', phong: 0.34, bo: 5 });
      k.ong(
        [
          [s * 0.03, 0.41, 0.375],
          [s * 0.45, 0.415, 0.388],
          [s * 0.87, 0.41, 0.375],
        ],
        0.008,
        { mau: m, seg: 6 },
      );
      k.nhom({ at: [s * 0.45, 0.7, -0.24], xoay: [-0.24, 0, 0] }, () =>
        k.goi(0.86, 0.2, 0.46, { xoay: [nua, 0, 0], mau: '#fff3e2', vl: 'vai', phong: 0.45, bo: 4 }),
      );
    }
    goiHoa(k, [-0.68, 0.68, 0.0], [-0.3, 0.35, 0.1], m, '#fff3ea');
    goiHoa(k, [0.66, 0.67, 0.0], [-0.3, -0.35, -0.1], tron(m, '#fff', 0.5), '#e58a8f', 0.36);
    k.nhom({ at: [0.3, 0.64, 0.02], xoay: [-0.3, -0.12, 0.06] }, () =>
      k.goi(0.34, 0.13, 0.3, { xoay: [nua, 0, 0], mau: tron(m, '#5b3a2c', 0.16), vl: 'len', phong: 0.7 }),
    );
  },
  // bàn trống mây
  'ban-tra#1': (k, m) => {
    k.tien(
      [
        [0, 0.02],
        [0.3, 0.02],
        [0.33, 0.03],
        [0.3, 0.22],
        [0.33, 0.41],
        [0.3, 0.425],
        [0, 0.425],
      ],
      { mau: '#d9a469', vl: 'may', seg: 40, hoaVan: 0.36 },
    );
    for (const [y, r] of [
      [0.022, 0.335],
      [0.225, 0.307],
      [0.415, 0.335],
    ] as const)
      k.ong(vongTron(r, y, 18), 0.017, { mau: MAY, vl: 'go', kin: true, doan: 60, seg: 8 });
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * nua * 4;
      k.ong(
        [
          [Math.cos(a) * 0.335, 0.03, Math.sin(a) * 0.335],
          [Math.cos(a) * 0.31, 0.22, Math.sin(a) * 0.31],
          [Math.cos(a) * 0.335, 0.41, Math.sin(a) * 0.335],
        ],
        0.009,
        { mau: MAY_DAM, vl: 'go', seg: 6, doan: 6 },
      );
    }
    k.tien(
      [
        [0, 0.43],
        [0.41, 0.43],
        [0.43, 0.438],
        [0.436, 0.454],
        [0.43, 0.472],
        [0.41, 0.478],
        [0, 0.478],
      ],
      { mau: m, vl: 'go', seg: 48 },
    );
    k.ong(vongTron(0.31, 0.479, 20), 0.0035, { mau: tron(m, '#5b3a2c', 0.25), kin: true, doan: 60, seg: 5 });
  },
  // bàn mặt đá, chân đồng uốn cánh hoa
  'ban-tra#2': (k, m) => {
    const v: V3[] = [];
    for (let i = 0; i < 80; i++) {
      const a = (i / 80) * nua * 4,
        r = 0.435 + 0.018 * Math.abs(Math.cos(a * 5));
      v.push([Math.cos(a) * r, 0, Math.sin(a) * r]);
    }
    const s = new T.Shape(v.map(([x, , z]) => new T.Vector2(x, z)));
    k.tam(s, 0.034, { at: [0, 0.478, 0], xoay: [nua, 0, 0], mau: tron('#fffaf3', m, 0.4), vl: 'bong', vat: 0.008, cong: 1 });
    k.ong(
      v.filter((_, i) => i % 2 === 0).map(([x, , z]): V3 => [x * 1.01, 0.459, z * 1.01]),
      0.0085,
      { mau: VANG, vl: 'kim', kin: true, doan: 120, seg: 6 },
    );
    {
      const r = ngau(17);
      for (let i = 0; i < 5; i++) {
        const a = r() * 6.28,
          b = a + 0.5 + r() * 0.9;
        k.ong(
          [
            [Math.cos(a) * 0.4, 0.4785, Math.sin(a) * 0.4],
            [Math.cos(a + 0.2) * 0.16, 0.4785, Math.sin(b) * 0.18],
            [Math.cos(b + 1.6) * 0.38, 0.4785, Math.sin(b + 1.6) * 0.38],
          ],
          0.0022,
          { mau: tron('#d8c6bd', m, 0.25), vl: 'bong', seg: 4, doan: 18 },
        );
      }
    }
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * nua * 4 + 0.3,
        d = 0.24;
      const p = (r: number, y: number, q: number): V3 => [Math.cos(a + q) * r, y, Math.sin(a + q) * r];
      k.ong(
        [p(0.1, 0.445, 0), p(0.34, 0.33, d), p(0.33, 0.12, d * 0.8), p(0.25, 0.012, 0), p(0.33, 0.12, -d * 0.8), p(0.34, 0.33, -d), p(0.1, 0.445, 0)],
        0.0085,
        { mau: VANG, vl: 'kim', seg: 7, doan: 44 },
      );
    }
    k.ong(vongTron(0.25, 0.012, 20), 0.01, { mau: VANG, vl: 'kim', kin: true, doan: 48, seg: 7 });
    k.ong(vongTron(0.12, 0.444, 16), 0.01, { mau: VANG, vl: 'kim', kin: true, doan: 36, seg: 7 });
  },
  // thảm lông hình bông hoa
  'tham-det#1': (k, m) => {
    const R = (a: number) => 1 - 0.15 * Math.pow(1 - Math.abs(Math.cos(a * 4)), 1.6),
      sac = [m, tron(m, '#fff', 0.38), '#fff3e4', '#f3d08a'],
      ban = [1.34, 1.06, 0.8, 0.3];
    ban.forEach((r, i) =>
      k.them(
        matCong(
          (u, v) => {
            const a = u * nua * 4,
              q = i === 3 ? 1 : R(a),
              t = Math.min(1, v * 1.02),
              y = 0.012 + i * 0.0055 + 0.012 * Math.sqrt(Math.max(0, 1 - Math.pow(t, 10))) * (0.92 + 0.08 * Math.sin(u * 190 + v * 60));
            return [Math.cos(a) * r * q * t, v === 1 ? 0.002 : y, Math.sin(a) * r * q * t];
          },
          128,
          12,
          true,
        ),
        { mau: sac[i], vl: 'len', hoaVan: 0.55 },
      ),
    );
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.5) / 8) * nua * 4;
      k.ong(
        [
          [Math.cos(a) * 0.34, 0.046, Math.sin(a) * 0.34],
          [Math.cos(a) * 0.62, 0.046, Math.sin(a) * 0.62],
        ],
        0.007,
        { mau: tron(m, '#fff', 0.3), seg: 5, doan: 3 },
      );
    }
  },
  // thảm chữ nhật ô vuông, tua hai đầu
  'tham-det#2': (k, m) => {
    const W = 2.6,
      D = 1.76,
      nx = 13,
      nz = 9,
      o = W / nx,
      q = D / nz;
    k.hop(W + 0.05, 0.014, D + 0.05, { at: [0, 0.009, 0], mau: m, vl: 'vai', bo: 0.006 });
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        const c = (i % 2) + (j % 2);
        const g = new T.PlaneGeometry(o * 0.985, q * 0.985);
        k.them(g, {
          at: [-W / 2 + (i + 0.5) * o, 0.0172, -D / 2 + (j + 0.5) * q],
          xoay: [-nua, 0, 0],
          mau: c === 0 ? '#fff4e4' : c === 1 ? tron(m, '#fff4e4', 0.5) : m,
          vl: 'len',
          hoaVan: 0.5,
        });
        if (c === 0) hoaNho(k, 0.034, i % 4 ? '#f1b9b0' : '#f2cf8b', { at: [-W / 2 + (i + 0.5) * o, 0.021, -D / 2 + (j + 0.5) * q] });
      }
    const r = ngau(8);
    for (const s of [-1, 1])
      for (let i = 0; i < 44; i++) {
        const z = -D / 2 + ((i + 0.5) * D) / 44;
        k.ong(
          [
            [s * (W / 2 + 0.02), 0.012, z],
            [s * (W / 2 + 0.11), 0.007, z + (r() - 0.5) * 0.03],
          ],
          0.0075,
          { mau: '#fbeedd', seg: 4, doan: 1 },
        );
      }
  },
  // kệ vòm khung đồng, tầng gỗ sơn
  'ke-sach#1': (k, m) => {
    const W = 0.92,
      D = 0.3,
      H = 1.98,
      r = W / 2 - 0.02,
      vom = (z: number): V3[] => {
        const ds: V3[] = [
          [-r, 0, z],
          [-r, 0.7, z],
          [-r, H - r * 0.8, z],
        ];
        for (let i = 1; i < 12; i++) {
          const a = Math.PI - (i / 12) * Math.PI;
          ds.push([Math.cos(a) * r, H - r * 0.8 + Math.sin(a) * r * 0.8, z]);
        }
        ds.push([r, H - r * 0.8, z], [r, 0.7, z], [r, 0, z]);
        return ds;
      };
    for (const z of [-D / 2 + 0.02, D / 2 - 0.02]) {
      k.ong(vom(z), 0.013, { mau: VANG, vl: 'kim', seg: 8, doan: 70 });
      for (const s of [-1, 1]) k.cau(0.02, { at: [s * r, 0.012, z], mau: VANG, vl: 'kim', seg: 10 });
    }
    for (const [x, y] of [
      [-r, H - r * 0.8],
      [r, H - r * 0.8],
      [0, H],
    ] as const)
      k.ong(
        [
          [x, y, -D / 2 + 0.02],
          [x, y, D / 2 - 0.02],
        ],
        0.009,
        { mau: VANG, vl: 'kim', seg: 6, doan: 1 },
      );
    // hoa đồng trong vòm
    k.nhom({ at: [0, H - 0.17, -D / 2 + 0.03], xoay: [nua, 0, 0] }, () => hoaNho(k, 0.07, '#f0c777', { n: 6, nhuy: '#fff3d8' }));
    for (const s of [-1, 1])
      canhLa(
        k,
        [
          [s * 0.07, H - 0.17, -D / 2 + 0.03],
          [s * 0.2, H - 0.2, -D / 2 + 0.03],
          [s * 0.3, H - 0.3, -D / 2 + 0.03],
        ],
        '#a9b98c',
        7,
        0.06,
      );
    const rr = ngau(23),
      tang = [0.1, 0.5, 0.9, 1.3];
    tang.forEach((y, t) => {
      k.hop(W - 0.05, 0.028, D - 0.03, { at: [0, y - 0.014, 0], mau: m, vl: 'go', bo: 0.01 });
      k.ong(
        [
          [-W / 2 + 0.03, y - 0.014, D / 2 - 0.012],
          [W / 2 - 0.03, y - 0.014, D / 2 - 0.012],
        ],
        0.006,
        { mau: VANG, vl: 'kim', seg: 6, doan: 1 },
      );
      let x = t % 2 ? -0.02 : -W / 2 + 0.06;
      const het = t % 2 ? W / 2 - 0.06 : 0.1;
      if (t < 3)
        while (x < het) {
          const w = 0.026 + rr() * 0.028,
            h = 0.2 + rr() * 0.11;
          if (x + w > het) break;
          sach(k, w, h, 0.18 + rr() * 0.04, sachMau[Math.floor(rr() * 8)], { at: [x + w / 2, y, 0.01] });
          x += w + 0.002;
        }
    });
    k.nhom({ at: [0.27, 0.1, 0.02] }, () => {
      k.tien(
        [
          [0, 0],
          [0.1, 0],
          [0.12, 0.02],
          [0.13, 0.16],
          [0.115, 0.17],
          [0.1, 0.05],
          [0, 0.04],
        ],
        { mau: '#d9a469', vl: 'may', seg: 24, hoaVan: 0.3 },
      );
      for (const [x, z, c] of [
        [-0.04, 0.02, '#e9a9a4'],
        [0.045, 0.03, '#fff0e0'],
        [0, -0.04, '#a9c3b4'],
      ] as const)
        k.cau(0.052, { at: [x, 0.16, z], mau: c, vl: 'len', seg: 14 });
    });
    k.nhom({ at: [-0.26, 0.5, 0.02] }, () => {
      chauHoa(k, 0.07, 0.11, '#fff3e0', '#c8566a');
      for (let i = 0; i < 6; i++) {
        const a = i * 1.05;
        canhLa(
          k,
          [
            [0, 0.1, 0],
            [Math.cos(a) * 0.07, 0.17, Math.sin(a) * 0.06 + 0.02],
            [Math.cos(a) * 0.12, 0.1 - (i % 3) * 0.05, Math.sin(a) * 0.06 + 0.1],
          ],
          '#7ba36c',
          7,
          0.05,
        );
      }
    });
    k.nhom({ at: [0.26, 0.9, 0.02] }, () => {
      k.tien(
        [
          [0, 0],
          [0.05, 0],
          [0.07, 0.04],
          [0.065, 0.1],
          [0.03, 0.15],
          [0.035, 0.18],
          [0.03, 0.18],
          [0, 0.1],
        ],
        { mau: '#f3c3bd', vl: 'bong', seg: 22 },
      );
      for (let i = 0; i < 6; i++) {
        const a = i * 1.1,
          q = i ? 0.06 : 0;
        k.ong(
          [
            [0, 0.16, 0],
            [Math.cos(a) * q, 0.27 - q * 0.4, Math.sin(a) * q],
          ],
          0.003,
          { mau: '#6f9160', seg: 5, doan: 2 },
        );
        hoaHong(k, 0.032, ['#fff0e2', '#e58a8f', '#f6c9bd'][i % 3], {
          at: [Math.cos(a) * q, 0.275 - q * 0.4, Math.sin(a) * q],
          xoay: [Math.sin(a) * 0.7 * (q ? 1 : 0), 0, -Math.cos(a) * 0.7 * (q ? 1 : 0)],
        });
      }
    });
    k.nhom({ at: [-0.2, 1.3, 0.01] }, () => {
      for (const [y, w, c] of [
        [0.02, 0.24, '#a9bfd3'],
        [0.055, 0.21, '#f1c6bd'],
        [0.088, 0.19, '#fbe6c8'],
      ] as const)
        k.hop(w, 0.033, 0.16, { at: [0, y, 0], xoay: [0, y * 3, 0], mau: c, vl: 'vai', bo: 0.006 });
      k.tien(
        [
          [0, 0],
          [0.03, 0],
          [0.034, 0.05],
          [0.03, 0.055],
          [0, 0.05],
        ],
        { at: [0, 0.105, 0], mau: '#fff6ea', vl: 'bong', seg: 18 },
      );
      k.cau(0.012, { at: [0, 0.172, 0], mau: '#ffd27a', vl: 'den', co: [0.7, 1.4, 0.7], seg: 8 });
    });
    k.nhom({ at: [0.2, 1.3, 0.02], xoay: [0, -0.2, 0] }, () => {
      k.hop(0.17, 0.21, 0.018, { at: [0, 0.11, 0], xoay: [-0.12, 0, 0], mau: VANG, vl: 'kim', bo: 0.008 });
      k.hop(0.135, 0.175, 0.012, { at: [0, 0.111, 0.008], xoay: [-0.12, 0, 0], mau: '#fff6e8', bo: 0.002 });
      k.nhom({ at: [0, 0.11, 0.018], xoay: [nua - 0.12, 0, 0] }, () => hoaNho(k, 0.045, '#e58a8f'));
    });
  },
  // đèn ngủ thỏ ngồi
  'den-nam#1': (k, m) => {
    k.tien(
      [
        [0, 0],
        [0.085, 0],
        [0.09, 0.008],
        [0.085, 0.018],
        [0, 0.018],
      ],
      { mau: VANG, vl: 'kim', seg: 28 },
    );
    k.tien(
      [
        [0.074, 0.018],
        [0.08, 0.021],
        [0.078, 0.03],
        [0.07, 0.032],
      ],
      { mau: '#ffdf9c', vl: 'den', seg: 28 },
    );
    k.cau(0.088, { at: [0, 0.1, 0], co: [1, 0.98, 0.94], mau: '#fff1dc', mauTren: '#fffaf0', vl: 'bong', seg: 26 });
    k.cau(0.062, { at: [0, 0.2, 0.012], co: [1.06, 0.94, 0.98], mau: '#fff6e8', vl: 'bong', seg: 22 });
    for (const s of [-1, 1]) {
      k.cau(0.02, { at: [s * 0.03, 0.283, 0], co: [0.85, 2.5, 0.6], xoay: [-0.1, 0, -s * 0.2], mau: '#fff6e8', vl: 'bong', seg: 12 });
      k.cau(0.011, { at: [s * 0.031, 0.284, 0.009], co: [0.8, 2.6, 0.4], xoay: [-0.1, 0, -s * 0.2], mau: '#f6b9b2', seg: 10 });
      k.cau(0.0062, { at: [s * 0.023, 0.207, 0.068], mau: '#5a3b30', seg: 8 });
      k.cau(0.0095, { at: [s * 0.037, 0.19, 0.06], co: [1.3, 0.8, 0.4], mau: '#f6b1ab', seg: 8 });
      k.cau(0.026, { at: [s * 0.042, 0.032, 0.062], co: [0.9, 0.7, 1.3], mau: '#fff6e8', vl: 'bong', seg: 12 });
    }
    k.cau(0.0055, { at: [0, 0.196, 0.072], mau: '#e58a8f', seg: 8 });
    k.ong(
      vongTron(0.05, 0.152, 16).map(([x, y, z]): V3 => [x, y, z + 0.006]),
      0.008,
      { mau: m, vl: 'vai', kin: true, doan: 30, seg: 7 },
    );
    for (const s of [-1, 1]) k.goi(0.045, 0.02, 0.032, { at: [s * 0.024, 0.15, 0.06], xoay: [nua, 0, s * 0.3], mau: m, vl: 'vai', phong: 0.7 });
    k.cau(0.009, { at: [0, 0.15, 0.067], mau: tron(m, '#fff', 0.3), vl: 'vai', seg: 8 });
  },
  // đèn bông tulip
  'den-nam#2': (k, m) => {
    k.tien(
      [
        [0, 0],
        [0.075, 0],
        [0.08, 0.008],
        [0.07, 0.018],
        [0.02, 0.026],
        [0, 0.026],
      ],
      { mau: VANG, vl: 'kim', seg: 28 },
    );
    for (const [x, z, y, q] of [
      [0, 0, 0.27, 0.9],
      [0.075, 0.03, 0.2, 0.72],
      [-0.07, 0.035, 0.17, 0.66],
    ] as const) {
      k.ong(
        [
          [x * 0.1, 0.02, z * 0.1],
          [x * 0.35, y * 0.5, z * 0.3],
          [x, y - 0.02, z],
        ],
        0.0055,
        { mau: '#7fa06a', vl: 'go', seg: 7, doan: 10 },
      );
      k.nhom({ at: [x, y - 0.02, z], xoay: [z * 4, 0, -x * 4], co: q }, () => {
        k.cau(0.034, { at: [0, 0.035, 0], co: [1, 1.15, 1], mau: '#fff0c8', vl: 'den', seg: 14 });
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * nua * 4 + (i % 2 ? 0.1 : 0);
          k.them(
            matCong(
              (u, v) => {
                const w = (u - 0.5) * 1.5 * Math.sin(Math.min(1, v * 0.86 + 0.18) * Math.PI),
                  r = 0.012 + 0.046 * Math.sin(Math.min(1, v * 1.02) * 2.1) * (i % 2 ? 1 : 0.9);
                return [Math.cos(a + w * 0.62) * r, v * 0.098, Math.sin(a + w * 0.62) * r];
              },
              6,
              8,
            ),
            { mau: tron(m, '#fff', 0.3), mauTren: m, vl: 'la' },
          );
        }
      });
    }
    for (const s of [-1, 1])
      k.them(
        matCong(
          (u, v) => {
            const w = (u - 0.5) * 0.042 * Math.sin(v * Math.PI * 0.94 + 0.1);
            return [s * (0.012 + v * 0.06 * (1 - v * 0.25)), 0.022 + v * 0.15 * (1 - v * 0.3), w + 0.02];
          },
          4,
          8,
        ),
        { mau: '#7fa06a', mauTren: '#a5c088', vl: 'la' },
      );
  },
  // tranh khung bầu dục, bó hoa cổ điển
  'khung-anh#1': (k, m, hat = 0) => {
    const v = vongTron(0.27, 0, 28).map(([x, , z]): V3 => [x, z * 1.24, 0.02]);
    const s = new T.Shape(v.map((p) => new T.Vector2(p[0], p[1])));
    k.tam(s, 0.016, { at: [0, 0, 0.004], mau: hat < 0 && hat !== KHUNG_TRONG ? NEN_TRANH[mauTranh(hat)] : '#fff6e8', vat: 0, cong: 1 });
    k.ong(v, 0.02, { mau: m, vl: 'go', kin: true, doan: 64, seg: 10 });
    k.ong(
      v.map(([x, y]): V3 => [x * 0.9, y * 0.915, 0.026]),
      0.006,
      { mau: VANG, vl: 'kim', kin: true, doan: 60, seg: 6 },
    );
    no2(k, [0, 0.36, 0.03], 0.07, VANG);
    if (hat < 0) {
      if (hat !== KHUNG_TRONG) k.nhom({ at: [0, 0.01, -0.025], co: [0.98, 0.98, 1] }, () => veTranh(k, mauTranh(hat), true));
      return;
    }
    for (const [x, y, r, c] of [
      [0, 0.02, 0.06, '#e58a8f'],
      [-0.085, -0.03, 0.046, '#f6c9bd'],
      [0.085, -0.02, 0.048, '#fff0e2'],
      [-0.04, 0.1, 0.042, '#fff3e4'],
      [0.06, 0.095, 0.038, '#eaa6a0'],
      [0, -0.085, 0.036, '#f3d08a'],
    ] as const)
      hoaHong(k, r, c, { at: [x, y, 0.024], xoay: [nua, 0, 0] });
    for (const [a, d] of [
      [0.4, 0.2],
      [1.3, 0.21],
      [2.2, 0.2],
      [3.4, 0.17],
      [5.9, 0.17],
    ] as const)
      canhLa(
        k,
        [
          [Math.cos(a) * 0.06, Math.sin(a) * 0.06, 0.024],
          [Math.cos(a) * d * 0.7, Math.sin(a) * d * 0.7, 0.03],
          [Math.cos(a + 0.15) * d, Math.sin(a + 0.15) * d, 0.026],
        ],
        '#8fae7e',
        5,
        0.045,
      );
  },
  // ba tranh nhỏ treo cụm
  'khung-anh#2': (k, m, hat = 0) => {
    for (const [x, y, w, c, n, i] of [
      [-0.17, 0.06, 0.26, 0.34, '#f6e0d6', 0],
      [0.13, 0.15, 0.24, 0.24, '#d9e6d6', 1],
      [0.14, -0.14, 0.28, 0.22, '#dbe4f0', 2],
    ] as const)
      k.nhom({ at: [x, y, 0] }, () => {
        k.hop(w, c, 0.026, { at: [0, 0, 0.014], mau: i === 1 ? VANG : m, vl: i === 1 ? 'kim' : 'go', bo: 0.008 });
        k.hop(w - 0.045, c - 0.045, 0.02, { at: [0, 0, 0.021], mau: '#fffaf0', bo: 0.003 });
        if (i === 0 && hat === KHUNG_TRONG) return;
        const chon = i === 0 && hat < 0;
        k.hop(w - 0.1, c - 0.1, 0.008, { at: [0, 0, 0.03], mau: chon ? NEN_TRANH[mauTranh(hat)] : n, bo: 0.002 });
        if (chon) {
          k.nhom({ at: [0, 0, 0.008], co: [0.52, 0.545, 0.6] }, () => veTranh(k, mauTranh(hat)));
          return;
        }
        if (i === 0) {
          k.ong(
            [
              [0, -0.1, 0.036],
              [0.01, -0.02, 0.037],
              [0, 0.05, 0.036],
            ],
            0.003,
            { mau: '#7a9a6a', seg: 5 },
          );
          hoaHong(k, 0.034, '#e58a8f', { at: [0, 0.06, 0.036], xoay: [nua, 0, 0] });
          canhLa(
            k,
            [
              [0, -0.08, 0.036],
              [0.03, -0.04, 0.038],
              [0.045, 0, 0.036],
            ],
            '#8fae7e',
            3,
            0.035,
          );
        } else if (i === 1) {
          k.nhom({ at: [0, 0, 0.036], xoay: [nua, 0, 0] }, () => hoaNho(k, 0.05, '#fff3ea', { n: 7, nhuy: '#eebc6e' }));
        } else {
          for (const [q, r, e] of [
            [-0.035, 0.028, '#8fb0c4'],
            [0.03, 0.036, '#a9c3b4'],
          ] as const)
            k.cau(r, { at: [q, -0.026, 0.034], co: [1.4, 0.8, 0.12], mau: e, seg: 14 });
          k.cau(0.014, { at: [0.03, 0.03, 0.035], co: [1, 1, 0.3], mau: '#f3c06a', seg: 12 });
        }
      });
  },
  // gương vòm khung đồng, nơ trên đỉnh
  'guong-tron#1': (k, m) => {
    const w = 0.24,
      ds: V3[] = [[-w, -0.34, 0]];
    for (let i = 0; i <= 16; i++) {
      const a = Math.PI - (i / 16) * Math.PI;
      ds.push([Math.cos(a) * w, 0.1 + Math.sin(a) * w, 0]);
    }
    ds.push([w, -0.34, 0]);
    const s = new T.Shape(ds.map((p) => new T.Vector2(p[0], p[1])));
    k.tam(s, 0.012, { at: [0, 0, 0.006], mau: '#cfe2e4', mauTren: '#f1f8f6', vl: 'bong', vat: 0 });
    k.ong(
      ds.map(([x, y]): V3 => [x, y, 0.018]),
      0.016,
      { mau: m, vl: 'kim', doan: 60, seg: 9 },
    );
    k.ong(
      [
        [-w - 0.016, -0.34, 0.018],
        [w + 0.016, -0.34, 0.018],
      ],
      0.018,
      { mau: m, vl: 'kim', seg: 9, doan: 2 },
    );
    k.hop(w * 2 + 0.06, 0.022, 0.09, { at: [0, -0.36, 0.045], mau: '#fbead6', vl: 'go', bo: 0.008 });
    no2(k, [0, 0.37, 0.03], 0.08, '#e9a3a5');
    k.nhom({ at: [0.16, -0.35, 0.05] }, () => {
      k.tru(0.022, 0.05, { mau: '#f3c3bd', vl: 'bong', seg: 14 });
      hoaHong(k, 0.024, '#fff0e2', { at: [0, 0.075, 0] });
    });
  },
  // gương viền cánh hoa
  'guong-tron#2': (k, m) => {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * nua * 4;
      k.cau(0.075, {
        at: [Math.cos(a) * 0.24, Math.sin(a) * 0.24, 0.014],
        co: [1.18, 0.92, 0.3],
        xoay: [0, 0, a],
        mau: i % 2 ? '#f6cfc9' : '#fbe3dc',
        vl: 'bong',
        seg: 18,
      });
    }
    k.them(new T.CylinderGeometry(0.215, 0.215, 0.012, 48), { at: [0, 0, 0.034], xoay: [nua, 0, 0], mau: '#dcecec', vl: 'bong' });
    k.ong(
      vongTron(0.216, 0, 28).map(([x, , z]): V3 => [x, z, 0.038]),
      0.012,
      { mau: m, vl: 'kim', kin: true, doan: 64, seg: 9 },
    );
  },
  // lọ hoa: bình cao cành đào, và giỏ mây hoa cúc
  'lo-hoa#trong': (k, m) => {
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
  },
  'lo-hoa#1': (k, m) => {
    k.tien(
      [
        [0, 0],
        [0.045, 0],
        [0.06, 0.03],
        [0.062, 0.1],
        [0.04, 0.19],
        [0.026, 0.23],
        [0.034, 0.25],
        [0.028, 0.25],
        [0.02, 0.22],
        [0, 0.21],
      ],
      { mau: tron(m, '#fff', 0.3), vl: 'bong', seg: 28 },
    );
    k.ong(vongTron(0.027, 0.228, 14), 0.004, { mau: VANG, vl: 'kim', kin: true, doan: 28, seg: 6 });
    const r = ngau(41);
    for (const [a, q, y] of [
      [0.3, 0.13, 0.56],
      [2.2, 0.11, 0.62],
      [3.9, 0.14, 0.5],
      [5.2, 0.08, 0.54],
    ] as const) {
      const p: V3[] = [
        [0, 0.22, 0],
        [Math.cos(a) * q * 0.3, 0.22 + (y - 0.22) * 0.45, Math.sin(a) * q * 0.3],
        [Math.cos(a + 0.2) * q * 0.75, 0.22 + (y - 0.22) * 0.75, Math.sin(a + 0.2) * q * 0.75],
        [Math.cos(a) * q, y, Math.sin(a) * q],
      ];
      k.ong(p, (t) => 0.005 - 0.003 * t, { mau: '#8a6048', vl: 'go', seg: 6 });
      const c = new T.CatmullRomCurve3(p.map((v) => new T.Vector3(...v)));
      for (let i = 0; i < 8; i++) {
        const v = c.getPointAt(0.3 + i * 0.098);
        hoaNho(k, 0.02 + r() * 0.012, r() < 0.3 ? '#fff3f0' : '#f4b6bd', {
          at: [v.x + (r() - 0.5) * 0.02, v.y, v.z + (r() - 0.5) * 0.02],
          xoay: [r() * 2, r() * 6, r()],
          nhuy: '#e58a8f',
        });
      }
    }
  },
  'lo-hoa#2': (k, m) => {
    k.tien(
      [
        [0, 0],
        [0.07, 0],
        [0.085, 0.02],
        [0.098, 0.12],
        [0.088, 0.125],
        [0.075, 0.04],
        [0, 0.03],
      ],
      { mau: '#d9a469', vl: 'may', seg: 26, hoaVan: 0.3 },
    );
    k.ong(
      [
        [-0.092, 0.12, 0],
        [-0.08, 0.24, 0],
        [0, 0.31, 0],
        [0.08, 0.24, 0],
        [0.092, 0.12, 0],
      ],
      0.007,
      { mau: MAY, vl: 'go', seg: 8, doan: 24 },
    );
    no2(k, [0.086, 0.2, 0.01], 0.035, m);
    const r = ngau(9);
    for (let i = 0; i < 17; i++) {
      const a = i * 2.4,
        q = 0.085 * Math.sqrt(i / 17),
        y = 0.185 - q * 0.55 + r() * 0.02,
        at: V3 = [Math.cos(a) * q, y, Math.sin(a) * q],
        x: V3 = [Math.sin(a) * q * 8, 0, -Math.cos(a) * q * 8];
      if (i % 3) hoaNho(k, 0.036, i % 2 ? '#fffaf0' : tron(m, '#fff', 0.45), { at, xoay: x, n: 8 });
      else hoaHong(k, 0.028, m, { at, xoay: x });
      k.them(phien(0.06, 0.03, 0.6), { at: [at[0] * 0.9, y - 0.045, at[2] * 0.9], xoay: [0.9, nua - a, 0], mau: '#86a876', vl: 'la' });
    }
  },
  // ghế bành nhung tai bướm, chân đồng
  'ghe-may-trung#1': (k, m) => {
    const s = tron(m, '#fff', 0.14);
    for (const x of [-1, 1])
      for (const z of [-0.24, 0.26]) {
        k.ong(
          [
            [x * 0.26, 0.2, z],
            [x * 0.31, 0, z * 1.18],
          ],
          (t) => 0.019 - 0.008 * t,
          { mau: VANG, vl: 'kim', seg: 10, doan: 2 },
        );
      }
    k.tien(
      [
        [0, 0.18],
        [0.36, 0.18],
        [0.4, 0.2],
        [0.41, 0.27],
        [0.39, 0.33],
        [0, 0.34],
      ],
      { mau: m, vl: 'vai', seg: 44, toi: 0.2, co: [1, 1, 0.96] },
    );
    k.ong(vongTron(0.4, 0.192, 26, 0.96), 0.009, { mau: VANG, vl: 'kim', kin: true, doan: 60, seg: 6 });
    k.tien(
      [
        [0, 0.46],
        [0.24, 0.457],
        [0.33, 0.44],
        [0.37, 0.4],
        [0.365, 0.35],
        [0.33, 0.33],
        [0, 0.33],
      ].reverse() as [number, number][],
      { mau: s, vl: 'vai', seg: 44, at: [0, 0, 0.04] },
    );
    for (let i = 0; i < 13; i++) {
      const t = (i - 6) / 6,
        a = t * 1.92 + Math.PI,
        R = 0.37,
        cao = 0.98 - 0.4 * Math.pow(Math.abs(t), 1.7);
      k.ong(
        [
          [Math.sin(a) * R * 0.95, 0.26, Math.cos(a) * R * 0.92],
          [Math.sin(a) * R * 1.04, (cao + 0.26) / 2, Math.cos(a) * R],
          [Math.sin(a) * R * 1.12, cao, Math.cos(a) * R * 1.12 - 0.03 * (1 - Math.abs(t))],
        ],
        (q) => 0.082 + 0.01 * Math.sin(q * Math.PI),
        { mau: i % 2 ? m : tron(m, '#fff', 0.05), vl: 'vai', seg: 14, doan: 10 },
      );
      k.cau(0.083, {
        at: [Math.sin(a) * R * 1.12, cao, Math.cos(a) * R * 1.12 - 0.03 * (1 - Math.abs(t))],
        mau: i % 2 ? m : tron(m, '#fff', 0.05),
        vl: 'vai',
        seg: 14,
      });
    }
    goiHoa(k, [0, 0.62, -0.13], [-0.26, 0, 0.08], '#fdeedb', '#e58a8f', 0.34);
  },
  // tủ thấp sơn, chân đồng, ngăn kéo vỏ sò
  'tu-thap#1': (k, m) => {
    const W = 1.05,
      D = 0.42;
    for (const x of [-0.46, 0.46])
      for (const z of [-0.15, 0.15])
        k.ong(
          [
            [x, 0.17, z],
            [x * 1.05, 0, z * 1.15],
          ],
          (t) => 0.016 - 0.006 * t,
          { mau: VANG, vl: 'kim', seg: 9, doan: 2 },
        );
    k.hop(W, 0.44, D, { at: [0, 0.39, 0], mau: m, vl: 'go', bo: 0.05, seg: 4 });
    k.hop(W + 0.03, 0.026, D + 0.03, { at: [0, 0.624, 0], mau: '#fffaf3', vl: 'bong', bo: 0.012 });
    k.ong(
      [
        [-W / 2, 0.172, D / 2 - 0.02],
        [W / 2, 0.172, D / 2 - 0.02],
      ],
      0.008,
      { mau: VANG, vl: 'kim', seg: 6, doan: 1 },
    );
    for (let c = 0; c < 3; c++)
      for (let h = 0; h < 2; h++) {
        const x = (c - 1) * 0.335,
          y = 0.285 + h * 0.205;
        k.hop(0.31, 0.18, 0.016, { at: [x, y, D / 2 + 0.002], mau: tron(m, '#fff', 0.22), vl: 'go', bo: 0.008 });
        k.nhom({ at: [x, y - 0.012, D / 2 + 0.014] }, () => {
          for (let i = -3; i <= 3; i++)
            k.ong(
              [
                [0, 0, 0.004],
                [Math.sin(i * 0.36) * 0.036, Math.cos(i * 0.36) * 0.036, 0.003],
              ],
              (t) => 0.003 + 0.005 * t,
              { mau: VANG, vl: 'kim', seg: 6, doan: 3 },
            );
        });
      }
  },
  // cây trầu bà lá xẻ, giỏ mây có chân
  'cay-la#1': (k, m) => {
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * nua * 4 + 0.4;
      k.ong(
        [
          [Math.cos(a) * 0.15, 0.17, Math.sin(a) * 0.15],
          [Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2],
        ],
        (t) => 0.015 - 0.004 * t,
        { mau: MAY_DAM, vl: 'go', seg: 8, doan: 2 },
      );
    }
    k.tien(
      [
        [0, 0.12],
        [0.17, 0.12],
        [0.2, 0.15],
        [0.215, 0.36],
        [0.2, 0.385],
        [0.185, 0.36],
        [0, 0.35],
      ],
      { mau: tron('#d9a469', m, m === '#ffffff' ? 0 : 0.5), vl: 'may', seg: 32, hoaVan: 0.36 },
    );
    k.tru(0.185, 0.02, { at: [0, 0.345, 0], mau: '#6b4a37', seg: 22 });
    const r = ngau(29);
    for (let i = 0; i < 11; i++) {
      const a = i * 2.399,
        t = i / 11,
        q = 0.12 + t * 0.26,
        y = 1.18 - t * 0.55 + r() * 0.06,
        X = Math.cos(a) * q,
        Z = Math.sin(a) * q,
        m2 = tron('#4c8458', '#93bd76', r() * 0.8);
      k.ong(
        [
          [0, 0.34, 0],
          [X * 0.35, (y + 0.34) / 2 + 0.08, Z * 0.35],
          [X, y, Z],
        ],
        0.007,
        { mau: tron(m2, '#dfeab0', 0.3), vl: 'la', seg: 6, doan: 8 },
      );
      const L = 0.34 - t * 0.05,
        s2 = new T.Shape();
      s2.moveTo(0, 0);
      for (const s of [1, -1]) {
        const ds: [number, number][] = [
          [0.07, -0.04],
          [0.15, 0.02],
          [0.17, 0.1],
          [0.1, 0.115],
          [0.165, 0.15],
          [0.155, 0.21],
          [0.085, 0.2],
          [0.135, 0.26],
          [0.1, 0.3],
          [0.045, 0.275],
          [0, 0.36],
        ];
        if (s === 1) for (const [x, y2] of ds) s2.lineTo((x * L) / 0.34, (y2 * L) / 0.34);
        else for (const [x, y2] of ds.reverse().slice(1)) s2.lineTo((-x * L) / 0.34, (y2 * L) / 0.34);
      }
      s2.closePath();
      k.nhom({ at: [X, y, Z], xoay: [0, nua - a, 0] }, () =>
        k.nhom({ xoay: [nua * (0.72 + t * 0.5), 0, 0] }, () => {
          k.tam(s2, 0.006, { mau: m2, vl: 'la', vat: 0, cong: 2 });
          k.ong(
            [
              [0, 0, 0.008],
              [0, L * 0.98, 0.008],
            ],
            0.004,
            { mau: tron(m2, '#eaf5c0', 0.6), seg: 4, doan: 1 },
          );
        }),
      );
    }
  },
  // cây hoa thân gỗ, tán tròn
  'cay-la#2': (k, m) => {
    k.tien(
      [
        [0, 0],
        [0.13, 0],
        [0.14, 0.02],
        [0.19, 0.27],
        [0.2, 0.3],
        [0.21, 0.31],
        [0.2, 0.33],
        [0.17, 0.33],
        [0.165, 0.29],
        [0, 0.29],
      ],
      { mau: tron(m, '#fff6e6', 0.55), vl: 'bong', seg: 34, toi: 0.15 },
    );
    k.ong(vongTron(0.172, 0.2, 20), 0.006, { mau: VANG, vl: 'kim', kin: true, doan: 40, seg: 6 });
    k.tru(0.165, 0.02, { at: [0, 0.285, 0], mau: '#6b4a37', seg: 22 });
    k.ong(
      [
        [0.0, 0.29, 0],
        [0.02, 0.55, 0.01],
        [-0.015, 0.8, -0.01],
        [0, 1.02, 0],
      ],
      (t) => 0.018 - 0.005 * t,
      { mau: '#8f6a4c', vl: 'go', seg: 9 },
    );
    k.ong(
      [
        [0.03, 0.29, 0.02],
        [-0.02, 0.55, -0.01],
        [0.015, 0.8, 0.01],
        [0, 1.0, 0],
      ],
      0.011,
      { mau: '#a47d5a', vl: 'go', seg: 8 },
    );
    k.cau(0.24, { at: [0, 1.14, 0], mau: '#5c8f5a', vl: 'la', seg: 18 });
    const r = ngau(53);
    for (let i = 0; i < 150; i++) {
      const y = 1 - (2 * (i + 0.5)) / 150,
        q = Math.sqrt(1 - y * y),
        a = i * 2.39996,
        R = 0.235,
        at: V3 = [Math.cos(a) * q * R, 1.14 + y * R, Math.sin(a) * q * R],
        xoay: V3 = [Math.acos(y), nua - a, 0];
      if (i % 5 === 2) hoaNho(k, 0.038, i % 3 ? '#f4b4ba' : '#fff3ee', { at: [at[0] * 1.06, 1.14 + (at[1] - 1.14) * 1.06, at[2] * 1.06], xoay, n: 6 });
      else
        k.them(phien(0.075, 0.042, 0.5, 0.2, { nu: 2, nv: 3 }), {
          at,
          xoay: [xoay[0] - 0.9 + r() * 0.5, xoay[1] + r() - 0.5, 0],
          mau: tron('#4f8a53', '#a9cc82', r()),
          vl: 'la',
        });
    }
  },
  // xương rồng nở hoa
  'chau-nho#1': (k, m) => {
    chauHoa(k, 0.055, 0.08, m, '#c98f55');
    for (const [x, y, z, r, h] of [
      [0, 0.072, 0, 0.034, 0.1],
      [0.034, 0.11, 0.004, 0.018, 0.04],
      [-0.033, 0.098, 0, 0.016, 0.036],
    ] as const) {
      k.them(
        matCong(
          (u, v) => {
            const a = -u * nua * 4,
              f = (v - 0.5) * Math.PI,
              g = 1 + 0.12 * Math.cos(a * 8);
            return [Math.cos(a) * Math.cos(f) * r * g, h / 2 + (Math.sin(f) * h) / 2, Math.sin(a) * Math.cos(f) * r * g];
          },
          48,
          12,
          true,
        ),
        { at: [x, y, z], mau: '#6fa074', mauTren: '#93bd85', vl: 'vai' },
      );
    }
    hoaNho(k, 0.024, '#f08f9a', { at: [0, 0.172, 0], n: 7 });
    hoaNho(k, 0.014, '#f6c0b8', { at: [0.034, 0.15, 0.004], n: 6 });
  },
  // sen đá trong chén trà
  'chau-nho#2': (k, m) => {
    k.tien(
      [
        [0, 0],
        [0.07, 0],
        [0.085, 0.008],
        [0.088, 0.014],
        [0.05, 0.012],
        [0, 0.012],
      ],
      { mau: tron(m, '#fff', 0.3), vl: 'bong', seg: 28 },
    );
    k.tien(
      [
        [0, 0.012],
        [0.03, 0.012],
        [0.05, 0.03],
        [0.06, 0.06],
        [0.062, 0.074],
        [0.056, 0.074],
        [0.05, 0.06],
        [0, 0.058],
      ],
      { mau: m, vl: 'bong', seg: 28 },
    );
    k.ong(
      [
        [0.058, 0.06, 0],
        [0.085, 0.058, 0],
        [0.082, 0.036, 0],
        [0.054, 0.034, 0],
      ],
      0.0045,
      { mau: VANG, vl: 'kim', seg: 6 },
    );
    k.tru(0.052, 0.01, { at: [0, 0.056, 0], mau: '#6b4a37', seg: 16 });
    for (const [x, z, c, q] of [
      [-0.012, 0.012, '#9cc4a4', 1],
      [0.027, -0.014, '#e6aeb6', 0.62],
      [-0.024, -0.026, '#b9a9d6', 0.55],
    ] as const)
      k.nhom({ at: [x, 0.062, z], co: q }, () => {
        for (let l = 0; l < 3; l++)
          for (let i = 0; i < 6 - l; i++) {
            const a = (i / (6 - l)) * nua * 4 + l * 0.5;
            k.them(phien(0.042 - l * 0.009, 0.021, 0.3, 0.5, { nu: 3, nv: 4 }), {
              at: [0, l * 0.008, 0],
              xoay: [1.15 - l * 0.38, a, 0],
              mau: tron(c, '#fff', l * 0.16),
              vl: 'la',
            });
          }
      });
  },
  // thỏ bông tai cụp
  'gau-bong#1': (k, m) => {
    const B = tron(m, '#fff6ea', 0.55),
      T1 = tron(m, '#fff', 0.12);
    k.cau(0.088, { at: [0, 0.095, 0], co: [1, 1.06, 0.9], mau: T1, vl: 'len' });
    k.cau(0.056, { at: [0, 0.095, 0.036], co: [1, 1.1, 0.85], mau: B, vl: 'len' });
    k.cau(0.08, { at: [0, 0.238, 0.008], co: [1.06, 0.95, 0.95], mau: T1, vl: 'len' });
    k.cau(0.032, { at: [0, 0.215, 0.068], co: [1.25, 0.85, 0.8], mau: B, vl: 'len' });
    k.cau(0.0085, { at: [0, 0.226, 0.094], co: [1.3, 0.9, 0.7], mau: '#d9808a', seg: 8 });
    for (const s of [-1, 1]) {
      k.cau(0.008, { at: [s * 0.03, 0.25, 0.076], mau: '#4a2f28', vl: 'bong', seg: 8 });
      k.cau(0.012, { at: [s * 0.05, 0.226, 0.062], co: [1.2, 0.8, 0.4], mau: '#f3aeb0', seg: 8 });
      k.ong(
        [
          [s * 0.035, 0.305, -0.004],
          [s * 0.085, 0.315, 0.0],
          [s * 0.115, 0.24, 0.012],
          [s * 0.112, 0.15, 0.02],
        ],
        (t) => 0.017 + 0.017 * Math.sin(t * 2.7),
        { mau: T1, vl: 'len', seg: 10, doan: 12, dep: 0.55 },
      );
      k.ong(
        [
          [s * 0.07, 0.13, 0.02],
          [s * 0.1, 0.095, 0.05],
          [s * 0.095, 0.065, 0.08],
        ],
        (t) => 0.026 + 0.006 * t,
        { mau: T1, vl: 'len', seg: 10 },
      );
      k.cau(0.038, { at: [s * 0.05, 0.034, 0.088], co: [0.95, 0.9, 1.25], mau: T1, vl: 'len', seg: 14 });
      k.cau(0.02, { at: [s * 0.05, 0.034, 0.13], co: [1, 1, 0.4], mau: B, vl: 'len', seg: 10 });
    }
    no2(k, [0, 0.165, 0.076], 0.036, '#e58a8f');
  },
  // mèo bông tròn
  'gau-bong#2': (k, m) => {
    const B = tron(m, '#fff8ee', 0.66);
    k.cau(0.125, { at: [0, 0.105, 0], co: [1.1, 0.86, 0.98], mau: m, vl: 'vai', seg: 26 });
    k.cau(0.085, { at: [0, 0.085, 0.05], co: [1.05, 0.85, 0.9], mau: B, vl: 'vai', seg: 20 });
    for (const s of [-1, 1]) {
      k.them(new T.ConeGeometry(0.036, 0.06, 14), { at: [s * 0.068, 0.215, 0], xoay: [0, 0, -s * 0.32], co: [1, 1, 0.6], mau: m, vl: 'vai' });
      k.them(new T.ConeGeometry(0.021, 0.036, 12), { at: [s * 0.069, 0.212, 0.014], xoay: [0, 0, -s * 0.32], co: [1, 1, 0.5], mau: '#f3b2b2', vl: 'vai' });
      k.ong(
        [
          [s * 0.058, 0.128, 0.116],
          [s * 0.046, 0.121, 0.122],
          [s * 0.034, 0.128, 0.122],
        ],
        0.0035,
        { mau: '#5a3b30', seg: 5 },
      );
      k.cau(0.013, { at: [s * 0.074, 0.105, 0.106], co: [1.2, 0.8, 0.4], mau: '#f3aeb0', seg: 8 });
      k.cau(0.03, { at: [s * 0.05, 0.022, 0.1], co: [1, 0.75, 1.1], mau: B, vl: 'vai', seg: 12 });
      k.ong(
        [
          [s * 0.008, 0.102, 0.13],
          [s * 0.016, 0.096, 0.128],
          [s * 0.024, 0.101, 0.127],
        ],
        0.0028,
        { mau: '#5a3b30', seg: 5 },
      );
    }
    k.cau(0.0065, { at: [0, 0.111, 0.13], co: [1.3, 0.9, 0.7], mau: '#d9808a', seg: 8 });
    k.ong(
      [
        [0, 0.06, -0.11],
        [0.09, 0.05, -0.13],
        [0.14, 0.09, -0.09],
        [0.13, 0.15, -0.08],
      ],
      0.02,
      { mau: m, vl: 'vai', seg: 10 },
    );
    for (const x of [-0.03, 0, 0.03])
      k.ong(
        [
          [x, 0.2 - Math.abs(x) * 0.3, 0.042],
          [x * 0.9, 0.182 - Math.abs(x) * 0.3, 0.078],
        ],
        0.005,
        { mau: tron(m, '#5b3a2c', 0.3), seg: 5, doan: 2 },
      );
  },
  // kệ vòng đồng treo tường
  'ke-treo#1': (k, m) => {
    const R = 0.34;
    for (const z of [0.02, 0.19])
      k.ong(
        vongTron(R, 0, 30).map(([x, , y]): V3 => [x, y, z]),
        0.009,
        { mau: VANG, vl: 'kim', kin: true, doan: 72, seg: 7 },
      );
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * nua * 4 + 0.3;
      k.ong(
        [
          [Math.cos(a) * R, Math.sin(a) * R, 0.02],
          [Math.cos(a) * R, Math.sin(a) * R, 0.19],
        ],
        0.006,
        { mau: VANG, vl: 'kim', seg: 6, doan: 1 },
      );
    }
    for (const y of [-0.16, 0.08]) {
      const w = Math.sqrt(R * R - y * y) * 2 - 0.01;
      k.hop(w, 0.022, 0.18, { at: [0, y, 0.105], mau: m, vl: 'go', bo: 0.008 });
    }
    let x = -0.24;
    const r = ngau(37);
    for (let i = 0; i < 5; i++) {
      const w = 0.03 + r() * 0.018;
      sach(k, w, 0.15 + r() * 0.05, 0.13, sachMau[(i * 3) % 8], { at: [x + w / 2, -0.148, 0.1] });
      x += w + 0.002;
    }
    k.nhom({ at: [0.12, -0.148, 0.11] }, () => {
      chauHoa(k, 0.055, 0.08, '#fff3e0', '#c8566a');
      for (let i = 0; i < 5; i++) {
        const a = i * 1.25;
        canhLa(
          k,
          [
            [0, 0.07, 0],
            [Math.cos(a) * 0.06, 0.12, Math.sin(a) * 0.04 + 0.02],
            [Math.cos(a) * 0.1, 0.04 - (i % 3) * 0.06, Math.sin(a) * 0.04 + 0.07],
          ],
          '#7ba36c',
          6,
          0.04,
        );
      }
    });
    k.nhom({ at: [-0.1, 0.092, 0.1] }, () => {
      k.tien(
        [
          [0, 0],
          [0.03, 0],
          [0.045, 0.03],
          [0.04, 0.07],
          [0.018, 0.1],
          [0.024, 0.115],
          [0, 0.1],
        ],
        { mau: '#f3c3bd', vl: 'bong', seg: 20 },
      );
      for (let i = 0; i < 4; i++) {
        const a = i * 1.6,
          q = i ? 0.035 : 0;
        hoaHong(k, 0.024, i % 2 ? '#fff0e2' : '#e58a8f', { at: [Math.cos(a) * q, 0.15 - q * 0.4, Math.sin(a) * q] });
      }
    });
    k.nhom({ at: [0.09, 0.092, 0.1] }, () => {
      k.tru(0.034, 0.055, { mau: '#fff3dd', vl: 'bong', seg: 16 });
      k.cau(0.009, { at: [0, 0.068, 0], co: [0.8, 1.6, 0.8], mau: '#ffd27a', vl: 'den', seg: 8 });
    });
  },
};
