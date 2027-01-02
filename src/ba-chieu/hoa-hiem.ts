// Sáu hoa hiếm, mỗi kỷ niệm tặng một hạt. Cánh hoa tự sáng nhẹ: ban ngày chỉ hơi hồng hào, đêm thì sáng hẳn.
import * as T from 'three';
import { hoaHiem } from '../du-lieu/vuon';
import { Khoi, phien, type V3 } from './khoi';

const TAU = Math.PI * 2,
  LA = '#5f9468',
  LA2 = '#8fc08a';
type Ve = (k: Khoi, s: Khoi) => V3[];
const cuong = (k: Khoi, ds: V3[], r = 0.011, mau = LA, tren = LA2) => k.ong(ds, (u) => r * (1 - 0.45 * u), { mau, mauTren: tren, vl: 'la', seg: 6, doan: 13 });
const la = (k: Khoi, y: number, a: number, dai: number, rong: number, nga = 0.8, mau = LA, tren = LA2) =>
  k.nhom({ at: [0, y, 0], xoay: [0, a, 0] }, () =>
    k.them(phien(dai, rong, 0.9, 0.35, { nu: 2, nv: 6, bung: 0.4 }), { xoay: [nga, 0, 0], mau, mauTren: tren, vl: 'la' }),
  );
