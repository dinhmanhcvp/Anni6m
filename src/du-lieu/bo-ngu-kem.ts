// Phòng ngủ kem gỗ sồi: chỗ đặt các món. Cách bày, cất, đổi lại dùng chung với phòng khách (`bo-khach-kem.ts`); vỏ phòng do `ba-chieu/vo-khach.ts` dựng theo `CAU_NGU`.
import type { Nha3 } from '../luu';
import { laKem, type BoPhong } from './bo-khach-kem';

const N = Math.PI / 2,
  D = Math.PI / 180,
  VAI = '#f0e4d2',
  GO = '#efd8b6',
  THAM = '#f4eadb',
  REM = '#fbf4e8';
/** Vách ốp gỗ đầu giường dày 16 cm trước tường bắc. */
export const VACH_NGU = { x: -0.1, z: -2.52, w: 2.82, d: 0.16, a: 0 };
export const laNguKem = (n: Nha3) => laKem(n, 'ngu');
/** Lớp ốp dày thêm trước tường, để đồ treo không chìm vào sau gỗ. */
export const dayOpNgu = (n: Nha3, x: number, z: number) => {
  if (!laNguKem(n)) return 0;
  if (z < -2.4 && Math.abs(x) < 3) return x > -1.55 && x < 1.35 ? 0.16 : 0;
  return x > 3 && z < -0.8 ? 0.034 : 0;
};
/** Món còn đứng ở chỗ trong hình: quầng sáng dưới chân chỉ hiện khi đó. */
export const conCho = (n: Nha3, id: string) => {
  const b = BO_NGU_KEM.mon.find((q) => q.id === id)!;
  return n.mon.some((m) => m.tang && m.id === id && m.kieu === b.kieu && Math.hypot(m.x - b.x, m.z - b.z) < 0.06);
};
export const BO_NGU_KEM: BoPhong = {
  ten: 'Phòng ngủ kem gỗ sồi',
  phong: 'ngu',
  tang: 1,
  vo: 'kem',
  dai: ['#f7efe2', '#e6c39b', '#f6eedf', '#d99a72'],
  khe: { tuong: 'son', 'mau-tuong': 'kem', op: 'khong', san: 'go-sang', khung: 'soi', 'rem-mau': 'kem', 'mau-den': 'am', 'do-sang': 'sang', 'hat-tran': 'bat' },
  mon: [
    { id: 'tham-det', kieu: 4, mau: THAM, x: -0.275, z: -0.375, a: 0, y: 0 },
    { id: 'tham-det', kieu: 5, mau: THAM, x: 2.1, z: 1.42, a: 0, y: 0 },
    { id: 'giuong', kieu: 3, mau: '#f6eedf', x: -0.1, z: -1.35, a: 0, y: 0 },
    { id: 'tu-dau-giuong', kieu: 3, mau: GO, x: -1.28, z: -2.235, a: 0, y: 0 },
    { id: 'tu-dau-giuong', kieu: 3, mau: GO, x: 1.08, z: -2.235, a: 0, y: 0 },
    { id: 'ban-trang-diem', kieu: 3, mau: GO, x: 2.9, z: -1.78, a: -N, y: 0 },
    { id: 'ke-treo', kieu: 3, mau: GO, x: 3.166, z: -2.19, a: -N, y: 1.26 },
    { id: 'guong-tron', kieu: 4, x: 3.166, z: -1.4, a: -N, y: 1.03 },
    { id: 'ghe-ban', mau: VAI, x: 2.34, z: -1.56, a: N, y: 0 },
    { id: 'pouf-len', kieu: 5, mau: VAI, x: -0.1, z: 0.06, a: 0, y: 0.018 },
    { id: 'den-cay', kieu: 3, mau: '#f6ebd8', x: 3.0, z: 1.92, a: -138 * D, y: 0 },
    { id: 'den-tha', x: 1.13, z: -2.27, a: 0, y: 2.42 },
    { id: 'guong-dung', kieu: 3, mau: GO, x: -3.16, z: 1.25, a: N, y: 0, nhuong: [-3.16, 0.47] },
    { id: 'khung-anh', kieu: 3, mau: GO, x: 3.195, z: 1.38, a: -N, y: 1.11 },
    { id: 'cay-la', kieu: 5, mau: '#ffffff', x: 1.72, z: -2.13, a: 0, y: 0 },
    { id: 'gio-len', kieu: 1, mau: '#d3b48a', x: -2.93, z: 0.42, a: 30 * D, y: 0, nhuong: [-2.92, -1.42] },
    { id: 'dep-bong', kieu: 1, x: -1.44, z: -1.0, a: Math.PI, y: 0.018 },
    { id: 'chong-sach', kieu: 2, x: 1.08, z: -2.24, a: 0, y: 0.54 },
    // mượn của phòng khách
    { id: 'ghe-may-trung', kieu: 2, mau: VAI, x: 2.16, z: 1.34, a: -46 * D, y: 0.018 },
    { id: 'ban-ben', mau: GO, x: 1.5, z: 1.78, a: 0, y: 0.018 },
    { id: 'pouf-len', kieu: 3, mau: '#efe3d0', x: -2.45, z: 1.95, a: 0, y: 0, nhuong: [-1.72, 1.02] },
    { id: 'cay-la', kieu: 4, mau: '#ffffff', x: -2.84, z: -2.22, a: 0, y: 0 },
    { id: 'den-nam', kieu: 3, x: -1.33, z: -2.26, a: 0, y: 0.54 },
    { id: 'den-tuong', x: -3.19, z: -1.62, a: N, y: 1.11 },
    { id: 'rem-voan', mau: REM, x: -2.24, z: 2.4, a: Math.PI, y: 0, nhuong: [-2.52, 2.4] },
    { id: 'rem-voan', mau: REM, x: -1.4, z: 2.36, a: Math.PI, y: 0, nhuong: [-2.5, 2.36] },
    { id: 'rem-voan', mau: REM, x: 1.4, z: 2.36, a: Math.PI, y: 0 },
    { id: 'rem-voan', mau: REM, x: 2.24, z: 2.4, a: Math.PI, y: 0 },
    // góc chụp ảnh: chỗ cũ nay là bàn trang điểm nên dời sang tường tây, gương vòm nhích lên cạnh cửa
    { id: 'goc-anh', x: -2.67, z: 1.76, a: N, y: 0, giu: 1 },
  ],
};
