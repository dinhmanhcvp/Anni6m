import { bang } from '../phong-cach';

export type Be = 'san' | 'tham' | 'tuong' | 'tran' | 'nho';
// san: đứng trên sàn; tham: trải sàn, luôn nằm dưới; tuong: treo tường;
// tran: treo trần; nho: đặt lên mặt bàn, tủ, hoặc sàn
export type ViecKhiCham = 'den' | 'lua' | 'dia' | 'tu-do' | 'trang-diem' | 'ky-niem' | 'so';

export interface LoaiDo {
  id: string;
  ten: string;
  nhom: NhomDo;
  be: Be;
  rong: number; // bề rộng trong phòng, chiều cao tự theo tỉ lệ hình
  cao: number;
  mau: string[]; // rỗng nếu không đổi màu được
  mat?: [number, number, number]; // mặt để đặt đồ lên: x trái, x phải, y (tỉ lệ 0..1 của hình)
  den?: [number, number, number][]; // điểm sáng: x, y (tỉ lệ), bán kính
  cham?: ViecKhiCham;
}
export type NhomDo = 'ngoi' | 'ban-ke' | 'den' | 'tranh' | 'nho' | 'cay';
export const tenNhom: Record<NhomDo, string> = { ngoi: 'Ngồi', 'ban-ke': 'Bàn, tủ', den: 'Đèn', tranh: 'Treo tường', nho: 'Đồ nhỏ', cay: 'Cây' };

const { hongDat, xanhLa, kemVang, xanhMay, go, kem, tim, goDam } = bang;
const vai = [hongDat, xanhLa, kemVang, xanhMay, tim, kem];
const goMau = [go, goDam, kem, xanhLa, hongDat, xanhMay];

// Thêm một món mới: thêm một dòng ở đây và bỏ hình do_<id>_mau / do_<id>_net vào public/hinh/do
export const doDac: LoaiDo[] = [
  { id: 'sofa-nhung', ten: 'Sofa nhung', nhom: 'ngoi', be: 'san', rong: 500, cao: 270, mau: vai },
  { id: 'ghe-may-trung', ten: 'Ghế mây trứng', nhom: 'ngoi', be: 'san', rong: 300, cao: 560, mau: vai },
  { id: 'pouf-len', ten: 'Pouf len', nhom: 'ngoi', be: 'san', rong: 180, cao: 124, mau: vai, mat: [0.2, 0.8, 0.16] },
  { id: 'tham-det', ten: 'Thảm dệt', nhom: 'ngoi', be: 'tham', rong: 640, cao: 139, mau: vai },
  { id: 'gau-bong', ten: 'Gấu bông', nhom: 'ngoi', be: 'nho', rong: 140, cao: 166, mau: [go, kem, hongDat, xanhMay, tim, goDam] },
  { id: 'ban-tra', ten: 'Bàn trà tròn', nhom: 'ban-ke', be: 'san', rong: 280, cao: 150, mau: [], mat: [0.05, 0.95, 0.17] },
  { id: 'ke-sach', ten: 'Kệ sách thang', nhom: 'ban-ke', be: 'san', rong: 290, cao: 570, mau: goMau },
  {
    id: 'tu-quan-ao',
    ten: 'Tủ quần áo',
    nhom: 'ban-ke',
    be: 'san',
    rong: 350,
    cao: 622,
    mau: [kem, hongDat, xanhLa, xanhMay, go, tim],
    mat: [0.05, 0.95, 0.025],
    cham: 'tu-do',
  },
  {
    id: 'ban-trang-diem',
    ten: 'Bàn trang điểm',
    nhom: 'ban-ke',
    be: 'san',
    rong: 330,
    cao: 513,
    mau: [kem, hongDat, xanhLa, xanhMay, go, tim],
    cham: 'trang-diem',
  },
  {
    id: 'lo-suoi',
    ten: 'Lò sưởi',
    nhom: 'ban-ke',
    be: 'san',
    rong: 430,
    cao: 420,
    mau: [kem, hongDat, xanhLa, xanhMay, go, tim],
    mat: [0.05, 0.95, 0.09],
    den: [[0.5, 0.84, 520]],
    cham: 'lua',
  },
  { id: 'may-hat', ten: 'Máy hát đĩa', nhom: 'nho', be: 'nho', rong: 170, cao: 134, mau: vai, cham: 'dia' },
  { id: 'den-cay', ten: 'Đèn cây cong', nhom: 'den', be: 'san', rong: 260, cao: 590, mau: vai, den: [[0.38, 0.36, 560]], cham: 'den' },
  {
    id: 'den-long',
    ten: 'Đèn lồng giấy',
    nhom: 'den',
    be: 'tran',
    rong: 160,
    cao: 235,
    mau: [kem, hongDat, kemVang, xanhLa, xanhMay, tim],
    den: [[0.5, 0.58, 620]],
    cham: 'den',
  },
  { id: 'nen-lo', ten: 'Nến trong lọ', nhom: 'den', be: 'nho', rong: 66, cao: 88, mau: vai, den: [[0.5, 0.38, 300]], cham: 'den' },
  {
    id: 'day-dom-dom',
    ten: 'Dây đom đóm',
    nhom: 'den',
    be: 'tuong',
    rong: 560,
    cao: 130,
    mau: [],
    den: [
      [0.09, 0.5, 130],
      [0.27, 0.74, 130],
      [0.45, 0.52, 130],
      [0.55, 0.52, 130],
      [0.73, 0.74, 130],
      [0.92, 0.5, 130],
    ],
    cham: 'den',
  },
  { id: 'khung-anh', ten: 'Khung ảnh', nhom: 'tranh', be: 'tuong', rong: 180, cao: 218, mau: goMau, cham: 'ky-niem' },
  { id: 'dong-ho', ten: 'Đồng hồ quả lắc', nhom: 'tranh', be: 'tuong', rong: 140, cao: 271, mau: goMau },
  { id: 'lo-hoa', ten: 'Lọ hoa', nhom: 'nho', be: 'nho', rong: 108, cao: 183, mau: vai },
  { id: 'cuon-so', ten: 'Cuốn scrapbook', nhom: 'nho', be: 'nho', rong: 150, cao: 69, mau: [hongDat, xanhLa, xanhMay, tim, kemVang, goDam], cham: 'so' },
  { id: 'chong-sach', ten: 'Chồng sách', nhom: 'nho', be: 'nho', rong: 120, cao: 72, mau: vai, mat: [0.12, 0.82, 0.18] },
  { id: 'cap-coc', ten: 'Cặp cốc', nhom: 'nho', be: 'nho', rong: 108, cao: 65, mau: vai },
  { id: 'cay-la', ten: 'Cây lá to', nhom: 'cay', be: 'san', rong: 230, cao: 383, mau: vai },
  { id: 'trau-ba', ten: 'Trầu bà rủ', nhom: 'cay', be: 'tran', rong: 180, cao: 313, mau: vai },
];
export const timDo = new Map(doDac.map((d) => [d.id, d]));

export const tuongNha = [
  ['tron', 'Trơn'],
  ['hoa-nhi', 'Hoa nhí'],
  ['ke-soc', 'Kẻ sọc'],
  ['cham-bi', 'Chấm bi'],
  ['op-go', 'Ốp gỗ'],
  ['la-nhat', 'Nhành lá'],
] as const;
export const sanNha = [
  ['go-sang', 'Gỗ ván'],
  ['xuong-ca', 'Xương cá'],
  ['gach-bong', 'Gạch bông'],
  ['gach-do', 'Gạch thẻ'],
] as const;
