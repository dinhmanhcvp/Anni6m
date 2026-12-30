// Scrapbook: các trang có sẵn. Bản người chơi sửa được lưu riêng, nên "Về trang ban đầu" luôn dùng được.
// Toạ độ và bề rộng tính theo tỉ lệ của trang (0..1), góc tính bằng độ.
export type Khung = 'lay-lien' | 'vien-trang' | 'rang-cua' | 'goc' | 'khong';
export type PhongChu = 'tay' | 'chu' | 'tieu-de';
export interface Manh {
  i: number;
  k: 'anh' | 'chu' | 'sticker' | 'bang';
  x: number;
  y: number;
  w: number;
  goc: number;
  anh?: string;
  tl?: number;
  khung?: Khung; // ảnh: mã trong kho, rỗng là chỗ chờ ảnh; tl = cao / rộng
  chu?: string;
  phong?: PhongChu;
  mau?: string; // chữ, chú thích dưới ảnh, màu băng giấy
  hinh?: string;
  hoaVan?: string; // sticker, hoạ tiết băng giấy
}
export interface Net {
  mau: string;
  day: number;
  d: number[];
}
export interface Trang {
  nen: string;
  manh: Manh[];
  net: Net[];
}
export interface TrangSan extends Trang {
  id: string;
  ten: string;
  nhan: string;
}

export const cacNen: [string, string][] = [
  ['cham', 'Chấm'],
  ['o', 'Kẻ ô'],
  ['dong', 'Kẻ dòng'],
  ['tron', 'Trơn'],
  ['nau', 'Giấy nâu'],
  ['hong', 'Hồng lấm tấm'],
  ['nhung', 'Nhung đỏ'],
  ['dem', 'Trời đêm'],
  ['ho', 'Màu nước hồ'],
];
export const cacKhung: [Khung, string][] = [
  ['lay-lien', 'Lấy liền'],
  ['vien-trang', 'Viền trắng'],
  ['rang-cua', 'Răng cưa'],
  ['goc', 'Góc dán'],
  ['khong', 'Không khung'],
];
export const mauMuc = ['#5a4640', '#a4594f', '#6d8262', '#5f7f8c', '#8a75a5', '#b98a3e', '#c9728a', '#fffaf2'];
export const mauBang = ['#e8b4ae', '#b4c4a0', '#f0d08a', '#bfd5db', '#c9bcda', '#e6d3b8'];
export const hoaVanBang: [string, string][] = [
  ['soc', 'Kẻ sọc'],
  ['caro', 'Caro'],
  ['bi', 'Chấm bi'],
  ['tron', 'Trơn'],
];
/** Sticker: hình vẽ riêng (ky:) hoặc dùng lại hình trong game (tên file, bỏ đuôi _mau, _net). */
export const cacSticker: [string, string?][] = [
  ['ky:tim', '#cf8f86'],
  ['ky:sao', '#ebc46f'],
  ['ky:no', '#e8b4ae'],
  ['ky:hoa', '#fffaf2'],
  ['ky:dau', '#a4594f'],
  ['ky:la', '#8fa383'],
  ['do_gau-bong', '#c9a27c'],
  ['do_cap-coc', '#dba39b'],
  ['do_nen-lo', '#ecd0a8'],
  ['do_chong-sach', '#a5bb9f'],
  ['do_lo-hoa', '#dba39b'],
  ['do_may-hat', '#dba39b'],
  ['do_cay-la', '#f8ecdc'],
  ['do_den-long', '#f8ecdc'],
  ['phu-kien_no-toc', '#dba39b'],
  ['phu-kien_mu-rom'],
  ['vuon_nha-mai-ngoi'],
  ['vuon_xich-du'],
];
const cho = (i: number, x: number, y: number, w: number, goc: number, tl = 1, khung: Khung = 'lay-lien', chu = '[nơi, ngày]'): Manh => ({
  i,
  k: 'anh',
  x,
  y,
  w,
  goc,
  tl,
  khung,
  chu,
});
const chu = (i: number, x: number, y: number, w: number, c: string, phong: PhongChu = 'tay', mau = '#5a4640', goc = 0): Manh => ({
  i,
  k: 'chu',
  x,
  y,
  w,
  goc,
  chu: c,
  phong,
  mau,
});
const st = (i: number, x: number, y: number, w: number, hinh: string, mau?: string, goc = 0): Manh => ({
  i,
  k: 'sticker',
  x,
  y,
  w,
  goc,
  hinh,
  ...(mau ? { mau } : {}),
});
const bg = (i: number, x: number, y: number, w: number, mau: string, hoaVan: string, goc: number): Manh => ({ i, k: 'bang', x, y, w, goc, mau, hoaVan });

