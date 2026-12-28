// Căn nhà 3D: các phòng, cách xếp đồ lúc đầu, danh sách món đồ bày được.
import type { Mon3, Nha3 } from '../luu';

/** Bốn cạnh phòng tính bằng mét, phía trong tường. */
export interface Phong3 { id: string; ten: string; x0: number; x1: number; z0: number; z1: number }
export const phong3: Phong3[] = [
  { id: 'khach', ten: 'Phòng khách', x0: -3.2, x1: 3.2, z0: -2.6, z1: 2.6 },
  { id: 'bep', ten: 'Bếp', x0: -7.94, x1: -3.54, z0: -2.6, z1: 1.8 },
  { id: 'hoa', ten: 'Phòng hoa', x0: 3.54, x1: 8.34, z0: -2.6, z1: 1.8 },
];
/** Phòng ở tầng trên, cùng khung với phòng ngay bên dưới; ban công nằm trước phòng ngủ. */
export const phongTren: Phong3[] = [
  { id: 'ngu', ten: 'Phòng ngủ', x0: -3.2, x1: 3.2, z0: -2.6, z1: 2.6 },
  { id: 'thay', ten: 'Phòng thay đồ', x0: 3.54, x1: 8.34, z0: -2.6, z1: 1.8 },
  { id: 'doc', ten: 'Góc đọc sách', x0: -7.94, x1: -3.54, z0: -2.6, z1: 1.8 },
  { id: 'bancong', ten: 'Ban công', x0: -2.3, x1: 2.3, z0: 2.8, z1: 3.66 },
];
export const moiPhong = [...phong3, ...phongTren];
export const cuaTren = { doc: { x: -3.37, z: -.6, w: 1.1 }, thay: { x: 3.37, z: -.2, w: 1.2 }, bancong: { x: 0, z: 2.68, w: 1.3 } };
/** Cầu thang sát tường bắc: chân thang ở x0 (tầng dưới), đầu thang ở x1. */
export const THANG = { x0: -4.0, x1: -7.3, z0: -2.6, z1: -1.62, bac: 14 };
export const phongTai = (x: number, z: number, tang = 0) => (tang ? phongTren : phong3).find((p) => x > p.x0 - .18 && x < p.x1 + .18 && z > p.z0 - .1 && z < p.z1 + .18) ?? null;
/** Cửa thông phòng, trên tường trái và phải của phòng khách. */
export const cuaTrong = { bep: { x: -3.37, z: -1.2, w: 1 }, hoa: { x: 3.37, z: 1.1, w: 1 } };

