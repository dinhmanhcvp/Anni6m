// Căn nhà: vỏ ngoài, mái ngói, trong nhà ốp gỗ và giấy hoa. Vào nhà thì mái và bức tường che mắt lặn đi.
import * as T from 'three';
import { bong, Khoi, matCong, ngau, phien, tron, type V3 } from './khoi';
import { chatLieu } from './chat-lieu';
import { canhLa, hoaHong, hoaNho } from './do';

/** Độ cao sàn tầng trên. */
export const SAN2 = 3.12;
export const SAN = 0.2,
  RX = 3.2,
  RZ = 2.6,
  DAY = 0.17,
  CAO = 2.72; // nửa bề ngang, nửa bề sâu, bề dày tường, chiều cao
export const CUA = { x: 1.35, w: 1.06, h: 2.12 };
const nua = Math.PI / 2,
  KEM = '#fff3e0',
  VANG = '#e2ad55',
  NGOI = '#d9785a',
  VUA = '#fff0dc',
  GO = '#a9714c';
import { dungBanCong, dungBep, dungThang, lanCanThang } from './bep';
import { LO_MOI } from './nha-moi';
import { RemCua, thanhRem } from './rem-cua';
import { CUA_TAM, cuaTren, cuaTrong, PHONG_TAM, phong3, phongTren, THANG } from '../du-lieu/nha-3d';
import { khungCuaTam } from './phong-tam';
const VO = { khach: 'giay:hoa-hong', bep: 'giay:la', doc: 'giay:la', ngu: 'giay:hoa-xanh', hoa: 'giay:soc', thay: 'giay:cuoi', tam: 'giay:kem' } as const;
interface Lo {
  x: number;
  y: number;
  w: number;
  h: number;
  vom?: boolean;
  /** Số thứ tự rèm, khi lỗ này không đứng đúng thứ tự cũ. */ thu?: number;
}

const khungLo = (l: Lo, them = 0): T.Path => {
  const p = new T.Path(),
    a = l.x - l.w / 2 - them,
    b = l.x + l.w / 2 + them,
    y0 = l.y - (l.y > 0.05 ? them : 0),
    y1 = l.y + l.h + them;
  p.moveTo(a, y0);
  p.lineTo(b, y0);
  if (l.vom) {
    const r = l.w / 2 + them,
      k = 0.62;
    p.lineTo(b, y1 - r * k);
    p.bezierCurveTo(b, y1 - r * k * 0.35, l.x + r * 0.6, y1, l.x, y1);
    p.bezierCurveTo(l.x - r * 0.6, y1, a, y1 - r * k * 0.35, a, y1 - r * k);
  } else {
    p.lineTo(b, y1);
    p.lineTo(a, y1);
  }
  p.closePath();
  return p;
};
const hinhCo = (l: Lo, them: number, trong = 0): T.Shape => {
  const s = new T.Shape(khungLo(l, them).getPoints(18));
  s.holes.push(new T.Path(khungLo(l, trong).getPoints(18)));
  return s;
};

