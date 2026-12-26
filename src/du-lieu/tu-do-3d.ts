// Tủ đồ của bản 3D. Mỗi món trỏ tới tên lưới trong mo-hinh/nhan-vat.glb.
// Thêm món mới: thêm lưới vào file .glb rồi thêm một dòng ở đây.
export type NhomMac3 = 'vay' | 'khoac' | 'toc' | 'giay' | 'phu-kien';
/** sac: đổi sắc của ảnh vải; nhan: nhân màu lên; thay: thay hẳn màu. */
export interface DoiMau { vat: string; kieu: 'sac' | 'nhan' | 'thay'; sang?: number }
export interface MonMac3 { id: string; ten: string; nhom: NhomMac3; luoi: string[]; mau: string[]; doi?: DoiMau[] }
const trang = ['#ffffff', '#ffdcd6', '#dfeeda', '#d6e6f2', '#fff0c4', '#e6daf2'];
export const boDo3: MonMac3[] = [
  { id: 'vay-hoa-nhi', ten: 'Váy hoa nhí', nhom: 'vay', luoi: ['vay_hoa_nhi'], mau: ['#d8606c', '#e58f7e', '#6f9a78', '#5f86b0', '#8d74b4', '#c9924a'], doi: [{ vat: 'vai_hoa_nhi', kieu: 'sac' }, { vat: 'vay_hoa_nhi_no', kieu: 'thay', sang: .8 }] },
  { id: 'vay-trang', ten: 'Váy tay phồng', nhom: 'vay', luoi: ['vay_trang'], mau: trang, doi: [{ vat: 'ren_lot', kieu: 'nhan' }] },
  { id: 'vay-cham-bi', ten: 'Váy chấm bi', nhom: 'vay', luoi: ['vay_cham_bi'], mau: [] },
  { id: 'ao-dai', ten: 'Áo dài', nhom: 'vay', luoi: ['ao_dai'], mau: trang, doi: [{ vat: 'vai_ao_dai', kieu: 'nhan' }] },
  { id: 'ao-len', ten: 'Áo len', nhom: 'khoac', luoi: ['ao_len'], mau: ['#ffffff', '#f3b8b0', '#bcd3ae', '#a9c3da', '#f3dc9c', '#b08a72'], doi: [{ vat: 'ao_len', kieu: 'nhan' }, { vat: 'ao_len_vien', kieu: 'nhan' }] },
  { id: 'ao-long', ten: 'Áo khoác lông', nhom: 'khoac', luoi: ['ao_long'], mau: ['#ffffff', '#f6cfc6', '#d5dfd0', '#c9d6e4', '#cfb29a'], doi: [{ vat: 'ao_long', kieu: 'nhan' }] },
  { id: 'toc-dai', ten: 'Tóc dài', nhom: 'toc', luoi: ['toc_dai'], mau: [], doi: [{ vat: 'toc', kieu: 'thay' }] },
  // chờ làm lại theo dáng đầu mới: { id: 'toc-buoc-cao', ten: 'Buộc cao', nhom: 'toc', luoi: ['toc_buoc_cao'], mau: [], doi: [{ vat: 'toc', kieu: 'thay' }] },
  // chờ làm lại theo dáng đầu mới: { id: 'toc-tet', ten: 'Tết hai bên', nhom: 'toc', luoi: ['toc_tet'], mau: [], doi: [{ vat: 'toc', kieu: 'thay' }] },
  { id: 'giay-bup-be', ten: 'Giày búp bê', nhom: 'giay', luoi: ['giay_bup_be'], mau: ['#8f3345', '#3a2c2c', '#f1e3d3', '#d98f94', '#7a5740'], doi: [{ vat: 'giay_bup_be_mui', kieu: 'thay' }] },
  { id: 'giay-sneaker', ten: 'Sneaker', nhom: 'giay', luoi: ['giay_sneaker'], mau: ['#fff6ea', '#f3c1ba', '#b7cbdc', '#b9cfae', '#f2dca0'], doi: [{ vat: 'giay_sneaker_mui', kieu: 'thay' }] },
  { id: 'kep-hoa', ten: 'Kẹp hoa', nhom: 'phu-kien', luoi: ['kep_hoa'], mau: [] },
  { id: 'day-chuyen', ten: 'Dây chuyền', nhom: 'phu-kien', luoi: ['day_chuyen'], mau: [] },
  { id: 'vong-tay', ten: 'Vòng tay', nhom: 'phu-kien', luoi: ['vong_tay'], mau: [] },
];
export const mauToc3 = ['#c4764f', '#a8593e', '#8a5a44', '#e0a071', '#c98079', '#6f5a52'];
export const mauDa3 = ['#ffffff', '#fff0e4', '#f6dcc6', '#e6bd9c', '#c99a78'];
export const nhom3: [NhomMac3 | 'da' | 'bo', string][] = [['vay', 'Váy'], ['khoac', 'Khoác'], ['toc', 'Tóc'], ['giay', 'Giày'], ['phu-kien', 'Phụ kiện'], ['da', 'Da'], ['bo', 'Bộ đã lưu']];