export type Be3 = 'san' | 'tham' | 'tuong' | 'nho' | 'tran';
export interface LoaiDo3 { id: string; ten: string; nhom: 'ngoi' | 'ban' | 'den' | 'tuong' | 'nho' | 'cay'; be: Be3; mau: string[]; w: number; d: number; tron?: 1; mat?: { y: number; w: number; d: number }; /** Bộ chất liệu đổi được. */ chat?: BoChat; /** Các dáng khác của món; dáng đầu là chính món này. */ kieu?: KieuDo[]; tenKieu?: string }
export type BoChat = 'vai' | 'go' | 'may' | 'vang' | 'kim';
export interface KieuDo { ten: string; mau: string[]; w?: number; d?: number; tron?: 1 | 0; mat?: { y: number; w: number; d: number }; chat?: BoChat }
/** Tên các chất liệu trong mỗi bộ, chất đầu là chất gốc của món. */
export const chat3: Record<BoChat, string[]> = { vai: ['Vải thô', 'Nhung', 'Satin'], go: ['Vân gỗ', 'Sơn bóng', 'Sơn mờ'], may: ['Mây mật', 'Mây trắng', 'Mây nâu'], vang: ['Viền vàng', 'Viền bạc', 'Vàng hồng'], kim: ['Đồng', 'Bạc', 'Vàng hồng'] };
/** Món theo đúng dáng đang chọn: cỡ, màu, mặt bàn lấy theo dáng đó. */
const khoKieu = new Map<string, LoaiDo3>();
export function theoKieu(l: LoaiDo3, kieu = 0): LoaiDo3 { const q = kieu ? l.kieu?.[kieu - 1] : undefined; if (!q) return l; const k = l.id + kieu; let r = khoKieu.get(k); if (!r) { r = { ...l, ...q, ten: l.ten, tron: (q.tron ?? l.tron) || undefined, chat: q.chat ?? l.chat } as LoaiDo3; khoKieu.set(k, r); } return r; }
const maySac = ['#b9cba3', '#efb3ad', '#a9c3dd', '#f3d28c', '#cdb7e2', '#fff1dd'], vangSac = ['#f2b4bc', '#d6c0e2', '#a9c9b6', '#a8c2e2', '#f3d694', '#fff1e2'];
const tint = ['#ffffff', '#f6c9cb', '#cfe3cd', '#c9dcec', '#f8e2b4', '#ddcdea'];
const vai = ['#d98a86', '#8fb2a4', '#8fb0c4', '#eebc6e', '#b9a0cc', '#fdeedb'], go = ['#c08a5e', '#8a5a3f', '#e9c9a0', '#fbead6', '#a5bb9f', '#d9a7a0'];
export const do3: LoaiDo3[] = [
  { id: 'sofa-nhung', ten: 'Sofa', tenKieu: 'Lưng cong', nhom: 'ngoi', be: 'san', mau: vai, w: 2.05, d: .9, chat: 'vai', kieu: [{ ten: 'Vỏ sò', mau: vai, w: 2.0, d: .92, chat: 'vai' }, { ten: 'Khung mây', mau: vai, w: 1.96, d: .84, chat: 'vai' }] },
  { id: 'ghe-may-trung', ten: 'Ghế bành', tenKieu: 'Mây trứng', nhom: 'ngoi', be: 'san', mau: tint, w: .86, d: .84, tron: 1, kieu: [{ ten: 'Nhung múi', mau: vai, w: .92, d: .92, chat: 'vai' }] },
  { id: 'pouf-len', ten: 'Ghế đôn', tenKieu: 'Pouf len', nhom: 'ngoi', be: 'san', mau: vai, w: .66, d: .66, tron: 1, kieu: [{ ten: 'Đôn mây', mau: maySac, w: .42, d: .42, chat: 'may' }, { ten: 'Đôn vỏ sò', mau: vangSac, w: .42, d: .42, chat: 'vang' }] },
  { id: 'giuong', ten: 'Giường', tenKieu: 'Chăn ghép hoa', nhom: 'ngoi', be: 'san', mau: tint, w: 1.65, d: 2.32, kieu: [{ ten: 'Giường mây', mau: maySac, w: 1.56, d: 2.3, chat: 'may' }, { ten: 'Giường màn', mau: vangSac, w: 1.56, d: 2.34, chat: 'vang' }] },
  { id: 'tham-det', ten: 'Thảm', tenKieu: 'Dệt hoa', nhom: 'ngoi', be: 'tham', mau: ['#cc5f6b', '#6f9a86', '#6f8fb0', '#c98a4c'], w: 2.8, d: 2.8, tron: 1, kieu: [{ ten: 'Bông hoa', mau: ['#efaeb0', '#a9c9b6', '#a9c3dd', '#f0cd8e', '#cdb7e2'], w: 2.7, d: 2.7 }, { ten: 'Ô vuông', mau: ['#e79a9c', '#8fb79f', '#8fb0cf', '#e3b46c', '#b79ccc'], w: 2.8, d: 1.8, tron: 0 }] },
  { id: 'gau-bong', ten: 'Thú bông', tenKieu: 'Gấu', nhom: 'ngoi', be: 'nho', mau: ['#c9925f', '#fbe6cf', '#e8b0ab', '#a9bfd3'], w: .3, d: .28, kieu: [{ ten: 'Thỏ tai cụp', mau: ['#fbe6cf', '#e8b0ab', '#c9925f', '#a9bfd3'] }, { ten: 'Mèo tròn', mau: ['#b9b3ad', '#f3c79a', '#fbe6cf', '#e8b0ab'] }] },
  { id: 'ban-tra', ten: 'Bàn trà', tenKieu: 'Ba chân', nhom: 'ban', be: 'san', mau: ['#b9835a', '#8a5a3f', '#f2dfc6'], w: .9, d: .9, tron: 1, mat: { y: .478, w: .8, d: .8 }, chat: 'go', kieu: [{ ten: 'Trống mây', mau: ['#c89464', '#8a5a3f', '#f2dfc6'], chat: 'go' }, { ten: 'Mặt đá', mau: ['#fffaf3', '#f3c3bd', '#b9d2c2', '#b9cde2'], chat: 'kim' }] },
  { id: 'ke-sach', ten: 'Kệ sách', tenKieu: 'Gỗ chạm hoa', nhom: 'ban', be: 'san', mau: go, w: .95, d: .34, chat: 'go', kieu: [{ ten: 'Vòm khung vàng', mau: ['#fbead6', '#f3c3bd', '#b9d2c2', '#b9cde2', '#c08a5e'], w: .95, d: .32, chat: 'kim' }] },
  { id: 'tu-thap', ten: 'Tủ mây thấp', nhom: 'ban', be: 'san', mau: ['#e9c9a0', '#c08a5e', '#fbead6', '#a5bb9f', '#d9a7a0'], w: 1.08, d: .46, mat: { y: .637, w: 1, d: .38 }, chat: 'go', kieu: [{ ten: 'Sơn chân vàng', mau: ['#f3c3bd', '#b9d2c2', '#b9cde2', '#fbead6', '#d8c6ea'], chat: 'kim' }] },
  { id: 'tu-quan-ao', ten: 'Tủ quần áo', tenKieu: 'Sơn kem', nhom: 'ban', be: 'san', mau: tint, w: 1.16, d: .6, kieu: [{ ten: 'Tủ mây', mau: maySac, w: 1.28, d: .62, chat: 'may' }, { ten: 'Cửa kính', mau: vangSac, w: 1.28, d: .62, chat: 'vang' }] },
  { id: 'ban-trang-diem', ten: 'Bàn trang điểm', tenKieu: 'Sơn kem', nhom: 'ban', be: 'san', mau: tint, w: 1, d: .84, kieu: [{ ten: 'Bàn mây', mau: maySac, w: 1.04, d: .84, chat: 'may' }, { ten: 'Ba gương', mau: vangSac, w: 1.04, d: .84, chat: 'vang' }] },
  { id: 'guong-dung', ten: 'Gương đứng', tenKieu: 'Vòm đèn', nhom: 'ban', be: 'san', mau: [], w: .8, d: .34, chat: 'vang', kieu: [{ ten: 'Cánh hoa', mau: [], w: .86, d: .36 }, { ten: 'Bầu dục', mau: [], w: .74, d: .36 }] },
  { id: 'tu-dau-giuong', ten: 'Tủ đầu giường', tenKieu: 'Gỗ sơn', nhom: 'ban', be: 'san', mau: ['#fbead6', '#e9b9b3', '#c08a5e', '#a5bb9f'], w: .5, d: .42, mat: { y: .54, w: .46, d: .38 }, chat: 'go', kieu: [{ ten: 'Tủ mây', mau: maySac, w: .46, d: .46, mat: { y: .53, w: .4, d: .4 }, chat: 'may' }, { ten: 'Mặt đá', mau: [], w: .5, d: .4, mat: { y: .54, w: .46, d: .34 }, chat: 'vang' }] },
  { id: 'lo-suoi', ten: 'Lò sưởi', nhom: 'ban', be: 'san', mau: ['#fbead6', '#e9b9b3', '#a5bb9f', '#a9bfd3'], w: 1.5, d: .5 },
  { id: 'den-cay', ten: 'Đèn cây', tenKieu: 'Cổ cong', nhom: 'den', be: 'san', mau: ['#f2c98f', '#e9a9a4', '#a9c3b4', '#a9bfd3'], w: .36, d: .36, tron: 1, chat: 'kim', kieu: [{ ten: 'Đèn mây', mau: [], w: .44, d: .44, chat: 'may' }, { ten: 'Tua rua', mau: vangSac, w: .44, d: .44, chat: 'vang' }] },
  { id: 'den-nam', ten: 'Đèn ngủ', tenKieu: 'Đèn nấm', nhom: 'den', be: 'nho', mau: ['#e58f86', '#f0c98a', '#a9c3b4', '#c2afd6'], w: .26, d: .26, kieu: [{ ten: 'Thỏ con', mau: ['#e58f86', '#f0c98a', '#a9c3b4', '#c2afd6'] }, { ten: 'Tulip', mau: ['#f0a3a6', '#f6cf86', '#c9b2dc', '#fff0e2'] }] },
  { id: 'day-den', ten: 'Dây đèn', nhom: 'den', be: 'tuong', mau: [], w: 2.2, d: .1 },
  { id: 'khung-anh', ten: 'Tranh', tenKieu: 'Khung gỗ', nhom: 'tuong', be: 'tuong', mau: ['#b0764e', '#d8a06a', '#fbead6', '#7a4f3a'], w: .5, d: .06, chat: 'go', kieu: [{ ten: 'Bầu dục', mau: ['#fbead6', '#d8a06a', '#b0764e', '#f3c3bd'], w: .56 }, { ten: 'Cụm ba tranh', mau: ['#d8a06a', '#fbead6', '#b0764e', '#7a4f3a'], w: .62 }] },
  { id: 'ke-treo', ten: 'Kệ treo', nhom: 'tuong', be: 'tuong', tenKieu: 'Kệ gỗ', mau: ['#b0764e', '#fbead6', '#7a4f3a'], w: .9, d: .22, kieu: [{ ten: 'Vòng đồng', mau: ['#fbead6', '#b0764e', '#f3c3bd'], w: .72, chat: 'kim' }] },
  { id: 'guong-tron', ten: 'Gương', tenKieu: 'Gương tròn', nhom: 'tuong', be: 'tuong', mau: ['#e2ad55', '#b0764e', '#fff3e0'], w: .6, d: .06, kieu: [{ ten: 'Gương vòm', mau: ['#e2ad55', '#d9dee6', '#e5a08c'], w: .54 }, { ten: 'Cánh hoa', mau: ['#e2ad55', '#d9dee6', '#e5a08c'], w: .64 }] },
  { id: 'may-hat', ten: 'Máy hát', nhom: 'nho', be: 'nho', mau: ['#d98a86', '#8fb2a4', '#8fb0c4', '#eebc6e'], w: .44, d: .38 },
  { id: 'lo-hoa', ten: 'Lọ hoa', tenKieu: 'Hoa hồng', nhom: 'nho', be: 'nho', mau: ['#8fb0c4', '#e9b9b3', '#a9c3b4', '#f0cd92'], w: .2, d: .2, kieu: [{ ten: 'Cành đào', mau: ['#a9c3b4', '#8fb0c4', '#e9b9b3', '#fff3e0'] }, { ten: 'Giỏ hoa cúc', mau: ['#e58a8f', '#f0c06a', '#b79ccc', '#8fb0cf'] }] },
  { id: 'cuon-so', ten: 'Cuốn scrapbook', nhom: 'nho', be: 'nho', mau: ['#cf7f86', '#8fb2a4', '#8fb0c4', '#c9925f'], w: .26, d: .32 },
  { id: 'dep-bong', ten: 'Dép bông tai thỏ', nhom: 'nho', be: 'san', mau: ['#fbe3dc', '#fff3e0', '#c9b2dc', '#a9bfd3'], w: .28, d: .26 },
  { id: 'chong-sach', ten: 'Chồng sách', nhom: 'nho', be: 'nho', mau: [], w: .3, d: .22 },
  { id: 'gio-len', ten: 'Giỏ len', nhom: 'nho', be: 'san', mau: [], w: .48, d: .48, tron: 1 },
  { id: 'khay-tra', ten: 'Khay trà bánh', nhom: 'nho', be: 'nho', mau: [], w: .4, d: .28 },
  { id: 'banh-kem', ten: 'Bánh kem hoa lan', nhom: 'nho', be: 'nho', mau: [], w: .34, d: .34 },
  { id: 'cay-la', ten: 'Cây trong nhà', tenKieu: 'Lá to', nhom: 'cay', be: 'san', mau: ['#ffffff', '#e9b9b3', '#a9bfd3', '#f0cd92'], w: .5, d: .5, tron: 1, kieu: [{ ten: 'Lá xẻ', mau: ['#ffffff', '#f7e6cf', '#a87a4e'], w: .5 }, { ten: 'Hoa tán tròn', mau: ['#ffffff', '#e9b9b3', '#a9bfd3', '#a9c9b6'], w: .48 }] },
  { id: 'chau-nho', ten: 'Chậu nhỏ', tenKieu: 'Cây lá', nhom: 'cay', be: 'nho', mau: ['#f7d9d0', '#fff3e0', '#a9bfd3', '#f0cd92'], w: .16, d: .16, kieu: [{ ten: 'Xương rồng', mau: ['#f7d9d0', '#fff3e0', '#a9bfd3', '#f0cd92'] }, { ten: 'Sen đá', mau: ['#f7d9d0', '#fff3e0', '#a9bfd3', '#f0cd92'] }] },
  { id: 'meo', ten: 'Nệm mèo', nhom: 'nho', be: 'nho', mau: ['#f3c3bd', '#b9d2c2', '#b9cde2', '#f3dba6', '#d8c6ea'], w: .45, d: .42 },
];
export const timDo3 = new Map(do3.map((d) => [d.id, d]));
export const nhomDo3: [LoaiDo3['nhom'], string][] = [['ngoi', 'Ngồi, nằm'], ['ban', 'Bàn, tủ'], ['den', 'Đèn'], ['tuong', 'Treo tường'], ['nho', 'Đồ nhỏ'], ['cay', 'Cây']];
export const tuong3: [string, string][] = [['hoa-hong', 'Hoa hồng'], ['hoa-xanh', 'Hoa xanh'], ['soc', 'Sọc kem'], ['la', 'Lá nhỏ'], ['bi', 'Chấm bi'], ['cuoi', 'Dải hồng']];
export const san3: [string, string][] = [['go', 'Gỗ mật ong'], ['go-sang', 'Gỗ sáng'], ['go-dam', 'Gỗ óc chó']];

