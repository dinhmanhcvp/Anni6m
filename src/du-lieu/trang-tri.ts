// Danh mục trang trí: MỘT nơi duy nhất kê mọi phần của căn nhà có thể đổi kiểu, màu, chất liệu, đèn.
// Thêm một lựa chọn mới chỉ cần thêm một dòng ở đây (và một tệp ảnh hoặc .glb trong public/mo-hinh), không cần viết mã.
// Cách ghi từng loại, kèm ví dụ: tools/trang-tri.md.
import type { Mon3, Nha3 } from '../luu';
import { do3, nhomDo3, phong3, phongTren, theoKieu, timDo3, type LoaiDo3 } from './nha-3d';

/** Một lựa chọn của một khe. `id` được ghi vào bản lưu nên đã dùng rồi thì đừng đổi tên. */
export interface LuaChon {
  id: string;
  ten: string;
  /** Màu dùng để tô, và cũng là màu của ô chọn. */ mau?: string;
  /** Nền CSS của ô chọn, khi một màu trơn chưa đủ tả. */ nen?: string;
  /** Ảnh vân lặp lại được trong public/mo-hinh, thí dụ 'tuong/voi-cat.webp'. */ anh?: string;
  /** Một lần lặp của ảnh rộng bao nhiêu mét. */ met?: number;
  /** Tệp hình trong public/mo-hinh, bỏ đuôi .glb. */ glb?: string;
  /** Tên các nút lấy trong tệp; bỏ trống là lấy cả tệp. */ nut?: string[];
  /** Bề ngang một tấm tính bằng mét, cho hình lặp dọc tường. */ rong?: number;
  /** Số riêng của lựa chọn: độ sáng, độ mờ. */ so?: number;
}
export type LoaiKhe = 'kieu' | 'mau' | 'chat' | 'den';
export interface Khe {
  id: string;
  ten: string;
  loai: LoaiKhe;
  /** Lựa chọn đang có sẵn lúc nhà chưa đổi gì. */ macDinh: string;
  chon: LuaChon[];
  /** Chỉ hiện khi khe khác đang chọn một trong các mã này. */ khi?: { khe: string; la: string[] };
}
export type Nhin = 'mon' | 'tuong' | 'san' | 'tran' | 'nha' | 'san-vuon';
export interface Phan {
  id: string;
  ten: string;
  /** Máy quay nhìn vào đâu khi mở phần này. */ nhin: Nhin;
  khe: Khe[];
}
const m = (id: string, ten: string, mau: string, them: Partial<LuaChon> = {}): LuaChon => ({ id, ten, mau, ...them });
const mauSon: LuaChon[] = [
    m('kem', 'Kem', '#faf1e2'),
    m('trang', 'Trắng sữa', '#fbf7ef'),
    m('hong', 'Hồng phấn', '#f9e4de'),
    m('dao', 'Đào nhạt', '#f8dcc4'),
    m('xanh-la', 'Xanh lá dịu', '#d3e3d2'),
    m('xanh-may', 'Xanh mây', '#d2e2ec'),
    m('oai-huong', 'Oải hương', '#e4dcf0'),
    m('cat', 'Cát ấm', '#ead9c0'),
    m('dat', 'Đất nung', '#dba58c'),
    m('dem', 'Xanh đêm', '#66788c'),
  ],
  mauGo: LuaChon[] = [
    m('soi', 'Sồi sáng', '#e3bd92'),
    m('mat-ong', 'Mật ong', '#cf9a68'),
    m('oc-cho', 'Óc chó', '#9a6a4c'),
    m('kem', 'Sơn kem', '#fff3e0'),
    m('hong', 'Sơn hồng', '#f3cdc6'),
    m('xanh-la', 'Sơn xanh lá', '#c0dac9'),
    m('xanh-may', 'Sơn xanh mây', '#c2d8e6'),
    m('dem', 'Sơn xanh đêm', '#71839a'),
  ];

