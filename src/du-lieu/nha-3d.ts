// Căn nhà 3D: các phòng, cách xếp đồ lúc đầu, danh sách món đồ bày được.
import type { Mon3, Nha3 } from '../luu';

/** Bốn cạnh phòng tính bằng mét, phía trong tường. */
export interface Phong3 {
  id: string;
  ten: string;
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}
export const phong3: Phong3[] = [
  { id: 'khach', ten: 'Phòng khách', x0: -3.2, x1: 3.2, z0: -2.6, z1: 2.6 },
  { id: 'bep', ten: 'Bếp', x0: -7.94, x1: -3.54, z0: -2.6, z1: 1.8 },
  { id: 'hoa', ten: 'Phòng hoa', x0: 3.54, x1: 8.34, z0: -2.6, z1: 1.8 },
];
/** Phòng tắm sau phòng ngủ (tầng trên), chỉ nhà hiện đại và nhà kem gỗ sồi mới có. */
export const PHONG_TAM: boolean = true;
/** Phòng ở tầng trên, cùng khung với phòng ngay bên dưới; ban công nằm trước phòng ngủ. */
export const phongTren: Phong3[] = [
  { id: 'ngu', ten: 'Phòng ngủ', x0: -3.2, x1: 3.2, z0: -2.6, z1: 2.6 },
  { id: 'thay', ten: 'Phòng thay đồ', x0: 3.54, x1: 8.34, z0: -2.6, z1: 1.8 },
  { id: 'doc', ten: 'Góc đọc sách', x0: -7.94, x1: -3.54, z0: -2.6, z1: 1.8 },
  { id: 'bancong', ten: 'Ban công', x0: -2.3, x1: 2.3, z0: 2.8, z1: 3.66 },
  // luôn đứng cuối, để các phòng cũ giữ nguyên thứ tự
  ...(PHONG_TAM ? [{ id: 'tam', ten: 'Phòng tắm', x0: -3.2, x1: 0.6, z0: -5.3, z1: -2.94 }] : []),
];
/** Cửa phòng tắm trên tường bắc phòng ngủ, thay cho cửa sổ phía tây của tường đó. */
export const CUA_TAM = { x: -2.06, w: 0.92, h: 2.1 };
export const moiPhong = [...phong3, ...phongTren];
export const cuaTren = { doc: { x: -3.37, z: -0.6, w: 1.1 }, thay: { x: 3.37, z: -0.2, w: 1.2 }, bancong: { x: 0, z: 2.68, w: 1.3 } };
/** Cầu thang sát tường bắc: chân thang ở x0 (tầng dưới), đầu thang ở x1. */
export const THANG = { x0: -4.0, x1: -7.3, z0: -2.6, z1: -1.62, bac: 14 };
export const phongTai = (x: number, z: number, tang = 0) =>
  (tang ? phongTren : phong3).find((p) => x > p.x0 - 0.18 && x < p.x1 + 0.18 && z > p.z0 - 0.1 && z < p.z1 + (p.id === 'tam' ? 0.26 : 0.18)) ?? null;
/** Cửa thông phòng, trên tường trái và phải của phòng khách. */
export const cuaTrong = { bep: { x: -3.37, z: -1.2, w: 1 }, hoa: { x: 3.37, z: 1.1, w: 1 } };

export type Be3 = 'san' | 'tham' | 'tuong' | 'nho' | 'tran';
export interface LoaiDo3 {
  id: string;
  ten: string;
  nhom: 'ngoi' | 'ban' | 'den' | 'tuong' | 'nho' | 'cay';
  be: Be3;
  mau: string[];
  w: number;
  d: number;
  tron?: 1;
  mat?: { y: number; w: number; d: number };
  /** Bộ chất liệu đổi được. */ chat?: BoChat;
  /** Các dáng khác của món; dáng đầu là chính món này. */ kieu?: KieuDo[];
  tenKieu?: string;
  /** Món treo tường: độ cao lúc mới treo (mặc định 1,65), chiều cao hình tính từ gốc, và khoảng cách gốc tới mặt tường. `yTreo` 0 là đứng trên sàn, kéo chỉ chạy ngang. */
  yTreo?: number;
  cao?: number;
  cach?: number;
  /** Món đi liền với vỏ phòng: chỉ đổi màu hay cất, không dời, không có trong khay. */ khoa?: 1;
}
export type BoChat = 'vai' | 'go' | 'may' | 'vang' | 'kim';
export interface KieuDo {
  ten: string;
  mau: string[];
  w?: number;
  d?: number;
  tron?: 1 | 0;
  mat?: { y: number; w: number; d: number };
  chat?: BoChat;
  yTreo?: number;
  cao?: number;
  cach?: number;
}
/** Tên các chất liệu trong mỗi bộ, chất đầu là chất gốc của món. */
export const chat3: Record<BoChat, string[]> = {
  vai: ['Vải thô', 'Nhung', 'Satin'],
  go: ['Vân gỗ', 'Sơn bóng', 'Sơn mờ'],
  may: ['Mây mật', 'Mây trắng', 'Mây nâu'],
  vang: ['Viền vàng', 'Viền bạc', 'Vàng hồng'],
  kim: ['Đồng', 'Bạc', 'Vàng hồng'],
};
/** Món theo đúng dáng đang chọn: cỡ, màu, mặt bàn lấy theo dáng đó. */
const khoKieu = new Map<string, LoaiDo3>();
export function theoKieu(l: LoaiDo3, kieu = 0): LoaiDo3 {
  const q = kieu ? l.kieu?.[kieu - 1] : undefined;
  if (!q) return l;
  const k = l.id + kieu;
  let r = khoKieu.get(k);
  if (!r) {
    r = { ...l, ...q, ten: l.ten, tron: (q.tron ?? l.tron) || undefined, chat: q.chat ?? l.chat } as LoaiDo3;
    khoKieu.set(k, r);
  }
  return r;
}
const maySac = ['#b9cba3', '#efb3ad', '#a9c3dd', '#f3d28c', '#cdb7e2', '#fff1dd'],
  vangSac = ['#f2b4bc', '#d6c0e2', '#a9c9b6', '#a8c2e2', '#f3d694', '#fff1e2'];
const tint = ['#ffffff', '#f6c9cb', '#cfe3cd', '#c9dcec', '#f8e2b4', '#ddcdea'];
const vai = ['#d98a86', '#8fb2a4', '#8fb0c4', '#eebc6e', '#b9a0cc', '#fdeedb'],
  go = ['#c08a5e', '#8a5a3f', '#e9c9a0', '#fbead6', '#a5bb9f', '#d9a7a0'];
