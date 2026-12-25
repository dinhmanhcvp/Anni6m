// Scrapbook: các trang có sẵn. Bản người chơi sửa được lưu riêng, nên "Về trang ban đầu" luôn dùng được.
// Toạ độ và bề rộng tính theo tỉ lệ của trang (0..1), góc tính bằng độ.
export type Khung = 'lay-lien' | 'vien-trang' | 'rang-cua' | 'goc' | 'khong';
export type PhongChu = 'tay' | 'chu' | 'tieu-de';
export interface Manh {
  i: number; k: 'anh' | 'chu' | 'sticker' | 'bang'; x: number; y: number; w: number; goc: number;
  anh?: string; tl?: number; khung?: Khung;      // ảnh: mã trong kho, rỗng là chỗ chờ ảnh; tl = cao / rộng
  chu?: string; phong?: PhongChu; mau?: string;  // chữ, chú thích dưới ảnh, màu băng giấy
  hinh?: string; hoaVan?: string;                // sticker, hoạ tiết băng giấy
}
export interface Net { mau: string; day: number; d: number[] }
export interface Trang { nen: string; manh: Manh[]; net: Net[] }
export interface TrangSan extends Trang { id: string; ten: string; nhan: string }

export const cacNen: [string, string][] = [['cham', 'Chấm'], ['o', 'Kẻ ô'], ['dong', 'Kẻ dòng'], ['tron', 'Trơn'], ['nau', 'Giấy nâu'], ['hong', 'Hồng lấm tấm'], ['nhung', 'Nhung đỏ'], ['dem', 'Trời đêm'], ['ho', 'Màu nước hồ']];
export const cacKhung: [Khung, string][] = [['lay-lien', 'Lấy liền'], ['vien-trang', 'Viền trắng'], ['rang-cua', 'Răng cưa'], ['goc', 'Góc dán'], ['khong', 'Không khung']];
export const mauMuc = ['#5a4640', '#a4594f', '#6d8262', '#5f7f8c', '#8a75a5', '#b98a3e', '#c9728a', '#fffaf2'];
export const mauBang = ['#e8b4ae', '#b4c4a0', '#f0d08a', '#bfd5db', '#c9bcda', '#e6d3b8'];
export const hoaVanBang: [string, string][] = [['soc', 'Kẻ sọc'], ['caro', 'Caro'], ['bi', 'Chấm bi'], ['tron', 'Trơn']];
/** Sticker: hình vẽ riêng (ky:) hoặc dùng lại hình trong game (tên file, bỏ đuôi _mau, _net). */
export const cacSticker: [string, string?][] = [
  ['ky:tim', '#cf8f86'], ['ky:sao', '#ebc46f'], ['ky:no', '#e8b4ae'], ['ky:hoa', '#fffaf2'], ['ky:dau', '#a4594f'], ['ky:la', '#8fa383'],
  ['do_gau-bong', '#c9a27c'], ['do_cap-coc', '#dba39b'], ['do_nen-lo', '#ecd0a8'], ['do_chong-sach', '#a5bb9f'], ['do_lo-hoa', '#dba39b'], ['do_may-hat', '#dba39b'], ['do_cay-la', '#f8ecdc'], ['do_den-long', '#f8ecdc'],
  ['phu-kien_no-toc', '#dba39b'], ['phu-kien_mu-rom'], ['vuon_nha-mai-ngoi'], ['vuon_xich-du'],
];
const cho = (i: number, x: number, y: number, w: number, goc: number, tl = 1, khung: Khung = 'lay-lien', chu = '[nơi, ngày]'): Manh => ({ i, k: 'anh', x, y, w, goc, tl, khung, chu });
const chu = (i: number, x: number, y: number, w: number, c: string, phong: PhongChu = 'tay', mau = '#5a4640', goc = 0): Manh => ({ i, k: 'chu', x, y, w, goc, chu: c, phong, mau });
const st = (i: number, x: number, y: number, w: number, hinh: string, mau?: string, goc = 0): Manh => ({ i, k: 'sticker', x, y, w, goc, hinh, ...(mau ? { mau } : {}) });
const bg = (i: number, x: number, y: number, w: number, mau: string, hoaVan: string, goc: number): Manh => ({ i, k: 'bang', x, y, w, goc, mau, hoaVan });