/** Các phần của một căn phòng. Phần `khach-vo` chỉ hiện ở phòng khách và phòng ngủ của nhà mới (xem `veThe` trong bay.ts). */
export const phanPhong: Phan[] = [
  {
    id: 'tuong',
    ten: 'Tường',
    nhin: 'tuong',
    khe: [
      {
        id: 'tuong',
        ten: 'Kiểu',
        loai: 'kieu',
        macDinh: '',
        chon: [
          { id: 'son', ten: 'Sơn trơn', nen: 'linear-gradient(160deg,#fbf3e6,#f0dfc8)' },
          { id: 'voi', ten: 'Vữa vôi', nen: 'radial-gradient(60% 50% at 30% 30%,#fff8ec,transparent),radial-gradient(50% 60% at 75% 70%,#dfc9ac,transparent),#efdfc8' },
          { id: 'hoa-hong', ten: 'Hoa hồng' },
          { id: 'hoa-xanh', ten: 'Hoa xanh' },
          { id: 'soc', ten: 'Sọc kem' },
          { id: 'la', ten: 'Lá nhỏ' },
          { id: 'bi', ten: 'Chấm bi' },
          { id: 'cuoi', ten: 'Dải hồng' },
        ],
      },
      { id: 'mau-tuong', ten: 'Màu', loai: 'mau', macDinh: 'kem', chon: mauSon, khi: { khe: 'tuong', la: ['son', 'voi'] } },
    ],
  },
  {
    id: 'op',
    ten: 'Ốp chân tường',
    nhin: 'tuong',
    khe: [
      {
        id: 'op',
        ten: 'Kiểu',
        loai: 'kieu',
        macDinh: 'pano',
        chon: [
          { id: 'pano', ten: 'Ô khung', nen: 'linear-gradient(#fffaf0 0 12%,transparent 12%),linear-gradient(90deg,#fff3e0 0 14%,#f3dfc6 14% 40%,#fff3e0 40% 60%,#f3dfc6 60% 86%,#fff3e0 86%)' },
          { id: 'nan', ten: 'Nan gỗ dọc', nen: 'repeating-linear-gradient(90deg,#e3bd92 0 7px,#a97c55 7px 10px)' },
          { id: 'tam', ten: 'Ván gỗ to', nen: 'repeating-linear-gradient(90deg,#e6c39b 0 27px,#b98c62 27px 29px)' },
          { id: 'khong', ten: 'Không ốp', nen: 'linear-gradient(#f6ead8 0 86%,#fffaf0 86%)' },
        ],
      },
      { id: 'mau-op', ten: 'Màu', loai: 'mau', macDinh: 'goc', chon: [m('goc', 'Như cũ', '#fbeeda'), ...mauGo], khi: { khe: 'op', la: ['pano', 'nan', 'tam'] } },
    ],
  },
  {
    id: 'san',
    ten: 'Sàn',
    nhin: 'san',
    khe: [
      {
        id: 'san',
        ten: 'Kiểu',
        loai: 'kieu',
        macDinh: '',
        chon: [
          { id: 'go', ten: 'Gỗ mật ong' },
          { id: 'go-sang', ten: 'Gỗ sáng' },
          { id: 'go-dam', ten: 'Gỗ óc chó' },
          { id: 'xuong-ca', ten: 'Sồi xương cá', nen: 'repeating-linear-gradient(45deg,#ecd0a8 0 9px,#d3b083 9px 10px,#e4c396 10px 19px,#cfa97a 19px 20px)' },
          { id: 'da', ten: 'Đá mềm', nen: 'linear-gradient(90deg,transparent 49%,#d3c5b1 49% 51%,transparent 51%),linear-gradient(transparent 49%,#d3c5b1 49% 51%,transparent 51%),#efe6d8' },
        ],
      },
    ],
  },
  {
    id: 'den',
    ten: 'Đèn trần',
    nhin: 'tran',
    khe: [
      {
        id: 'den-tran',
        ten: 'Kiểu đèn',
        loai: 'kieu',
        macDinh: 'khong',
        chon: [
          { id: 'khong', ten: 'Không treo', nen: 'linear-gradient(#fffaf0,#f3e4d0)' },
          { id: 'long-giay', ten: 'Lồng giấy', nen: 'radial-gradient(circle at 50% 56%,#fff3d6 0 34%,#f6d9a8 36% 38%,transparent 39%),linear-gradient(#e2ad55,#e2ad55) 50% 0/2px 26% no-repeat,#f8ecdd' },
          { id: 'chup-vai', ten: 'Chụp vải', nen: 'linear-gradient(#fff0d2,#f8d8b0) 50% 64%/54% 34% no-repeat,linear-gradient(#e2ad55,#e2ad55) 50% 0/2px 44% no-repeat,#f8ecdd' },
          { id: 'may-dan', ten: 'Mây đan', nen: 'radial-gradient(60% 70% at 50% 92%,#d7a468 0 60%,transparent 62%),linear-gradient(#a9764a,#a9764a) 50% 0/2px 40% no-repeat,#f8ecdd' },
        ],
      },
      {
        id: 'mau-den',
        ten: 'Màu ánh đèn',
        loai: 'den',
        macDinh: 'am',
        chon: [m('am', 'Vàng ấm', '#ffc880'), m('trang', 'Trắng dịu', '#fff1dc'), m('hong', 'Hồng ấm', '#ffc2b0')],
      },
      {
        id: 'do-sang',
        ten: 'Độ sáng',
        loai: 'den',
        macDinh: 'vua',
        chon: [
          { id: 'mo', ten: 'Mờ', so: 0.62, nen: 'radial-gradient(circle,#ffe2ad 0 14%,#b99a86 40%)' },
          { id: 'vua', ten: 'Vừa', so: 1, nen: 'radial-gradient(circle,#ffe9bd 0 20%,#e0bf9d 60%)' },
          { id: 'sang', ten: 'Sáng', so: 1.22, nen: 'radial-gradient(circle,#fff3d2 0 30%,#f6d9ac 75%)' },
          { id: 'ruc', ten: 'Rất sáng', so: 1.45, nen: 'radial-gradient(circle,#fffaf0 0 45%,#ffe8c0 90%)' },
        ],
      },
      {
        id: 'hat-tran',
        ten: 'Đèn hắt trần',
        loai: 'den',
        macDinh: 'tat',
        chon: [
          { id: 'tat', ten: 'Tắt', nen: 'linear-gradient(#efe2d0,#f3e7d6)' },
          { id: 'bat', ten: 'Bật', nen: 'linear-gradient(#ffdca0,#f3e7d6 70%)' },
        ],
      },
    ],
  },
  {
    id: 'rem',
    ten: 'Rèm',
    nhin: 'tuong',
    khe: [
      {
        id: 'rem-dong',
        ten: 'Khép mở',
        loai: 'kieu',
        macDinh: 'ven',
        chon: [
          { id: 'ven', ten: 'Vén', nen: 'radial-gradient(120% 100% at 50% 100%,#d7ebee 0 38%,#fff8ec 40%)' },
          { id: 'khep', ten: 'Khép', nen: 'repeating-linear-gradient(90deg,#fff8ec 0 7px,#eadbc6 10px 12px)' },
        ],
      },
      {
        id: 'rem-chat',
        ten: 'Vải',
        loai: 'chat',
        macDinh: 'lanh',
        chon: [
          { id: 'lanh', ten: 'Lanh', nen: 'repeating-linear-gradient(0deg,rgba(160,120,90,.12) 0 1px,transparent 1px 4px),repeating-linear-gradient(90deg,rgba(160,120,90,.12) 0 1px,transparent 1px 4px),#fff6e8' },
          { id: 'voan', ten: 'Voan mỏng', nen: 'linear-gradient(120deg,rgba(255,255,255,.9),rgba(222,236,240,.8))' },
          { id: 'nhung', ten: 'Nhung', nen: 'linear-gradient(100deg,#e4c5bd,#f4dcd4 35%,#cfa49c 70%,#ecd0c8)' },
        ],
      },
      {
        id: 'rem-mau',
        ten: 'Màu',
        loai: 'mau',
        macDinh: 'kem',
        chon: [
          m('kem', 'Kem', '#ffffff'),
          m('hong', 'Hồng phấn', '#f6cbc5'),
          m('dao', 'Đào', '#f7cfae'),
          m('bo', 'Vàng bơ', '#f7e2ae'),
          m('xanh-la', 'Xanh lá dịu', '#c8d9bd'),
          m('xanh-may', 'Xanh mây', '#c4d8e4'),
          m('oai-huong', 'Oải hương', '#d9cce8'),
          m('dat', 'Đất nung', '#cf9079'),
          m('dem', 'Xanh đêm', '#75889f'),
        ],
      },
    ],
  },
  {
    id: 'khung',
    ten: 'Khung cửa, phào',
    nhin: 'tuong',
    khe: [{ id: 'khung', ten: 'Màu', loai: 'mau', macDinh: 'goc', chon: [m('goc', 'Trắng kem', '#fffaf0'), ...mauGo.filter((c) => c.id !== 'kem')] }],
  },
  {
    id: 'khach-vo',
    ten: 'Kiểu phòng',
    nhin: 'tuong',
    khe: [
      {
        id: 'vo',
        ten: 'Kiểu',
        loai: 'kieu',
        macDinh: 'goc',
        chon: [
          { id: 'goc', ten: 'Như cũ', nen: 'linear-gradient(#fdf1e4 0 62%,#f3dfc6 62% 82%,#d99e6c 82%)' },
          { id: 'kem', ten: 'Kem gỗ sồi', nen: 'linear-gradient(transparent 74%,#ffd9a0 74% 77%,#e2ba8a 77%),repeating-linear-gradient(90deg,#e8c79f 0 11px,#cda277 11px 12px)' },
        ],
      },
    ],
  },
];
/** Mặt ngoài và vườn. Nhà mái ngói đổi cả bộ ở "Kiểu nhà"; tường, gỗ, khung kính riêng thì chỉ nhà hiện đại có. */
export const phanNgoai: Phan[] = [
  {
    id: 'tuong-ngoai',
    ten: 'Tường ngoài',
    nhin: 'nha',
    khe: [
      {
        id: 'tuong-ngoai',
        ten: 'Màu tường',
        loai: 'mau',
        macDinh: 'goc',
        chon: [
          m('goc', 'Như cũ', '#f7efe2'),
          m('trang', 'Trắng tinh', '#fffdf8'),
          m('hong', 'Hồng phấn', '#f4d3ca'),
          m('dao', 'Đào nhạt', '#f5d3b4'),
          m('bo', 'Vàng bơ', '#f6e3b4'),
          m('xanh-la', 'Xanh lá dịu', '#d5e0c8'),
          m('xanh-may', 'Xanh mây', '#cfdfe7'),
        ],
      },
    ],
  },
  {
    id: 'go-ngoai',
    ten: 'Gỗ và khung kính',
    nhin: 'nha',
    khe: [
      {
        id: 'go-ngoai',
        ten: 'Màu gỗ',
        loai: 'mau',
        macDinh: 'goc',
        chon: [
          m('goc', 'Như cũ', '#9a6242'),
          m('soi', 'Sồi sáng', '#d9ae7f'),
          m('mat-ong', 'Mật ong', '#c08552'),
          m('oc-cho', 'Óc chó đậm', '#6d4632'),
          m('trang', 'Sơn trắng', '#f6eee2'),
          m('xanh-la', 'Sơn xanh rêu', '#8b9c7b'),
        ],
      },
    ],
  },
  {
    id: 'rao',
    ten: 'Hàng rào',
    nhin: 'san-vuon',
    khe: [
      {
        id: 'rao',
        ten: 'Màu rào và cổng',
        loai: 'mau',
        macDinh: 'goc',
        chon: [
          m('goc', 'Trắng kem', '#fffaf2'),
          m('soi', 'Gỗ sồi', '#dcb489'),
          m('nau', 'Gỗ nâu', '#a9764f'),
          m('hong', 'Hồng phấn', '#f3c9c1'),
          m('xanh-la', 'Xanh lá dịu', '#bcd0ae'),
          m('xanh-may', 'Xanh mây', '#bdd2de'),
        ],
      },
    ],
  },
  {
    id: 'loi',
    ten: 'Lối đá',
    nhin: 'san-vuon',
    khe: [
      {
        id: 'loi',
        ten: 'Màu đá',
        loai: 'mau',
        macDinh: 'goc',
        chon: [m('goc', 'Đá kem', '#e3d0ba'), m('trang', 'Đá trắng', '#f6f1e8'), m('xam', 'Đá xám', '#c4c3c0'), m('hong', 'Đá hồng', '#e5bfb0'), m('gach', 'Gạch nung', '#cf8f72')],
      },
    ],
  },
  {
    id: 'den-vuon',
    ten: 'Đèn vườn',
    nhin: 'san-vuon',
    khe: [
      {
        id: 'den-vuon',
        ten: 'Màu ánh đèn',
        loai: 'den',
        macDinh: 'am',
        chon: [m('am', 'Vàng ấm', '#ffc766'), m('trang', 'Trắng dịu', '#fff0d2'), m('hong', 'Hồng ấm', '#ffbfa6')],
      },
    ],
  },
  {
    id: 'bui',
    ten: 'Bụi hoa',
    nhin: 'san-vuon',
    khe: [
      {
        id: 'bui',
        ten: 'Tông hoa',
        loai: 'mau',
        macDinh: 'goc',
        chon: [m('goc', 'Nhiều màu', '#f0b6b0', { nen: 'conic-gradient(#ea9aa6,#f6d27a,#b9a0dc,#fff6ea,#ea9aa6)' }), m('hong', 'Toàn hồng', '#f1a3b1'), m('trang', 'Toàn trắng', '#fffaf2'), m('tim', 'Tím nhạt', '#c3aee2'), m('vang', 'Vàng nắng', '#f7cf6b')],
      },
    ],
  },
];
/** Mọi khe theo mã. */
export const timKhe = new Map([...phanPhong, ...phanNgoai].flatMap((p) => p.khe.map((k) => [k.id, k] as const)));