/** Bảng màu đi cùng phòng khách kem gỗ sồi; màu đầu là màu trong hình đã duyệt. */
const vaiKem = ['#f3eadb', '#ebcfb6', '#e9c8bf', '#cfd8c2', '#c9d6dc', '#d8c3a5'],
  goKem = ['#efd8b6', '#fff6ea', '#dcb488', '#c08e66', '#eccbbd', '#c9d2ba'],
  gheKem = ['#f0e4d2', '#ebcfb6', '#e9c8bf', '#cfd8c2', '#c9d6dc', '#d8c3a5'],
  thamKem = ['#f4eadb', '#ead3bb', '#ebcfc6', '#d5dcc8', '#cfd9dd'],
  chauKem = ['#ffffff', '#f3dcc6', '#ecc9bb', '#d3dcc6', '#cddae0', '#d9a486'];
export const do3: LoaiDo3[] = [
  {
    id: 'sofa-nhung',
    ten: 'Sofa',
    tenKieu: 'Lưng cong',
    nhom: 'ngoi',
    be: 'san',
    mau: vai,
    w: 2.05,
    d: 0.9,
    chat: 'vai',
    kieu: [
      { ten: 'Vỏ sò', mau: vai, w: 2.0, d: 0.92, chat: 'vai' },
      { ten: 'Khung mây', mau: vai, w: 1.96, d: 0.84, chat: 'vai' },
      { ten: 'Kem dài', mau: vaiKem, w: 3.14, d: 1.11, chat: 'vai' },
    ],
  },
  {
    id: 'ghe-may-trung',
    ten: 'Ghế bành',
    tenKieu: 'Mây trứng',
    nhom: 'ngoi',
    be: 'san',
    mau: tint,
    w: 0.86,
    d: 0.84,
    tron: 1,
    kieu: [
      { ten: 'Nhung múi', mau: vai, w: 0.92, d: 0.92, chat: 'vai' },
      { ten: 'Ôm bông', mau: ['#f0e4d2', '#ebcfb6', '#e9c8bf', '#cfd8c2', '#c9d6dc', '#d8c3a5'], w: 0.99, d: 0.88, chat: 'vai' }, { ten: 'Bành có tai', mau: [], w: 0.86, d: 0.84, tron: 0 }],
  },
  {
    id: 'pouf-len',
    ten: 'Ghế đôn',
    tenKieu: 'Pouf len',
    nhom: 'ngoi',
    be: 'san',
    mau: vai,
    w: 0.66,
    d: 0.66,
    tron: 1,
    kieu: [
      { ten: 'Đôn mây', mau: maySac, w: 0.42, d: 0.42, chat: 'may' },
      { ten: 'Đôn vỏ sò', mau: vangSac, w: 0.42, d: 0.42, chat: 'vang' },
      { ten: 'Đôn kem', mau: ['#ebcfb6', '#f3eadb', '#e9c8bf', '#cfd8c2', '#c9d6dc', '#d8c3a5'], w: 0.54, d: 0.54, chat: 'vai' },
      { ten: 'Đôn dài', mau: vaiKem, w: 0.96, d: 1.01, tron: 0, chat: 'vai' },
      { ten: 'Ghế băng', mau: gheKem, w: 1.34, d: 0.42, tron: 0, chat: 'vai' },
      { ten: 'Chân loe', mau: gheKem, w: 0.46, d: 0.46, chat: 'vai' },
      { ten: 'Băng cong', mau: gheKem, w: 1.6, d: 0.55, tron: 0, chat: 'vai' },
      { ten: 'Đôn trụ', mau: ['#cdb08c', '#f0e4d2', '#ebcfb6', '#e9c8bf', '#cfd8c2', '#c9d6dc'], w: 0.47, d: 0.47, chat: 'vai' },
    ],
  },
  { id: 'ghe-ban', ten: 'Ghế bàn', nhom: 'ngoi', be: 'san', mau: gheKem, w: 0.47, d: 0.47, tron: 1, chat: 'vai', tenKieu: 'Lưng tròn', kieu: [{ ten: 'Ghế ăn bông', mau: gheKem, w: 0.58, d: 0.57, chat: 'vai' }, { ten: 'Lưng vòm', mau: gheKem, w: 0.59, d: 0.57, chat: 'vai' }] },
  { id: 'ghe-dai', ten: 'Ghế dài cong', nhom: 'ngoi', be: 'san', mau: ['#f3eadc', '#ebcfb6', '#e9c8bf', '#cfd8c2', '#c9d6dc', '#d8c3a5'], w: 1.87, d: 0.65, chat: 'vai', tenKieu: 'Cong bọc vải', kieu: [{ ten: 'Băng gỗ trái tim', mau: [], w: 1.2, d: 0.54, chat: 'go' }] },
  { id: 'dem-ngoi', ten: 'Đệm ngồi', nhom: 'ngoi', be: 'san', mau: gheKem, w: 0.56, d: 0.55, tron: 1, chat: 'vai' },
  { id: 'goi-hoc', ten: 'Gối và chăn', nhom: 'ngoi', be: 'san', mau: ['#e4bfa6', '#c2c8a6', '#f3eadb', '#e9c8bf', '#c9d6dc', '#d8c3a5'], w: 2.05, d: 0.97, chat: 'vai', khoa: 1 },
  { id: 'bon-tam', ten: 'Bồn tắm', nhom: 'ngoi', be: 'san', mau: ['#fbf6ec', '#f3dcd2', '#dfe6d6', '#d6e2e8', '#e6d8c2'], w: 1.67, d: 0.82 },
  {
    id: 'giuong',
    ten: 'Giường',
    tenKieu: 'Chăn ghép hoa',
    nhom: 'ngoi',
    be: 'san',
    mau: tint,
    w: 1.65,
    d: 2.32,
    kieu: [
      { ten: 'Giường mây', mau: maySac, w: 1.56, d: 2.3, chat: 'may' },
      { ten: 'Giường màn', mau: vangSac, w: 1.56, d: 2.34, chat: 'vang' },
      { ten: 'Bệt gỗ sồi', mau: ['#f6eedf', '#ebcfb6', '#e9c8bf', '#cfd8c2', '#c9d6dc', '#d8c3a5'], w: 2.0, d: 2.18, chat: 'vai' },
    ],
  },
  {
    id: 'tham-det',
    ten: 'Thảm',
    tenKieu: 'Dệt hoa',
    nhom: 'ngoi',
    be: 'tham',
    mau: ['#cc5f6b', '#6f9a86', '#6f8fb0', '#c98a4c'],
    w: 2.8,
    d: 2.8,
    tron: 1,
    kieu: [
      { ten: 'Bông hoa', mau: ['#efaeb0', '#a9c9b6', '#a9c3dd', '#f0cd8e', '#cdb7e2'], w: 2.7, d: 2.7 },
      { ten: 'Ô vuông', mau: ['#e79a9c', '#8fb79f', '#8fb0cf', '#e3b46c', '#b79ccc'], w: 2.8, d: 1.8, tron: 0 },
      { ten: 'Dệt kem', mau: ['#f4eadb', '#ead3bb', '#ebcfc6', '#d5dcc8', '#cfd9dd'], w: 2.84, d: 2.1, tron: 0 },
      { ten: 'Kem lớn', mau: thamKem, w: 3.45, d: 2.35, tron: 0 },
      { ten: 'Kem tròn', mau: thamKem, w: 1.72, d: 1.72 },
      { ten: 'Tròn lớn', mau: thamKem, w: 2.0, d: 2.0 },
      { ten: 'Kem dài', mau: thamKem, w: 2.12, d: 0.56, tron: 0 },
      { ten: 'Thảm tắm', mau: thamKem, w: 0.86, d: 0.52, tron: 0 },
      { ten: 'Tròn dày', mau: thamKem, w: 1.91, d: 1.91 },
      { ten: 'Tròn rộng', mau: thamKem, w: 3.44, d: 3.44 },
      { ten: 'Tròn vừa', mau: thamKem, w: 2.58, d: 2.58 },
    ],
  },
  {
    id: 'gau-bong',
    ten: 'Thú bông',
    tenKieu: 'Gấu',
    nhom: 'ngoi',
    be: 'nho',
    mau: ['#c9925f', '#fbe6cf', '#e8b0ab', '#a9bfd3'],
    w: 0.3,
    d: 0.28,
    kieu: [
      { ten: 'Thỏ tai cụp', mau: ['#fbe6cf', '#e8b0ab', '#c9925f', '#a9bfd3'] },
      { ten: 'Mèo tròn', mau: ['#b9b3ad', '#f3c79a', '#fbe6cf', '#e8b0ab'] },
    ],
  },
  {
    id: 'ban-tra',
    ten: 'Bàn trà',
    tenKieu: 'Ba chân',
    nhom: 'ban',
    be: 'san',
    mau: ['#b9835a', '#8a5a3f', '#f2dfc6'],
    w: 0.9,
    d: 0.9,
    tron: 1,
    mat: { y: 0.478, w: 0.8, d: 0.8 },
    chat: 'go',
    kieu: [
      { ten: 'Trống mây', mau: ['#c89464', '#8a5a3f', '#f2dfc6'], chat: 'go' },
      { ten: 'Mặt đá', mau: ['#fffaf3', '#f3c3bd', '#b9d2c2', '#b9cde2'], chat: 'kim' },
      { ten: 'Kem bo góc', mau: goKem, w: 1.24, d: 0.72, tron: 0, mat: { y: 0.337, w: 1.12, d: 0.62 }, chat: 'go' },
    ],
  },
  {
    id: 'ban-ben',
    ten: 'Bàn bên',
    nhom: 'ban',
    be: 'san',
    mau: goKem,
    w: 0.43,
    d: 0.43,
    tron: 1,
    mat: { y: 0.44, w: 0.38, d: 0.38 },
    chat: 'go',
    tenKieu: 'Tròn gỗ',
    kieu: [{ ten: 'Trụ có ấm trà', mau: goKem, w: 0.4, d: 0.4, mat: { y: 0.446, w: 0.2, d: 0.2 }, chat: 'go' }, { ten: 'Tròn có sách', mau: goKem, w: 0.36, d: 0.36, mat: { y: 0.48, w: 0.18, d: 0.18 }, chat: 'go' }],
  },
  { id: 'ban-an', ten: 'Bàn ăn', nhom: 'ban', be: 'san', mau: goKem, w: 1.14, d: 1.14, tron: 1, mat: { y: 0.735, w: 0.8, d: 0.8 }, chat: 'go' },
  { id: 'ban-so', ten: 'Bàn sổ kỷ niệm', nhom: 'ban', be: 'san', mau: goKem, w: 1.57, d: 0.58, chat: 'go' },
  { id: 'tu-rua', ten: 'Tủ rửa mặt', nhom: 'ban', be: 'san', mau: goKem, w: 1.34, d: 0.55, mat: { y: 0.8, w: 1.2, d: 0.4 }, chat: 'go' },
  {
    id: 'ke-sach',
    ten: 'Kệ sách',
    tenKieu: 'Gỗ chạm hoa',
    nhom: 'ban',
    be: 'san',
    mau: go,
    w: 0.95,
    d: 0.34,
    chat: 'go',
    kieu: [{ ten: 'Vòm khung vàng', mau: ['#fbead6', '#f3c3bd', '#b9d2c2', '#b9cde2', '#c08a5e'], w: 0.95, d: 0.32, chat: 'kim' }, { ten: 'Ngôi nhà nhỏ', mau: [], w: 1.0, d: 0.34 }],
  },
  {
    id: 'tu-thap',
    ten: 'Tủ mây thấp',
    nhom: 'ban',
    be: 'san',
    mau: ['#e9c9a0', '#c08a5e', '#fbead6', '#a5bb9f', '#d9a7a0'],
    w: 1.08,
    d: 0.46,
    mat: { y: 0.637, w: 1, d: 0.38 },
    chat: 'go',
    kieu: [
      { ten: 'Sơn chân vàng', mau: ['#f3c3bd', '#b9d2c2', '#b9cde2', '#fbead6', '#d8c6ea'], chat: 'kim' },
      { ten: 'Kệ tivi sồi', mau: goKem, w: 1.8, d: 0.43, mat: { y: 0.5, w: 1.72, d: 0.36 }, chat: 'go' },
      { ten: 'Kệ treo thấp', mau: goKem, w: 2.28, d: 0.34, mat: { y: 0.5, w: 2.2, d: 0.28 }, chat: 'go' }, { ten: 'Cửa vòm hồng', mau: [], w: 1.0, d: 0.41, mat: { y: 0.64, w: 0.92, d: 0.32 } }],
  },
  {
    id: 'tu-quan-ao',
    ten: 'Tủ quần áo',
    tenKieu: 'Sơn kem',
    nhom: 'ban',
    be: 'san',
    mau: tint,
    w: 1.16,
    d: 0.6,
    kieu: [
      { ten: 'Tủ mây', mau: maySac, w: 1.28, d: 0.62, chat: 'may' },
      { ten: 'Cửa kính', mau: vangSac, w: 1.28, d: 0.62, chat: 'vang' },
    ],
  },
  {
    id: 'ban-trang-diem',
    ten: 'Bàn trang điểm',
    tenKieu: 'Sơn kem',
    nhom: 'ban',
    be: 'san',
    mau: tint,
    w: 1,
    d: 0.84,
    kieu: [
      { ten: 'Bàn mây', mau: maySac, w: 1.04, d: 0.84, chat: 'may' },
      { ten: 'Ba gương', mau: vangSac, w: 1.04, d: 0.84, chat: 'vang' },
      { ten: 'Bàn sồi dài', mau: goKem, w: 1.6, d: 0.52, chat: 'go' },
      { ten: 'Bàn treo', mau: goKem, w: 1.24, d: 0.46, chat: 'go' },
    ],
  },
  {
    id: 'guong-dung',
    ten: 'Gương đứng',
    tenKieu: 'Vòm đèn',
    nhom: 'ban',
    be: 'san',
    mau: [],
    w: 0.8,
    d: 0.34,
    chat: 'vang',
    kieu: [
      { ten: 'Cánh hoa', mau: [], w: 0.86, d: 0.36 },
      { ten: 'Bầu dục', mau: [], w: 0.74, d: 0.36 },
      { ten: 'Vòm viền sáng', mau: goKem, w: 0.84, d: 0.08, chat: 'go' },
    ],
  },
  {
    id: 'tu-dau-giuong',
    ten: 'Tủ đầu giường',
    tenKieu: 'Gỗ sơn',
    nhom: 'ban',
    be: 'san',
    mau: ['#fbead6', '#e9b9b3', '#c08a5e', '#a5bb9f'],
    w: 0.5,
    d: 0.42,
    mat: { y: 0.54, w: 0.46, d: 0.38 },
    chat: 'go',
    kieu: [
      { ten: 'Tủ mây', mau: maySac, w: 0.46, d: 0.46, mat: { y: 0.53, w: 0.4, d: 0.4 }, chat: 'may' },
      { ten: 'Mặt đá', mau: [], w: 0.5, d: 0.4, mat: { y: 0.54, w: 0.46, d: 0.34 }, chat: 'vang' },
      { ten: 'Treo gỗ sồi', mau: goKem, w: 0.37, d: 0.41, mat: { y: 0.54, w: 0.33, d: 0.36 }, chat: 'go' },
    ],
  },
  {
    id: 'goc-anh',
    ten: 'Góc chụp ảnh',
    tenKieu: 'Hồng phấn',
    nhom: 'ban',
    be: 'san',
    mau: [],
    w: 1.58,
    d: 1.0,
    kieu: [
      { ten: 'Hoa nhí', mau: [] },
      { ten: 'Mây trời', mau: [] },
      { ten: 'Đêm sao', mau: [] },
      { ten: 'Caro xanh', mau: [] },
    ],
  },
  { id: 'lo-suoi', ten: 'Lò sưởi', nhom: 'ban', be: 'san', mau: ['#fbead6', '#e9b9b3', '#a5bb9f', '#a9bfd3'], w: 1.5, d: 0.5, tenKieu: 'Gỗ sơn', kieu: [{ ten: 'Vòm trắng', mau: [], w: 1.52, d: 0.5 }, { ten: 'Gạch hoa', mau: [], w: 1.5, d: 0.5 }] },
  {
    id: 'den-cay',
    ten: 'Đèn cây',
    tenKieu: 'Cổ cong',
    nhom: 'den',
    be: 'san',
    mau: ['#f2c98f', '#e9a9a4', '#a9c3b4', '#a9bfd3'],
    w: 0.36,
    d: 0.36,
    tron: 1,
    chat: 'kim',
    kieu: [
      { ten: 'Đèn mây', mau: [], w: 0.44, d: 0.44, chat: 'may' },
      { ten: 'Tua rua', mau: vangSac, w: 0.44, d: 0.44, chat: 'vang' },
      { ten: 'Chao kem', mau: ['#f6ebd8', '#ebcfb6', '#e9c8bf', '#cfd8c2', '#c9d6dc'], w: 0.36, d: 0.36, chat: 'kim' },
    ],
  },
  {
    id: 'den-nam',
    ten: 'Đèn ngủ',
    tenKieu: 'Đèn nấm',
    nhom: 'den',
    be: 'nho',
    mau: ['#e58f86', '#f0c98a', '#a9c3b4', '#c2afd6'],
    w: 0.26,
    d: 0.26,
    kieu: [
      { ten: 'Thỏ con', mau: ['#e58f86', '#f0c98a', '#a9c3b4', '#c2afd6'] },
      { ten: 'Tulip', mau: ['#f0a3a6', '#f6cf86', '#c9b2dc', '#fff0e2'] },
      { ten: 'Đèn cầu', mau: [], w: 0.22, d: 0.22 },
      { ten: 'Nấm kem', mau: ['#f6ebd8', '#ebcfb6', '#e9c8bf', '#cfd8c2', '#c9d6dc'], w: 0.25, d: 0.25 },
    ],
  },
  { id: 'den-tuong', ten: 'Đèn tường', nhom: 'den', be: 'tuong', mau: [], w: 0.38, d: 0.05, yTreo: 1.12, cao: 0.88 },
  { id: 'den-tha', ten: 'Đèn thả', nhom: 'den', be: 'tuong', mau: [], w: 0.2, d: 0.2, yTreo: 2.42, cach: 0.17, tenKieu: 'Đèn đơn', kieu: [{ ten: 'Đèn đôi', mau: [], w: 0.25, d: 0.21, cach: 0.25 }] },
  { id: 'den-ban', ten: 'Đèn thả giữa phòng', nhom: 'den', be: 'tran', mau: ['#f7f0e4', '#ebcfb6', '#e9c8bf', '#cfd8c2', '#c9d6dc'], w: 0.55, d: 0.55, tron: 1, yTreo: 2.71, tenKieu: 'Chao gốm', kieu: [{ ten: 'Ba quả', mau: [], w: 0.93, d: 0.25, tron: 0, yTreo: 2.42 }] },
  { id: 'day-den', ten: 'Dây đèn', nhom: 'den', be: 'tuong', mau: [], w: 2.2, d: 0.1, tenKieu: 'Bóng tròn', kieu: [{ ten: 'Sao và trăng', mau: [] }, { ten: 'Hoa tulip', mau: [] }] },
  {
    id: 'khung-anh',
    ten: 'Tranh',
    tenKieu: 'Khung gỗ',
    nhom: 'tuong',
    be: 'tuong',
    mau: ['#b0764e', '#d8a06a', '#fbead6', '#7a4f3a'],
    w: 0.5,
    d: 0.06,
    chat: 'go',
    kieu: [
      { ten: 'Bầu dục', mau: ['#fbead6', '#d8a06a', '#b0764e', '#f3c3bd'], w: 0.56 },
      { ten: 'Cụm ba tranh', mau: ['#d8a06a', '#fbead6', '#b0764e', '#7a4f3a'], w: 0.62 },
      { ten: 'Khung bo lớn', mau: goKem, w: 0.72, yTreo: 1.11, cao: 0.94 },
      { ten: 'Vòm nhỏ', mau: goKem, w: 0.48, yTreo: 1.12, cao: 0.66 },
      { ten: 'Đôi tranh nhỏ', mau: goKem, w: 0.9, yTreo: 1.27, cao: 0.58 },
    ],
  },
  {
    id: 'ke-treo',
    ten: 'Kệ treo',
    nhom: 'tuong',
    be: 'tuong',
    tenKieu: 'Kệ gỗ',
    mau: ['#b0764e', '#fbead6', '#7a4f3a'],
    w: 0.9,
    d: 0.22,
    kieu: [
      { ten: 'Vòng đồng', mau: ['#fbead6', '#b0764e', '#f3c3bd'], w: 0.72, chat: 'kim' },
      { ten: 'Kệ có đèn', mau: goKem, w: 1.64, d: 0.24, chat: 'go', yTreo: 1.2, cao: 0.72 },
      { ten: 'Kệ nhỏ có đèn', mau: goKem, w: 0.78, d: 0.22, chat: 'go', yTreo: 1.26, cao: 0.64 },
      { ten: 'Hai tầng có đèn', mau: goKem, w: 1.57, d: 0.23, chat: 'go', yTreo: 1.52, cao: 0.68 }, { ten: 'Mây vòm hai tầng', mau: [], w: 0.82, d: 0.21, yTreo: 1.75 }],
  },
  {
    id: 'guong-tron',
    ten: 'Gương',
    tenKieu: 'Gương tròn',
    nhom: 'tuong',
    be: 'tuong',
    mau: ['#e2ad55', '#b0764e', '#fff3e0'],
    w: 0.6,
    d: 0.06,
    kieu: [
      { ten: 'Gương vòm', mau: ['#e2ad55', '#d9dee6', '#e5a08c'], w: 0.54 },
      { ten: 'Cánh hoa', mau: ['#e2ad55', '#d9dee6', '#e5a08c'], w: 0.64 },
      { ten: 'Viền sáng', mau: [], w: 0.92, chat: 'kim', yTreo: 1.18, cao: 0.92 },
      { ten: 'Viền sáng nhỏ', mau: [], w: 0.65, chat: 'kim', yTreo: 1.03, cao: 0.65 },
      { ten: 'Bo tròn viền sáng', mau: [], w: 1.22, chat: 'kim', yTreo: 1.17, cao: 0.95 },
      { ten: 'Bầu dục viền sáng', mau: [], w: 0.66, chat: 'kim', yTreo: 0.92, cao: 0.98 },
      { ten: 'Tròn khung gỗ', mau: goKem, w: 0.72, chat: 'go', yTreo: 1.17, cao: 0.72 },
    ],
  },
  { id: 'bang-ghim', ten: 'Bảng ghim', nhom: 'tuong', be: 'tuong', mau: ['#d6be9b', '#ebcfb6', '#e9c8bf', '#cfd8c2', '#c9d6dc'], w: 1.04, d: 0.03, yTreo: 0.93, cao: 0.51, chat: 'vai' },
  { id: 'gia-khan', ten: 'Giá khăn', nhom: 'tuong', be: 'tuong', mau: vaiKem, w: 0.54, d: 0.11, yTreo: 0.8, cao: 0.98 },
  { id: 'may-hat', ten: 'Máy hát', nhom: 'nho', be: 'nho', mau: ['#d98a86', '#8fb2a4', '#8fb0c4', '#eebc6e'], w: 0.44, d: 0.38, tenKieu: 'Hộp gỗ', kieu: [{ ten: 'Vali hoa', mau: [], w: 0.44, d: 0.38 }, { ten: 'Loa hoa', mau: [], w: 0.4, d: 0.4 }] },
  {
    id: 'lo-hoa',
    ten: 'Lọ hoa',
    tenKieu: 'Hoa hồng',
    nhom: 'nho',
    be: 'nho',
    mau: ['#8fb0c4', '#e9b9b3', '#a9c3b4', '#f0cd92'],
    w: 0.2,
    d: 0.2,
    kieu: [
      { ten: 'Cành đào', mau: ['#a9c3b4', '#8fb0c4', '#e9b9b3', '#fff3e0'] },
      { ten: 'Giỏ hoa cúc', mau: ['#e58a8f', '#f0c06a', '#b79ccc', '#8fb0cf'] },
    ],
  },
  { id: 'cuon-so', ten: 'Cuốn scrapbook', nhom: 'nho', be: 'nho', mau: ['#cf7f86', '#8fb2a4', '#8fb0c4', '#c9925f'], w: 0.26, d: 0.32 },
  { id: 'dep-bong', ten: 'Dép bông', tenKieu: 'Tai thỏ', nhom: 'nho', be: 'san', mau: ['#fbe3dc', '#fff3e0', '#c9b2dc', '#a9bfd3'], w: 0.28, d: 0.26, kieu: [{ ten: 'Dép kem', mau: [], w: 0.27, d: 0.24 }] },
  {
    id: 'chong-sach',
    ten: 'Chồng sách',
    tenKieu: 'Kính trên sách',
    nhom: 'nho',
    be: 'nho',
    mau: [],
    w: 0.3,
    d: 0.22,
    kieu: [
      { ten: 'Sách đang đọc', mau: [] },
      { ten: 'Sách và bát', mau: [], w: 0.27 },
    ],
  },
  { id: 'gio-len', ten: 'Giỏ', tenKieu: 'Giỏ len', nhom: 'nho', be: 'san', mau: [], w: 0.48, d: 0.48, tron: 1, kieu: [{ ten: 'Giỏ mây', mau: ['#d3b48a', '#f3e6d0', '#a97c54'], w: 0.39, d: 0.39 }, { ten: 'Khăn cuộn', mau: ['#e6d7bf', '#d3b48a', '#a97c54'], w: 0.37, d: 0.37 }] },
  { id: 'don-khan', ten: 'Đôn để khăn', nhom: 'nho', be: 'san', mau: vaiKem, w: 0.34, d: 0.34, tron: 1 },
  { id: 'voi-bon', ten: 'Vòi bồn đứng', nhom: 'nho', be: 'san', mau: [], w: 0.21, d: 0.28 },
  { id: 'lo-day', ten: 'Dãy lọ trống', nhom: 'nho', be: 'nho', mau: [], w: 1.86, d: 0.26 },
  { id: 'nen-doi', ten: 'Đôi nến', nhom: 'nho', be: 'nho', mau: [], w: 0.15, d: 0.06 },
  { id: 'khay-tra', ten: 'Khay trà bánh', nhom: 'nho', be: 'nho', mau: [], w: 0.4, d: 0.28 },
  { id: 'banh-kem', ten: 'Bánh kem hoa lan', nhom: 'nho', be: 'nho', mau: [], w: 0.34, d: 0.34 },
  {
    id: 'cay-la',
    ten: 'Cây trong nhà',
    tenKieu: 'Lá to',
    nhom: 'cay',
    be: 'san',
    mau: ['#ffffff', '#e9b9b3', '#a9bfd3', '#f0cd92'],
    w: 0.5,
    d: 0.5,
    tron: 1,
    kieu: [
      { ten: 'Lá xẻ', mau: ['#ffffff', '#f7e6cf', '#a87a4e'], w: 0.5 },
      { ten: 'Hoa tán tròn', mau: ['#ffffff', '#e9b9b3', '#a9bfd3', '#a9c9b6'], w: 0.48 },
      { ten: 'Cây ô liu', mau: chauKem, w: 0.87, d: 0.87 },
      { ten: 'Bình cành bông', mau: chauKem, w: 0.3, d: 0.3 },
      { ten: 'Cây lá chậu tròn', mau: chauKem, w: 0.5, d: 0.5 },
      { ten: 'Cây lá lớn', mau: ['#fbf6ec', '#f3dcc6', '#ecc9bb', '#d3dcc6', '#cddae0', '#d9a486'], w: 0.5, d: 0.5 },
      { ten: 'Cây lá rủ cao', mau: chauKem, w: 0.34, d: 0.34 },
      { ten: 'Lọ cành bông', mau: chauKem, w: 0.3, d: 0.3 },
      { ten: 'Bệ cây có đèn', mau: ['#f8f0e2', '#f3dcc6', '#ecc9bb', '#d3dcc6', '#cddae0'], w: 0.9, d: 1.2 },
    ],
  },
  {
    id: 'chau-nho',
    ten: 'Chậu nhỏ',
    tenKieu: 'Cây lá',
    nhom: 'cay',
    be: 'nho',
    mau: ['#f7d9d0', '#fff3e0', '#a9bfd3', '#f0cd92'],
    w: 0.16,
    d: 0.16,
    kieu: [
      { ten: 'Xương rồng', mau: ['#f7d9d0', '#fff3e0', '#a9bfd3', '#f0cd92'] },
      { ten: 'Sen đá', mau: ['#f7d9d0', '#fff3e0', '#a9bfd3', '#f0cd92'] },
      { ten: 'Bình lá xanh', mau: [], w: 0.28, d: 0.13 },
      { ten: 'Cây rủ', mau: chauKem, w: 0.2, d: 0.2 },
    ],
  },
  {
    id: 'cay-treo',
    ten: 'Dây leo treo',
    tenKieu: 'Dây tết trầu bà',
    nhom: 'cay',
    be: 'tuong',
    mau: ['#f7e6cf', '#e9b9b3', '#a9bfd3', '#a9c9b6'],
    w: 0.36,
    d: 0.3,
    kieu: [{ ten: 'Giỏ mây hoa trắng', mau: ['#e9a9a4', '#f0cd92', '#a9bfd3', '#a9c9b6'], w: 0.4, d: 0.2 }, { ten: 'Kệ góc cây rủ', mau: goKem, w: 0.42, d: 0.43, yTreo: 1.78, cao: 0.21 }],
  },
  { id: 'meo', ten: 'Nệm mèo', nhom: 'nho', be: 'nho', mau: ['#f3c3bd', '#b9d2c2', '#b9cde2', '#f3dba6', '#d8c6ea'], w: 0.45, d: 0.42, tenKieu: 'Nệm tròn', kieu: [{ ten: 'Giỏ mây', mau: [], w: 0.46, d: 0.42 }, { ten: 'Nhà vải', mau: [], w: 0.61, d: 0.56 }] },
  { id: 'cay-tha', ten: 'Cây treo trần', nhom: 'cay', be: 'tran', mau: [], w: 0.3, d: 0.3, tron: 1, yTreo: 2.66, tenKieu: 'Dây tết', kieu: [{ ten: 'Giỏ mây', mau: [], w: 0.5, d: 0.5 }, { ten: 'Chậu gốm', mau: [], w: 0.44, d: 0.26 }] },
  { id: 'chuong-gio', ten: 'Chuông gió hoa', nhom: 'nho', be: 'tran', mau: [], w: 0.18, d: 0.18, tron: 1, yTreo: 2.6 },
  { id: 'kinh-doc', ten: 'Kính đọc sách', nhom: 'nho', be: 'nho', mau: [], w: 0.15, d: 0.07 },
  { id: 'rem-voan', ten: 'Rèm voan', nhom: 'tuong', be: 'tuong', mau: ['#fbf4e8', '#ffffff', '#f3d9cf', '#d9e0cd', '#d3dfe5', '#e6d2b4'], w: 1.32, d: 0.1, yTreo: 0, cao: 2.44, cach: 0.21, tenKieu: 'Voan rộng', kieu: [
      { ten: 'Hai lớp', mau: ['#ddbe9e', '#f3eadb', '#e9c8bf', '#cfd8c2', '#c9d6dc'], w: 0.68, d: 0.14, cao: 2.41, cach: 0.03 },
      { ten: 'Voan hẹp', mau: ['#fbf4e8', '#ffffff', '#f3d9cf', '#d9e0cd', '#d3dfe5', '#e6d2b4'], w: 0.24, d: 0.12, cao: 2.41, cach: 0.03 },
      { ten: 'Voan mỏng', mau: ['#fbf4e8', '#ffffff', '#f3d9cf', '#d9e0cd', '#d3dfe5', '#e6d2b4'], w: 1.34, d: 0.1, cao: 2.38, cach: 0.11 },
    ] },
  { id: 'rem-xep', ten: 'Rèm xếp lớp', nhom: 'tuong', be: 'tuong', mau: ['#f0e3cf', '#ffffff', '#f3d9cf', '#d9e0cd', '#d3dfe5', '#e6d2b4'], w: 2.98, d: 0.08, yTreo: 1.94, cao: 0.47, cach: 0.005 },
];
export const timDo3 = new Map(do3.map((d) => [d.id, d]));
export const nhomDo3: [LoaiDo3['nhom'], string][] = [
  ['ngoi', 'Ngồi, nằm'],
  ['ban', 'Bàn, tủ'],
  ['den', 'Đèn'],
  ['tuong', 'Treo tường'],
  ['nho', 'Đồ nhỏ'],
  ['cay', 'Cây'],
];
export const tuong3: [string, string][] = [
  ['hoa-hong', 'Hoa hồng'],
  ['hoa-xanh', 'Hoa xanh'],
  ['soc', 'Sọc kem'],
  ['la', 'Lá nhỏ'],
  ['bi', 'Chấm bi'],
  ['cuoi', 'Dải hồng'],
];
export const san3: [string, string][] = [
  ['go', 'Gỗ mật ong'],
  ['go-sang', 'Gỗ sáng'],
  ['go-dam', 'Gỗ óc chó'],
];

