// Bếp có góc ăn và phòng tắm kem gỗ sồi: chỗ đặt các món. Vỏ hai phòng ở `ba-chieu/vo-khach.ts` (`CAU_BEP`, `CAU_TAM`).
import type { Nha3 } from '../luu';
import { apKhachKem, BO_KHACH_KEM, laKem, type BoPhong } from './bo-khach-kem';
import { BO_NGU_KEM } from './bo-ngu-kem';
import { dangChon, luaDang } from './trang-tri';

const N = Math.PI / 2,
  D = Math.PI / 180,
  GO = '#efd8b6',
  GHE = '#f0e4d2',
  THAM = '#f4eadb',
  KHAN = '#f6eee1',
  KHE = { tuong: 'son', 'mau-tuong': 'kem', op: 'khong', san: 'go-sang', khung: 'soi', 'rem-mau': 'kem', 'mau-den': 'am', 'do-sang': 'sang', 'hat-tran': 'bat' };
export const BO_BEP_KEM: BoPhong = {
  ten: 'Bếp kem gỗ sồi',
  phong: 'bep',
  vo: 'kem',
  dai: ['#f7efe2', '#e6c39b', '#f0e4d2', '#d8b58a'],
  khe: KHE,
  mon: [
    { id: 'tham-det', kieu: 6, mau: THAM, x: -4.94, z: 0.32, a: 0, y: 0 },
    { id: 'tham-det', kieu: 7, mau: THAM, x: -6.86, z: -0.12, a: N, y: 0 },
    { id: 'ban-an', mau: GO, x: -4.94, z: 0.32, a: 0, y: 0.018 },
    { id: 'ghe-ban', kieu: 1, mau: GHE, x: -5.28, z: -0.32, a: 28 * D, y: 0.018 },
    { id: 'ghe-ban', kieu: 1, mau: GHE, x: -5.29, z: 0.95, a: 151 * D, y: 0.018 },
    { id: 'ghe-ban', kieu: 1, mau: GHE, x: -4.2, z: 0.37, a: -94 * D, y: 0.018 },
    { id: 'den-ban', mau: '#f7f0e4', x: -4.94, z: 0.32, a: 0, y: 2.71 },
    { id: 'khung-anh', kieu: 4, mau: GO, x: -3.545, z: 1.02, a: -N, y: 1.12 },
    { id: 'rem-xep', mau: '#f0e3cf', x: -5.53, z: 1.795, a: Math.PI, y: 1.94 },
    { id: 'cay-la', kieu: 3, mau: '#ffffff', x: -3.98, z: 1.42, a: 0, y: 0, co: 0.56 },
    { id: 'den-tuong', x: -3.545, z: 0.22, a: -N, y: 1.11, co: 0.8 },
  ],
};
export const BO_TAM_KEM: BoPhong = {
  ten: 'Phòng tắm kem gỗ sồi',
  phong: 'tam',
  tang: 1,
  vo: 'kem',
  dai: ['#f3e9da', '#e6c39b', '#fbf6ec', '#c9d8c6'],
  khe: { ...KHE, san: 'da', 'hat-tran': 'tat' },
  mon: [
    { id: 'tham-det', kieu: 8, mau: THAM, x: -1.3, z: -3.9, a: 0, y: 0 },
    { id: 'bon-tam', mau: '#fbf6ec', x: -1.0, z: -4.775, a: 0, y: 0 },
    { id: 'voi-bon', x: -0.5, z: -4.325, a: Math.PI, y: 0 },
    { id: 'tu-rua', mau: GO, x: -2.925, z: -3.95, a: N, y: 0 },
    { id: 'guong-tron', kieu: 5, x: -3.2, z: -3.95, a: N, y: 1.17 },
    { id: 'gia-khan', mau: KHAN, x: -2.36, z: -5.3, a: 0, y: 0.8 },
    { id: 'don-khan', mau: KHAN, x: -2.2, z: -4.68, a: 0, y: 0 },
    { id: 'cay-la', kieu: 6, mau: '#fbf6ec', x: 0.12, z: -4.76, a: 0, y: 0 },
    { id: 'cay-treo', kieu: 2, mau: GO, x: -3.03, z: -5.3, a: 0, y: 1.78 },
    { id: 'gio-len', kieu: 2, mau: '#e6d7bf', x: -2.93, z: -4.24, a: N, y: 0 },
    { id: 'den-tha', kieu: 1, x: -2.95, z: -4.44, a: N, y: 2.42 },
    { id: 'chau-nho', kieu: 3, x: -1.9, z: -5.225, a: 0, y: 1.075 },
    { id: 'nen-doi', x: -0.08, z: -5.225, a: 0, y: 1.075 },
  ],
};
/** Rèm của cửa sổ mặt nam ở góc đọc và phòng thay đồ, thêm ngày 2/1. */
const REM_DOC = [{ id: 'rem-xep', mau: '#f0e3cf', x: -6.41, z: 1.755, a: Math.PI, y: 1.98, co: 0.86 }],
  REM_THAY = [
    { id: 'rem-voan', kieu: 1, mau: '#ddbe9e', x: 3.92, z: 1.77, a: Math.PI, y: 0 },
    { id: 'rem-voan', kieu: 2, mau: '#fbf4e8', x: 6.38, z: 1.77, a: Math.PI, y: 0 },
    { id: 'rem-voan', kieu: 2, mau: '#fbf4e8', x: 8.1, z: 1.77, a: Math.PI, y: 0 },
  ];
