// Đồ nhỏ nặn thêm: kính đọc sách, chồng sách mở, chậu dây leo treo tường. Khoá là mã món và số dáng, ghép vào nan3.
import * as T from 'three';
import { matCong, ngau, phien, tron, type Khoi, type V3 } from './khoi';
import { hoaNho, sachMau, type Nan } from './do';

const VANG = '#e2ad55',
  nua = Math.PI / 2;
/** Kính gọng tròn đặt nằm: hai càng mở ra sau, mặt kính hơi ngả. */
export function kinhMat(k: Khoi, at: V3, a: number, mau = '#b0583f') {
  k.nhom({ at, xoay: [0, a, 0] }, () => {
    const R = 0.0265,
      X = 0.0335,
      Y = R + 0.003,
      ng = -0.2;
    k.nhom({ at: [0, 0, 0.045], xoay: [ng, 0, 0] }, () => {
      for (const s of [-1, 1]) {
        k.ong(
          Array.from({ length: 24 }, (_, i): V3 => [s * X + Math.cos((i / 24) * nua * 4) * R, Y + Math.sin((i / 24) * nua * 4) * R * 0.96, 0]),
          0.0027,
          { mau, vl: 'bong', kin: true, doan: 40, seg: 7 },
        );
        k.them(new T.CircleGeometry(R - 0.001, 28), { at: [s * X, Y, 0], co: [1, 0.96, 1], mau: '#e4f3f6', vl: 'kinh' });
        // vệt sáng nhỏ trên mặt kính
        k.nhom({ at: [s * X - 0.008, Y + 0.008, 0.0012], xoay: [0, 0, -0.7] }, () => k.hop(0.0035, 0.018, 0.0004, { mau: '#ffffff', bo: 0.0001 }));
        k.cau(0.0032, { at: [s * (X + R - 0.001), Y + 0.009, 0], mau: VANG, vl: 'bong', seg: 8 });
      }
      k.ong(
        [
          [-X + R - 0.001, Y + 0.004, 0],
          [0, Y + 0.012, 0.002],
          [X - R + 0.001, Y + 0.004, 0],
        ],
        0.0023,
        { mau, vl: 'bong', seg: 6, doan: 10 },
      );
    });
    const yB = (Y + 0.009) * Math.cos(ng),
      zB = 0.045 + (Y + 0.009) * Math.sin(ng);
    for (const s of [-1, 1])
      k.ong(
        [
          [s * (X + R), yB, zB],
          [s * (X + R + 0.001), yB * 0.82, zB - 0.04],
          [s * (X + R - 0.002), yB * 0.5, zB - 0.075],
          [s * (X + R - 0.006), 0.003, zB - 0.098],
        ],
        (t) => 0.0021 + 0.0008 * t,
        { mau, vl: 'bong', seg: 6, doan: 14 },
      );
  });
}
/** Một dây lá rủ: lá hình tim xếp so le, nhỏ dần về ngọn, mặt lá quay ra phòng. */
function dayRu(k: Khoi, ds: V3[], mau: string, co: number, hat: number, tt: { rong?: number; buoc?: number; hoa?: string } = {}) {
  const c = new T.CatmullRomCurve3(ds.map((d) => new T.Vector3(...d))),
    r = ngau(hat),
    n = Math.max(4, Math.round(c.getLength() / (tt.buoc ?? 0.042)));
  k.ong(ds, (t) => 0.0032 - 0.0016 * t, { mau: tron(mau, '#6b5a34', 0.35), vl: 'la', seg: 5, doan: ds.length * 5 });
  for (let i = 1; i <= n; i++) {
    const t = i / n,
      p = c.getPointAt(Math.min(1, t)),
      s = i % 2 ? 1 : -1,
      d = co * (1 - 0.42 * t) * (0.86 + r() * 0.28),
      huong = Math.atan2(p.x, Math.max(0.04, p.z - 0.1)) * 0.7 + s * (0.35 + r() * 0.35);
    k.nhom({ at: [p.x, p.y, p.z], xoay: [0, huong, 0] }, () =>
      // lá buông: gốc ở dây, mũi chúc xuống và chìa ra ngoài
      k.them(phien(d, d * (tt.rong ?? 0.86), 0.7, 0.2, { nu: 4, nv: 5, bung: 0.32, mui: 0.9 }), {
        xoay: [2.45 - r() * 0.35, 0, s * (0.5 + r() * 0.35)],
        mau: tron(tron(mau, '#dbe8a6', t * 0.55), '#3f7350', r() * 0.32),
        vl: 'la',
      }),
    );
    if (tt.hoa && i % 3 === 1) hoaNho(k, co * 0.42, tt.hoa, { at: [p.x + s * 0.012, p.y + 0.004, p.z + 0.018], xoay: [nua - 0.3, huong * 0.5, 0] });
  }
}
/** Tán lá trên miệng chậu. */
function tan(k: Khoi, at: V3, r0: number, n: number, mau: string, co: number, hat: number, nuaVong = false) {
  const r = ngau(hat);
  for (let i = 0; i < n; i++) {
    const a = nuaVong ? -1.35 + (i / (n - 1)) * 2.7 : i * 2.4,
      q = r0 * (0.35 + 0.6 * r()),
      nga = 0.12 + r() * 0.95;
    k.nhom({ at: [at[0] + Math.sin(a) * q, at[1], at[2] + Math.cos(a) * q], xoay: [0, a, 0] }, () => {
      k.ong(
        [
          [0, -0.01, 0],
          [0, 0.03 + r() * 0.03, 0.01 + nga * 0.02],
        ],
        0.0022,
        { mau: tron(mau, '#6b5a34', 0.3), vl: 'la', seg: 5, doan: 2 },
      );
      const d = co * (0.8 + r() * 0.4);
      k.them(phien(d, d * 0.86, 0.8, 0.2, { nu: 4, nv: 5, bung: 0.32, mui: 0.9 }), {
        at: [0, 0.035, 0.01 + nga * 0.015],
        xoay: [nga, 0, (r() - 0.5) * 0.4],
        mau: tron(tron(mau, '#dbe8a6', r() * 0.35), '#3f7350', r() * 0.3),
        vl: 'la',
      });
    });
  }
}

