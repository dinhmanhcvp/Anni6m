// Phòng khách kem gỗ sồi: chỗ đặt 15 món, bục cao 14 cm, và cách bày hay cất cả bộ trong một bước.
// Vỏ phòng (ốp gỗ, bục, trần) do `ba-chieu/vo-khach.ts` dựng; ở đây chỉ ghi lựa chọn vào nha3.trang.khach.vo.
import type { CatPhong, Mon3, Nha3 } from '../luu';
import { phongTai, theoKieu, timDo3 } from './nha-3d';

/** Đường bao mặt bục và độ cao so với sàn. */
export const BUC_KHACH: [number, number][] = [
  [-1.74, -1.2],
  [0.52, -1.2],
  [0.52, -0.12],
  [2.12, -0.12],
  [2.12, -2.6],
  [-1.74, -2.6],
];
export const BUC_CAO = 0.14;
export const trongBuc = (x: number, z: number) => x > -1.74 && x < 2.12 && z < (x > 0.52 ? -0.12 : -1.2);
export const laKem = (n: Nha3, phong: string) => n.trang?.[phong]?.vo === 'kem';
export const laKhachKem = (n: Nha3) => laKem(n, 'khach');
/** Mặt sàn ở một điểm của phòng khách cao hơn sàn thường bao nhiêu: 0,14 trên bục, còn lại là 0. */
export const caoBucKhach = (n: Nha3, x: number, z: number, tang = 0) => (!tang && laKhachKem(n) && trongBuc(x, z) ? BUC_CAO : 0);
/** Lớp ốp dày thêm trước tường, để đồ treo không chìm vào sau ốp gỗ. */
export const dayOpKhach = (n: Nha3, x: number, z: number, y: number, tang = 0) => {
  if (tang || !laKhachKem(n)) return 0;
  if (z < -2.4) return x > -1.6 && x < 2.2 ? 0.055 : x > -2.96 && x < -1.7 && y > 0.4 && y < 2.36 ? 0.22 : 0;
  return x > 3 && z > -1.5 && z < 0.58 ? 0.03 : 0;
};

export interface MonBo {
  id: string;
  kieu?: number;
  mau?: string;
  x: number;
  z: number;
  /** Góc quanh trục đứng, radian. */ a: number;
  /** Cao hơn mặt sàn bao nhiêu, đã kể cả bục. */ y: number;
  /** Món đang có trong phòng thì giữ lại đúng món đó (tranh, hoa, màu), chỉ dời chỗ. */ giu?: 1;
  /** Cỡ, mặc định là 1. */ co?: number;
  /** Chỗ đứng khác khi phòng còn góc chụp ảnh. */ nhuong?: [number, number];
}
/** Một bộ bày cả phòng: vỏ, tường sàn, đồ. */
export interface BoPhong {
  ten: string;
  phong: string;
  tang?: 1;
  vo: 'kem';
  dai: string[];
  khe: Record<string, string>;
  mon: MonBo[];
}
const N = Math.PI / 2,
  VAI = '#f3eadb',
  GO = '#efd8b6';
