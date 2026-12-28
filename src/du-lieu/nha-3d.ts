// Căn nhà 3D: các phòng, cách xếp đồ lúc đầu, danh sách món đồ bày được.
import type { Mon3, Nha3 } from '../luu';

/** Bốn cạnh phòng tính bằng mét, phía trong tường. */
export interface Phong3 { id: string; ten: string; x0: number; x1: number; z0: number; z1: number }
export const phong3: Phong3[] = [
  { id: 'khach', ten: 'Phòng khách', x0: -3.2, x1: 3.2, z0: -2.6, z1: 2.6 },
  { id: 'ngu', ten: 'Phòng ngủ', x0: -7.94, x1: -3.54, z0: -2.6, z1: 1.8 },
  { id: 'hoa', ten: 'Phòng hoa', x0: 3.54, x1: 8.34, z0: -2.6, z1: 1.8 },
];
/** Phòng ở tầng trên, cùng khung với phòng ngay bên dưới. */
export const phongTren: Phong3[] = [{ id: 'thay', ten: 'Phòng thay đồ', x0: 3.54, x1: 8.34, z0: -2.6, z1: 1.8 }];
export const CUA_THAY = { x: 3.37, z: -.2, w: 1.2 };
export const phongTai = (x: number, z: number, tang = 0) => (tang ? phongTren : phong3).find((p) => x > p.x0 - .18 && x < p.x1 + .18 && z > p.z0 - .1 && z < p.z1 + .18) ?? null;
/** Cửa thông phòng, trên tường trái và phải của phòng khách. */
export const cuaTrong = { ngu: { x: -3.37, z: -1.2, w: 1 }, hoa: { x: 3.37, z: 1.1, w: 1 } };

