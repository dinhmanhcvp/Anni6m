import type { PhongLuu } from '../luu';

export interface Khung {
  x: number;
  y: number;
  w: number;
  h: number;
}
/** Mỗi phòng là một dòng dữ liệu. Thêm phòng mới (ngủ, bếp, phòng lưu hoa...) là thêm một mục ở đây. */
export interface LoaiPhong {
  id: string;
  ten: string;
  rong: number;
  cuaSo?: Khung;
  cua: (Khung & { toi: 'vuon' | 'phong-hoa'; hinh: string; kinh: { x: number; y: number; w: number; h: number; vom: number } | null })[];
  macDinh: PhongLuu;
}
export const cacPhong: LoaiPhong[] = [
  {
    id: 'khach',
    ten: 'Phòng khách',
    rong: 2300,
    cuaSo: { x: 690, y: 118, w: 384, h: 512 },
    cua: [
      { x: 1296, y: 344, w: 270, h: 657, toi: 'vuon', hinh: 'cua-ra-vuon', kinh: { x: 45, y: 58, w: 180, h: 270, vom: 88 } },
      { x: 1964, y: 344, w: 270, h: 657, toi: 'phong-hoa', hinh: 'cua-phong-hoa', kinh: null },
    ],
    macDinh: {
      tuong: { id: 'hoa-nhi', mau: '#f6e6d8' },
      san: { id: 'go-sang', mau: '#e6c49c' },
      mon: [
        { i: 1, id: 'tham-det', x: 0.388, y: 0.915, mau: 0, co: 1, lop: 0 },
        { i: 2, id: 'tu-quan-ao', x: 0.103, y: 0.752, mau: 0, co: 1, lop: 0 },
        { i: 3, id: 'sofa-nhung', x: 0.376, y: 0.8, mau: 0, co: 1, lop: 0 },
        { i: 4, id: 'den-cay', x: 0.516, y: 0.765, mau: 2, co: 1, lop: 0, bat: 1 },
        { i: 5, id: 'khung-anh', x: 0.235, y: 0.33, mau: 0, co: 1, lop: 0 },
        { i: 6, id: 'ban-trang-diem', x: 0.756, y: 0.755, mau: 0, co: 1, lop: 0 },
        { i: 8, id: 'ban-tra', x: 0.5, y: 0.955, mau: 0, co: 0.92, lop: 0 },
        { i: 9, id: 'cuon-so', x: 0.5, y: 0.9, mau: 0, co: 1, lop: 0, tren: 8 },
        { i: 7, id: 'cay-la', x: 0.227, y: 0.762, mau: 5, co: 1, lop: 0 },
      ],
    },
  },
];
export const timPhong = (id: string) => cacPhong.find((p) => p.id === id) ?? cacPhong[0];