/** Đồ bày trong nhà nằm ở thẻ nào: chỉ kê nhóm, món thì lấy thẳng từ `do3`. */
export interface NhomMon {
  id: string;
  ten: string;
  nhom?: LoaiDo3['nhom'][];
  them?: string[];
  tru?: string[];
}
const DO_NHO = ['tham-det', 'gau-bong', 'gio-len', 'dep-bong'];
export const nhomNoiThat: NhomMon[] = nhomDo3.filter(([k]) => k === 'ngoi' || k === 'ban' || k === 'den').map(([k, ten]) => ({ id: k, ten, nhom: [k], tru: DO_NHO }));
export const nhomDoNho: NhomMon[] = [
  { id: 'tham', ten: 'Thảm', them: ['tham-det'] },
  { id: 'tranh', ten: 'Tranh, treo tường', nhom: ['tuong'], tru: DO_NHO },
  { id: 'nho', ten: 'Lọ, đồ bày', nhom: ['nho'], them: DO_NHO.slice(1) },
  { id: 'cay', ten: 'Cây', nhom: ['cay'], tru: DO_NHO },
];
export const monCua = (n: NhomMon) => do3.filter((d) => !d.khoa && (n.them?.includes(d.id) || (n.nhom?.includes(d.nhom) && !n.tru?.includes(d.id))));
/** Món nào thì mở thẻ nào. */
export const theCua = (id: string): 'noi-that' | 'do-nho' => (nhomNoiThat.some((n) => monCua(n).some((d) => d.id === id)) ? 'noi-that' : 'do-nho');
/** Gối rời xếp thêm trên sofa và giường. */
export const goiMau = ['#fdf1e0', '#efb3ad', '#d98a86', '#b9cba3', '#8fb2a4', '#a9c3dd', '#f3d28c', '#cdb7e2'];
export const GOI_NHIEU = 3;
export const coGoi = (id: string) => id === 'sofa-nhung' || id === 'giuong';