/** Góc tường và dưới phào trần tối dần, cho phòng có chiều sâu. */
let vlGoc: T.MeshBasicMaterial | null = null;
export function bongTuong(L: number, thap = false): T.Mesh {
  const p: number[] = [],
    c: number[] = [],
    ix: number[] = [],
    z = 0.0065;
  const dai = (ds: [number, number, number, number, number][]) => {
    const o = p.length / 3;
    ds.forEach(([x0, y0, x1, y1, a]) => {
      p.push(x0, y0, z, x1, y1, z);
      for (let i = 0; i < 2; i++) c.push(0.35, 0.14, 0.08, a);
    });
    for (let i = 0; i < ds.length - 1; i++) {
      const s = o + i * 2;
      ix.push(s, s + 1, s + 2, s + 1, s + 3, s + 2);
    }
  };
  const M = [
    [0, 0.24],
    [0.08, 0.15],
    [0.28, 0.055],
    [0.75, 0],
  ];
  for (const s of [-1, 1]) dai(M.map(([k, a]) => [s * (L - k), thap ? 0.1 : 0.8, s * (L - k), CAO - 0.1, a]));
  dai(
    [
      [0, 0.2],
      [0.06, 0.12],
      [0.2, 0.045],
      [0.5, 0],
    ].map(([k, a]) => [-L, CAO - 0.1 - k, L, CAO - 0.1 - k, a]),
  );
  if (!thap)
  dai(
    [
      [0, 0.15],
      [0.05, 0.07],
      [0.16, 0],
    ].map(([k, a]) => [-L, 0.83 + k, L, 0.83 + k, a]),
  );
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(c, 4));
  g.setIndex(ix);
  vlGoc ??= new T.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    forceSinglePass: true,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const m = new T.Mesh(g, vlGoc);
  m.name = 'bong-tuong';
  m.raycast = () => {};
  return m;
}
export interface Tuong {
  nhom: T.Group;
  ra: V3;
  phong: string;
  giay: T.Mesh | null;
  /** Tấm ốp phía trong, không thấy từ ngoài. */ trong: boolean;
  /** Tên mảng vỏ ngoài đi cùng, khi dùng nhà hiện đại. */ ma?: string;
  /** Cửa trên tường theo trục riêng của mảng tường, và nửa chiều dài tường. */ lo: Lo[];
  nua: number;
}
export function dungNha(moi = false) {
  const goc = new T.Group();
  goc.name = 'nha';
  const nen = new Khoi();
  // ---------- Sàn và bệ đá ----------
  nen.hop(RX * 2 + DAY * 2 + 0.16, 0.22, RZ * 2 + DAY * 2 + 0.16, { at: [0, 0.07, 0], mau: '#d8c3ac', vl: 'vua', bo: 0.03 });
  {
    const r = ngau(2);
    const vien = (x: number, z: number, xoay: number, dai: number) => {
      let q = -dai / 2;
      while (q < dai / 2 - 0.05) {
        const w = Math.min(0.22 + r() * 0.2, dai / 2 - q);
        nen.nhom({ at: [x, 0.1, z], xoay: [0, xoay, 0] }, () =>
          nen.hop(w - 0.012, 0.19, 0.07, { at: [q + w / 2, 0, 0], mau: tron('#d9c6b1', '#b69f8b', r()), vl: 'vua', bo: 0.03, toi: 0.3 }),
        );
        q += w;
      }
    };
    vien(0, RZ + DAY + 0.08, 0, RX * 2 + 0.5);
    vien(0, -RZ - DAY - 0.08, 0, RX * 2 + 0.5);
    vien(RX + DAY + 0.08, 0, nua, RZ * 2 + 0.5);
    vien(-RX - DAY - 0.08, 0, nua, RZ * 2 + 0.5);
  }
  const san: Record<string, T.Mesh> = {};
  for (const p of phong3) {
    const k = new Khoi(),
      w = p.x1 - p.x0 + 0.36,
      d = p.z1 - p.z0 + 0.3;
    k.them(new T.PlaneGeometry(w, d), {
      at: [(p.x0 + p.x1) / 2, SAN + (p.id === 'khach' ? 0.001 : 0), (p.z0 + p.z1) / 2],
      xoay: [-nua, 0, 0],
      mau: '#ffffff',
      vl: 'san',
    });
    const g = k.ra({ do: false });
    goc.add(g);
    san[p.id] = g.children[0] as T.Mesh;
  }
  for (const p of phong3.slice(1)) {
    const cx = (p.x0 + p.x1) / 2,
      cz = (p.z0 + p.z1) / 2,
      W = p.x1 - p.x0 + DAY * 2 + 0.16,
      D = p.z1 - p.z0 + DAY * 2 + 0.16;
    nen.hop(W, 0.22, D, { at: [cx, 0.07, cz], mau: '#d8c3ac', vl: 'vua', bo: 0.03 });
    const r = ngau(p.id.length + 30);
    const da = (x: number, z: number, xoay: number, dai: number) => {
      let q = -dai / 2;
      while (q < dai / 2 - 0.05) {
        const w = Math.min(0.24 + r() * 0.2, dai / 2 - q);
        nen.nhom({ at: [x, 0.1, z], xoay: [0, xoay, 0] }, () =>
          nen.hop(w - 0.012, 0.19, 0.07, { at: [q + w / 2, 0, 0], mau: tron('#d9c6b1', '#b69f8b', r()), vl: 'vua', bo: 0.03, toi: 0.3 }),
        );
        q += w;
      }
    };
    da(cx, cz + D / 2, 0, W);
    da(cx, cz - D / 2, 0, W);
    da(p.id === 'ngu' ? cx - W / 2 : cx + W / 2, cz, nua, D);
  }
  // ---------- Hiên ----------
  const HX = CUA.x,
    HZ = RZ + DAY;
  if (!moi) {
    nen.hop(2.5, 0.16, 1.35, { at: [HX, 0.1, HZ + 0.68], mau: '#c98f63', vl: 'go', bo: 0.02 });
    for (let i = 0; i < 8; i++)
      nen.hop(0.295, 0.025, 1.36, {
        at: [HX - 1.085 + i * 0.31, 0.185, HZ + 0.68],
        mau: tron('#d6a071', '#bd8259', ((i * 37) % 10) / 10),
        vl: 'go',
        bo: 0.008,
      });
    nen.hop(1.5, 0.1, 0.36, { at: [HX, 0.05, HZ + 1.52], mau: '#d8c3ac', vl: 'vua', bo: 0.03 });
    nen.hop(0.86, 0.016, 0.46, { at: [HX, 0.205, HZ + 0.42], mau: '#c98a5c', vl: 'may', bo: 0.006 });
    nen.hop(0.6, 0.006, 0.24, { at: [HX, 0.2145, HZ + 0.42], mau: '#fbead2', vl: 'vai', bo: 0.002 });
    hoaNho(nen, 0.05, '#d9697e', { at: [HX - 0.16, 0.22, HZ + 0.42] });
    hoaNho(nen, 0.05, '#d9697e', { at: [HX + 0.16, 0.22, HZ + 0.42] });
    goc.add(nen.ra());
  }

  // ---------- Bốn bức tường ----------
  const NAM: Lo[] = [
    { x: -CUA.x, y: 0, w: CUA.w, h: CUA.h, vom: true },
    { x: 1.35, y: 0.82, w: 1.5, h: 1.28 },
  ];
  const BAC: Lo[] = [{ x: 0, y: 0.86, w: 1.75, h: 1.55, vom: true }],
    TAY: Lo[] = [{ x: -cuaTrong.bep.z, y: 0, w: cuaTrong.bep.w, h: 2.1, vom: true }],
    DONG: Lo[] = [{ x: cuaTrong.hoa.z, y: 0, w: cuaTrong.hoa.w, h: 2.1, vom: true }];
  const tuong: Tuong[] = [],
    tuongTren: Tuong[] = [],
    tren = new T.Group();
  tren.name = 'tang-tren';
  tren.visible = false;
  let cha = goc,
    dsT = tuong;
  const cacRem: RemCua[] = [];
  const dung = (at: V3, xoay: number, dai: number, los: Lo[], ten: string, phong: keyof typeof VO = 'khach', kieu: 'ngoai' | 'trong' | 'thong' = 'ngoai') => {
    const ma = `tang${cha === goc ? 1 : 2}_tuong_${ten}_${phong}`,
      doi = moi && kieu === 'ngoai' && !!LO_MOI[ma];
    if (doi) los = LO_MOI[ma] ?? los; // trong: tấm mỏng áp mặt sau tường chung; thong: tường chung có cửa sang phòng bên
    const k = new Khoi(),
      L = dai / 2,
      ngoai = L + (ten === 'nam' || ten === 'bac' ? DAY : 0);
    const hinh = (m: number) => {
      const s = new T.Shape();
      s.moveTo(-m, 0);
      s.lineTo(m, 0);
      s.lineTo(m, CAO);
      s.lineTo(-m, CAO);
      s.closePath();
      for (const l of los) s.holes.push(khungLo({ ...l, y: l.y || 0.0001 }));
      return s;
    };
    if (kieu !== 'trong') {
      const sau = doi ? DAY - 0.02 : DAY,
        g = new T.ExtrudeGeometry(hinh(ngoai), { depth: sau, bevelEnabled: false, curveSegments: 18 });
      k.them(g, { at: [0, 0, -sau], mau: VUA, vl: 'vua', toi: 0.06 });
    }
    k.them(new T.ShapeGeometry(hinh(L), 18), { at: [0, 0, 0.003], vl: VO[phong] });
    // ốp chân tường, có ô lõm, chừa cửa
    const HO = 0.8,
      doan: [number, number][] = [];
    {
      let a = -L;
      for (const l of los.filter((q) => q.y < 0.1).sort((p, q) => p.x - q.x)) {
        doan.push([a, l.x - l.w / 2 - 0.09]);
        a = l.x + l.w / 2 + 0.09;
      }
      doan.push([a, L]);
    }
    const op = new Khoi(); // riêng một lưới để đổi được kiểu ốp (trang-tri.ts)
    for (const [a, b] of doan) {
      const w = b - a,
        c = (a + b) / 2;
      if (w < 0.06) continue;
      op.hop(w, HO, 0.02, { at: [c, HO / 2, 0.01], mau: KEM, bo: 0.004 });
      op.hop(w, 0.13, 0.045, { at: [c, 0.065, 0.022], mau: KEM, bo: 0.014, toi: 0.12 });
      op.hop(w, 0.05, 0.055, { at: [c, HO, 0.027], mau: '#fffaf0', bo: 0.02, seg: 3 });
      op.hop(w, 0.025, 0.035, { at: [c, HO - 0.05, 0.017], mau: KEM, bo: 0.01 });
      const n = Math.max(1, Math.round(w / 0.62)),
        o = w / n;
      for (let i = 0; i < n; i++) {
        const x = a + o * (i + 0.5),
          W = o - 0.15;
        if (W < 0.08) continue;
        for (const [X, Y, ww, hh] of [
          [0, 0.24, W, 0.022],
          [0, -0.24, W, 0.022],
          [-W / 2, 0, 0.022, 0.5],
          [W / 2, 0, 0.022, 0.5],
        ] as const)
          op.hop(ww, hh, 0.02, { at: [x + X, 0.45 + Y, 0.024], mau: '#fffaf0', bo: 0.008 });
        op.hop(W - 0.02, 0.46, 0.004, { at: [x, 0.45, 0.021], mau: '#f3dfc6', bo: 0.001 });
      }
    }
    k.hop(dai, 0.07, 0.07, { at: [0, CAO - 0.035, 0.034], mau: '#fffaf0', bo: 0.025, seg: 3 });
    k.hop(dai, 0.03, 0.04, { at: [0, CAO - 0.1, 0.02], mau: KEM, bo: 0.012 });
    // góc khuất hơi tối
    for (const s of [-1, 1]) k.them(new T.PlaneGeometry(0.001, 0.001), { at: [s * L, 1, 0.004] });
    // khung cửa, cửa sổ
    const coRem: Lo[] = [];
    // cửa sổ bắc của phòng khách, phòng ngủ và cửa sổ tây của bếp để riêng: kiểu phòng kem gỗ sồi có mảng ốp hay tủ che kín chỗ này (vo-khach.ts)
    const coSo = (((phong === 'khach' || phong === 'ngu') && ten === 'bac') || ((phong === 'bep' || phong === 'doc') && ten === 'tay') || (phong === 'hoa' && ten === 'dong')) && kieu === 'ngoai',
      kr = coSo ? new Khoi() : k;
    for (const l of los) {
      const cua = l.y < 0.1,
        // ô kính phía đông của phòng ngủ vẫn còn sau mành sáo: chỉ nẹp, bậu và rèm nằm trong phần để riêng
        kinh = (phong === 'ngu' && l.x > 0) || phong === 'doc',
        kw = kr,
        kk = kinh ? k : kr;
      for (const z of kieu === 'ngoai' && !moi ? [0, -DAY - 0.028] : [0]) kw.tam(hinhCo(l, 0.09, -0.004), 0.032, { at: [0, 0, z], mau: '#fffaf0', vat: 0.009 });
      if (kieu !== 'trong')
        kk.tam(hinhCo(l, 0.004, -0.03), kieu === 'thong' ? DAY * 2 + 0.03 : doi ? DAY - 0.03 : DAY + 0.02, {
          at: [0, 0, kieu === 'thong' ? -DAY * 2 - 0.015 : doi ? -DAY + 0.03 : -DAY - 0.01],
          mau: '#fffaf0',
          vat: 0.004,
        });
      if (!cua && doi && ten === 'nam') continue;
      if (!cua) {
        const G = 0.034;
        const xg = l.w > 1.6 ? [0] : [0];
        for (const x of xg) kk.hop(G, l.h - (l.vom ? 0.02 : 0), 0.035, { at: [l.x + x, l.y + l.h / 2, -DAY / 2], mau: '#fffaf0', bo: 0.01 });
        for (const y of l.vom ? [0.58] : [0.5]) kk.hop(l.w, G, 0.035, { at: [l.x, l.y + l.h * y, -DAY / 2], mau: '#fffaf0', bo: 0.01 });
        for (const s of [-1, 1]) kk.hop(0.014, l.h * 0.55, 0.02, { at: [l.x + (s * l.w) / 4, l.y + l.h * 0.28, -DAY / 2], mau: '#fffaf0', bo: 0.005 });
        kk.hop(l.w - 0.02, l.h - 0.02, 0.008, { at: [l.x, l.y + l.h / 2, -DAY / 2], mau: '#dff1f5', vl: 'kinh', bo: 0.003 });
        kw.hop(l.w + 0.26, 0.045, 0.16, { at: [l.x, l.y - 0.03, 0.06], mau: '#fffaf0', bo: 0.018, seg: 3 });
        kw.hop(l.w + 0.22, 0.03, 0.05, { at: [l.x, l.y - 0.066, 0.02], mau: KEM, bo: 0.012 });
        if (!moi) cuaSoNgoai(kk, l, ten);
        if (ten !== 'nam') {
          thanhRem(kw, l);
          coRem.push(l);
        }
      }
    }
    if (!moi && kieu === 'ngoai' && (ten === 'dong' || ten === 'tay')) for (const s of [-1, 1]) gocDa(k, s * (L + DAY), ten);
    if (!moi && kieu === 'thong') gocDa(k, (ten === 'tay' ? -1 : 1) * (L + DAY), ten);
    const n = k.ra();
    n.add(bongTuong(L));
    if (coSo) {
      const o = kr.ra();
      o.name = 'cua-so';
      n.add(o);
    }
    {
      const o = op.ra();
      o.name = 'op';
      n.add(o);
    }
    n.position.set(...at);
    n.rotation.y = xoay;
    n.name = 'tuong-' + ten;
    cha.add(n);
    coRem.forEach((l, i) => cacRem.push(new RemCua(`${phong}-${ten}${(l.thu ?? i) || ''}`, l, n, cha === goc ? 0 : 1)));
    dsT.push({
      nhom: n,
      ra: [-Math.sin(xoay), 0, -Math.cos(xoay)],
      lo: los,
      nua: L,
      phong,
      giay: (n.children.find((c) => c.name.startsWith('giay')) as T.Mesh) ?? null,
      trong: kieu === 'trong',
      ma: doi ? ma : undefined,
    });
  };
  dung([0, SAN, -RZ], 0, RX * 2, BAC, 'bac');
  dung([0, SAN, RZ], Math.PI, RX * 2, NAM, 'nam');
  dung([-RX, SAN, 0], nua, RZ * 2, TAY, 'tay', 'khach', 'thong');
  dung([RX, SAN, 0], -nua, RZ * 2, DONG, 'dong', 'khach', 'thong');
  for (const p of phong3.slice(1)) {
    const id = p.id as 'bep' | 'hoa',
      cx = (p.x0 + p.x1) / 2,
      cz = (p.z0 + p.z1) / 2,
      W = p.x1 - p.x0,
      D = p.z1 - p.z0,
      c = cuaTrong[id].z;
    const so: Lo = { x: 0, y: 0.86, w: 1.45, h: 1.4, vom: true };
    dung([cx, SAN, p.z0], 0, W, [], 'bac', id);
    dung([cx, SAN, p.z1], Math.PI, W, [so], 'nam', id);
    const cua: Lo = { x: 0, y: 0, w: cuaTrong[id].w, h: 2.1, vom: true };
    if (id === 'bep') {
      dung([p.x0, SAN, cz], nua, D, [{ ...so, x: -0.6, y: 0.9, w: 1.1, h: 1.2, vom: false }], 'tay', id);
      dung([p.x1, SAN, cz], -nua, D, [{ ...cua, x: c - cz }], 'dong', id, 'trong');
    } else {
      dung([p.x1, SAN, cz], -nua, D, [{ ...so, x: 0 }], 'dong', id);
      dung([p.x0, SAN, cz], nua, D, [{ ...cua, x: cz - c }], 'tay', id, 'trong');
    }
  }
  // ---------- Tầng trên: phòng ngủ to, phòng thay đồ, góc đọc sách, ban công ----------
  const thang = new T.Group();
  thang.name = 'cau-thang';
  const bep = new T.Group();
  bep.name = 'bep';
  {
    cha = tren;
    dsT = tuongTren;
    const [N2, H2, D2] = phongTren,
      so: Lo = { x: 0, y: 0.86, w: 1.45, h: 1.4, vom: true },
      g2 = (p: typeof N2) => ({ cx: (p.x0 + p.x1) / 2, cz: (p.z0 + p.z1) / 2, W: p.x1 - p.x0, D: p.z1 - p.z0 });
    {
      const q = g2(N2);
      dung(
        [0, SAN2, N2.z0],
        0,
        q.W,
        [
          moi && PHONG_TAM ? { x: CUA_TAM.x, y: 0, w: CUA_TAM.w, h: CUA_TAM.h, vom: true } : { x: -1.9, y: 0.9, w: 0.95, h: 1.3, vom: true },
          { x: 1.9, y: 0.9, w: 0.95, h: 1.3, vom: true, thu: 1 },
        ],
        'bac',
        'ngu',
      );
      dung(
        [0, SAN2, N2.z1],
        Math.PI,
        q.W,
        [
          { x: 0, y: 0, w: cuaTren.bancong.w, h: 2.2, vom: true },
          { x: -2.05, y: 0.86, w: 1.0, h: 1.3 },
          { x: 2.05, y: 0.86, w: 1.0, h: 1.3 },
        ],
        'nam',
        'ngu',
      );
      dung([N2.x0, SAN2, 0], nua, q.D, [{ x: -cuaTren.doc.z, y: 0, w: cuaTren.doc.w, h: 2.1, vom: true }], 'tay', 'ngu', 'thong');
      dung([N2.x1, SAN2, 0], -nua, q.D, [{ x: cuaTren.thay.z, y: 0, w: cuaTren.thay.w, h: 2.1, vom: true }], 'dong', 'ngu', 'thong');
    }
    {
      const q = g2(H2);
      dung([q.cx, SAN2, H2.z0], 0, q.W, [], 'bac', 'thay');
      dung([q.cx, SAN2, H2.z1], Math.PI, q.W, [so], 'nam', 'thay');
      dung([H2.x1, SAN2, q.cz], -nua, q.D, [], 'dong', 'thay');
      dung([H2.x0, SAN2, q.cz], nua, q.D, [{ x: q.cz - cuaTren.thay.z, y: 0, w: cuaTren.thay.w, h: 2.1, vom: true }], 'tay', 'thay', 'trong');
    }
    {
      const q = g2(D2);
      dung([q.cx, SAN2, D2.z0], 0, q.W, [], 'bac', 'doc');
      dung([q.cx, SAN2, D2.z1], Math.PI, q.W, [so], 'nam', 'doc');
      dung([D2.x0, SAN2, q.cz], nua, q.D, [{ x: -0.45, y: 0.9, w: 1.1, h: 1.2 }], 'tay', 'doc');
      dung([D2.x1, SAN2, q.cz], -nua, q.D, [{ x: cuaTren.doc.z - q.cz, y: 0, w: cuaTren.doc.w, h: 2.1, vom: true }], 'dong', 'doc', 'trong');
    }
    const T2 = moi ? phongTren.find((p) => p.id === 'tam') : undefined;
    if (T2) {
      // phòng tắm: ba tường ngoài, một tấm mỏng phía nam áp tường phòng ngủ
      const q = g2(T2);
      dung([q.cx, SAN2, T2.z0], 0, q.W, [{ x: 0.3, y: 1.12, w: 1.5, h: 1.05 }], 'bac', 'tam');
      dung([q.cx, SAN2, T2.z1], Math.PI, q.W, [{ x: q.cx - CUA_TAM.x, y: 0, w: CUA_TAM.w, h: CUA_TAM.h, vom: true }], 'nam', 'tam', 'trong');
      dung([T2.x0, SAN2, q.cz], nua, q.D, [], 'tay', 'tam');
      dung([T2.x1, SAN2, q.cz], -nua, q.D, [], 'dong', 'tam');
      khungCuaTam(tuongTren.find((u) => u.phong === 'ngu' && u.ra[2] < -0.5)!.nhom, hinhCo({ x: 0, y: 0, w: CUA_TAM.w, h: CUA_TAM.h, vom: true }, 0.004, -0.03));
    }
    cha = goc;
    dsT = tuong;
    // sàn từng phòng, góc đọc sách chừa lỗ cầu thang
    for (const p of T2 ? [N2, H2, D2, T2] : [N2, H2, D2]) {
      const k = new Khoi(),
        q = g2(p),
        w = q.W + 0.36,
        d = q.D + (p === T2 ? 0.4 : 0.3);
      if (p === D2) {
        const h = new T.Shape();
        h.moveTo(-w / 2, -d / 2);
        h.lineTo(w / 2, -d / 2);
        h.lineTo(w / 2, d / 2);
        h.lineTo(-w / 2, d / 2);
        h.closePath();
        const l = new T.Path(),
          a = THANG.x1 - q.cx,
          b = THANG.x0 - q.cx,
          c = -(THANG.z1 - q.cz),
          e = d / 2 - 0.1;
        l.moveTo(a, c);
        l.lineTo(b, c);
        l.lineTo(b, e);
        l.lineTo(a, e);
        l.closePath();
        h.holes.push(l);
        k.them(new T.ShapeGeometry(h), { at: [q.cx, SAN2, q.cz], xoay: [-nua, 0, 0], mau: '#ffffff', vl: 'san' });
      } else k.them(new T.PlaneGeometry(w, d), { at: [q.cx, SAN2 + (p === N2 ? 0.001 : 0), q.cz], xoay: [-nua, 0, 0], mau: '#ffffff', vl: 'san' });
      const g = k.ra({ do: false });
      tren.add(g);
      san[p.id] = g.children[0] as T.Mesh;
    }
    const k = new Khoi(),
      day = (x0: number, x1: number, z0: number, z1: number) =>
        k.hop(x1 - x0, 0.17, z1 - z0, { at: [(x0 + x1) / 2, SAN2 - 0.1, (z0 + z1) / 2], mau: '#fff3e4', bo: 0.004 });
    day(-RX - DAY, RX + DAY, -RZ - DAY, RZ + DAY);
    day(RX + DAY, H2.x1 + DAY, H2.z0 - DAY, H2.z1 + DAY);
    if (T2) day(T2.x0 - DAY, T2.x1 + DAY, T2.z0 - DAY, -RZ - DAY);
    day(D2.x0 - DAY, -RX - DAY, THANG.z1, D2.z1 + DAY);
    day(D2.x0 - DAY, THANG.x1, D2.z0 - DAY, THANG.z1);
    day(THANG.x0, -RX - DAY, D2.z0 - DAY, THANG.z1);
    day(THANG.x1, THANG.x0, D2.z0 - DAY, D2.z0);
    // gờ trắng chạy quanh nhà giữa hai tầng
    const go2 = (x0: number, z0: number, x1: number, z1: number) => {
      const L = Math.hypot(x1 - x0, z1 - z0);
      k.nhom({ at: [(x0 + x1) / 2, SAN2 - 0.1, (z0 + z1) / 2], xoay: [0, Math.abs(x1 - x0) > 0.1 ? 0 : nua, 0] }, () => {
        k.hop(L + 0.1, 0.2, 0.07, { mau: '#fffaf0', bo: 0.02 });
        k.hop(L + 0.16, 0.05, 0.12, { at: [0, 0.09, 0], mau: '#fffaf0', bo: 0.016 });
      });
    };
    const A = RX + DAY,
      B = RZ + DAY;
    if (!moi) {
      go2(-A, B, A, B);
      go2(-A, -B, A, -B);
      go2(D2.x0 - DAY, D2.z1 + DAY, -A, D2.z1 + DAY);
      go2(A, H2.z1 + DAY, H2.x1 + DAY, H2.z1 + DAY);
      go2(D2.x0 - DAY, D2.z0 - DAY, D2.x0 - DAY, D2.z1 + DAY);
      go2(H2.x1 + DAY, H2.z0 - DAY, H2.x1 + DAY, H2.z1 + DAY);
      go2(-A, D2.z1 + DAY, -A, B);
      go2(A, D2.z1 + DAY, A, B);
    }
    const kl = new Khoi(); // riêng một lưới: góc đọc kem gỗ sồi có lan can khác
    lanCanThang(kl, SAN2);
    const lanCan = kl.ra();
    lanCan.name = 'lan-can-thang';
    tren.add(lanCan);
    const bc = phongTren[3];
    if (!moi) dungBanCong(k, SAN2, bc.x0, bc.x1, bc.z0, bc.z1);
    tren.add(k.ra());
    {
      const k2 = new Khoi();
      dungThang(k2, SAN, SAN2);
      k2.them(new T.PlaneGeometry(THANG.x0 - THANG.x1, THANG.z1 - THANG.z0), {
        at: [(THANG.x0 + THANG.x1) / 2, SAN + 0.004, (THANG.z0 + THANG.z1) / 2],
        xoay: [-nua, 0, 0],
        mau: '#e8c39a',
      });
      thang.add(k2.ra());
      goc.add(thang);
      const k3 = new Khoi();
      dungBep(k3, SAN);
      bep.add(k3.ra());
      goc.add(bep);
    }
  }
  if (!moi) {
    const nam = tuong[1].nhom,
      k = new Khoi(); // chi tiết mặt tiền
    k.nhom({ at: [-CUA.x + 0.82, 1.75, -DAY - 0.02] }, () => denTuong(k));
    k.nhom({ at: [-CUA.x - 0.82, 1.75, -DAY - 0.02] }, () => denTuong(k));
    leoHong(
      k,
      [
        [-3.36, 0, -DAY - 0.05],
        [-3.3, 0.8, -DAY - 0.06],
        [-3.36, 1.7, -DAY - 0.06],
        [-3.1, 2.4, -DAY - 0.08],
        [-2.6, 2.62, -DAY - 0.1],
      ],
      7,
    );
    leoHong(
      k,
      [
        [-0.62, 0, -DAY - 0.05],
        [-0.6, 1, -DAY - 0.05],
        [-0.66, 1.9, -DAY - 0.05],
        [-0.4, 2.5, -DAY - 0.08],
        [0.3, 2.58, -DAY - 0.08],
        [1.2, 2.5, -DAY - 0.08],
      ],
      9,
    );
    k.nhom({ at: [-CUA.x - 0.74, 1.2, -DAY - 0.02] }, () => {
      k.hop(0.2, 0.3, 0.02, { mau: GO, vl: 'go', bo: 0.01 });
      k.hop(0.15, 0.1, 0.01, { at: [0, 0.06, -0.012], mau: '#fff3dd', bo: 0.004 });
      hoaNho(k, 0.025, '#d9697e', { at: [0, -0.06, -0.014], xoay: [-nua, 0, 0] });
    });
    nam.add(k.ra());
  }
  // cửa ra vào: bản lề bên trái nhìn từ ngoài
  const canhCua = new T.Group();
  {
    const k = new Khoi(),
      w = CUA.w - 0.07,
      h = CUA.h - 0.035;
    const s = new T.Shape(khungLo({ x: w / 2, y: 0, w, h, vom: true }).getPoints(18));
    k.tam(s, 0.055, { at: [0, 0, -0.027], mau: '#7fa892', vl: 'go', vat: 0.012 });
    for (const z of [-1, 1]) {
      for (const [y, hh] of [
        [0.14, 0.52],
        [0.74, 0.3],
      ] as const) {
        k.hop(w - 0.26, hh, 0.014, { at: [w / 2, y + hh / 2, z * 0.03], mau: '#92b8a3', vl: 'go', bo: 0.006 });
        k.hop(w - 0.36, hh - 0.1, 0.012, { at: [w / 2, y + hh / 2, z * 0.037], mau: '#86ae99', vl: 'go', bo: 0.005 });
      }
      k.tru(0.25, 0.012, { at: [w / 2, 1.47, z * 0.028 + (z > 0 ? 0 : 0)], xoay: [z * nua, 0, 0], mau: '#fffaf0', seg: 36 });
      k.tru(0.205, 0.012, { at: [w / 2, 1.47, z * 0.034], xoay: [z * nua, 0, 0], mau: '#cfe6e6', vl: 'bong', seg: 36 });
      k.hop(0.4, 0.016, 0.012, { at: [w / 2, 1.47, z * 0.05], mau: '#fffaf0', bo: 0.004 });
      k.hop(0.016, 0.4, 0.012, { at: [w / 2, 1.47, z * 0.05], mau: '#fffaf0', bo: 0.004 });
      k.cau(0.032, { at: [w - 0.09, 0.98, z * 0.065], mau: VANG, vl: 'kim' });
      k.tru(0.02, 0.03, { at: [w - 0.09, 0.98, z * 0.03], xoay: [z * nua, 0, 0], mau: VANG, vl: 'kim' });
    }
    k.nhom({ at: [w / 2, 1.47, 0.055] }, () => vongHoa(k, 0.23));
    canhCua.add(k.ra());
    canhCua.position.set(CUA.x - CUA.w / 2 + 0.035, SAN + 0.01, RZ + 0.06);
    goc.add(canhCua);
  }

  // ---------- Mái ----------
  const mai = new T.Group();
  mai.name = 'mai';
  goc.add(mai);
  if (!moi) {
    const k = new Khoi(),
      y0 = SAN + CAO,
      nho = 0.5,
      sz = RZ + DAY + nho,
      cao = 2.0,
      sx = RX + DAY + 0.38,
      doc = Math.atan2(cao, sz),
      L = Math.hypot(cao, sz);
    const oNgoi = ngoiHinh(),
      chen: T.Matrix4[] = [],
      mauN: T.Color[] = [],
      r = ngau(44),
      e = new T.Euler(),
      q = new T.Quaternion(),
      v = new T.Vector3(),
      mot = new T.Vector3(1, 1, 1);
    const lop = (s: number, tam: V3, rong: number, dai: number, d: number, chua?: (x: number, l: number) => boolean) => {
      const hang = Math.round(dai / 0.235),
        cot = Math.round((rong * 2) / 0.25);
      for (let h = 0; h < hang; h++)
        for (let c = 0; c <= cot; c++) {
          const l = ((h + 0.5) / hang) * dai,
            x = -rong + ((c + (h % 2 ? 0 : 0.5)) * rong * 2) / cot;
          if (Math.abs(x) > rong - 0.02 || chua?.(x, l)) continue;
          e.set(-(nua - d) - 0.1 + (r() - 0.5) * 0.03, s > 0 ? 0 : Math.PI, (r() - 0.5) * 0.04, 'YXZ');
          q.setFromEuler(e);
          v.set(tam[0] + (s > 0 ? x : -x), tam[1] + Math.sin(d) * l + 0.045, tam[2] + s * (dai - l) * Math.cos(d));
          chen.push(new T.Matrix4().compose(v, q, mot));
          mauN.push(new T.Color(tron(NGOI, r() < 0.5 ? '#c4614a' : '#eb9a75', r() * 0.75)));
        }
    };
    const choMac = (x: number, l: number) => Math.abs(x + 1.35) < 0.62 && l > 0.85 && l < 2.45;
    for (const s of [1, -1]) {
      k.nhom({ at: [0, y0 + cao / 2, (s * sz) / 2], xoay: [s * doc, 0, 0] }, () => k.hop(sx * 2, 0.07, L + 0.02, { mau: '#b06a4c', vl: 'go', bo: 0.02 }));
      lop(s, [0, y0, 0], sx, L, doc, s > 0 ? choMac : undefined);
    }
    for (let i = 0; i < 26; i++)
      k.ong(
        [
          [-sx + (i * sx) / 13, y0 + cao + 0.05, 0],
          [-sx + ((i + 1) * sx) / 13 + 0.02, y0 + cao + 0.05, 0],
        ],
        (t) => 0.085 + 0.02 * t,
        { mau: tron(NGOI, '#b9553f', ((i * 7) % 5) / 8), doan: 2, seg: 12, vl: 'vua' },
      );
    for (const s of [-1, 1])
      for (const z of [-1, 1])
        k.nhom({ at: [s * (sx + 0.01), y0 + cao / 2 - 0.02, (z * sz) / 2], xoay: [z * doc, 0, 0] }, () => {
          k.hop(0.05, 0.2, L + 0.06, { mau: '#fffaf0', bo: 0.016 });
          for (let i = 0; i < 13; i++) k.tru(0.09, 0.03, { at: [s * 0.012, -0.1, -L / 2 + 0.14 + (i * L) / 13.6], xoay: [0, 0, nua], mau: '#fffaf0', seg: 16 });
        });
    for (const s of [-1, 1]) {
      k.hop(sx * 2, 0.09, 0.06, { at: [0, y0 - 0.02, s * (sz + 0.01)], mau: '#fffaf0', bo: 0.02 });
      k.ong(
        [
          [-sx, y0 - 0.03, s * (sz + 0.09)],
          [sx, y0 - 0.03, s * (sz + 0.09)],
        ],
        0.05,
        { mau: '#f3dfc6', doan: 1, seg: 12 },
      );
      k.hop(sx * 2 - 0.1, 0.02, nho, { at: [0, y0 - 0.05, s * (sz - nho / 2)], mau: '#f3dfc6', vl: 'go', bo: 0.004 });
    }
    // mái hai cánh nhà, thấp hơn mái giữa
    for (const p of phong3.slice(1)) {
      const trai = p.id === 'bep',
        cz = (p.z0 + p.z1) / 2,
        b = (p.z1 - p.z0) / 2 + DAY,
        sz2 = b + 0.42,
        cao2 = sz2 * Math.tan(doc),
        L2 = Math.hypot(cao2, sz2),
        xa = trai ? p.x0 - DAY - 0.34 : p.x1 + DAY + 0.34,
        gan = trai ? -RX - DAY : RX + DAY,
        cx = (xa + gan) / 2,
        rong = Math.abs(xa - gan) / 2;
      for (const s of [1, -1]) {
        k.nhom({ at: [cx, y0 + cao2 / 2, cz + (s * sz2) / 2], xoay: [s * doc, 0, 0] }, () =>
          k.hop(rong * 2, 0.07, L2 + 0.02, { mau: '#b06a4c', vl: 'go', bo: 0.02 }),
        );
        lop(s, [cx, y0, cz], rong, L2, doc);
        k.hop(rong * 2, 0.09, 0.06, { at: [cx, y0 - 0.02, cz + s * (sz2 + 0.01)], mau: '#fffaf0', bo: 0.02 });
        k.ong(
          [
            [cx - rong, y0 - 0.03, cz + s * (sz2 + 0.09)],
            [cx + rong, y0 - 0.03, cz + s * (sz2 + 0.09)],
          ],
          0.05,
          { mau: '#f3dfc6', doan: 1, seg: 12 },
        );
        k.hop(rong * 2 - 0.1, 0.02, 0.42, { at: [cx, y0 - 0.05, cz + s * (sz2 - 0.21)], mau: '#f3dfc6', vl: 'go', bo: 0.004 });
      }
      const n = Math.round((rong * 2) / 0.27);
      for (let i = 0; i < n; i++)
        k.ong(
          [
            [cx - rong + (i * rong * 2) / n, y0 + cao2 + 0.05, cz],
            [cx - rong + ((i + 1) * rong * 2) / n + 0.02, y0 + cao2 + 0.05, cz],
          ],
          0.09,
          { mau: tron(NGOI, '#b9553f', ((i * 7) % 5) / 8), doan: 1, seg: 10, vl: 'vua' },
        );
      for (const z of [-1, 1])
        k.nhom({ at: [xa, y0 + cao2 / 2 - 0.02, cz + (z * sz2) / 2], xoay: [z * doc, 0, 0] }, () => {
          k.hop(0.05, 0.2, L2 + 0.06, { mau: '#fffaf0', bo: 0.016 });
          for (let i = 0; i < 10; i++)
            k.tru(0.09, 0.03, { at: [(trai ? -1 : 1) * 0.012, -0.1, -L2 / 2 + 0.14 + (i * L2) / 10.4], xoay: [0, 0, nua], mau: '#fffaf0', seg: 14 });
        });
      const t = new T.Shape(),
        cc = (cao2 * b) / sz2;
      t.moveTo(-b, 0);
      t.lineTo(b, 0);
      t.lineTo(0, cc);
      t.closePath();
      const X = trai ? p.x0 - DAY : p.x1 + DAY;
      k.nhom({ at: [X - (trai ? 0 : 0.1), y0, cz], xoay: [0, nua, 0] }, () => k.tam(t, 0.1, { mau: VUA, vl: 'vua', vat: 0 }));
      k.nhom({ at: [X + (trai ? -0.01 : 0.01), y0 + 0.72, cz], xoay: [0, trai ? -nua : nua, 0] }, () => {
        hoaNho(k, 0.16, '#e9a59a', { xoay: [nua, 0, 0], n: 6 });
        for (const s of [-1, 1])
          canhLa(
            k,
            [
              [s * 0.15, -0.02, 0.01],
              [s * 0.45, -0.12, 0.02],
              [s * 0.8, -0.3, 0.01],
            ],
            '#8fae7e',
            7,
            0.1,
          );
      });
    }
    // đầu hồi
    for (const s of [-1, 1]) {
      const b = RZ + DAY,
        cc = (cao * b) / sz;
      const t = new T.Shape();
      t.moveTo(-b, 0);
      t.lineTo(b, 0);
      t.lineTo(0, cc);
      t.closePath();
      const l = new T.Path();
      l.absarc(0, 0.72, 0.3, 0, 7, false);
      t.holes.push(l);
      k.nhom({ at: [s * (RX + DAY - (s > 0 ? 0.1 : 0)), y0, 0], xoay: [0, nua, 0] }, () => {
        k.tam(t, 0.1, { mau: VUA, vl: 'vua', vat: 0, cong: 28 });
      });
      k.nhom({ at: [s * (RX + DAY + 0.005), y0 + 0.72, 0], xoay: [0, s * nua, 0] }, () => {
        k.tien(
          [
            [0.29, 0],
            [0.38, 0],
            [0.38, 0.03],
            [0.3, 0.045],
          ],
          { xoay: [nua, 0, 0], mau: '#fffaf0', seg: 36 },
        );
        k.tru(0.3, 0.01, { at: [0, 0, -0.05], xoay: [nua, 0, 0], mau: '#bfe0e6', vl: 'bong', seg: 30 });
        k.hop(0.6, 0.025, 0.03, { mau: '#fffaf0', bo: 0.008 });
        k.hop(0.025, 0.6, 0.03, { mau: '#fffaf0', bo: 0.008 });
      });
    }
    // cửa sổ áp mái
    k.nhom({ at: [-1.35, y0 + 0.62, sz - 1.02] }, () => {
      k.hop(1.0, 1.0, 1.3, { at: [0, 0.1, -0.35], mau: VUA, vl: 'vua', bo: 0.02 });
      k.hop(0.62, 0.66, 0.03, { at: [0, 0.2, 0.31], mau: '#fffaf0', bo: 0.012 });
      k.hop(0.5, 0.54, 0.02, { at: [0, 0.2, 0.325], mau: '#ffe3a3', vl: 'bong', bo: 0.006 });
      k.hop(0.5, 0.025, 0.02, { at: [0, 0.2, 0.34], mau: '#fffaf0', bo: 0.006 });
      k.hop(0.025, 0.54, 0.02, { at: [0, 0.2, 0.34], mau: '#fffaf0', bo: 0.006 });
      k.nhom({ at: [0, -0.16, 0.36] }, () => bonHoa(k, 0.7, 5));
      {
        const t = new T.Shape();
        t.moveTo(-0.5, 0);
        t.lineTo(0.5, 0);
        t.lineTo(0, 0.48);
        t.closePath();
        k.tam(t, 0.1, { at: [0, 0.6, 0.2], mau: VUA, vl: 'vua', vat: 0 });
        k.cau(0.05, { at: [0, 0.77, 0.3], mau: '#e9b1a6', co: [1, 1, 0.4] });
      }
      for (const s of [-1, 1])
        k.nhom({ at: [s * 0.32, 0.84, -0.32], xoay: [0, 0, -s * 0.765] }, () => {
          k.hop(0.86, 0.06, 1.5, { mau: '#b06a4c', vl: 'go', bo: 0.015 });
        });
      k.ong(
        [
          [0, 1.15, -1.05],
          [0, 1.15, 0.46],
        ],
        0.055,
        { mau: '#b9553f', vl: 'vua', doan: 2, seg: 10 },
      );
    });
    for (const s of [-1, 1])
      for (let h = 0; h < 4; h++)
        for (let c = 0; c < 6; c++) {
          const l = (h + 0.45) * 0.205;
          e.set(-(nua - 0.765) - 0.08, s * nua, 0, 'YXZ');
          q.setFromEuler(e);
          v.set(-1.35 + s * (0.66 - l * Math.cos(0.765)), y0 + 0.62 + 0.5 + Math.sin(0.765) * l + 0.05, sz - 1.02 + 0.3 - c * 0.24 + (h % 2 ? 0.1 : 0));
          chen.push(new T.Matrix4().compose(v, q, mot));
          mauN.push(new T.Color(tron(NGOI, r() < 0.5 ? '#c4614a' : '#eb9a75', r() * 0.75)));
        }
    // ống khói
    k.nhom({ at: [RX - 0.45, y0 + 1.1, -0.5] }, () => {
      for (let y = 0; y < 13; y++)
        for (let i = 0; i < 4; i++) {
          const a = i * nua;
          k.nhom({ xoay: [0, a, 0] }, () => {
            for (const x of [-0.13, 0.13])
              k.hop(0.25, 0.1, 0.1, { at: [x + (y % 2 ? 0.05 : -0.05), y * 0.108, 0.22], mau: tron('#b96a52', '#93503f', r()), vl: 'vua', bo: 0.012 });
          });
        }
      k.hop(0.64, 0.09, 0.64, { at: [0, 1.44, 0], mau: '#e8cdb0', vl: 'vua', bo: 0.02 });
      k.tru(0.11, 0.22, { at: [-0.13, 1.48, 0], mau: '#c97353', vl: 'vua' });
      k.tru(0.11, 0.18, { at: [0.14, 1.48, 0], mau: '#c97353', vl: 'vua' });
    });
    mai.add(k.ra());
    const im = new T.InstancedMesh(oNgoi, chatLieu('vua'), chen.length);
    chen.forEach((m, i) => {
      im.setMatrixAt(i, m);
      im.setColorAt(i, mauN[i]);
    });
    im.receiveShadow = true;
    mai.add(im);
  }

  // mái hiên che cửa
  const hien = new T.Group();
  hien.name = 'mai-hien';
  goc.add(hien);
  if (!moi) {
    const k = new Khoi(),
      z1 = HZ + 1.18;
    for (const s of [-1, 1]) {
      k.nhom({ at: [HX + s * 1.08, 0.2, z1] }, () => {
        k.hop(0.16, 0.16, 0.16, { at: [0, 0.08, 0], mau: '#fffaf0', bo: 0.02 });
        k.tien(
          [
            [0.05, 0.16],
            [0.055, 0.2],
            [0.042, 0.3],
            [0.042, 1.8],
            [0.055, 1.95],
            [0.075, 2.0],
            [0.075, 2.05],
          ],
          { mau: '#fffaf0', seg: 18 },
        );
        for (const t of [-1, 1])
          k.ong(
            [
              [t * 0.04, 1.68, 0],
              [t * 0.1, 1.86, 0],
              [t * 0.3, 2.03, 0],
            ],
            0.016,
            { mau: '#fffaf0' },
          );
      });
      leoHong(
        k,
        [
          [HX + s * 1.12, 0.2, z1 + 0.03],
          [HX + s * 1.02, 0.7, z1 + 0.06],
          [HX + s * 1.14, 1.2, z1 + 0.04],
          [HX + s * 1.04, 1.75, z1 + 0.06],
          [HX + s * 0.8, 2.22, z1 + 0.08],
        ],
        6,
      );
      for (let i = 0; i < 5; i++) {
        const zz = HZ + 0.16 + i * 0.19;
        k.hop(0.03, 0.56, 0.03, { at: [HX + s * 1.08, 0.52, zz], mau: '#fffaf0', bo: 0.01 });
      }
      k.hop(0.05, 0.05, 1.0, { at: [HX + s * 1.08, 0.82, HZ + 0.56], mau: '#fffaf0', bo: 0.015 });
    }
    k.hop(2.4, 0.11, 0.1, { at: [HX, 2.3, z1], mau: '#fffaf0', bo: 0.02 });
    const doc = 0.42,
      w = 1.45;
    for (const s of [-1, 1])
      k.nhom({ at: [HX + ((s * w) / 2) * 0.95, 2.36 + (Math.sin(doc) * w) / 2 - 0.02, HZ + 0.68], xoay: [0, 0, -s * doc] }, () =>
        k.hop(w, 0.06, 1.45, { mau: '#b06a4c', vl: 'go', bo: 0.015 }),
      );
    {
      const t = new T.Shape();
      t.moveTo(-1.2, 0);
      t.lineTo(1.2, 0);
      t.lineTo(0, 0.54);
      t.closePath();
      k.tam(t, 0.06, { at: [HX, 2.35, z1 - 0.03], mau: VUA, vl: 'vua', vat: 0 });
      k.nhom({ at: [HX, 2.53, z1 + 0.035], xoay: [nua, 0, 0] }, () => hoaNho(k, 0.11, '#e9a59a', { n: 6 }));
      for (const s of [-1, 1])
        canhLa(
          k,
          [
            [HX + s * 0.1, 2.54, z1 + 0.04],
            [HX + s * 0.35, 2.5, z1 + 0.045],
            [HX + s * 0.65, 2.43, z1 + 0.04],
          ],
          '#8fae7e',
          7,
          0.08,
        );
    }
    k.ong(
      [
        [HX, 2.36 + Math.sin(doc) * w, HZ],
        [HX, 2.36 + Math.sin(doc) * w, HZ + 1.46],
      ],
      0.055,
      { mau: '#b9553f', vl: 'vua', doan: 2, seg: 10 },
    );
    k.ong(
      [
        [HX, 2.35, HZ + 0.6],
        [HX, 2.18, HZ + 0.6],
      ],
      0.006,
      { mau: VANG, vl: 'kim', doan: 1 },
    );
    k.nhom({ at: [HX, 2.02, HZ + 0.6] }, () => denLong(k));
    hien.add(k.ra());
    const chen: T.Matrix4[] = [],
      r = ngau(9),
      mauN: T.Color[] = [],
      e = new T.Euler(),
      q = new T.Quaternion();
    for (const s of [-1, 1])
      for (let h = 0; h < 7; h++)
        for (let c = 0; c < 7; c++) {
          const l = (h + 0.4) * 0.214;
          e.set(-(nua - doc) - 0.1, s * nua, 0, 'YXZ');
          q.setFromEuler(e);
          chen.push(
            new T.Matrix4().compose(
              new T.Vector3(HX + s * (w - l) * Math.cos(doc), 2.4 + Math.sin(doc) * l, HZ + 1.36 - c * 0.225 - (h % 2 ? 0.1 : 0)),
              q,
              new T.Vector3(1, 1, 1),
            ),
          );
          mauN.push(new T.Color(tron(NGOI, r() < 0.5 ? '#c4614a' : '#eb9a75', r() * 0.75)));
        }
    const im = new T.InstancedMesh(ngoiHinh(), chatLieu('vua'), chen.length);
    chen.forEach((m, i) => {
      im.setMatrixAt(i, m);
      im.setColorAt(i, mauN[i]);
    });
    im.castShadow = im.receiveShadow = true;
    hien.add(im);
  }

  mai.position.y = SAN2 - SAN;
  return { goc, tuong, tren, tuongTren, thang, bep, mai, hien, canhCua, san, cacRem };
}