export const trangSan: TrangSan[] = [
  { id: 'bo-hoa', ten: 'Bó hoa trước cửa', nhan: '#e8b4ae', nen: 'hong', net: [], manh: [chu(1, .4, .08, .72, 'Bó hoa trước cửa', 'tieu-de'), cho(2, .36, .38, .58, -4, 1.1), bg(3, .34, .165, .24, '#b4c4a0', 'caro', -8), cho(4, .69, .7, .46, 5, 1, 'lay-lien', '[một câu nhỏ]'), bg(5, .7, .49, .2, '#e8b4ae', 'soc', 7), st(6, .84, .12, .16, 'ky:hoa', '#fffaf2', 10), st(7, .2, .82, .15, 'ky:tim', '#cf8f86', -12)] },
  { id: 'chuyen-thuyen', ten: 'Chuyến thuyền', nhan: '#bfd5db', nen: 'ho', net: [], manh: [chu(1, .36, .08, .62, 'Chuyến thuyền', 'tieu-de'), cho(2, .5, .38, .82, 2, .68, 'vien-trang', ''), cho(3, .29, .74, .42, -6, 1, 'rang-cua', ''), cho(4, .72, .75, .42, 5, 1, 'rang-cua', ''), chu(5, .5, .95, .7, '[nơi, ngày, một câu]')] },
  { id: 'nuoc-dua-hau', ten: 'Ly nước dưa hấu', nhan: '#b4c4a0', nen: 'o', net: [], manh: [chu(1, .4, .08, .72, 'Ly nước dưa hấu', 'tieu-de'), cho(2, .32, .36, .5, -3, 1.25, 'goc', ''), cho(3, .72, .5, .44, 4, 1.25, 'goc', ''), chu(4, .34, .74, .5, '[một câu nhỏ]'), st(5, .2, .87, .17, 'ky:la', '#8fa383', -20)] },
  { id: 'dem-treo-den', ten: 'Đêm treo đèn', nhan: '#ebc46f', nen: 'dem', net: [], manh: [chu(1, .36, .08, .62, 'Đêm treo đèn', 'tieu-de', '#fffaf2'), st(2, .5, .19, .9, 'do_day-dom-dom'), cho(3, .27, .43, .4, -4, 1.25, 'vien-trang', ''), cho(4, .7, .48, .42, 5, 1.25, 'vien-trang', ''), cho(5, .38, .78, .4, 2, .9, 'vien-trang', ''), st(6, .82, .82, .14, 'ky:sao', '#ebc46f', 14)] },
  { id: 'buong-chup-anh', ten: 'Buồng chụp ảnh', nhan: '#b9aecb', nen: 'nhung', net: [], manh: [chu(1, .4, .07, .72, 'Buồng chụp ảnh', 'tieu-de', '#fffaf2'), cho(2, .24, .54, .3, -3, 2.9, 'vien-trang', ''), cho(3, .62, .36, .54, 3, .68, 'vien-trang', ''), cho(4, .66, .68, .54, -2, .68, 'vien-trang', ''), st(5, .88, .12, .12, 'ky:sao', '#ebc46f', 12), st(6, .52, .9, .1, 'ky:sao', '#ebc46f', -10)] },
  { id: 'nhat-ky', ten: 'Nhật ký', nhan: '#f0c9a8', nen: 'dong', net: [], manh: [chu(1, .3, .08, .5, 'Nhật ký', 'tieu-de'), chu(2, .5, .3, .84, 'Chạm Trang trí rồi chạm vào đây để viết.')] },
];