export type Be3 = 'san' | 'tham' | 'tuong' | 'nho' | 'tran';
export interface LoaiDo3 { id: string; ten: string; nhom: 'ngoi' | 'ban' | 'den' | 'tuong' | 'nho' | 'cay'; be: Be3; mau: string[]; w: number; d: number; tron?: 1; mat?: { y: number; w: number; d: number }; }
const tint = ['#ffffff', '#f6c9cb', '#cfe3cd', '#c9dcec', '#f8e2b4', '#ddcdea'];
const vai = ['#d98a86', '#8fb2a4', '#8fb0c4', '#eebc6e', '#b9a0cc', '#fdeedb'], go = ['#c08a5e', '#8a5a3f', '#e9c9a0', '#fbead6', '#a5bb9f', '#d9a7a0'];
export const do3: LoaiDo3[] = [
  { id: 'sofa-nhung', ten: 'Sofa nhung', nhom: 'ngoi', be: 'san', mau: vai, w: 2.05, d: .9 },
  { id: 'ghe-may-trung', ten: 'Ghế mây trứng', nhom: 'ngoi', be: 'san', mau: tint, w: .86, d: .84, tron: 1 },
  { id: 'pouf-len', ten: 'Pouf len', nhom: 'ngoi', be: 'san', mau: vai, w: .66, d: .66, tron: 1 },
  { id: 'giuong', ten: 'Giường chăn ghép hoa', nhom: 'ngoi', be: 'san', mau: tint, w: 1.65, d: 2.32 },
  { id: 'tham-det', ten: 'Thảm hoa', nhom: 'ngoi', be: 'tham', mau: ['#cc5f6b', '#6f9a86', '#6f8fb0', '#c98a4c'], w: 2.8, d: 2.8, tron: 1 },
  { id: 'gau-bong', ten: 'Gấu bông', nhom: 'ngoi', be: 'nho', mau: ['#c9925f', '#fbe6cf', '#e8b0ab', '#a9bfd3'], w: .3, d: .28 },
  { id: 'ban-tra', ten: 'Bàn trà tròn', nhom: 'ban', be: 'san', mau: ['#b9835a', '#8a5a3f', '#f2dfc6'], w: .9, d: .9, tron: 1, mat: { y: .478, w: .8, d: .8 } },
  { id: 'ke-sach', ten: 'Kệ sách', nhom: 'ban', be: 'san', mau: go, w: .95, d: .34 },
  { id: 'tu-thap', ten: 'Tủ mây thấp', nhom: 'ban', be: 'san', mau: ['#e9c9a0', '#c08a5e', '#fbead6', '#a5bb9f', '#d9a7a0'], w: 1.08, d: .46, mat: { y: .637, w: 1, d: .38 } },
  { id: 'tu-quan-ao', ten: 'Tủ quần áo', nhom: 'ban', be: 'san', mau: tint, w: 1.16, d: .6 },
  { id: 'ban-trang-diem', ten: 'Bàn trang điểm', nhom: 'ban', be: 'san', mau: tint, w: 1, d: .84 },
  { id: 'tu-dau-giuong', ten: 'Tủ đầu giường', nhom: 'ban', be: 'san', mau: ['#fbead6', '#e9b9b3', '#c08a5e', '#a5bb9f'], w: .5, d: .42, mat: { y: .54, w: .46, d: .38 } },
  { id: 'lo-suoi', ten: 'Lò sưởi', nhom: 'ban', be: 'san', mau: ['#fbead6', '#e9b9b3', '#a5bb9f', '#a9bfd3'], w: 1.5, d: .5 },
  { id: 'den-cay', ten: 'Đèn cây', nhom: 'den', be: 'san', mau: ['#f2c98f', '#e9a9a4', '#a9c3b4', '#a9bfd3'], w: .36, d: .36, tron: 1 },
  { id: 'den-nam', ten: 'Đèn nấm', nhom: 'den', be: 'nho', mau: ['#e58f86', '#f0c98a', '#a9c3b4', '#c2afd6'], w: .26, d: .26 },
  { id: 'day-den', ten: 'Dây đèn', nhom: 'den', be: 'tuong', mau: [], w: 2.2, d: .1 },
  { id: 'khung-anh', ten: 'Tranh hoa', nhom: 'tuong', be: 'tuong', mau: ['#b0764e', '#d8a06a', '#fbead6', '#7a4f3a'], w: .5, d: .06 },
  { id: 'ke-treo', ten: 'Kệ treo', nhom: 'tuong', be: 'tuong', mau: ['#b0764e', '#fbead6', '#7a4f3a'], w: .9, d: .22 },
  { id: 'guong-tron', ten: 'Gương tròn', nhom: 'tuong', be: 'tuong', mau: ['#e2ad55', '#b0764e', '#fff3e0'], w: .6, d: .06 },
  { id: 'may-hat', ten: 'Máy hát', nhom: 'nho', be: 'nho', mau: ['#d98a86', '#8fb2a4', '#8fb0c4', '#eebc6e'], w: .44, d: .38 },
  { id: 'lo-hoa', ten: 'Lọ hoa', nhom: 'nho', be: 'nho', mau: ['#8fb0c4', '#e9b9b3', '#a9c3b4', '#f0cd92'], w: .2, d: .2 },
  { id: 'cuon-so', ten: 'Cuốn scrapbook', nhom: 'nho', be: 'nho', mau: ['#cf7f86', '#8fb2a4', '#8fb0c4', '#c9925f'], w: .26, d: .32 },
  { id: 'dep-bong', ten: 'Dép bông tai thỏ', nhom: 'nho', be: 'san', mau: ['#fbe3dc', '#fff3e0', '#c9b2dc', '#a9bfd3'], w: .28, d: .26 },
  { id: 'chong-sach', ten: 'Chồng sách', nhom: 'nho', be: 'nho', mau: [], w: .3, d: .22 },
  { id: 'gio-len', ten: 'Giỏ len', nhom: 'nho', be: 'san', mau: [], w: .48, d: .48, tron: 1 },
  { id: 'khay-tra', ten: 'Khay trà bánh', nhom: 'nho', be: 'nho', mau: [], w: .4, d: .28 },
  { id: 'banh-kem', ten: 'Bánh kem hoa lan', nhom: 'nho', be: 'nho', mau: [], w: .34, d: .34 },
  { id: 'cay-la', ten: 'Cây lá to', nhom: 'cay', be: 'san', mau: ['#ffffff', '#e9b9b3', '#a9bfd3', '#f0cd92'], w: .5, d: .5, tron: 1 },
  { id: 'chau-nho', ten: 'Chậu cây nhỏ', nhom: 'cay', be: 'nho', mau: ['#f7d9d0', '#fff3e0', '#a9bfd3', '#f0cd92'], w: .16, d: .16 },
  { id: 'meo', ten: 'Mèo ngủ', nhom: 'nho', be: 'nho', mau: [], w: .45, d: .42 },
];
export const timDo3 = new Map(do3.map((d) => [d.id, d]));
export const nhomDo3: [LoaiDo3['nhom'], string][] = [['ngoi', 'Ngồi, nằm'], ['ban', 'Bàn, tủ'], ['den', 'Đèn'], ['tuong', 'Treo tường'], ['nho', 'Đồ nhỏ'], ['cay', 'Cây']];
export const tuong3: [string, string][] = [['hoa-hong', 'Hoa hồng'], ['hoa-xanh', 'Hoa xanh'], ['soc', 'Sọc kem'], ['la', 'Lá nhỏ'], ['bi', 'Chấm bi']];
export const san3: [string, string][] = [['go', 'Gỗ mật ong'], ['go-sang', 'Gỗ sáng'], ['go-dam', 'Gỗ óc chó']];

const N = Math.PI / 2; let dem = 0;
const m = (id: string, x: number, z: number, a = 0, mau?: string, y = 0, co = 1): Mon3 => ({ i: 5000 + dem++, id, x, y, z, a, mau: mau ?? timDo3.get(id)?.mau[0] ?? '#ffffff', co });
/** Số món trong cách bày mặc định trước ngày 28/12. */
export const SO_MON_CU = 44;
export function nha3MacDinh(): Nha3 {
  dem = 0;
  return {
    vo: { khach: { tuong: 'hoa-hong', san: 'go' }, ngu: { tuong: 'hoa-xanh', san: 'go-sang' }, hoa: { tuong: 'soc', san: 'go' } },
    mon: [
      m('tham-det', .05, .35), m('sofa-nhung', 0, -1.75), m('ban-tra', .02, -.05, .3), m('ghe-may-trung', -1.72, .1, .85), m('meo', -1.66, .15, .75, undefined, .425), m('pouf-len', 1.35, .62, 0, '#8fb2a4'), m('den-cay', 1.42, -2.12, -.2),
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
