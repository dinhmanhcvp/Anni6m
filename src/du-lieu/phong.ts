import type { PhongLuu } from '../luu';

export interface Khung { x: number; y: number; w: number; h: number }
/** Mỗi phòng là một dòng dữ liệu. Thêm phòng mới (ngủ, bếp, phòng lưu hoa...) là thêm một mục ở đây. */
export interface LoaiPhong {
  id: string; ten: string; rong: number;
  cuaSo?: Khung; cua?: Khung & { toi: 'vuon' };
  macDinh: PhongLuu;
}
export const cacPhong: LoaiPhong[] = [
  {
    id: 'khach', ten: 'Phòng khách', rong: 1900,
    cuaSo: { x: 690, y: 118, w: 384, h: 512 },
    cua: { x: 1296, y: 344, w: 270, h: 657, toi: 'vuon' },
    macDinh: {
      tuong: { id: 'hoa-nhi', mau: '#f6e6d8' }, san: { id: 'go-sang', mau: '#e6c49c' },
      mon: [
        { i: 1, id: 'tham-det', x: .47, y: .915, mau: 0, co: 1, lop: 0 },
        { i: 2, id: 'tu-quan-ao', x: .125, y: .752, mau: 0, co: 1, lop: 0 },
        { i: 3, id: 'sofa-nhung', x: .455, y: .8, mau: 0, co: 1, lop: 0 },
        { i: 4, id: 'den-cay', x: .625, y: .765, mau: 2, co: 1, lop: 0, bat: 1 },
        { i: 5, id: 'khung-anh', x: .285, y: .33, mau: 0, co: 1, lop: 0 },
        { i: 6, id: 'ban-trang-diem', x: .915, y: .755, mau: 0, co: 1, lop: 0 },
        { i: 7, id: 'cay-la', x: .275, y: .762, mau: 5, co: 1, lop: 0 },
      ],
    },
  },
];
export const timPhong = (id: string) => cacPhong.find((p) => p.id === id) ?? cacPhong[0];