export const BO_KHACH_KEM: BoPhong = {
  ten: 'Phòng khách kem gỗ sồi',
  phong: 'khach',
  vo: 'kem',
  dai: ['#f7efe2', '#e6c39b', '#f3eadb', '#ebcfb6'],
  khe: { tuong: 'son', 'mau-tuong': 'kem', op: 'khong', san: 'go-sang', khung: 'soi', 'rem-mau': 'kem', 'mau-den': 'am', 'do-sang': 'sang', 'hat-tran': 'bat' },
  mon: [
    { id: 'tham-det', kieu: 3, mau: '#f4eadb', x: -1.08, z: 0.32, a: 0, y: 0 },
    { id: 'sofa-nhung', kieu: 3, mau: VAI, x: 0.29, z: -1.955, a: 0, y: 0.14 },
    { id: 'pouf-len', kieu: 4, mau: VAI, x: 1.18, z: -0.925, a: 0, y: 0.14 },
    { id: 'ban-tra', kieu: 3, mau: GO, x: -1.02, z: 0.1, a: 0, y: 0.018 },
    { id: 'tu-thap', kieu: 2, mau: GO, x: 2.94, z: -0.46, a: -N, y: 0 },
    { id: 'ke-treo', kieu: 2, mau: GO, x: 3.16, z: -0.46, a: -N, y: 1.2 },
    { id: 'guong-tron', kieu: 3, x: 0.26, z: -2.535, a: 0, y: 1.18 },
    { id: 'ghe-may-trung', kieu: 2, mau: '#f0e4d2', x: 1.15, z: 1.38, a: (-32 * Math.PI) / 180, y: 0 },
    { id: 'pouf-len', kieu: 3, mau: '#ebcfb6', x: -0.18, z: 1.02, a: 0, y: 0.018 },
    { id: 'ban-ben', mau: GO, x: 1.95, z: 1.95, a: 0, y: 0 },
    { id: 'cay-la', kieu: 3, mau: '#ffffff', x: 2.58, z: -1.98, a: 0, y: 0 },
    { id: 'cay-la', kieu: 4, mau: '#ffffff', x: -2.72, z: 1.75, a: 0, y: 0 },
    { id: 'den-nam', kieu: 3, x: 2.95, z: -0.62, a: 0, y: 0.5 },
    { id: 'den-tuong', x: -3.19, z: 0.55, a: N, y: 1.12 },
    { id: 'rem-voan', mau: '#fbf4e8', x: -2.05, z: 2.38, a: Math.PI, y: 0 },
    { id: 'rem-voan', mau: '#fbf4e8', x: 2.05, z: 2.38, a: Math.PI, y: 0 },
    // món có việc riêng (nhạc, scrapbook, chỗ ngủ của mèo, lọ hoa hái): đi theo sang bộ mới
    { id: 'may-hat', x: 2.95, z: 0.1, a: -N, y: 0.5, giu: 1 },
    { id: 'cuon-so', x: -0.92, z: 0.24, a: 0.06, y: 0.355, giu: 1 },
    { id: 'lo-hoa', x: 1.95, z: 1.95, a: 0, y: 0.44, giu: 1 },
    { id: 'meo', mau: '#f3dba6', x: -2.78, z: 0.6, a: N, y: 0, giu: 1 },
  ],
};
/** Món đang ở phòng khách tầng dưới. */
export const monKhach = (n: Nha3) => monPhong(n, 'khach');
const monPhong = (n: Nha3, phong: string) => n.mon.filter((m) => (phongTai(m.x, m.z, m.tang)?.id ?? (m.tang ? 'ngu' : 'khach')) === phong);
/** Căn phòng đã cất: phòng khách ở `cat` như trước nay, phòng khác ở `catPhong`. */
export const layCat = (n: Nha3, phong: string): CatPhong | undefined => (phong === 'khach' ? n.cat : n.catPhong?.[phong]);
const datCat = (n: Nha3, phong: string, c: CatPhong) => {
  if (phong === 'khach') n.cat = c;
  else (n.catPhong ??= {})[phong] = c;
};
/** Bộ này đang bày: vỏ kem và đủ các món chính. */
export const dangKhachKem = (n: Nha3, B = BO_KHACH_KEM) => laKem(n, B.phong) && B.mon.every((b) => b.giu || n.mon.some((m) => m.tang === B.tang && m.id === b.id && (m.kieu ?? 0) === (b.kieu ?? 0)));

