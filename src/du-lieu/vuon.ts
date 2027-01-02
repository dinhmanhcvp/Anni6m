export interface LoaiHoa {
  id: string;
  ten: string;
  mau: string[];
  co: number;
  /** Bản 2D chưa có hình riêng thì mượn hình loài này. */ thay?: string;
}
export const loaiHoa: LoaiHoa[] = [
  { id: 'cuc-hoa-mi', ten: 'Cúc hoạ mi', mau: ['#ffffff', '#fbe3a8', '#f7cfd2'], co: 1 },
  { id: 'tulip', ten: 'Tulip', mau: ['#ea958f', '#f7cf83', '#cfaedd', '#fff3e6'], co: 1.05 },
  { id: 'oai-huong', ten: 'Oải hương', mau: ['#b59ad2', '#9fa9dc', '#e2aecb'], co: 1.05 },
  { id: 'huong-duong', ten: 'Hướng dương', mau: ['#f7c95d', '#f0a860', '#fbe08e'], co: 1.4 },
  { id: 'cam-tu-cau', ten: 'Cẩm tú cầu', mau: ['#abc1ea', '#c9b2e4', '#f2b6c6', '#d2e3c0'], co: 1.2 },
  { id: 'pang-xe', ten: 'Păng xê', mau: ['#c8a0d8', '#f4cd72', '#f0a9a0', '#9db3e0'], co: 0.85 },
  { id: 'thuoc-duoc', ten: 'Thược dược', mau: ['#e27d86', '#f3b48a', '#d9a3d6', '#fdeee0', '#c4576a'], co: 1.2 },
];
/** Sáu hoa hiếm: mở kỷ niệm thứ mấy thì có hạt thứ ấy. Mỗi loài chỉ một khóm trong luống. Màu là màu quầng sáng. */
export const hoaHiem: LoaiHoa[] = [
  { id: 'sao-dem', ten: 'Sao đêm', mau: ['#8fb4ff'], co: 1.3, thay: 'cuc-hoa-mi' },
  { id: 'trang-non', ten: 'Trăng non', mau: ['#ffeebc'], co: 1.3, thay: 'tulip' },
  { id: 'den-long', ten: 'Đèn lồng', mau: ['#ffb26a'], co: 1.3, thay: 'tulip' },
  { id: 'tim-ru', ten: 'Tim rủ', mau: ['#ff8fa8'], co: 1.3, thay: 'tulip' },
  { id: 'lan-buom', ten: 'Lan bướm', mau: ['#c79bff'], co: 1.3, thay: 'pang-xe' },
  { id: 'sen-pha-le', ten: 'Sen pha lê', mau: ['#9ff0ea'], co: 1.3, thay: 'thuoc-duoc' },
];
export const timHoa = new Map([...loaiHoa, ...hoaHiem].map((h) => [h.id, h]));
export const PHUT_TU_LON = 8; // không tưới thì mỗi chặng tự lớn sau chừng này phút, kể cả khi đã tắt game