const N = Math.PI / 2;
let dem = 0;
const m = (id: string, x: number, z: number, a = 0, mau?: string, y = 0, co = 1, tang?: 1): Mon3 => ({
    i: 5000 + dem++,
    id,
    x,
    y,
    z,
    a,
    mau: mau ?? timDo3.get(id)?.mau[0] ?? '#ffffff',
    co,
    ...(tang ? { tang } : {}),
  }),
  t = (id: string, x: number, z: number, a = 0, mau?: string, y = 0, co = 1) => m(id, x, z, a, mau, y, co, 1);
/** Số món trong cách bày mặc định trước ngày 28/12. */
export const SO_MON_CU = 44;
const VO0: Nha3['vo'] = {
  khach: { tuong: 'hoa-hong', san: 'go' },
  ngu: { tuong: 'hoa-xanh', san: 'go-sang' },
  hoa: { tuong: 'soc', san: 'go' },
  bep: { tuong: 'la', san: 'go-sang' },
  doc: { tuong: 'la', san: 'go' },
  thay: { tuong: 'cuoi', san: 'go-sang' },
  tam: { tuong: 'kem', san: 'go-sang' },
};
/** Cửa phòng tắm mở ra trên tường bắc phòng ngủ: món nào đang chắn lối thì dời vào trong phòng tắm, món khác giữ nguyên chỗ. */
export function themPhongTam(n: Nha3): Nha3 {
  if (!PHONG_TAM || (n.kieu && !/^(moi|kem)$/.test(n.kieu))) return n;
  const { x, w } = CUA_TAM;
  let k = 0;
  for (const q of n.mon) {
    const l = timDo3.get(q.id);
    if (!q.tang || !l || q.z < -2.75 || q.z > -1.5) continue;
    const d = theoKieu(l, q.kieu),
      c = Math.abs(Math.cos(q.a)),
      s = Math.abs(Math.sin(q.a)),
      nx = ((d.w * c + d.d * s) / 2) * q.co,
      nz = ((d.w * s + d.d * c) / 2) * q.co;
    if (Math.abs(q.x - x) > w / 2 - 0.06 + nx || l.be === 'tham') continue;
    if (l.be === 'tuong') {
      if (q.y < CUA_TAM.h + 0.15 && q.z < -2.5) Object.assign(q, { x: -1.15 + 0.6 * (k++ % 2), z: -2.95, a: Math.PI });
    } else if (l.be === 'san' && q.z - nz < -1.8) Object.assign(q, { x: -0.72 - 0.5 * (k++ % 2), z: -3.24 });
  }
  return n;
}
/** Góc chụp ảnh ở góc đông bắc phòng ngủ; chậu cây vốn ở đó dời sang bên kia giường. */
const GOC_ANH = { x: 2.38, z: -1.86 },
  CAY_CU = { x: 2.78, z: -2.2 },
  CAY_MOI = { x: -2.06, z: -2.28 };