/** Ghi kiểu vỏ phòng khách; đồ trên bục được nâng lên hay hạ xuống theo. */
export function datVoKhach(n: Nha3, v: string, phong = 'khach') {
  const cu = laKem(n, phong),
    moi = v === 'kem';
  const t = (n.trang ??= {}),
    o = (t[phong] ??= {});
  if (moi) o.vo = v;
  else delete o.vo;
  if (!Object.keys(o).length) delete t[phong];
  if (!Object.keys(t).length) delete n.trang;
  if (cu !== moi && phong === 'khach') doiBuc(n, moi ? BUC_CAO : -BUC_CAO);
}
/** Nâng hay hạ mọi thứ đang đứng trong vùng bục, kể cả đồ nhỏ đặt trên bàn; đồ treo và thảm thì không. */
export function doiBuc(n: Nha3, d: number) {
  for (const m of monKhach(n)) {
    const b = timDo3.get(m.id)?.be;
    if (b !== 'tuong' && b !== 'tran' && trongBuc(m.x, m.z)) m.y = Math.max(0, +(m.y + d).toFixed(4));
  }
}
const chepNoi = (n: Nha3, phong: string) => ({
  ...(n.vo[phong] ? { vo: { ...n.vo[phong] } } : {}),
  ...(n.trang?.[phong] ? { trang: { ...n.trang[phong] } } : {}),
});
/** Bày cả bộ: đồ đang có vào kho của phòng (vẫn trong bản lưu), món của bộ mới vào chỗ. Bày lại lần nữa thì các món về đúng chỗ trong hình. */
export function apKhachKem(n: Nha3, maMoi: () => number, B = BO_KHACH_KEM) {
  const p = B.phong,
    dangKem = laKem(n, p),
    R = monPhong(n, p),
    cat = layCat(n, p),
    C = (cat?.mon ?? []).filter((c) => !n.mon.some((r) => r.i === c.i)),
    truoc = dangKem && cat ? cat : { mon: R.map((m) => ({ ...m })), ...chepNoi(n, p) },
    coGoc = [...R, ...C].some((m) => m.id === 'goc-anh'),
    dung = new Set<number>(),
    moi: Mon3[] = [];
  for (const b of B.mon) {
    const l = timDo3.get(b.id);
    if (!l) continue;
    const cu = [...R, ...C].find((m) => !dung.has(m.i) && m.id === b.id && (b.giu || (m.kieu ?? 0) === (b.kieu ?? 0))),
      [x, z] = (coGoc && b.nhuong) || [b.x, b.z],
      cho = { x, y: b.y, z, a: b.a, co: b.co ?? 1 };
    if (cu) {
      dung.add(cu.i);
      moi.push({ ...cu, ...cho });
    } else if (b.id === 'may-hat' || !b.giu)
      moi.push({ i: maMoi(), id: b.id, ...cho, mau: b.mau ?? theoKieu(l, b.kieu).mau[0] ?? '#ffffff', ...(b.kieu ? { kieu: b.kieu } : {}), ...(B.tang ? { tang: 1 as const } : {}) });
  }
  // món khác của phòng: cất, không mất
  const daCo = new Set(truoc.mon.map((m) => m.i)),
    them = [...C, ...(dangKem ? R : [])].filter((m) => !dung.has(m.i) && !daCo.has(m.i));
  const trongR = new Set(R.map((m) => m.i));
  datCat(n, p, { ...truoc, mon: [...truoc.mon, ...them].slice(-240) });
  n.mon = [...n.mon.filter((m) => !trongR.has(m.i)), ...moi];
  const { tuong, san, ...khe } = B.khe;
  if (n.vo[p]) n.vo[p] = { tuong, san };
  if (!dangKem || !n.trang?.[p]) (n.trang ??= {})[p] = { ...(n.trang?.[p] ?? {}), ...khe };
  n.trang![p].vo = 'kem';
}
/** Đổi chỗ căn phòng đang bày với căn phòng đã cất: đồ, tường, sàn, vỏ. Món có ở cả hai bên chỉ đổi chỗ đứng. */
export function doiDoCat(n: Nha3, phong = 'khach') {
  const c = layCat(n, phong);
  if (!c) return;
  const R = monPhong(n, phong),
    trongR = new Map(R.map((m) => [m.i, m])),
    ngoai = n.mon.filter((m) => !trongR.has(m.i)),
    maNgoai = new Set(ngoai.map((m) => m.i));
  datCat(n, phong, { mon: R.map((m) => ({ ...m })), ...chepNoi(n, phong) });
  n.mon = [
    ...ngoai,
    ...c.mon
      .filter((m) => !maNgoai.has(m.i))
      .map((m) => {
        const q = trongR.get(m.i);
        return q ? { ...q, x: m.x, y: m.y, z: m.z, a: m.a, co: m.co } : m;
      }),
  ];
  if (c.vo) n.vo[phong] = { ...c.vo };
  const t = (n.trang ??= {});
  if (c.trang) t[phong] = { ...c.trang };
  else delete t[phong];
  if (!Object.keys(t).length) delete n.trang;
}