/** Một viên ngói vảy, bầu ở đuôi. */
export function ngoiHinh(): T.BufferGeometry {
  const s = new T.Shape();
  s.moveTo(-0.125, 0.3);
  s.lineTo(-0.125, 0.1);
  s.bezierCurveTo(-0.125, -0.03, 0.125, -0.03, 0.125, 0.1);
  s.lineTo(0.125, 0.3);
  s.closePath();
  const k = new Khoi();
  k.tam(s, 0.03, { at: [0, -0.13, 0], vat: 0.007, cong: 3, mau: '#ffffff', toi: 0.18 });
  return k.luoi('mo')!;
}
export function denLong(k: Khoi) {
  k.tru(0.065, 0.012, { at: [0, -0.01, 0], mau: VANG, vl: 'kim' });
  k.cau(0.05, { at: [0, 0.07, 0], mau: '#ffdc96', vl: 'den', seg: 12 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * nua * 4;
    k.ong(
      [
        [Math.cos(a) * 0.06, 0, Math.sin(a) * 0.06],
        [Math.cos(a) * 0.075, 0.07, Math.sin(a) * 0.075],
        [Math.cos(a) * 0.05, 0.15, Math.sin(a) * 0.05],
      ],
      0.005,
      { mau: VANG, vl: 'kim', seg: 5, doan: 6 },
    );
  }
  k.tien(
    [
      [0.07, 0.14],
      [0.075, 0.15],
      [0.03, 0.19],
      [0.008, 0.21],
      [0, 0.22],
    ],
    { mau: VANG, vl: 'kim', seg: 16 },
  );
}
function denTuong(k: Khoi) {
  k.hop(0.07, 0.2, 0.02, { mau: VANG, vl: 'kim', bo: 0.008 });
  k.ong(
    [
      [0, 0.05, 0],
      [0, 0.12, -0.08],
      [0, 0.1, -0.13],
    ],
    0.008,
    { mau: VANG, vl: 'kim' },
  );
  k.nhom({ at: [0, -0.12, -0.13] }, () => denLong(k));
}
function vongHoa(k: Khoi, r: number) {
  const p: V3[] = [];
  for (let i = 0; i <= 16; i++) {
    const a = (i / 16) * nua * 4;
    p.push([Math.cos(a) * r, Math.sin(a) * r, 0]);
  }
  k.ong(p, 0.02, { mau: '#9c7550', vl: 'go', doan: 40 });
  const q = ngau(3);
  for (let i = 0; i < 34; i++) {
    const a = (i / 34) * nua * 4;
    k.them(phien(0.075, 0.035, 0.5), {
      at: [Math.cos(a) * r, Math.sin(a) * r, 0.012],
      xoay: [0.6, 0, a + (i % 2 ? 0.5 : -1.2)],
      mau: tron('#6f9c69', '#b4cf90', q()),
      vl: 'la',
    });
  }
  for (let i = 0; i < 9; i++) {
    const a = -2.4 + i * 0.42;
    if (i % 2) hoaNho(k, 0.032, '#fff8ee', { at: [Math.cos(a) * r, Math.sin(a) * r, 0.035], xoay: [nua, 0, 0] });
    else hoaHong(k, 0.04, i % 4 ? '#f3bdb2' : '#d9697e', { at: [Math.cos(a) * r, Math.sin(a) * r, 0.025], xoay: [nua, 0, 0] });
  }
}
/** Hồng leo: thân uốn, lá và hoa bám hai bên. */
export function leoHong(k: Khoi, ds: V3[], hat: number, day = 1) {
  const c = new T.CatmullRomCurve3(ds.map((d) => new T.Vector3(...d))),
    L = c.getLength(),
    r = ngau(hat);
  k.ong(ds, (t) => 0.018 - 0.011 * t, { mau: '#8f7350', vl: 'go', seg: 7, doan: Math.round(L * 10) });
  const n = Math.round(L * 36 * day);
  for (let i = 0; i < n; i++) {
    const t = r(),
      p = c.getPointAt(t),
      R = 0.012 + r() * 0.06,
      a = r() * 7,
      x = p.x + Math.cos(a) * R,
      y = p.y + Math.sin(a) * R,
      z = p.z + (r() - 0.35) * 0.09 * (Math.sign(ds[0][2]) || 1);
    k.them(phien(0.096 + r() * 0.045, 0.062, 0.6, 0.35, { nu: 2, nv: 4, bung: 0.4, mui: 1.2 }), {
      at: [x, y, z],
      xoay: [0.5 + r() * 0.8, Math.sign(p.z) >= 0 ? (r() - 0.5) * 2 : Math.PI + (r() - 0.5) * 2, (r() - 0.5) * 4],
      mau: tron('#4f8455', '#a5c884', r()),
      vl: 'la',
    });
  }
  const m = Math.round(L * 5 * day);
  for (let i = 0; i < m; i++) {
    const p = c.getPointAt((i + r()) / m),
      a = r() * 7,
      R = r() * 0.1,
      s = Math.sign(p.z) >= 0 ? 1 : -1;
    hoaHong(k, 0.042 + r() * 0.022, ['#e2738a', '#f3b3ab', '#fff0e2'][Math.floor(r() * 2.4)], {
      at: [p.x + Math.cos(a) * R, p.y + Math.sin(a) * R, p.z + s * 0.06],
      xoay: [s * (nua - 0.3 + r() * 0.4), 0, r() - 0.5],
      lop: 3,
    });
  }
}
/** Bồn hoa dưới cửa sổ, mặt ngoài hướng +Z. */
/** Nặn bồn hoa từng chặng, để nơi gọi rải ra nhiều khung. */
export function* nanBonHoa(k: Khoi, w: number, hat: number): Generator<undefined, void> {
  k.hop(w, 0.17, 0.2, { at: [0, 0, 0], mau: '#fffaf0', vl: 'go', bo: 0.018 });
  k.hop(w + 0.04, 0.025, 0.23, { at: [0, 0.085, 0], mau: '#fffaf0', vl: 'go', bo: 0.01 });
  k.hop(w - 0.05, 0.02, 0.15, { at: [0, 0.092, 0], mau: '#6b4a37' });
  const r = ngau(hat),
    n = Math.round(w * 26);
  for (let i = 0; i < n * 1.6; i++) {
    const x = (r() - 0.5) * w * 0.95,
      z = (r() - 0.5) * 0.16;
    k.them(phien(0.1 + r() * 0.06, 0.045, 0.9), { at: [x, 0.09, z], xoay: [0.2 + r() * 0.9, r() * 7, 0], mau: tron('#5f9364', '#a9cc82', r()), vl: 'la' });
  }
  yield;
  for (let i = 0; i < n; i++) {
    if (i && i % 12 === 0) yield;
    const x = ((i + r()) / n) * w * 0.94 - w * 0.47,
      z = (r() - 0.3) * 0.17,
      y = 0.17 + r() * 0.09;
    const m = ['#e2738a', '#fff4e6', '#f6c06a', '#f3b3ab', '#b9a0dc'][Math.floor(r() * 5)];
    if (r() < 0.5) hoaHong(k, 0.036, m, { at: [x, y, z], xoay: [0.5 * r() + 0.2, 0, r() - 0.5] });
    else hoaNho(k, 0.04, m, { at: [x, y, z], xoay: [0.7 + r() * 0.4, 0, (r() - 0.5) * 0.8] });
  }
  yield;
  for (let i = 0; i < w * 5; i++) {
    const x = (r() - 0.5) * w * 0.9;
    canhLa(
      k,
      [
        [x, 0.1, 0.09],
        [x + 0.02, 0.08, 0.15],
        [x + (r() - 0.5) * 0.08, -0.05 - r() * 0.16, 0.15],
      ],
      '#7ba36c',
      6,
      0.042,
    );
  }
}
export function bonHoa(k: Khoi, w: number, hat: number) {
  for (const _ of nanBonHoa(k, w, hat));
}
function cuaSoNgoai(k: Khoi, l: Lo, ten: string) {
  const z = -DAY;
  k.nhom({ at: [l.x, l.y, z], xoay: [0, Math.PI, 0] }, () => {
    k.hop(l.w + 0.3, 0.05, 0.14, { at: [0, -0.05, 0.05], mau: '#fffaf0', bo: 0.018 });
    if (ten !== 'bac') {
      k.nhom({ at: [0, -0.17, 0.16] }, () => bonHoa(k, l.w + 0.05, 11 + l.x * 7));
    }
    for (const s of [-1, 1])
      k.nhom({ at: [s * (l.w / 2 + 0.3), l.h / 2, 0.035] }, () => {
        k.hop(0.36, l.h + 0.02, 0.035, { mau: '#7fa892', vl: 'go', bo: 0.012 });
        for (let i = 0; i < 9; i++)
          k.nhom({ at: [0, -l.h / 2 + 0.1 + (i * (l.h - 0.2)) / 8, 0.02], xoay: [0.45, 0, 0] }, () =>
            k.hop(0.27, l.h * 0.085, 0.012, { mau: '#93b9a4', vl: 'go', bo: 0.004 }),
          );
        k.cau(0.03, { at: [0, 0, 0.035], mau: '#fffaf0', co: [1, 1, 0.4], seg: 10 });
      });
    if (!l.vom) {
      k.hop(l.w + 0.24, 0.1, 0.07, { at: [0, l.h + 0.1, 0.02], mau: '#fffaf0', bo: 0.02 });
      k.nhom({ at: [0, l.h + 0.1, 0.06], xoay: [nua, 0, 0] }, () => hoaNho(k, 0.06, '#e9a59a'));
    }
  });
}
/** Nơ ruy băng. */
export function no(k: Khoi, at: V3, r: number, mau: string, xoay: V3 = [0, 0, 0]) {
  k.nhom({ at, xoay }, () => {
    for (const s of [-1, 1]) {
      k.them(
        matCong(
          (u, v) => {
            const a = u * nua * 4,
              x = Math.sin(v * Math.PI * 0.5) * r,
              b = (0.12 + 0.5 * Math.pow(Math.sin(v * Math.PI * 0.86), 0.8)) * r;
            return [s * x * (1 + 0.05 * Math.cos(a)), Math.sin(a) * b * 0.95, Math.cos(a) * b * 0.42 + 0.01];
          },
          14,
          8,
          true,
        ),
        { mau, vl: 'vai' },
      );
      k.ong(
        [
          [0, 0, 0.004],
          [s * r * 0.28, -r * 0.6, 0.012],
          [s * r * 0.42, -r * 1.25, 0.004],
        ],
        (t) => r * (0.12 + 0.12 * t),
        { mau: tron(mau, '#7d1f35', 0.12), vl: 'vai', dep: 0.25, seg: 8 },
      );
    }
    k.cau(r * 0.19, { at: [0, 0, r * 0.12], co: [0.9, 1.1, 0.8], mau: tron(mau, '#fff', 0.15), vl: 'vai', seg: 10 });
  });
}
void bong;
/** Đá ốp góc nhà, so le dài ngắn. */
function gocDa(k: Khoi, x: number, ten: string) {
  const r = ngau(ten === 'dong' ? 5 : 6),
    s = Math.sign(x);
  for (let i = 0; i < 14; i++) {
    const w = i % 2 ? 0.3 : 0.2,
      h = 0.185;
    k.hop(w, h - 0.012, 0.05, { at: [x - s * (w / 2 - 0.02), 0.1 + i * 0.192, -DAY - 0.012], mau: tron('#e3d0ba', '#c9b19a', r()), vl: 'vua', bo: 0.018 });
    k.hop(0.05, h - 0.012, i % 2 ? 0.2 : 0.3, {
      at: [x + s * 0.012, 0.1 + i * 0.192, -DAY + (i % 2 ? 0.08 : 0.13)],
      mau: tron('#e3d0ba', '#c9b19a', r()),
      vl: 'vua',
      bo: 0.018,
    });
  }
}