export const trangSan: TrangSan[] = [
  {
    id: 'bo-hoa',
    ten: 'Bó hoa trước cửa',
    nhan: '#e8b4ae',
    nen: 'hong',
    net: [],
    manh: [
      chu(1, 0.4, 0.08, 0.72, 'Bó hoa trước cửa', 'tieu-de'),
      cho(2, 0.36, 0.38, 0.58, -4, 1.1),
      bg(3, 0.34, 0.165, 0.24, '#b4c4a0', 'caro', -8),
      cho(4, 0.69, 0.7, 0.46, 5, 1, 'lay-lien', '[một câu nhỏ]'),
      bg(5, 0.7, 0.49, 0.2, '#e8b4ae', 'soc', 7),
      st(6, 0.84, 0.12, 0.16, 'ky:hoa', '#fffaf2', 10),
      st(7, 0.2, 0.82, 0.15, 'ky:tim', '#cf8f86', -12),
    ],
  },
  {
    id: 'chuyen-thuyen',
    ten: 'Chuyến thuyền',
    nhan: '#bfd5db',
    nen: 'ho',
    net: [],
    manh: [
      chu(1, 0.36, 0.08, 0.62, 'Chuyến thuyền', 'tieu-de'),
      cho(2, 0.5, 0.38, 0.82, 2, 0.68, 'vien-trang', ''),
      cho(3, 0.29, 0.74, 0.42, -6, 1, 'rang-cua', ''),
      cho(4, 0.72, 0.75, 0.42, 5, 1, 'rang-cua', ''),
      chu(5, 0.5, 0.95, 0.7, '[nơi, ngày, một câu]'),
    ],
  },
  {
    id: 'nuoc-dua-hau',
    ten: 'Ly nước dưa hấu',
    nhan: '#b4c4a0',
    nen: 'o',
    net: [],
    manh: [
      chu(1, 0.4, 0.08, 0.72, 'Ly nước dưa hấu', 'tieu-de'),
      cho(2, 0.32, 0.36, 0.5, -3, 1.25, 'goc', ''),
      cho(3, 0.72, 0.5, 0.44, 4, 1.25, 'goc', ''),
      chu(4, 0.34, 0.74, 0.5, '[một câu nhỏ]'),
      st(5, 0.2, 0.87, 0.17, 'ky:la', '#8fa383', -20),
    ],
  },
  {
    id: 'dem-treo-den',
    ten: 'Đêm treo đèn',
    nhan: '#ebc46f',
    nen: 'dem',
    net: [],
    manh: [
      chu(1, 0.36, 0.08, 0.62, 'Đêm treo đèn', 'tieu-de', '#fffaf2'),
      st(2, 0.5, 0.19, 0.9, 'do_day-dom-dom'),
      cho(3, 0.27, 0.43, 0.4, -4, 1.25, 'vien-trang', ''),
      cho(4, 0.7, 0.48, 0.42, 5, 1.25, 'vien-trang', ''),
      cho(5, 0.38, 0.78, 0.4, 2, 0.9, 'vien-trang', ''),
      st(6, 0.82, 0.82, 0.14, 'ky:sao', '#ebc46f', 14),
    ],
  },
  {
    id: 'buong-chup-anh',
    ten: 'Buồng chụp ảnh',
    nhan: '#b9aecb',
    nen: 'nhung',
    net: [],
    manh: [
      chu(1, 0.4, 0.07, 0.72, 'Buồng chụp ảnh', 'tieu-de', '#fffaf2'),
      cho(2, 0.24, 0.54, 0.3, -3, 2.9, 'vien-trang', ''),
      cho(3, 0.62, 0.36, 0.54, 3, 0.68, 'vien-trang', ''),
      cho(4, 0.66, 0.68, 0.54, -2, 0.68, 'vien-trang', ''),
      st(5, 0.88, 0.12, 0.12, 'ky:sao', '#ebc46f', 12),
      st(6, 0.52, 0.9, 0.1, 'ky:sao', '#ebc46f', -10),
    ],
  },
  {
    id: 'nhat-ky',
    ten: 'Nhật ký',
    nhan: '#f0c9a8',
    nen: 'dong',
    net: [],
    manh: [chu(1, 0.3, 0.08, 0.5, 'Nhật ký', 'tieu-de'), chu(2, 0.5, 0.3, 0.84, 'Chạm Trang trí rồi chạm vào đây để viết.')],
  },
];
