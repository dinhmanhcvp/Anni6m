// Tủ đồ của bản 3D. Mỗi món trỏ tới tên lưới trong mo-hinh/nhan-vat.glb, món có `them` thì trong mo-hinh/tu-do-them.glb.
// Thêm món mới: thêm lưới vào file .glb rồi thêm một dòng ở đây.
export type NhomMac3 = 'vay' | 'khoac' | 'toc' | 'giay' | 'phu-kien';
/** sac: đổi sắc của ảnh vải; nhan: nhân màu lên; thay: thay hẳn màu. */
export interface DoiMau {
  vat: string;
  kieu: 'sac' | 'nhan' | 'thay';
  sang?: number;
}
export interface MonMac3 {
  id: string;
  ten: string;
  nhom: NhomMac3;
  luoi: string[];
  mau: string[];
  doi?: DoiMau[];
  /** Nằm ở tệp quần áo thêm, nạp sau khi vào game. */ them?: boolean;
  /** Tên tệp nếu không phải `tu-do-them`. */ tep?: string;
  /** Trưng ở thẻ trang sức. */ sang?: boolean;
  /** Chỗ đeo: hai món cùng chỗ thì món sau thay món trước. */ cho?: string;
}
/** Ba màu hoa pha lê, mỗi màu một tệp trong mo-hinh/trang-suc/. */
export const mauPhaLe = [
  { k: 'hong', mau: '#f0a3b6' },
  { k: 'bang', mau: '#b4c9ec' },
  { k: 'tim', mau: '#bb9be0' },
];
const pl = mauPhaLe.map((m) => m.mau);
const trang = ['#ffffff', '#ffdcd6', '#dfeeda', '#d6e6f2', '#fff0c4', '#e6daf2'];
export const boDo3: MonMac3[] = [
  {
    id: 'vay-hoa-nhi',
    ten: 'Váy hoa nhí',
    nhom: 'vay',
    luoi: ['vay_hoa_nhi'],
    mau: ['#d8606c', '#e58f7e', '#6f9a78', '#5f86b0', '#8d74b4', '#c9924a'],
    doi: [
      { vat: 'vai_hoa_nhi', kieu: 'sac' },
      { vat: 'vay_hoa_nhi_no', kieu: 'thay', sang: 0.8 },
    ],
  },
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
  {
    id: 'ao-len',
    ten: 'Áo len',
    nhom: 'khoac',
    luoi: ['ao_len'],
    mau: ['#ffffff', '#f3b8b0', '#bcd3ae', '#a9c3da', '#f3dc9c', '#b08a72'],
    doi: [
      { vat: 'ao_len', kieu: 'nhan' },
      { vat: 'ao_len_vien', kieu: 'nhan' },
    ],
  },
  {
    id: 'ao-long',
    ten: 'Áo khoác lông',
    nhom: 'khoac',
    luoi: ['ao_long'],
    mau: ['#ffffff', '#f6cfc6', '#d5dfd0', '#c9d6e4', '#cfb29a'],
    doi: [{ vat: 'ao_long', kieu: 'nhan' }],
  },
  { id: 'toc-dai', ten: 'Tóc dài', nhom: 'toc', luoi: ['toc_dai'], mau: [], doi: [{ vat: 'toc', kieu: 'thay' }] },
  { id: 'toc-buoc-cao', ten: 'Buộc cao', nhom: 'toc', luoi: ['toc_buoc_cao'], mau: [], doi: [{ vat: 'toc', kieu: 'thay' }], them: true, tep: 'toc-them' },
  { id: 'toc-tet', ten: 'Tết lệch vai', nhom: 'toc', luoi: ['toc_tet'], mau: [], doi: [{ vat: 'toc', kieu: 'thay' }], them: true, tep: 'toc-them' },
  {
    id: 'giay-bup-be',
    ten: 'Giày búp bê',
    nhom: 'giay',
    luoi: ['giay_bup_be'],
    mau: ['#8f3345', '#3a2c2c', '#f1e3d3', '#d98f94', '#7a5740'],
    doi: [
      { vat: 'giay_bup_be_mui', kieu: 'thay' },
      { vat: 'giay_bup_be_de', kieu: 'thay', sang: 0.5 },
    ],
  },
  {
    id: 'giay-sneaker',
    ten: 'Sneaker',
    nhom: 'giay',
    luoi: ['giay_sneaker'],
    mau: ['#fff6ea', '#f3c1ba', '#b7cbdc', '#b9cfae', '#f2dca0'],
    doi: [{ vat: 'giay_sneaker_mui', kieu: 'thay' }],
  },
  { id: 'kep-hoa', ten: 'Kẹp hoa', nhom: 'phu-kien', luoi: ['kep_hoa'], mau: [], cho: 'cai' },
  { id: 'no-toc', ten: 'Nơ trắng', nhom: 'phu-kien', luoi: ['no_toc'], mau: [], them: true },
  { id: 'tui-xam', ten: 'Túi xám đeo chéo', nhom: 'phu-kien', luoi: ['tui_xam'], mau: [], them: true },
  { id: 'day-chuyen', ten: 'Dây chuyền', nhom: 'phu-kien', luoi: ['day_chuyen'], mau: [], sang: true, cho: 'co' },
  { id: 'vong-tay', ten: 'Vòng trái tim', nhom: 'phu-kien', luoi: ['vong_tay'], mau: [], sang: true, cho: 'tay' },
  { id: 'pl-tai', ten: 'Hoa tai pha lê', nhom: 'phu-kien', luoi: [], mau: pl, sang: true, cho: 'tai' },
  { id: 'pl-co', ten: 'Vòng cổ pha lê', nhom: 'phu-kien', luoi: [], mau: pl, sang: true, cho: 'co' },
  { id: 'pl-cai', ten: 'Cài tóc pha lê', nhom: 'phu-kien', luoi: [], mau: pl, sang: true, cho: 'cai' },
  { id: 'pl-tay', ten: 'Vòng tay pha lê', nhom: 'phu-kien', luoi: [], mau: pl, sang: true, cho: 'tay' },
  { id: 'pl-nhan', ten: 'Nhẫn pha lê', nhom: 'phu-kien', luoi: [], mau: pl, sang: true, cho: 'nhan' },
];
/** Tên tệp chứa một món nạp thêm; rỗng là nằm sẵn trong tệp nhân vật. */
export const tepMac = (id?: string) => {
  const m = boDo3.find((b) => b.id === id);
  return m?.them ? (m.tep ?? 'tu-do-them') : '';
};
export const mauToc3 = ['#c4764f', '#a8593e', '#8a5a44', '#e0a071', '#c98079', '#6f5a52'];
export const mauDa3 = ['#ffffff', '#fff0e4', '#f6dcc6', '#e6bd9c', '#c99a78'];
export const nhom3: [NhomMac3 | 'trang-suc' | 'da' | 'bo', string][] = [
  ['vay', 'Váy'],
  ['khoac', 'Khoác'],
  ['toc', 'Tóc'],
  ['giay', 'Giày'],
  ['trang-suc', 'Trang sức'],
  ['phu-kien', 'Phụ kiện'],
  ['da', 'Da'],
  ['bo', 'Bộ đã lưu'],
];
/** Bộ trang điểm: k là tên tệp trong mo-hinh/trang-diem/, kèm màu đánh gợi ý. */
export const boTrangDiem: { k: string; ten: string; moi: { mau: string; dam: number }; ma: { mau: string; dam: number }; mat: { mau: string; dam: number } }[] =
  [
    { k: 'hong', ten: 'Vườn Trà Hồng', moi: { mau: '#d2505f', dam: 0.8 }, ma: { mau: '#e98c93', dam: 0.95 }, mat: { mau: '#d9908c', dam: 0.55 } },
    { k: 'suong', ten: 'Sương Lưu Ly', moi: { mau: '#cf6a86', dam: 0.75 }, ma: { mau: '#e7a0b8', dam: 0.9 }, mat: { mau: '#a9b2d8', dam: 0.7 } },
    { k: 'dem', ten: 'Đêm Mẫu Đơn', moi: { mau: '#a9324a', dam: 0.9 }, ma: { mau: '#d9797f', dam: 0.9 }, mat: { mau: '#a76c86', dam: 0.7 } },
    { k: '', ten: 'Như lúc đầu', moi: { mau: '#cf3f4b', dam: 0.8 }, ma: { mau: '', dam: 1 }, mat: { mau: '#db7480', dam: 0.42 } },
  ];
