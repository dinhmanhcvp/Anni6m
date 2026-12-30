import { boHoa3 } from './phong-hoa';
// Các phần của váy cưới. id là tên lưới trong mo-hinh/vay-cuoi.glb; rỗng là không dùng phần đó.
export type PhanCuoi = 'than' | 'chan' | 'tay' | 'khan' | 'hoa';
export const THAN_CUOI = [
  { id: 'cuoi_than_ren', ten: 'Quây ren' },
  { id: 'cuoi_than_v', ten: 'Cổ chữ V' },
  { id: 'cuoi_than_day', ten: 'Hai dây satin' },
];
export const CHAN_CUOI = [
  { id: 'cuoi_chan_xoe', ten: 'Xoè ba tầng' },
  { id: 'cuoi_chan_suong', ten: 'Suông có đuôi' },
  { id: 'cuoi_chan_ngan', ten: 'Xoè ngắn' },
];
export const TAY_CUOI = [
  { id: '', ten: 'Không tay' },
  { id: 'cuoi_tay_voan', ten: 'Trễ vai voan' },
  { id: 'cuoi_tay_ren', ten: 'Dài ren' },
];
export const KHAN_CUOI = [
  { id: '', ten: 'Không khăn' },
  { id: 'cuoi_luoc_ngoc', ten: 'Lược ngọc' },
  { id: 'cuoi_khan_ngan', ten: 'Khăn ngắn' },
  { id: 'cuoi_khan_dai', ten: 'Khăn dài đính ngọc' },
];
/** Hoa cầm tay: mã bó trong phòng hoa. */
export const HOA_CUOI = [{ id: '', ten: 'Không hoa' }, ...boHoa3.map((b) => ({ id: b.ma, ten: b.ten }))];
/** Dáng bục trưng váy; tên nút trong mo-hinh/do/phong_thay_do.glb. */
export const BUC_CUOI = [
  { id: '', ten: 'Bục tròn' },
  { id: 'buc_hoa', ten: 'Cánh hoa' },
  { id: 'buc_tim', ten: 'Trái tim' },
];
export const MAU_CUOI = ['#ffffff', '#fff3df', '#ffe3dc', '#f3e7f4', '#e6eef6'];
