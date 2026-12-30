export type NhomDoMac = 'toc' | 'vay' | 'ao' | 'duoi' | 'khoac' | 'giay' | 'phu-kien';
export interface MonDoMac {
  id: string;
  ten: string;
  nhom: NhomDoMac;
  mau: string[];
}

const diu = ['#eab8b0', '#fff6ea', '#a9bf9d', '#a9bdd0', '#f0d59c', '#cbb4d6', '#c98b86', '#7b6a62'];
const da = ['#a9805c', '#6b4a3a', '#fff6ea', '#c98b86', '#3f3532', '#d9b98f'];
export const mauToc = ['#4a332a', '#2f2422', '#6b4a3a', '#8c5c41', '#b07f56', '#d0a274', '#a5695a', '#c48f97', '#8f8aa8'];
export const mauDa = ['#ffe6d6', '#ffdcc6', '#f6cbaa', '#e2ac84', '#bb8159'];

// Hình của mỗi món: <nhom>_<id>_mau và <nhom>_<id>_net (tóc có thêm _sau và _truoc), chung khung 600 x 1200
export const trangPhuc: MonDoMac[] = [
  { id: 'dai-thang', ten: 'Dài thẳng', nhom: 'toc', mau: mauToc },
  { id: 'xoan-loi', ten: 'Xoăn lơi', nhom: 'toc', mau: mauToc },
  { id: 'ngang-cam', ten: 'Ngang cằm', nhom: 'toc', mau: mauToc },
  { id: 'buoc-cao', ten: 'Buộc cao', nhom: 'toc', mau: mauToc },
  { id: 'tet-hai-ben', ten: 'Tết hai bên', nhom: 'toc', mau: mauToc },
  { id: 'hoa-nhi', ten: 'Váy hoa nhí', nhom: 'vay', mau: diu },
  { id: 'yem', ten: 'Váy yếm', nhom: 'vay', mau: ['#93a9c2', '#c9a27c', '#eab8b0', '#a9bf9d', '#7b6a62', '#cbb4d6'] },
  { id: 'len-dai', ten: 'Váy len dài', nhom: 'vay', mau: ['#c98b86', '#e9d8c3', '#a9bf9d', '#8b9bb3', '#8b6a52', '#cbb4d6'] },
  { id: 'ao-dai', ten: 'Áo dài', nhom: 'vay', mau: ['#ffffff', '#f7d9d3', '#dfe8d8', '#d8e4ec', '#f6e6bd', '#e2d6ea'] },
  { id: 'thun', ten: 'Áo thun', nhom: 'ao', mau: diu },
  { id: 'so-mi', ten: 'Sơ mi tay phồng', nhom: 'ao', mau: ['#fffaf2', '#f7dcd6', '#dfe8d8', '#d8e4ec', '#f6e6bd', '#e2d6ea'] },
  { id: 'len', ten: 'Áo len cổ lọ', nhom: 'ao', mau: diu },
  { id: 'xep-ly', ten: 'Chân váy xếp ly', nhom: 'duoi', mau: ['#b9a08a', '#eab8b0', '#93a9c2', '#fff6ea', '#7b6a62', '#a9bf9d'] },
  { id: 'jean', ten: 'Jean ống rộng', nhom: 'duoi', mau: ['#93a9c2', '#6f86a3', '#e9d8c3', '#fff6ea', '#7b6a62', '#c2afa0'] },
  { id: 'vay-dai', ten: 'Chân váy dài', nhom: 'duoi', mau: ['#e8d2b4', '#eab8b0', '#a9bf9d', '#a9bdd0', '#8b6a52', '#fff6ea'] },
  { id: 'cardigan', ten: 'Cardigan', nhom: 'khoac', mau: ['#dba39b', '#e9d8c3', '#a9bf9d', '#a9bdd0', '#8b6a52', '#cbb4d6'] },
  { id: 'ao-mua', ten: 'Áo mưa', nhom: 'khoac', mau: ['#f3cf74', '#a9bdd0', '#eab8b0', '#a9bf9d', '#fff6ea', '#c98b86'] },
  { id: 'bup-be', ten: 'Giày búp bê', nhom: 'giay', mau: da },
  { id: 'sneaker', ten: 'Sneaker', nhom: 'giay', mau: ['#fff6ea', '#eab8b0', '#a9bdd0', '#a9bf9d', '#f0d59c', '#7b6a62'] },
  { id: 'bot', ten: 'Bốt thấp', nhom: 'giay', mau: da },
  { id: 'no-toc', ten: 'Nơ tóc', nhom: 'phu-kien', mau: diu },
  { id: 'mu-rom', ten: 'Mũ rơm', nhom: 'phu-kien', mau: [] },
  { id: 'kinh', ten: 'Kính', nhom: 'phu-kien', mau: ['#8a6a50', '#c9a45c', '#3f3532', '#c98b86'] },
  { id: 'ngoc-trai', ten: 'Kẹp ngọc trai', nhom: 'phu-kien', mau: [] },
];
export const nhomMac: [NhomDoMac | 'da', string][] = [
  ['vay', 'Váy liền'],
  ['ao', 'Áo'],
  ['duoi', 'Quần, váy'],
  ['khoac', 'Khoác'],
  ['giay', 'Giày'],
  ['phu-kien', 'Phụ kiện'],
  ['toc', 'Tóc'],
  ['da', 'Da'],
];

export const diemNhan = [
  ['', 'Không'],
  ['hoa-nho', 'Hoa nhỏ'],
  ['ngoi-sao', 'Ngôi sao'],
  ['trai-tim', 'Trái tim'],
] as const;
export const mauMa = ['#f4a59b', '#f0958f', '#f7b59a', '#e88b9a', '#d98a78', '#f3a9bd'];
export const mauMat = ['#d9a28f', '#c98b86', '#b9906f', '#c3a0c9', '#9fb7cf', '#a9bf9d', '#e6b36a', '#8d6a72'];
export const mauMoi = ['#dd7f78', '#c9605f', '#e89a86', '#b8514f', '#e58fa0', '#a85a52', '#f0a59a', '#9c4657'];
export const mauDiem = ['#f7b7c0', '#fff3d6', '#f0c76a', '#c3b2e0', '#a9cfe0', '#ffffff'];