const goc = (k: Khoi, n: number, dai: number, rong: number, mau?: string, tren?: string) => {
  for (let i = 0; i < n; i++) la(k, 0.01, i * 2.4, dai * (0.8 + (0.2 * ((i * 7) % 5)) / 4), rong, 0.62 + 0.1 * (i % 3), mau, tren);
};
/** k: thân lá, s: phần phát sáng. Trả về tâm các bông để đặt quầng. */
const VE: Record<string, Ve> = {
  // Sao đêm: hai lớp năm cánh nhọn xanh lam, nhuỵ vàng
  'sao-dem'(k, s) {
    const d: V3[] = [
      [0.02, 0.52, 0.03],
      [-0.14, 0.37, 0.05],
      [0.15, 0.33, 0.02],
    ];
    goc(k, 7, 0.26, 0.05, '#4f8a78', '#8cc7ae');
    for (const p of d) cuong(k, [[0, 0, 0], [p[0] * 0.25, p[1] * 0.55, p[2]], p], 0.009, '#4f8a78', '#8cc7ae');
    la(k, 0.16, 0.8, 0.13, 0.045, 0.9, '#4f8a78', '#8cc7ae');
    la(k, 0.24, 3.6, 0.11, 0.04, 0.9, '#4f8a78', '#8cc7ae');
    d.forEach((p, q) => {
      const R = q ? 0.074 : 0.105;
      s.nhom({ at: p, xoay: [1.02, q === 1 ? -0.35 : q ? 0.4 : 0.05, 0] }, () => {
        for (const [l, c, dy, m, t] of [
          [1, 1.42, 0, '#5a7fe0', '#a9c9ff'],
          [0.68, 1.1, 0.008, '#86a9f5', '#e6f0ff'],
        ] as const)
          for (let i = 0; i < 5; i++)
            s.nhom({ at: [0, dy, 0], xoay: [0, ((i + (l < 1 ? 0.5 : 0)) / 5) * TAU, 0] }, () =>
              s.them(phien(R * l, R * l * 0.62, 0.35, 0.3, { nu: 3, nv: 5, bung: 0.36, mui: 1.5 }), { xoay: [c, 0, 0], mau: m, mauTren: t, vl: 'la' }),
            );
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * TAU;
          s.ong(
            [
              [0, 0.006, 0],
              [Math.cos(a) * 0.012, 0.028, Math.sin(a) * 0.012],
              [Math.cos(a) * 0.024, 0.04, Math.sin(a) * 0.024],
            ],
            0.0014,
            { mau: '#fff3c4', vl: 'la', seg: 4, doan: 2 },
          );
          s.cau(0.0042, { at: [Math.cos(a) * 0.024, 0.041, Math.sin(a) * 0.024], mau: '#ffd45e', vl: 'la', seg: 5 });
        }
        s.cau(0.011, { at: [0, 0.012, 0], mau: '#ffe89a', vl: 'la', seg: 6 });
      });
    });
    return d;
  },
  // Trăng non: cuống uốn cong ôm một vầng trăng, sao nhỏ treo bên
  'trang-non'(k, s) {
    const m1 = '#66789e',
      m2 = '#a9bbdc';
    goc(k, 6, 0.24, 0.06, m1, m2);
    const c: V3 = [0.0, 0.47, 0.02];
    cuong(
      k,
      [
        [0, 0, 0],
        [-0.05, 0.16, 0],
        [-0.045, 0.3, 0.01],
        [-0.005, 0.375, 0.02],
      ],
      0.011,
      m1,
      m2,
    );
    la(k, 0.13, 2.2, 0.14, 0.05, 0.9, m1, m2);
    la(k, 0.21, 5.2, 0.12, 0.045, 0.9, m1, m2);
    for (let i = 0; i < 5; i++)
      k.nhom({ at: [-0.004, 0.368, 0.02], xoay: [0, (i / 5) * TAU, 0] }, () =>
        k.them(phien(0.05, 0.028, 0.7, 0.3, { nu: 2, nv: 3 }), { xoay: [0.9, 0, 0], mau: m1, mauTren: m2, vl: 'la' }),
      );
    s.nhom({ at: c, xoay: [0, 0, -0.5] }, () => {
      const ds: V3[] = [],
        n = 26;
      for (let i = 0; i <= n; i++) {
        const a = -2.35 + (i / n) * 4.7 - Math.PI / 2;
        ds.push([Math.cos(a) * 0.078, Math.sin(a) * 0.078, 0]);
      }
      s.ong(ds, (u) => 0.0015 + 0.027 * Math.pow(Math.sin(Math.PI * u), 0.85), { mau: '#ffe9b0', mauTren: '#fffaf0', vl: 'la', seg: 8, doan: 24 });
      s.ong(
        [
          [0.0, 0.072, 0],
          [0.0, 0.045, 0],
          [0.002, 0.02, 0],
        ],
        0.0012,
        { mau: '#fff3c8', vl: 'la', seg: 4, doan: 2 },
      );
      for (let i = 0; i < 5; i++)
        s.nhom({ at: [0.002, 0.004, 0], xoay: [0, 0, (i / 5) * TAU] }, () =>
          s.them(phien(0.022, 0.015, 0, 0.3, { nu: 2, nv: 3, bung: 0.34 }), { mau: '#ffd76a', mauTren: '#fff2b8', vl: 'la' }),
        );
    });
    return [c];
  },
  // Đèn lồng: chuỗi chuông cam phồng, gân sáng, nhuỵ thả
  'den-long'(k, s) {
    goc(k, 7, 0.25, 0.075);
    cuong(
      k,
      [
        [0, 0, 0],
        [-0.02, 0.25, 0],
        [0.02, 0.45, 0.01],
        [0.12, 0.53, 0.02],
        [0.2, 0.5, 0.03],
      ],
      0.011,
    );
    la(k, 0.17, 1, 0.15, 0.06);
    la(k, 0.28, 4, 0.13, 0.055);
    const tr: [V3, number][] = [
      [[0.2, 0.44, 0.03], 1],
      [[0.09, 0.425, 0.035], 1.12],
      [[-0.06, 0.335, 0.04], 0.92],
    ];
    const noi: V3[] = [
      [0.2, 0.5, 0.03],
      [0.1, 0.525, 0.02],
      [-0.012, 0.36, 0.005],
    ];
    tr.forEach(([p, c], q) => {
      cuong(k, [noi[q], [(noi[q][0] + p[0]) / 2, Math.max(noi[q][1], p[1]) + 0.012, p[2]], [p[0], p[1] + 0.005, p[2]]], 0.005);
      k.nhom({ at: [p[0], p[1] + 0.002, p[2]] }, () => {
        for (let i = 0; i < 5; i++)
          k.nhom({ xoay: [0, (i / 5) * TAU, 0] }, () =>
            k.them(phien(0.034 * c, 0.02 * c, 0.6, 0.3, { nu: 2, nv: 3 }), { xoay: [2.0, 0, 0], mau: LA, mauTren: LA2, vl: 'la' }),
          );
      });
      s.nhom({ at: p, co: [c, c, c] }, () => {
        s.tien(
          [
            [0.003, 0.001],
            [0.018, -0.004],
            [0.034, -0.02],
            [0.042, -0.044],
            [0.04, -0.068],
            [0.034, -0.084],
          ],
          { mau: '#ffdca6', mauTren: '#ef7436', vl: 'la', seg: 18 },
        );
        for (let i = 0; i < 6; i++)
          s.nhom({ xoay: [0, (i / 6) * TAU, 0] }, () => {
            s.ong(
              [
                [0, -0.003, 0.02],
                [0, -0.02, 0.0352],
                [0, -0.044, 0.0432],
                [0, -0.068, 0.0412],
                [0, -0.084, 0.0352],
              ],
              0.0017,
              { mau: '#ffe6b4', mauTren: '#ffb673', vl: 'la', seg: 4, doan: 6 },
            );
            s.them(phien(0.036, 0.04, 1.0, 0.3, { nu: 3, nv: 4, bung: 0.36 }), {
              at: [0, -0.081, 0.033],
              xoay: [2.75, 0, 0],
              mau: '#f6934f',
              mauTren: '#ffd49a',
              vl: 'la',
            });
          });
        s.cau(0.018, { at: [0, -0.075, 0], co: [1, 1.3, 1], mau: '#fff0b8', vl: 'la', seg: 7 });
        for (const x of [-0.008, 0.008, 0]) {
          s.ong(
            [
              [x, -0.06, 0],
              [x * 1.6, -0.112, 0.004],
            ],
            0.0016,
            { mau: '#ffe9a8', vl: 'la', seg: 4, doan: 2 },
          );
          s.cau(0.0055, { at: [x * 1.6, -0.115, 0.004], mau: '#ffd25a', vl: 'la', seg: 5 });
        }
      });
    });
    return tr.map(([p]) => [p[0], p[1] - 0.05, p[2]] as V3);
  },
  // Tim rủ: cành cong treo năm trái tim, giọt trắng
  'tim-ru'(k, s) {
    goc(k, 6, 0.22, 0.09, '#6d9c5d', '#a6cd86');
    const n = 5,
      c = (u: number): V3 => [-0.06 + u * 0.36, 0.16 + 0.36 * Math.sin(Math.min(1, 0.35 + u * 0.75) * Math.PI * 0.62) - 0.1 * u * u, 0.01];
    const ds: V3[] = [
      [0, 0, 0],
      [-0.045, 0.13, 0],
    ];
    for (let i = 0; i <= 8; i++) ds.push(c(i / 8));
    cuong(k, ds, 0.01, '#8a5a56', '#b98a72');
    la(k, 0.12, 1.4, 0.16, 0.09, 0.8, '#6d9c5d', '#a6cd86');
    la(k, 0.2, 4.4, 0.13, 0.08, 0.9, '#6d9c5d', '#a6cd86');
    const ra: V3[] = [];
    for (let i = 0; i < n; i++) {
      const p = c(0.2 + i * 0.195),
        z = 0.98 - i * 0.11,
        q: V3 = [p[0], p[1] - 0.05, p[2]];
      ra.push(q);
      k.ong([p, q], 0.0028, { mau: '#b06a72', vl: 'la', seg: 4, doan: 2 });
      s.nhom({ at: q, co: [z, z, z], xoay: [0, (i - 2) * 0.12, (i - 2) * 0.06] }, () => {
        const v = new T.Shape();
        v.moveTo(0, -0.062);
        v.bezierCurveTo(-0.05, -0.03, -0.052, 0.012, -0.022, 0.012);
        v.bezierCurveTo(-0.008, 0.012, 0, 0.002, 0, -0.006);
        v.bezierCurveTo(0, 0.002, 0.008, 0.012, 0.022, 0.012);
        v.bezierCurveTo(0.052, 0.012, 0.05, -0.03, 0, -0.062);
        const g = new T.ExtrudeGeometry(v, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.011, bevelSize: 0.008, bevelSegments: 2, curveSegments: 7 });
        g.translate(0, 0, -0.006);
        s.them(g, { mau: '#e2456c', mauTren: '#ff8fa8', vl: 'la' });
        for (const x of [-1, 1])
          s.them(phien(0.034, 0.02, 1.6, 0.3, { nu: 2, nv: 4 }), {
            at: [x * 0.003, -0.06, 0],
            xoay: [Math.PI - 0.2, x * 1.57, 0],
            mau: '#ffd3dc',
            mauTren: '#ffffff',
            vl: 'la',
          });
        s.cau(0.0095, { at: [0, -0.078, 0], co: [0.8, 1.5, 0.8], mau: '#ffffff', vl: 'la', seg: 6 });
      });
    }
    return ra;
  },
  // Lan bướm: cánh như cánh bướm, râu cong
  'lan-buom'(k, s) {
    goc(k, 6, 0.25, 0.055, '#4d8a6a', '#93c79a');
    const d: [V3, number, number][] = [
      [[0.0, 0.53, 0.04], 1, 0.1],
      [[0.13, 0.4, 0.05], 0.72, 0.5],
      [[-0.12, 0.34, 0.05], 0.66, -0.5],
    ];
    for (const [p] of d)
      cuong(
        k,
        [
          [0, 0, 0],
          [p[0] * 0.2, p[1] * 0.55, 0],
          [p[0], p[1] - 0.02, p[2] - 0.01],
        ],
        0.009,
        '#4d8a6a',
        '#93c79a',
      );
    la(k, 0.15, 2, 0.14, 0.05, 0.85, '#4d8a6a', '#93c79a');
    la(k, 0.23, 5, 0.12, 0.045, 0.9, '#4d8a6a', '#93c79a');
    for (const [p, z, y] of d)
      s.nhom({ at: p, co: [z, z, z], xoay: [-0.12, y, y * -0.3] }, () => {
        for (const x of [-1, 1]) {
          s.nhom({ xoay: [0, -x * 0.42, 0] }, () => {
            s.them(phien(0.135, 0.13, 0.28, 0.22, { nu: 4, nv: 6, bung: 0.66 }), {
              at: [x * 0.006, 0.008, 0],
              xoay: [0, 0, -x * 0.92],
              mau: '#8a5fd0',
              mauTren: '#d9b8ff',
              vl: 'la',
            });
            s.them(phien(0.07, 0.062, 0.28, 0.22, { nu: 3, nv: 4, bung: 0.66 }), {
              at: [x * 0.012, 0.012, 0.007],
              xoay: [0, 0, -x * 0.92],
              mau: '#f7e3ff',
              mauTren: '#b48cf0',
              vl: 'la',
            });
            s.them(phien(0.095, 0.085, 0.3, 0.22, { nu: 4, nv: 5, bung: 0.62 }), {
              at: [x * 0.006, -0.004, 0.002],
              xoay: [0, 0, -x * 2.25],
              mau: '#7a52c6',
              mauTren: '#f0b6e6',
              vl: 'la',
            });
            s.cau(0.0085, { at: [x * 0.082, 0.062, 0.014], co: [1, 1, 0.35], mau: '#ffe9a6', vl: 'la', seg: 6 });
          });
          s.ong(
            [
              [x * 0.003, 0.028, 0.004],
              [x * 0.014, 0.062, 0.014],
              [x * 0.034, 0.078, 0.014],
            ],
            0.0014,
            { mau: '#6a4a9a', vl: 'la', seg: 4, doan: 5 },
          );
          s.cau(0.004, { at: [x * 0.034, 0.078, 0.014], mau: '#ffd97a', vl: 'la', seg: 5 });
        }
        s.cau(0.0125, { at: [0, 0.004, 0.006], co: [0.72, 2.6, 0.8], mau: '#fff0f8', mauTren: '#f3c6ea', vl: 'la', seg: 7 });
      });
    return d.map(([p]) => p);
  },
  // Sen pha lê: cánh trong xanh ngọc xếp ba lớp, giọt sương
  'sen-pha-le'(k, s) {
    const m1 = '#5f9a9a',
      m2 = '#a8dcd4';
    goc(k, 7, 0.23, 0.06, m1, m2);
    const c: V3 = [0, 0.42, 0.02];
    cuong(k, [[0, 0, 0], [0.03, 0.15, 0], [0.02, 0.3, 0.01], c], 0.011, m1, m2);
    la(k, 0.12, 1.8, 0.15, 0.055, 0.85, m1, m2);
    la(k, 0.2, 4.9, 0.12, 0.045, 0.9, m1, m2);
    s.nhom({ at: c, xoay: [0.42, 0, 0] }, () => {
      for (const [n, l, g2, w, m, t, dy] of [
        [8, 0.135, 1.3, 0.066, '#6fcfd8', '#e2fffb', 0],
        [7, 0.115, 0.92, 0.058, '#8fe0e2', '#f3fffd', 0.008],
        [6, 0.09, 0.5, 0.046, '#b9f0ea', '#ffffff', 0.016],
      ] as const)
        for (let i = 0; i < n; i++)
          s.nhom({ at: [0, dy, 0], xoay: [0, ((i + dy * 60) / n) * TAU, 0] }, () => {
            const q = phien(l, w, -0.45, 0.5, { nu: 2, nv: 3, bung: 0.55, mui: 1.25 }).toNonIndexed();
            q.computeVertexNormals();
            s.them(q, { at: [0, 0, 0.008], xoay: [g2, 0, 0], mau: m, mauTren: t, vl: 'la' });
          });
      s.cau(0.018, { at: [0, 0.028, 0], mau: '#fff3c0', vl: 'la', seg: 7 });
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU;
        s.cau(0.0045, { at: [Math.cos(a) * 0.024, 0.042, Math.sin(a) * 0.024], mau: '#ffe28a', vl: 'la', seg: 5 });
      }
    });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + 0.6;
      s.cau(0.005, {
        at: [c[0] + Math.cos(a) * 0.075, c[1] + 0.035 + 0.03 * Math.sin(a) * -0.4, c[2] + Math.sin(a) * 0.07],
        mau: '#f4fffd',
        vl: 'la',
        seg: 6,
      });
    }
    return [[c[0], c[1] + 0.05, c[2] + 0.02]];
  },
};