/** Bản lưu có trước góc chụp ảnh: góc phòng còn trống (chỉ có chậu cây chưa dời) thì kê vào, có đồ khác thì để người chơi tự lấy trong khay. */
export function themGocAnh(n: Nha3) {
  if (n.gocAnh) return;
  n.gocAnh = 1;
  if (n.mon.some((q) => q.id === 'goc-anh')) return;
  const cham = (x0: number, z0: number, x1: number, z1: number, tru?: Mon3) =>
    n.mon.some((q) => {
      const l = timDo3.get(q.id);
      if (!q.tang || q === tru || !l || l.be !== 'san') return false;
      const k = theoKieu(l, q.kieu),
        c = Math.abs(Math.cos(q.a)),
        s = Math.abs(Math.sin(q.a)),
        w = ((k.w * c + k.d * s) / 2) * q.co,
        d = ((k.w * s + k.d * c) / 2) * q.co;
      return q.x + w > x0 && q.x - w < x1 && q.z + d > z0 && q.z - d < z1;
    });
  const cay = n.mon.find((q) => q.id === 'cay-la' && q.tang && Math.hypot(q.x - CAY_CU.x, q.z - CAY_CU.z) < 0.02);
  if (cham(1.62, -2.6, 3.2, -1.3, cay) || (cay && cham(CAY_MOI.x - 0.22, CAY_MOI.z - 0.22, CAY_MOI.x + 0.22, CAY_MOI.z + 0.22))) return;
  if (cay) Object.assign(cay, CAY_MOI, { co: Math.min(cay.co, 0.85) });
  n.mon.push({ i: Math.max(0, ...n.mon.map((q) => q.i)) + 1, id: 'goc-anh', x: GOC_ANH.x, y: 0, z: GOC_ANH.z, a: 0, mau: '#ffffff', co: 1, tang: 1 });
}
/** Cách bày của căn nhà hai tầng lúc mới vào. */
export function nha3MacDinh(): Nha3 {
  const cu = nha3Cu()
    .mon.filter((q) => q.x > -3.4)
    .map((q) => (q.id === 'meo' ? { ...q, mau: '#f3c3bd' } : q));
  dem = 200;
  return themPhongTam({
    hai: 1,
    gocAnh: 1,
    vo: structuredClone(VO0),
    mon: [
      ...cu,
      // phòng ngủ to
      t('giuong', 0, -1.42, 0, undefined, 0, 1.1),
      t('tu-dau-giuong', -1.32, -2.32),
      t('tu-dau-giuong', 1.32, -2.32),
      t('den-nam', -1.32, -2.32, 0, undefined, 0.54),
      t('chau-nho', 1.28, -2.34, 0, undefined, 0.54),
      t('gau-bong', -0.42, -1.5, 0.3, undefined, 0.6),
      t('tham-det', 0, 0.85, 0, '#6f9a86', 0, 0.95),
      t('tu-quan-ao', -2.86, -1.96, N),
      t('ban-trang-diem', -2.62, 1.0, N),
      t('dep-bong', 1.12, -0.7, 0.5),
      t('day-den', 0, -2.54, 0, undefined, 2.45),
      t('sofa-nhung', 2.68, 1.42, -N, '#8fb2a4', 0, 0.95),
      t('den-cay', 2.8, 0.22, -0.6),
      t('cay-la', CAY_MOI.x, CAY_MOI.z, 0.4, '#a9bfd3', 0, 0.85),
      t('pouf-len', 1.5, 1.35, 0, '#e9b9b3', 0, 0.9),
      t('khung-anh', 0, -2.59, 0, '#fbead6', 1.78, 1.1),
      t('khung-anh', 3.19, 1.2, -N, '#d8a06a', 1.7),
      t('khung-anh', 3.19, 1.85, -N, '#fbead6', 1.55, 0.7),
      t('cay-la', -2.8, 2.25, 1.2, '#e9b9b3', 0, 0.8),
      // góc đọc sách
      t('ke-sach', -7.7, 0.12, N),
      t('ke-sach', -7.7, 1.12, N, '#fbead6'),
      t('ghe-may-trung', -6.35, 0.85, 0.9),
      t('tham-det', -5.75, 0.45, 0, '#6f8fb0', 0, 0.82),
      t('tu-thap', -4.0, 1.0, -N),
      t('cuon-so', -4.0, 0.82, -N, '#8fb2a4', 0.637),
      t('chau-nho', -4.02, 1.32, 0, undefined, 0.637),
      t('den-cay', -7.0, 1.5, 0.7, '#a9c3b4'),
      t('chong-sach', -5.7, 1.1, 0.4),
      t('pouf-len', -5.2, 0.1, 0, '#eebc6e', 0, 0.9),
      t('khung-anh', -3.55, 1.0, -N, '#d8a06a', 1.65),
      t('khung-anh', -7.93, -1.05, N, '#fbead6', 1.6, 0.8),
      t('gio-len', -5.0, 1.45, 0.3),
      t('goc-anh', GOC_ANH.x, GOC_ANH.z),
    ],
  });
}
/** Cách bày của căn nhà một tầng trước ngày 28/12, để nhận ra bản lưu chưa dời món nào. */
export function nha3Cu(): Nha3 {
  dem = 0;
  dem = 0;
  return {
    vo: { khach: { tuong: 'hoa-hong', san: 'go' }, ngu: { tuong: 'hoa-xanh', san: 'go-sang' }, hoa: { tuong: 'soc', san: 'go' } },
    mon: [
      m('tham-det', 0.05, 0.35),
      m('sofa-nhung', 0, -1.75),
      m('ban-tra', 0.02, -0.05, 0.3),
      m('ghe-may-trung', -1.72, 0.1, 0.85),
      m('meo', -1.66, 0.15, 0.75, '#ffffff', 0.425),
      m('pouf-len', 1.35, 0.62, 0, '#8fb2a4'),
      m('den-cay', 1.42, -2.12, -0.2),
      m('cay-la', -2.72, -2.25),
      m('cay-la', 2.78, 2.2, 1.2, '#e9b9b3', 0, 0.82),
      m('ke-sach', -3.0, 1.55, N),
      m('lo-suoi', 2.98, -0.55, -N),
      m('tu-thap', 2.45, -2.33),
      m('may-hat', 2.3, -2.33, 0, undefined, 0.637),
      m('lo-hoa', 2.78, -2.36, 0, undefined, 0.637),
      m('gio-len', -1.05, 0.95, 0.3),
      m('chong-sach', -2.35, 0.72, 0.4),
      m('cuon-so', 0.2, 0.12, -0.2, undefined, 0.478),
      m('khay-tra', -0.12, 0.02, 0.35, undefined, 0.478),
      m('khung-anh', -1.75, -2.59, 0, undefined, 1.72),
      m('ke-treo', 1.86, -2.59, 0, undefined, 1.62),
      m('day-den', -1.95, -2.54, 0, undefined, 2.42),
      m('day-den', 1.95, -2.54, 0, undefined, 2.42),
      m('khung-anh', -3.19, 0.15, N, '#d8a06a', 1.75),
      m('khung-anh', -3.19, -0.42, N, '#fbead6', 1.55, 0.66),
      m('khung-anh', -3.19, 0.68, N, '#7a4f3a', 1.95, 0.6),
      m('giuong', -5.75, -1.4),
      m('tu-dau-giuong', -7.0, -2.32),
      m('tu-dau-giuong', -4.5, -2.32),
      m('den-nam', -7.0, -2.32, 0, undefined, 0.54),
      m('chau-nho', -4.55, -2.34, 0, undefined, 0.54),
      m('gau-bong', -6.12, -1.5, 0.3, undefined, 0.56),
      m('tham-det', -5.6, 0.55, 0, '#6f9a86', 0, 0.72),
      m('tu-quan-ao', -7.62, -1.5, N),
      m('ban-trang-diem', -7.28, 0.98, N),
      m('dep-bong', -4.62, -0.62, 0.5),
      m('day-den', -5.75, -2.54, 0, undefined, 2.3),
      m('khung-anh', -6.95, -2.59, 0, '#fbead6', 1.62),
      m('khung-anh', -4.45, -2.59, 0, '#fbead6', 1.62),
      m('cay-la', -3.92, 1.42, 0.4, '#a9bfd3', 0, 0.85),
      m('tham-det', 5.94, 0.5, 0.4, '#cc5f6b', 0, 0.82),
      m('day-den', 4.75, -2.54, 0, undefined, 2.5),
      m('day-den', 7.13, -2.54, 0, undefined, 2.5),
      m('pouf-len', 7.35, 0.75, 0, '#e9b9b3'),
      m('cay-la', 8.0, 1.4, 0.8, '#e9b9b3', 0, 0.9),
      // thêm 28/12: nhà của ai chưa dời đồ thì cũng có (xem docNha3)
      m('ke-treo', -3.55, 0.62, -N, '#fbead6', 1.5),
      m('pouf-len', -4.15, 0.5, 0, '#a9bfd3', 0, 0.8),
      m('chong-sach', -4.55, 0.98, -0.5),
      m('khung-anh', 8.33, 1.3, -N, '#d8a06a', 1.65, 0.85),
      m('khung-anh', 3.55, -0.55, N, '#fbead6', 1.7, 0.9),
      m('khung-anh', 3.55, -1.35, N, '#d8a06a', 1.55, 0.72),
    ],
  };
}