export const BO_DOC_KEM: BoPhong = {
  ten: 'Góc đọc kem gỗ sồi',
  phong: 'doc',
  tang: 1,
  vo: 'kem',
  dai: ['#f7efe2', '#e6c39b', '#e4bfa6', '#d6be9b'],
  khe: KHE,
  mon: [
    { id: 'tham-det', kieu: 9, mau: THAM, x: -5.58, z: 0.22, a: 0, y: 0 },
    { id: 'goi-hoc', mau: '#e4bfa6', x: -7.419, z: 0.489, a: N, y: 0.606 },
    { id: 'ban-so', mau: GO, x: -3.864, z: 0.9, a: -N, y: 0 },
    { id: 'ghe-ban', kieu: 2, mau: GHE, x: -4.48, z: 0.96, a: 106 * D, y: 0 },
    { id: 'ke-treo', kieu: 4, mau: GO, x: -3.574, z: 0.915, a: -N, y: 1.52 },
    { id: 'bang-ghim', mau: '#d6be9b', x: -3.574, z: 0.98, a: -N, y: 0.93 },
    { id: 'ban-ben', kieu: 1, mau: GO, x: -6.1, z: -0.07, a: 0, y: 0.017 },
    { id: 'dem-ngoi', mau: GHE, x: -5.22, z: -0.18, a: 0, y: 0.017 },
    { id: 'den-ban', kieu: 1, x: -4.96, z: -2.2, a: 0, y: 2.42 },
    { id: 'khung-anh', kieu: 5, mau: GO, x: -6.22, z: -2.6, a: 0, y: 1.27 },
    { id: 'cay-la', kieu: 7, mau: '#ffffff', x: -6.54, z: -0.672, a: 0, y: 0 },
    { id: 'chau-nho', kieu: 4, mau: '#ffffff', x: -3.694, z: 0.2, a: -N, y: 1.968 },
    { id: 'den-nam', kieu: 4, mau: '#f6ebd8', x: -7.16, z: 1.65, a: 0, y: 0.62 },
    { id: 'den-tuong', x: -7.94, z: -1.72, a: N, y: 1.16 },
    ...REM_DOC,
  ],
};
export const BO_THAY_KEM: BoPhong = {
  ten: 'Phòng thay đồ kem gỗ sồi',
  phong: 'thay',
  tang: 1,
  vo: 'kem',
  dai: ['#f7efe2', '#e6c39b', '#f6ede0', '#cdb08c'],
  khe: KHE,
  mon: [
    { id: 'tham-det', kieu: 10, mau: THAM, x: 5.94, z: -0.4, a: 0, y: 0 },
    { id: 'ban-trang-diem', kieu: 4, mau: GO, x: 3.77, z: -1.62, a: N, y: 0 },
    { id: 'guong-tron', kieu: 6, x: 3.545, z: -1.62, a: N, y: 0.92 },
    { id: 'pouf-len', kieu: 6, mau: GHE, x: 4.24, z: -1.6, a: 0, y: 0 },
    { id: 'pouf-len', kieu: 7, mau: GHE, x: 6.06, z: 0.94, a: 186 * D, y: 0.013 },
    { id: 'pouf-len', kieu: 8, mau: '#cdb08c', x: 4.77, z: 1.4, a: 0, y: 0 },
    { id: 'rem-voan', kieu: 1, mau: '#ddbe9e', x: 3.96, z: -2.57, a: 0, y: 0 },
    { id: 'rem-voan', kieu: 2, mau: '#fbf4e8', x: 7.635, z: -2.57, a: 0, y: 0 },
    { id: 'cay-la', kieu: 8, mau: '#ffffff', x: 7.54, z: -2.28, a: 0, y: 0 },
    ...REM_THAY,
  ],
};
export const BO_HOA_KEM: BoPhong = {
  ten: 'Phòng hoa kem gỗ sồi',
  phong: 'hoa',
  vo: 'kem',
  dai: ['#f7efe2', '#e6c39b', '#f3eadc', '#e58f95'],
  khe: KHE,
  mon: [
    { id: 'tham-det', kieu: 11, mau: THAM, x: 6.06, z: -0.35, a: 0, y: 0 },
    { id: 'ghe-dai', mau: '#f3eadc', x: 6.1, z: 1.23, a: Math.PI, y: 0 },
    { id: 'tu-thap', kieu: 3, mau: GO, x: 8.125, z: -0.52, a: -N, y: 0 },
    { id: 'lo-day', x: 8.165, z: -0.52, a: -N, y: 0.5 },
    { id: 'cay-la', kieu: 9, mau: '#f8f0e2', x: 3.99, z: -1.965, a: 0, y: 0 },
    { id: 'ban-ben', kieu: 2, mau: GO, x: 7.17, z: 0.75, a: 0, y: 0 },
    { id: 'guong-tron', kieu: 7, mau: GO, x: 3.545, z: -0.02, a: N, y: 1.17 },
    { id: 'rem-voan', kieu: 3, mau: '#fbf4e8', x: 4.62, z: 1.69, a: Math.PI, y: 0 },
    { id: 'rem-voan', kieu: 3, mau: '#fbf4e8', x: 7.26, z: 1.69, a: Math.PI, y: 0 },
    { id: 'den-nam', kieu: 3, x: 4.22, z: -1.6, a: 0, y: 0.24 },
    { id: 'cay-la', kieu: 4, mau: '#ffffff', x: 3.86, z: -0.66, a: 0, y: 0 },
  ],
};
/** Vật cản của vỏ góc đọc: giường hốc cùng bậc và tủ thấp, tháp kệ sáng. */
export const VAT_DOC = [
  { x: -7.26, z: 0.645, w: 1.36, d: 2.31, a: 0 },
  { x: -7.405, z: -0.68, w: 1.08, d: 0.3, a: 0 },
];
/** Lớp ốp gỗ sau bàn sổ và quanh cửa sổ tây. */
export const dayOpDoc = (n: Nha3, x: number, z: number) => (laKem(n, 'doc') && x < -3.4 && ((x > -3.8 && z > 0.06) || (x < -7.7 && z > -0.55)) ? 0.034 : 0);
/** Mọi bộ bày cả phòng kiểu kem gỗ sồi. */
export const BO_KEM: BoPhong[] = [BO_KHACH_KEM, BO_NGU_KEM, BO_BEP_KEM, BO_TAM_KEM, BO_DOC_KEM, BO_THAY_KEM, BO_HOA_KEM];
export const boKem = (phong: string) => BO_KEM.find((b) => b.phong === phong);
/** Vật cản của vỏ phòng tắm: bệ dưới cửa sổ, viền kính buồng tắm đứng, ghế con. */
export const VAT_TAM = [
  { x: -0.7, z: -5.22, w: 2.6, d: 0.16, a: 0 },
  { x: 0.105, z: -4.28, w: 0.95, d: 0.04, a: 0 },
  { x: 0.3, z: -3.99, w: 0, d: 0, a: 0, r: 0.15 },
];
const SAN_TAM: Record<string, string> = { da: '#f0e4d1', 'go-sang': '#e9cda4', go: '#dcae7e', 'go-dam': '#b18a6a', 'xuong-ca': '#e4c8a0' };
/** Màu tường gạch và sàn đá của phòng tắm theo lựa chọn trong bảng trang trí. */
export const mauTam = (n: Nha3): Record<string, string> => {
  const t = dangChon(n, 'tam', 'mau-tuong');
  return { tuong_kem_mau_nuong: t === 'kem' ? '#f3e9da' : luaDang(n, 'tam', 'mau-tuong')!.mau!, san_da_mau_nuong: SAN_TAM[n.vo.tam?.san ?? 'da'] ?? SAN_TAM.da };
};
/** Món còn đứng ở chỗ trong hình: quầng sáng của nó chỉ hiện khi đó. */
export const conCho = (n: Nha3, id: string, phong = 'ngu') => {
  const B = boKem(phong)!,
    b = B.mon.find((q) => q.id === id)!;
  return n.mon.some((m) => (m.tang ?? 0) === (B.tang ?? 0) && m.id === id && (m.kieu ?? 0) === (b.kieu ?? 0) && Math.hypot(m.x - b.x, m.z - b.z) < 0.06);
};
const maMoi = (n: Nha3) => {
  let i = Math.max(5000, ...[n.mon, n.cat?.mon ?? [], ...Object.values(n.catPhong ?? {}).map((c) => c.mon)].flat().map((m) => m.i));
  return () => ++i;
};
/** Bản lưu đã bày góc đọc hay phòng thay đồ kem từ trước: treo thêm rèm mặt nam một lần, người chơi gỡ đi thì thôi. */
function themRemNam(n: Nha3) {
  if (n.remNam) return;
  n.remNam = 1;
  const ma = maMoi(n);
  for (const [p, ds] of [
    ['doc', REM_DOC],
    ['thay', REM_THAY],
  ] as const)
    if (laKem(n, p)) for (const b of ds) n.mon.push({ i: ma(), co: 1, tang: 1, ...b });
}
/** Phòng tắm mới xây xong: bản lưu nào chưa có thì bày sẵn đồ một lần, người chơi dọn đi thì thôi. */
export function themDoTam(n: Nha3): Nha3 {
  themRemNam(n);
  if (n.tam) return n;
  n.tam = 1;
  if (!laKem(n, 'tam')) {
    const giu = n.mon.filter((m) => m.tang && m.z < -2.75);
    n.mon = n.mon.filter((m) => !giu.includes(m));
    apKhachKem(n, maMoi(n), BO_TAM_KEM);
    if (n.catPhong) {
      delete n.catPhong.tam;
      if (!Object.keys(n.catPhong).length) delete n.catPhong;
    }
    n.mon.push(...giu);
  }
  return n;
}
/** Cách bày của người mới vào lần đầu: cả nhà kiểu kem gỗ sồi, căn phòng kiểu cũ đã cất sẵn để đổi lại được. */
export function bayKem(n: Nha3): Nha3 {
  // chậu cây của phòng ngủ cũ đã dời sang phòng tắm nhường lối cửa: bộ mới có cây riêng
  n.mon = n.mon.filter((m) => !(m.id === 'cay-la' && !m.kieu && m.tang && m.z < -2.75));
  for (const b of BO_KEM) if (!laKem(n, b.phong)) apKhachKem(n, maMoi(n), b);
  return n;
}