/** Bộ phối sẵn: đặt một lúc nhiều khe; `mon` là màu cho các món đang có trong phòng (lấy màu gần nhất mà món đó có). */
export interface BoPhoi {
  id: string;
  ten: string;
  /** Bốn màu trên ô chọn. */ dai: string[];
  khe: Record<string, string>;
  mon?: Record<string, string>;
}
export const boPhoi: BoPhoi[] = [
  {
    id: 'kem-soi',
    ten: 'Kem và gỗ sồi',
    dai: ['#faf1e2', '#e3bd92', '#ecd0a8', '#fff8ec'],
    khe: { tuong: 'voi', 'mau-tuong': 'kem', op: 'nan', 'mau-op': 'soi', san: 'xuong-ca', khung: 'soi', 'rem-chat': 'lanh', 'rem-mau': 'kem', 'mau-den': 'am', 'hat-tran': 'bat' },
    mon: { 'sofa-nhung': '#fdeedb', 'pouf-len': '#eebc6e', 'tham-det': '#c98a4c' },
  },
  {
    id: 'hong-phan',
    ten: 'Hồng phấn',
    dai: ['#f9e4de', '#fff3e0', '#efc9a0', '#fff8ec'],
    khe: { tuong: 'voi', 'mau-tuong': 'hong', op: 'pano', 'mau-op': 'kem', san: 'go-sang', khung: 'goc', 'rem-chat': 'lanh', 'rem-mau': 'kem', 'mau-den': 'hong', 'hat-tran': 'tat' },
    mon: { 'sofa-nhung': '#d98a86', 'pouf-len': '#fdeedb', 'tham-det': '#cc5f6b' },
  },
  {
    id: 'xanh-la',
    ten: 'Xanh lá dịu',
    dai: ['#d3e3d2', '#e3bd92', '#d99e6c', '#fff8ec'],
    khe: { tuong: 'son', 'mau-tuong': 'xanh-la', op: 'tam', 'mau-op': 'soi', san: 'go', khung: 'soi', 'rem-chat': 'lanh', 'rem-mau': 'kem', 'mau-den': 'am', 'hat-tran': 'tat' },
    mon: { 'sofa-nhung': '#8fb2a4', 'pouf-len': '#eebc6e', 'tham-det': '#6f9a86' },
  },
  {
    id: 'dem-am',
    ten: 'Đêm ấm',
    dai: ['#66788c', '#9a6a4c', '#a8714e', '#cf9079'],
    khe: { tuong: 'voi', 'mau-tuong': 'dem', op: 'nan', 'mau-op': 'oc-cho', san: 'go-dam', khung: 'oc-cho', 'rem-chat': 'nhung', 'rem-mau': 'dat', 'mau-den': 'am', 'hat-tran': 'bat' },
    mon: { 'sofa-nhung': '#8fb0c4', 'pouf-len': '#eebc6e', 'tham-det': '#6f8fb0' },
  },
  {
    id: 'trang-tinh',
    ten: 'Trắng tinh',
    dai: ['#fbf7ef', '#ffffff', '#efe6d8', '#c4d8e4'],
    khe: { tuong: 'son', 'mau-tuong': 'trang', op: 'pano', 'mau-op': 'goc', san: 'da', khung: 'goc', 'rem-chat': 'voan', 'rem-mau': 'kem', 'mau-den': 'trang', 'hat-tran': 'bat' },
    mon: { 'sofa-nhung': '#fdeedb', 'pouf-len': '#8fb0c4', 'tham-det': '#6f8fb0' },
  },
  {
    id: 'vuon-hoa',
    ten: 'Vườn hoa',
    dai: ['#f7cfae', '#ea9a92', '#d99e6c', '#c0dac9'],
    khe: { tuong: 'hoa-hong', op: 'pano', 'mau-op': 'xanh-la', san: 'go', khung: 'goc', 'rem-chat': 'voan', 'rem-mau': 'dao', 'mau-den': 'am', 'hat-tran': 'tat' },
    mon: { 'sofa-nhung': '#d98a86', 'pouf-len': '#8fb2a4', 'tham-det': '#cc5f6b' },
  },
];