export const nanNho: Record<string, Nan> = {
  // sách mở trên hai cuốn, kính đặt lên trang, dải đánh dấu
  'chong-sach#1': (k) => {
    k.nhom({ xoay: [0, 0.12, 0] }, () => {
      k.hop(0.29, 0.044, 0.205, { at: [0, 0.022, 0], mau: sachMau[2], bo: 0.008, vl: 'vai' });
      k.hop(0.283, 0.034, 0.199, { at: [0.004, 0.022, 0.005], mau: '#fff6e4', bo: 0.001 });
      for (const y of [-0.075, 0.075]) k.hop(0.004, 0.0445, 0.008, { at: [-0.1435, 0.022, y], mau: VANG, vl: 'bong', bo: 0.001 });
    });
    k.nhom({ at: [0, 0.044, 0], xoay: [0, -0.1, 0] }, () => {
      k.hop(0.262, 0.034, 0.188, { at: [0, 0.017, 0], mau: sachMau[0], bo: 0.007, vl: 'vai' });
      k.hop(0.256, 0.026, 0.182, { at: [0.004, 0.017, 0.004], mau: '#fff6e4', bo: 0.001 });
    });
    k.nhom({ at: [0, 0.079, 0.004], xoay: [0, 0.2, 0] }, () => {
      const cao = (u: number) => 0.0045 + 0.017 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.55)), 0.8) + 0.002 * (1 - u);
      k.hop(0.266, 0.005, 0.176, { at: [0, 0.0025, 0], mau: '#8d6aa0', bo: 0.002, vl: 'vai' });
      for (const s of [-1, 1]) {
        const W = 0.126,
          D = 0.166;
        k.them(
          matCong((u, v) => [s * u * W, cao(u), (s > 0 ? 0.5 - v : v - 0.5) * D], 14, 1),
          { mau: '#fffaf0' },
        );
        for (const z of [-1, 1])
          k.them(
            matCong((u, v) => [s * u * W, 0.005 + (cao(u) - 0.005) * (z * s > 0 ? v : 1 - v), (z * D) / 2], 14, 1),
            { mau: '#eedfc6' },
          );
        k.hop(0.002, 0.006, D, { at: [s * W, 0.0065, 0], mau: '#eedfc6', bo: 0.0005 });
        // dòng chữ mờ, một tranh nhỏ ở trang trái
        for (let i = 0; i < 8; i++) {
          if (s < 0 && i < 4) continue;
          const u0 = 0.17,
            u1 = i % 4 === 3 ? 0.6 : 0.86,
            z = -0.062 + i * 0.0165;
          k.them(
            matCong((u, v) => {
              const q = u0 + (u1 - u0) * u;
              return [s * q * W, cao(q) + 0.0006, z + (s > 0 ? 0.5 - v : v - 0.5) * 0.0032];
            }, 8, 1),
            { mau: '#cdb8a4' },
          );
        }
        if (s < 0) hoaNho(k, 0.021, '#e58a8f', { at: [-W * 0.52, cao(0.52) + 0.001, -0.036] });
      }
      k.ong(
        [
          [0.004, 0.012, -0.075],
          [0.006, 0.008, 0.02],
          [0.008, 0.007, 0.088],
          [0.012, -0.012, 0.106],
          [0.016, -0.034, 0.107],
        ],
        0.0045,
        { mau: '#d9697e', dep: 0.22, seg: 6, doan: 18 },
      );
      kinhMat(k, [0.058, 0.0205, 0.004], 0.22, '#8a5a3f');
    });
  },
  // chậu treo dây tết macramé trên tay đỡ đồng, trầu bà rủ
  'cay-treo': (k, m) => {
    const Z = 0.2,
      yT = 0.52,
      R = 0.082;
    // tay đỡ
    k.hop(0.034, 0.17, 0.012, { at: [0, yT - 0.02, 0.006], mau: VANG, vl: 'kim', bo: 0.006 });
    k.ong(
      [
        [0, yT + 0.03, 0.01],
        [0, yT + 0.045, 0.09],
        [0, yT + 0.035, 0.17],
        [0, yT + 0.012, Z + 0.004],
        [0, yT + 0.018, Z + 0.028],
        [0, yT + 0.036, Z + 0.024],
      ],
      0.0062,
      { mau: VANG, vl: 'kim', seg: 8, doan: 30 },
    );
    k.ong(
      [
        [0, yT - 0.085, 0.01],
        [0, yT - 0.05, 0.055],
        [0, yT + 0.03, 0.085],
      ],
      0.0042,
      { mau: VANG, vl: 'kim', seg: 7, doan: 14 },
    );
    // vòng gỗ, bốn dây tết
    k.ong(
      Array.from({ length: 16 }, (_, i): V3 => [Math.cos((i / 16) * nua * 4) * 0.02, yT - 0.012 + Math.sin((i / 16) * nua * 4) * 0.02, Z]),
      0.0042,
      { mau: '#c08a5e', kin: true, doan: 28, seg: 7 },
    );
    const day = '#f6e7cf';
    k.cau(0.0125, { at: [0, yT - 0.042, Z], co: [1, 1.5, 1], mau: day, vl: 'len', seg: 12 });
    for (let i = 0; i < 4; i++) {
      const a = i * nua + nua / 2,
        c = Math.cos(a),
        s = Math.sin(a);
      for (const g of [-1, 1])
        k.ong(
          Array.from({ length: 13 }, (_, j): V3 => {
            const t = j / 12,
              q = 0.006 + (R + 0.012) * Math.pow(t, 1.35),
              x = Math.sin(t * Math.PI * 5) * 0.0045 * g * (t < 0.98 ? 1 : 0);
            return [c * q - s * x, yT - 0.05 - (yT - 0.05 - 0.055) * t, Z + s * q + c * x];
          }),
          0.0026,
          { mau: day, vl: 'len', seg: 5, doan: 26 },
        );
      k.cau(0.0075, { at: [c * (R + 0.012), 0.052, Z + s * (R + 0.012)], mau: tron(day, '#c9a27c', 0.25), vl: 'len', seg: 8 });
      // lưới ôm chậu, chụm về dưới đáy
      for (const g of [-1, 1])
        k.ong(
          [
            [c * (R + 0.012), 0.05, Z + s * (R + 0.012)],
            [Math.cos(a + g * 0.42) * (R + 0.005), 0.005, Z + Math.sin(a + g * 0.42) * (R + 0.005)],
            [Math.cos(a + (g * nua) / 2) * (R * 0.86), -0.04, Z + Math.sin(a + (g * nua) / 2) * (R * 0.86)],
            [Math.cos(a + (g * nua) / 2) * 0.03, -0.072, Z + Math.sin(a + (g * nua) / 2) * 0.03],
            [0, -0.086, Z],
          ],
          0.0026,
          { mau: day, vl: 'len', seg: 5, doan: 18 },
        );
    }
    k.cau(0.0125, { at: [0, -0.09, Z], co: [1, 1.3, 1], mau: day, vl: 'len', seg: 12 });
    const r = ngau(7);
    for (let i = 0; i < 14; i++) {
      const a = i * 2.4,
        q = 0.011 * Math.sqrt(i / 14);
      k.ong(
        [
          [Math.cos(a) * q * 0.6, -0.1, Z + Math.sin(a) * q * 0.6],
          [Math.cos(a) * q * 1.5, -0.2 - r() * 0.02, Z + Math.sin(a) * q * 1.5],
        ],
        0.002,
        { mau: tron(day, '#fff', r() * 0.3), vl: 'len', seg: 4, doan: 1 },
      );
    }
    // chậu gốm
    k.tien(
      [
        [0, -0.066],
        [0.045, -0.066],
        [0.062, -0.054],
        [R - 0.004, -0.005],
        [R, 0.03],
        [R - 0.002, 0.05],
        [R - 0.004, 0.055],
        [R - 0.011, 0.054],
        [R - 0.013, 0.04],
        [0, 0.036],
      ],
      { at: [0, 0, Z], mau: m, vl: 'bong', seg: 30, toi: 0.18 },
    );
    k.tru(R - 0.013, 0.012, { at: [0, 0.03, Z], mau: '#6b4a37', seg: 20 });
    tan(k, [0, 0.042, Z], R * 0.85, 17, '#6fa368', 0.082, 5);
    for (const [a, dai, h] of [
      [1.78, 0.4, 1],
      [0.85, 0.3, 2],
      [2.35, 0.36, 3],
      [0.1, 0.42, 4],
      [3.05, 0.27, 5],
      [0.5, 0.2, 7],
    ] as const) {
      const c = Math.cos(a),
        s = Math.sin(a) * (a > 0.4 && a < 2.8 ? 1 : 0.8);
      dayRu(
        k,
        [
          [c * R * 0.6, 0.05, Z + s * R * 0.6],
          [c * R * 1.1, 0.066, Z + s * R * 1.1],
          [c * R * 1.35, 0.01, Z + s * R * 1.32],
          [c * R * 1.32 + 0.012 * Math.sin(h * 2), -dai * 0.5, Z + s * R * 1.3],
          [c * R * 1.22 + 0.02 * Math.cos(h * 3), -dai, Z + s * R * 1.25],
        ],
        h % 2 ? '#7fb06f' : '#6fa368',
        0.068,
        h * 11,
      );
    }
  },
  // giỏ mây nửa tròn ốp tường, thường xuân hoa trắng
  'cay-treo#1': (k, m) => {
    const R = 0.15,
      nuaTron = (y0: number, y1: number, r0: number, r1: number, z = 0) =>
        matCong(
          (u, v) => {
            const a = (u - 0.5) * Math.PI,
              r = r0 + (r1 - r0) * v + 0.012 * Math.sin(v * Math.PI);
            return [Math.sin(a) * r, y0 + (y1 - y0) * v, Math.cos(a) * r * 0.86 + z];
          },
          26,
          6,
        );
    k.them(nuaTron(-0.12, 0.05, 0.085, R), { mau: '#e2b27a', vl: 'may', hoaVan: 0.28, toi: 0.2 });
    k.them(nuaTron(0.05, -0.12, R - 0.006, 0.08), { mau: '#a8733f', vl: 'may', hoaVan: 0.5 });
    k.tam(
      (() => {
        const s = new T.Shape();
        s.moveTo(-0.085, -0.12);
        s.lineTo(0.085, -0.12);
        s.lineTo(R, 0.05);
        s.quadraticCurveTo(0.12, 0.2, 0, 0.21);
        s.quadraticCurveTo(-0.12, 0.2, -R, 0.05);
        s.closePath();
        return s;
      })(),
      0.01,
      { mau: '#d8a268', vl: 'may', vat: 0.002, cong: 12, hoaVan: 0.28 },
    );
    const mep = (y: number, r: number, d: number, c: string) =>
      k.ong(
        Array.from({ length: 15 }, (_, i): V3 => {
          const a = -nua + (i / 14) * Math.PI;
          return [Math.sin(a) * r, y + Math.sin(i * 2.1) * 0.0008, Math.cos(a) * r * 0.86 + 0.004];
        }),
        d,
        { mau: c, vl: 'go', seg: 7, doan: 32 },
      );
    mep(0.05, R + 0.002, 0.0085, '#c98d55');
    mep(-0.12, 0.086, 0.007, '#c98d55');
    k.ong(
      Array.from({ length: 13 }, (_, i): V3 => {
        const a = Math.PI * (i / 12);
        return [Math.cos(a) * R, 0.05 + Math.sin(a) * 0.16, 0.01];
      }),
      0.0085,
      { mau: '#c98d55', vl: 'go', seg: 7, doan: 30 },
    );
    // dải vải màu buộc quanh giỏ, nơ trước
    k.them(nuaTron(-0.045, -0.008, 0.1275, 0.1395, 0.004), { mau: m, vl: 'vai' });
    for (const s of [-1, 1]) {
      k.goi(0.05, 0.016, 0.034, { at: [s * 0.026, -0.026, 0.133], xoay: [nua, 0, s * 0.18], mau: m, vl: 'vai', phong: 0.75 });
      k.ong(
        [
          [0, -0.028, 0.132],
          [s * 0.016, -0.055, 0.137],
          [s * 0.025, -0.092, 0.126],
        ],
        (t) => 0.005 + 0.004 * t,
        { mau: tron(m, '#fff', 0.12), vl: 'vai', dep: 0.3, seg: 6, doan: 10 },
      );
    }
    k.cau(0.0095, { at: [0, -0.026, 0.139], mau: tron(m, '#fff', 0.15), vl: 'vai', seg: 10 });
    k.cau(0.011, { at: [0, 0.214, 0.014], mau: VANG, vl: 'kim', seg: 12 });
    tan(k, [0, 0.045, 0.03], 0.1, 15, '#6f9f74', 0.074, 9, true);
    tan(k, [0, 0.052, 0.012], 0.07, 9, '#83b07c', 0.066, 12, true);
    for (let i = 0; i < 7; i++) {
      const a = -1.15 + i * 0.38;
      hoaNho(k, 0.021, i % 3 ? '#fffaf0' : '#f7d5d0', { at: [Math.sin(a) * 0.105, 0.088 + (i % 2) * 0.022, 0.03 + Math.cos(a) * 0.075], xoay: [nua * 0.6, a, 0] });
    }
    for (const [a, dai, h] of [
      [-1.25, 0.3, 1],
      [-0.7, 0.19, 2],
      [-0.15, 0.25, 3],
      [0.5, 0.17, 4],
      [1.0, 0.36, 5],
      [1.4, 0.24, 6],
    ] as const) {
      const s = Math.sin(a),
        c = Math.cos(a) * 0.86,
        r = R + 0.016;
      dayRu(
        k,
        [
          [s * R * 0.6, 0.055, c * R * 0.6 + 0.01],
          [s * R, 0.078, c * R + 0.01],
          [s * r, 0.03, c * r + 0.012],
          [s * r * 0.98 + 0.012 * Math.cos(h * 2), -dai * 0.5, c * r + 0.012],
          [s * r * 0.92 + 0.02 * Math.sin(h * 3), -dai, c * r * 0.9 + 0.016],
        ],
        h % 2 ? '#7aa97a' : '#8fb98a',
        0.05,
        h * 7,
        { rong: 0.92, buoc: 0.036, hoa: h % 2 ? '#fffaf0' : undefined },
      );
    }
  },
};