const N = Math.PI / 2; let dem = 0;
const m = (id: string, x: number, z: number, a = 0, mau?: string, y = 0, co = 1, tang?: 1): Mon3 => ({ i: 5000 + dem++, id, x, y, z, a, mau: mau ?? timDo3.get(id)?.mau[0] ?? '#ffffff', co, ...(tang ? { tang } : {}) }), t = (id: string, x: number, z: number, a = 0, mau?: string, y = 0, co = 1) => m(id, x, z, a, mau, y, co, 1);
/** Số món trong cách bày mặc định trước ngày 28/12. */
export const SO_MON_CU = 44;
const VO0: Nha3['vo'] = { khach: { tuong: 'hoa-hong', san: 'go' }, ngu: { tuong: 'hoa-xanh', san: 'go-sang' }, hoa: { tuong: 'soc', san: 'go' }, bep: { tuong: 'la', san: 'go-sang' }, doc: { tuong: 'la', san: 'go' }, thay: { tuong: 'cuoi', san: 'go-sang' } };
/** Cách bày của căn nhà hai tầng lúc mới vào. */
export function nha3MacDinh(): Nha3 {
  const cu = nha3Cu().mon.filter((q) => q.x > -3.4).map((q) => (q.id === 'meo' ? { ...q, mau: '#f3c3bd' } : q)); dem = 200;
  return { hai: 1, vo: structuredClone(VO0), mon: [...cu,
    // phòng ngủ to
    t('giuong', 0, -1.42, 0, undefined, 0, 1.1), t('tu-dau-giuong', -1.32, -2.32), t('tu-dau-giuong', 1.32, -2.32), t('den-nam', -1.32, -2.32, 0, undefined, .54), t('chau-nho', 1.28, -2.34, 0, undefined, .54), t('gau-bong', -.42, -1.5, .3, undefined, .6), t('tham-det', 0, .85, 0, '#6f9a86', 0, .95),
    t('tu-quan-ao', -2.86, -1.96, N), t('ban-trang-diem', -2.62, 1.0, N), t('dep-bong', 1.12, -.7, .5), t('day-den', 0, -2.54, 0, undefined, 2.45), t('sofa-nhung', 2.68, 1.42, -N, '#8fb2a4', 0, .95), t('den-cay', 2.8, .22, -.6), t('cay-la', 2.78, -2.2, .4, '#a9bfd3'), t('pouf-len', 1.5, 1.35, 0, '#e9b9b3', 0, .9), t('khung-anh', 0, -2.59, 0, '#fbead6', 1.78, 1.1), t('khung-anh', 3.19, 1.2, -N, '#d8a06a', 1.7), t('khung-anh', 3.19, 1.85, -N, '#fbead6', 1.55, .7), t('cay-la', -2.8, 2.25, 1.2, '#e9b9b3', 0, .8),
    // góc đọc sách
    t('ke-sach', -7.7, .12, N), t('ke-sach', -7.7, 1.12, N, '#fbead6'), t('ghe-may-trung', -6.35, .85, .9), t('tham-det', -5.75, .45, 0, '#6f8fb0', 0, .82), t('tu-thap', -4.0, 1.0, -N), t('cuon-so', -4.0, .82, -N, '#8fb2a4', .637), t('chau-nho', -4.02, 1.32, 0, undefined, .637), t('den-cay', -7.0, 1.5, .7, '#a9c3b4'), t('chong-sach', -5.7, 1.1, .4), t('pouf-len', -5.2, .1, 0, '#eebc6e', 0, .9), t('khung-anh', -3.55, 1.0, -N, '#d8a06a', 1.65), t('khung-anh', -7.93, -1.05, N, '#fbead6', 1.6, .8), t('gio-len', -5.0, 1.45, .3),
  ] };
}
/** Cách bày của căn nhà một tầng trước ngày 28/12, để nhận ra bản lưu chưa dời món nào. */
export function nha3Cu(): Nha3 {
  dem = 0;
  dem = 0;
  return {
    vo: { khach: { tuong: 'hoa-hong', san: 'go' }, ngu: { tuong: 'hoa-xanh', san: 'go-sang' }, hoa: { tuong: 'soc', san: 'go' } },
    mon: [
      m('tham-det', .05, .35), m('sofa-nhung', 0, -1.75), m('ban-tra', .02, -.05, .3), m('ghe-may-trung', -1.72, .1, .85), m('meo', -1.66, .15, .75, '#ffffff', .425), m('pouf-len', 1.35, .62, 0, '#8fb2a4'), m('den-cay', 1.42, -2.12, -.2),
      m('cay-la', -2.72, -2.25), m('cay-la', 2.78, 2.2, 1.2, '#e9b9b3', 0, .82), m('ke-sach', -3.0, 1.55, N), m('lo-suoi', 2.98, -.55, -N), m('tu-thap', 2.45, -2.33), m('may-hat', 2.3, -2.33, 0, undefined, .637), m('lo-hoa', 2.78, -2.36, 0, undefined, .637), m('gio-len', -1.05, .95, .3), m('chong-sach', -2.35, .72, .4), m('cuon-so', .2, .12, -.2, undefined, .478), m('khay-tra', -.12, .02, .35, undefined, .478),
      m('khung-anh', -1.75, -2.59, 0, undefined, 1.72), m('ke-treo', 1.86, -2.59, 0, undefined, 1.62), m('day-den', -1.95, -2.54, 0, undefined, 2.42), m('day-den', 1.95, -2.54, 0, undefined, 2.42), m('khung-anh', -3.19, .15, N, '#d8a06a', 1.75), m('khung-anh', -3.19, -.42, N, '#fbead6', 1.55, .66), m('khung-anh', -3.19, .68, N, '#7a4f3a', 1.95, .6),
      m('giuong', -5.75, -1.4), m('tu-dau-giuong', -7.0, -2.32), m('tu-dau-giuong', -4.5, -2.32), m('den-nam', -7.0, -2.32, 0, undefined, .54), m('chau-nho', -4.55, -2.34, 0, undefined, .54), m('gau-bong', -6.12, -1.5, .3, undefined, .56), m('tham-det', -5.6, .55, 0, '#6f9a86', 0, .72),
      m('tu-quan-ao', -7.62, -1.5, N), m('ban-trang-diem', -7.28, .98, N), m('dep-bong', -4.62, -.62, .5), m('day-den', -5.75, -2.54, 0, undefined, 2.3), m('khung-anh', -6.95, -2.59, 0, '#fbead6', 1.62), m('khung-anh', -4.45, -2.59, 0, '#fbead6', 1.62), m('cay-la', -3.92, 1.42, .4, '#a9bfd3', 0, .85),
      m('tham-det', 5.94, .5, .4, '#cc5f6b', 0, .82), m('day-den', 4.75, -2.54, 0, undefined, 2.5), m('day-den', 7.13, -2.54, 0, undefined, 2.5), m('pouf-len', 7.35, .75, 0, '#e9b9b3'), m('cay-la', 8.0, 1.4, .8, '#e9b9b3', 0, .9),
      // thêm 28/12: nhà của ai chưa dời đồ thì cũng có (xem docNha3)
      m('ke-treo', -3.55, .62, -N, '#fbead6', 1.5), m('pouf-len', -4.15, .5, 0, '#a9bfd3', 0, .8), m('chong-sach', -4.55, .98, -.5), m('khung-anh', 8.33, 1.3, -N, '#d8a06a', 1.65, .85), m('khung-anh', 3.55, -.55, N, '#fbead6', 1.7, .9), m('khung-anh', 3.55, -1.35, N, '#d8a06a', 1.55, .72),
    ],
  };
}