/** Chỗ bông bám vào cuống, tính từ tâm quầng: lúc còn nụ thì bông thu nhỏ quanh điểm này. */
const BAM: Record<string, V3> = { 'den-long': [0, 0.05, 0], 'sen-pha-le': [0, -0.05, -0.02], 'trang-non': [-0.005, -0.085, 0] };
const CO = 1.2;
const kho = new Map<string, { nu: T.BufferGeometry; no: T.BufferGeometry; tam: V3[] }>();
function hinh(loai: string) {
  let q = kho.get(loai);
  if (q) return q;
  const k = new Khoi(),
    s = new Khoi(),
    tam = VE[loai](k, s),
    la1 = k.luoi('la')!,
    hoa = s.luoi('la')!;
  const ghep = (nu: boolean) => {
    const g = new T.BufferGeometry(),
      n1 = la1.getAttribute('position').count,
      n2 = hoa.getAttribute('position').count;
    for (const ten of ['position', 'normal', 'color'] as const) {
      const a = new Float32Array((n1 + n2) * 3);
      a.set((la1.getAttribute(ten).array as Float32Array).subarray(0, n1 * 3), 0);
      a.set((hoa.getAttribute(ten).array as Float32Array).subarray(0, n2 * 3), n1 * 3);
      g.setAttribute(ten, new T.BufferAttribute(a, 3));
    }
    const p = g.getAttribute('position'),
      b = BAM[loai] ?? [0, 0, 0];
    if (nu)
      for (let i = n1; i < n1 + n2; i++) {
        // các bông dựng lần lượt, số đỉnh bằng nhau
        const t = tam[Math.min(tam.length - 1, Math.floor(((i - n1) / n2) * tam.length))];
        p.setXYZ(
          i,
          t[0] + b[0] + (p.getX(i) - t[0] - b[0]) * 0.42,
          t[1] + b[1] + (p.getY(i) - t[1] - b[1]) * 0.5,
          t[2] + b[2] + (p.getZ(i) - t[2] - b[2]) * 0.42,
        );
      }
    const sang = new Uint8Array(n1 + n2);
    sang.fill(nu ? 120 : 255, n1);
    g.setAttribute('aSang', new T.BufferAttribute(sang, 1, true));
    const i1 = la1.index,
      i2 = hoa.index,
      ds: number[] = [];
    for (let i = 0; i < (i1 ? i1.count : n1); i++) ds.push(i1 ? i1.getX(i) : i);
    for (let i = 0; i < (i2 ? i2.count : n2); i++) ds.push((i2 ? i2.getX(i) : i) + n1);
    g.setIndex(ds);
    const co = nu ? CO * 0.82 : CO;
    g.scale(co, co, co);
    return g;
  };
  q = { nu: ghep(true), no: ghep(false), tam: tam.map((c) => [c[0] * CO, c[1] * CO, c[2] * CO] as V3) };
  kho.set(loai, q);
  return q;
}
export const laHiem = (loai: string) => loai in VE;
/** Hình một khóm hoa hiếm: chặng 2 còn nụ, chặng 3 nở. */
export const hinhHiem = (loai: string, chang: number) => (chang === 3 ? hinh(loai).no : hinh(loai).nu);
/** Tâm các bông, để đặt quầng sáng ban đêm. */
export const tamHiem = (loai: string) => hinh(loai).tam;
export const mauQuang = new Map(hoaHiem.map((l) => [l.id, l.mau[0]]));
/** Cánh hoa tự sáng bao nhiêu, đổi theo trời. */
export const uHiem = { value: 0.3 };
export function tuSang(m: T.Material) {
  const cu = m.onBeforeCompile,
    ck = m.customProgramCacheKey?.() ?? '';
  m.onBeforeCompile = (s, r) => {
    cu.call(m, s, r);
    s.uniforms.uHiem = uHiem;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aSang; varying float vSang;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n vSang = aSang;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uHiem; varying float vSang;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vColor.rgb * uHiem * vSang;');
  };
  m.customProgramCacheKey = () => ck + 'hiem';
  return m;
}

/** Cánh hoa mỏng nên nắng lọt qua: ban ngày mọi khóm trong luống sáng thêm một chút theo đúng màu cánh, khỏi bị xỉn khi quay lưng về phía nắng. */
export const uXuyen = { value: 0.18 };
export function nangXuyen(m: T.Material) {
  const cu = m.onBeforeCompile,
    ck = m.customProgramCacheKey?.() ?? '';
  m.onBeforeCompile = (s, r) => {
    cu.call(m, s, r);
    s.uniforms.uXuyen = uXuyen;
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uXuyen;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vColor.rgb * uXuyen;');
  };
  m.customProgramCacheKey = () => ck + 'xuyen';
  return m;
}