// ---------- Đọc và ghi vào bản lưu ----------
/** Phòng trang trí được (ban công không có tường, sàn riêng). */
export const phongTT = [...phong3, ...phongTren].filter((p) => p.id !== 'bancong');
/** Lựa chọn đang dùng ở một nơi: mã phòng, hoặc 'ngoai'. Mã lạ hay chưa chọn thì là mặc định. */
export function dangChon(n: Nha3, noi: string, khe: string): string {
  if (khe === 'tuong' || khe === 'san') return n.vo[noi]?.[khe] ?? '';
  const k = timKhe.get(khe),
    v = n.trang?.[noi]?.[khe];
  return v && k?.chon.some((c) => c.id === v) ? v : (k?.macDinh ?? '');
}
export const luaDang = (n: Nha3, noi: string, khe: string): LuaChon | undefined => {
  const v = dangChon(n, noi, khe);
  return timKhe.get(khe)?.chon.find((c) => c.id === v);
};
export function datChon(n: Nha3, noi: string, khe: string, v: string) {
  if (khe === 'tuong' || khe === 'san') {
    if (n.vo[noi]) n.vo[noi][khe] = v;
    return;
  }
  const t = (n.trang ??= {}),
    o = (t[noi] ??= {});
  if (v === timKhe.get(khe)?.macDinh) delete o[khe];
  else o[khe] = v;
  if (!Object.keys(o).length) delete t[noi];
  if (!Object.keys(t).length) delete n.trang;
}
const xaMau = (a: string, b: string) => {
  const s = (c: string, i: number) => parseInt(c.slice(i, i + 2), 16);
  return [1, 3, 5].reduce((t, i) => t + (s(a, i) - s(b, i)) ** 2, 0);
};
/** Áp một bộ phối cho một phòng; `mon` là các món đang ở trong phòng đó. */
export function apBo(n: Nha3, noi: string, b: BoPhoi, mon: Mon3[]) {
  for (const [k, v] of Object.entries(b.khe)) datChon(n, noi, k, v);
  for (const q of mon) {
    const c = b.mon?.[q.id],
      g = timDo3.get(q.id),
      l = g && theoKieu(g, q.kieu);
    if (c && l?.mau.length) q.mau = [...l.mau].sort((x, y) => xaMau(x, c) - xaMau(y, c))[0];
  }
}
