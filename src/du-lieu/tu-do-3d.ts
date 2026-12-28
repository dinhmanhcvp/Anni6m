// Tủ đồ của bản 3D. Mỗi món trỏ tới tên lưới trong mo-hinh/nhan-vat.glb, món có `them` thì trong mo-hinh/tu-do-them.glb.
// Thêm món mới: thêm lưới vào file .glb rồi thêm một dòng ở đây.
export type NhomMac3 = 'vay' | 'khoac' | 'toc' | 'giay' | 'phu-kien';
/** sac: đổi sắc của ảnh vải; nhan: nhân màu lên; thay: thay hẳn màu. */
export interface DoiMau { vat: string; kieu: 'sac' | 'nhan' | 'thay'; sang?: number }
export interface MonMac3 { id: string; ten: string; nhom: NhomMac3; luoi: string[]; mau: string[]; doi?: DoiMau[]; /** Nằm ở tệp quần áo thêm, nạp sau khi vào game. */ them?: boolean }
const trang = ['#ffffff', '#ffdcd6', '#dfeeda', '#d6e6f2', '#fff0c4', '#e6daf2'];
export const boDo3: MonMac3[] = [
  { id: 'vay-hoa-nhi', ten: 'Váy hoa nhí', nhom: 'vay', luoi: ['vay_hoa_nhi'], mau: ['#d8606c', '#e58f7e', '#6f9a78', '#5f86b0', '#8d74b4', '#c9924a'], doi: [{ vat: 'vai_hoa_nhi', kieu: 'sac' }, { vat: 'vay_hoa_nhi_no', kieu: 'thay', sang: .8 }] },
  { id: 'vay-trang', ten: 'Váy tay phồng', nhom: 'vay', luoi: ['vay_trang'], mau: trang, doi: [{ vat: 'ren_lot', kieu: 'nhan' }] },
  { id: 'vay-cham-bi', ten: 'Váy chấm bi', nhom: 'vay', luoi: ['vay_cham_bi'], mau: [] },
  { id: 'ao-dai', ten: 'Áo dài', nhom: 'vay', luoi: ['ao_dai'], mau: trang, doi: [{ vat: 'vai_ao_dai', kieu: 'nhan' }] },
  { id: 'vay-den-beo', ten: 'Váy đen bèo nhún', nhom: 'vay', luoi: ['vay_den_beo'], mau: [], them: true },
  { id: 'dam-den-dai', ten: 'Đầm đen dài', nhom: 'vay', luoi: ['dam_den_dai'], mau: [], them: true },
  { id: 'vay-nhung', ten: 'Váy nhung đen', nhom: 'vay', luoi: ['vay_nhung'], mau: [], them: true },
  { id: 'vay-voan', ten: 'Hai dây, váy voan', nhom: 'vay', luoi: ['vay_voan'], mau: [], them: true },
  { id: 'ao-cai-no', ten: 'Áo đen cài nơ', nhom: 'vay', luoi: ['ao_cai_no'], mau: [], them: true },
  { id: 'ao-ren-trang', ten: 'Áo ren trắng', nhom: 'vay', luoi: ['ao_ren_trang'], mau: [], them: true },
  { id: 'ao-vang', ten: 'Áo vàng, quần short', nhom: 'vay', luoi: ['ao_vang'], mau: [], them: true },
  { id: 'ao-nau', ten: 'Áo nâu, váy đen', nhom: 'vay', luoi: ['ao_nau'], mau: [], them: true },
  { id: 'ao-tap-de', ten: 'Áo đen, tạp dề be', nhom: 'vay', luoi: ['ao_tap_de'], mau: [], them: true },
  { id: 'vay-den-v', ten: 'Váy đen cổ V', nhom: 'vay', luoi: ['vay_den_v'], mau: [], them: true },
  { id: 'ao-be-vai', ten: 'Trễ vai, váy trắng', nhom: 'vay', luoi: ['ao_be_vai'], mau: [], them: true },
  { id: 'vay-trang-phong', ten: 'Váy trắng phồng', nhom: 'vay', luoi: ['vay_trang_phong'], mau: [], them: true },
  { id: 'vay-cham-nho', ten: 'Chấm bi dây bèo', nhom: 'vay', luoi: ['vay_cham_nho'], mau: [], them: true },
  { id: 'khoac-len-trang', ten: 'Cardigan trắng', nhom: 'khoac', luoi: ['khoac_len_trang'], mau: [], them: true },
  { id: 'khoac-voan', ten: 'Khoác voan trắng', nhom: 'khoac', luoi: ['khoac_voan'], mau: [], them: true },
  { id: 'khoac-ren-den', ten: 'Cardigan ren đen', nhom: 'khoac', luoi: ['khoac_ren_den'], mau: [], them: true },
  { id: 'ao-len', ten: 'Áo len', nhom: 'khoac', luoi: ['ao_len'], mau: ['#ffffff', '#f3b8b0', '#bcd3ae', '#a9c3da', '#f3dc9c', '#b08a72'], doi: [{ vat: 'ao_len', kieu: 'nhan' }, { vat: 'ao_len_vien', kieu: 'nhan' }] },
  { id: 'ao-long', ten: 'Áo khoác lông', nhom: 'khoac', luoi: ['ao_long'], mau: ['#ffffff', '#f6cfc6', '#d5dfd0', '#c9d6e4', '#cfb29a'], doi: [{ vat: 'ao_long', kieu: 'nhan' }] },
  { id: 'toc-dai', ten: 'Tóc dài', nhom: 'toc', luoi: ['toc_dai'], mau: [], doi: [{ vat: 'toc', kieu: 'thay' }] },
  // chờ làm lại theo dáng đầu mới: { id: 'toc-buoc-cao', ten: 'Buộc cao', nhom: 'toc', luoi: ['toc_buoc_cao'], mau: [], doi: [{ vat: 'toc', kieu: 'thay' }] },
  // chờ làm lại theo dáng đầu mới: { id: 'toc-tet', ten: 'Tết hai bên', nhom: 'toc', luoi: ['toc_tet'], mau: [], doi: [{ vat: 'toc', kieu: 'thay' }] },
  { id: 'giay-bup-be', ten: 'Giày búp bê', nhom: 'giay', luoi: ['giay_bup_be'], mau: ['#8f3345', '#3a2c2c', '#f1e3d3', '#d98f94', '#7a5740'], doi: [{ vat: 'giay_bup_be_mui', kieu: 'thay' }, { vat: 'giay_bup_be_de', kieu: 'thay', sang: .5 }] },
  { id: 'giay-sneaker', ten: 'Sneaker', nhom: 'giay', luoi: ['giay_sneaker'], mau: ['#fff6ea', '#f3c1ba', '#b7cbdc', '#b9cfae', '#f2dca0'], doi: [{ vat: 'giay_sneaker_mui', kieu: 'thay' }] },
  { id: 'kep-hoa', ten: 'Kẹp hoa', nhom: 'phu-kien', luoi: ['kep_hoa'], mau: [] },
  { id: 'no-toc', ten: 'Nơ trắng', nhom: 'phu-kien', luoi: ['no_toc'], mau: [], them: true },
  { id: 'tui-xam', ten: 'Túi xám đeo chéo', nhom: 'phu-kien', luoi: ['tui_xam'], mau: [], them: true },
  { id: 'day-chuyen', ten: 'Dây chuyền', nhom: 'phu-kien', luoi: ['day_chuyen'], mau: [] },
  { id: 'vong-tay', ten: 'Vòng tay', nhom: 'phu-kien', luoi: ['vong_tay'], mau: [] },
];
export const mauToc3 = ['#c4764f', '#a8593e', '#8a5a44', '#e0a071', '#c98079', '#6f5a52'];
export const mauDa3 = ['#ffffff', '#fff0e4', '#f6dcc6', '#e6bd9c', '#c99a78'];
export const nhom3: [NhomMac3 | 'da' | 'bo', string][] = [['vay', 'Váy'], ['khoac', 'Khoác'], ['toc', 'Tóc'], ['giay', 'Giày'], ['phu-kien', 'Phụ kiện'], ['da', 'Da'], ['bo', 'Bộ đã lưu']];
