// Phòng khách kem gỗ sồi: chỗ đặt 15 món, bục cao 14 cm, và cách bày hay cất cả bộ trong một bước.
// Vỏ phòng (ốp gỗ, bục, trần) do `ba-chieu/vo-khach.ts` dựng; ở đây chỉ ghi lựa chọn vào nha3.trang.khach.vo.
import type { Mon3, Nha3 } from '../luu';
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
export const laKhachKem = (n: Nha3) => n.trang?.khach?.vo === 'kem';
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
}
const N = Math.PI / 2,
  VAI = '#f3eadb',
  GO = '#efd8b6';
export const BO_KHACH_KEM: { ten: string; phong: 'khach'; vo: 'kem'; dai: string[]; khe: Record<string, string>; mon: MonBo[] } = {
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
export const monKhach = (n: Nha3) => n.mon.filter((m) => !m.tang && (phongTai(m.x, m.z, 0)?.id ?? 'khach') === 'khach');
/** Bộ này đang bày: vỏ kem và đủ các món chính. */
export const dangKhachKem = (n: Nha3) => laKhachKem(n) && BO_KHACH_KEM.mon.every((b) => b.giu || n.mon.some((m) => !m.tang && m.id === b.id && (m.kieu ?? 0) === (b.kieu ?? 0)));

/** Ghi kiểu vỏ phòng khách; đồ trên bục được nâng lên hay hạ xuống theo. */
export function datVoKhach(n: Nha3, v: string) {
  const cu = laKhachKem(n),
    moi = v === 'kem';
  const t = (n.trang ??= {}),
    o = (t.khach ??= {});
  if (moi) o.vo = v;
  else delete o.vo;
  if (!Object.keys(o).length) delete t.khach;
  if (!Object.keys(t).length) delete n.trang;
  if (cu !== moi) doiBuc(n, moi ? BUC_CAO : -BUC_CAO);
}
/** Nâng hay hạ mọi thứ đang đứng trong vùng bục, kể cả đồ nhỏ đặt trên bàn; đồ treo và thảm thì không. */
export function doiBuc(n: Nha3, d: number) {
  for (const m of monKhach(n)) {
    const b = timDo3.get(m.id)?.be;
    if (b !== 'tuong' && b !== 'tran' && trongBuc(m.x, m.z)) m.y = Math.max(0, +(m.y + d).toFixed(4));
  }
}
const chepNoi = (n: Nha3) => ({
  ...(n.vo.khach ? { vo: { ...n.vo.khach } } : {}),
  ...(n.trang?.khach ? { trang: { ...n.trang.khach } } : {}),
});
/** Bày cả bộ: đồ đang có vào `n.cat` (vẫn trong bản lưu), món của bộ mới vào chỗ. Bày lại lần nữa thì các món về đúng chỗ trong hình. */
export function apKhachKem(n: Nha3, maMoi: () => number) {
  const dangKem = laKhachKem(n),
    R = monKhach(n),
    C = (n.cat?.mon ?? []).filter((c) => !R.some((r) => r.i === c.i)),
    truoc = dangKem && n.cat ? n.cat : { mon: R.map((m) => ({ ...m })), ...chepNoi(n) },
    dung = new Set<number>(),
    moi: Mon3[] = [];
  for (const b of BO_KHACH_KEM.mon) {
    const l = timDo3.get(b.id);
    if (!l) continue;
    const cu = [...R, ...C].find((m) => !dung.has(m.i) && m.id === b.id && (b.giu || (m.kieu ?? 0) === (b.kieu ?? 0))),
      cho = { x: b.x, y: b.y, z: b.z, a: b.a, co: 1 };
    if (cu) {
      dung.add(cu.i);
      moi.push({ ...cu, ...cho });
    } else if (b.id === 'may-hat' || !b.giu)
      moi.push({ i: maMoi(), id: b.id, ...cho, mau: b.mau ?? theoKieu(l, b.kieu).mau[0] ?? '#ffffff', ...(b.kieu ? { kieu: b.kieu } : {}) });
  }
  // món khác của phòng: cất, không mất
  const daCo = new Set(truoc.mon.map((m) => m.i)),
    them = [...C, ...(dangKem ? R : [])].filter((m) => !dung.has(m.i) && !daCo.has(m.i));
  const trongR = new Set(R.map((m) => m.i));
  n.cat = { ...truoc, mon: [...truoc.mon, ...them].slice(-240) };
  n.mon = [...n.mon.filter((m) => !trongR.has(m.i)), ...moi];
  const { tuong, san, ...khe } = BO_KHACH_KEM.khe;
  if (n.vo.khach) n.vo.khach = { tuong, san };
  if (!dangKem || !n.trang?.khach) (n.trang ??= {}).khach = { ...(n.trang?.khach ?? {}), ...khe };
  n.trang!.khach.vo = 'kem';
}
/** Đổi chỗ căn phòng đang bày với căn phòng đã cất: đồ, tường, sàn, vỏ. Món có ở cả hai bên chỉ đổi chỗ đứng. */
export function doiDoCat(n: Nha3) {
  const c = n.cat;
  if (!c) return;
  const R = monKhach(n),
    trongR = new Map(R.map((m) => [m.i, m])),
    ngoai = n.mon.filter((m) => !trongR.has(m.i)),
    maNgoai = new Set(ngoai.map((m) => m.i));
  n.cat = { mon: R.map((m) => ({ ...m })), ...chepNoi(n) };
  n.mon = [
    ...ngoai,
    ...c.mon
      .filter((m) => !maNgoai.has(m.i))
      .map((m) => {
        const q = trongR.get(m.i);
        return q ? { ...q, x: m.x, y: m.y, z: m.z, a: m.a, co: m.co } : m;
      }),
  ];
  if (c.vo) n.vo.khach = { ...c.vo };
  const t = (n.trang ??= {});
  if (c.trang) t.khach = { ...c.trang };
  else delete t.khach;
  if (!Object.keys(t).length) delete n.trang;
}
