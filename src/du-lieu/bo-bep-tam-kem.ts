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
/** Mọi bộ bày cả phòng kiểu kem gỗ sồi. */
export const BO_KEM: BoPhong[] = [BO_KHACH_KEM, BO_NGU_KEM, BO_BEP_KEM, BO_TAM_KEM];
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
/** Phòng tắm mới xây xong: bản lưu nào chưa có thì bày sẵn đồ một lần, người chơi dọn đi thì thôi. */
export function themDoTam(n: Nha3): Nha3 {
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
