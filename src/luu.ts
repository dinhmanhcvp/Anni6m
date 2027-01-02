// Lưu game.
// - Tiến trình (nhà, vườn, nhân vật, chữ trong sổ) là một gói JSON nhỏ, ghi ngay sau mỗi thao tác vào localStorage,
//   kèm một bản sao trong IndexedDB. Lúc mở lấy bản mới nhất còn đọc được.
// - Ảnh dán trong scrapbook quá lớn cho localStorage nên có kho riêng trong IndexedDB ("anh"), tiến trình chỉ giữ mã ảnh.
//   Mã lưu nhà chỉ mang phần tiến trình, ảnh người chơi tự thêm sẽ đi bằng file sao lưu.
import lz from 'lz-string';
import { cacPhong } from './du-lieu/phong';
import type { Manh, Net, Trang } from './du-lieu/so';
import { nha3Cu, SO_MON_CU, nha3MacDinh, themGocAnh, themPhongTam } from './du-lieu/nha-3d';
import { bayKem, BO_KEM, themDoTam } from './du-lieu/bo-bep-tam-kem';

export const PHIEN_BAN = 1;
export interface Mon {
  i: number;
  id: string;
  x: number;
  y: number;
  mau: number;
  lat?: 1;
  co: number;
  lop: number;
  bat?: 1;
  tren?: number;
}
export interface Cay {
  i: number;
  loai: string;
  mau: number;
  x: number;
  y: number;
  chang: number;
  luc: number;
}
export interface Mac {
  id: string;
  mau: string;
}
export interface NhanVat {
  da: string;
  toc: Mac;
  vay?: Mac;
  ao?: Mac;
  duoi?: Mac;
  khoac?: Mac;
  giay?: Mac;
  phuKien: Mac[];
  ma: { mau: string; dam: number };
  mat: { mau: string; dam: number };
  moi: { mau: string; dam: number };
  diem: { id: string; mau: string };
}
/** Bộ váy cưới đang phối; mỗi phần là tên lưới, rỗng là không dùng. */
export interface BoCuoi {
  than: string;
  chan: string;
  tay: string;
  khan: string;
  hoa: string;
  mau: string;
  /** Dáng bục: tròn, hoa, tim. */ buc?: string;
}
export const cuoiMacDinh = (): BoCuoi => ({
  than: 'cuoi_than_ren',
  chan: 'cuoi_chan_xoe',
  tay: 'cuoi_tay_voan',
  khan: 'cuoi_khan_dai',
  hoa: '',
  mau: '#ffffff',
});
/** Cách ăn mặc và trang điểm của nhân vật bản 3D. */
export interface NguoiMac {
  da: string;
  toc: Mac;
  vay: Mac;
  khoac?: Mac;
  giay: Mac;
  phuKien: Mac[];
  ma: { mau: string; dam: number };
  mat: { mau: string; dam: number };
  moi: { mau: string; dam: number };
  cuoi?: BoCuoi;
  /** Bộ trang điểm đang bày trên bàn. */ boTD?: string;
}
/** Một món trong nhà 3D: toạ độ mét theo căn nhà, a là góc xoay, y là độ cao so với sàn. */
export interface Mon3 {
  i: number;
  id: string;
  x: number;
  y: number;
  z: number;
  a: number;
  mau: string;
  co: number;
  tat?: 1;
  /** 1 là tầng trên. */ tang?: 1;
  /** Dáng của món, 0 hoặc trống là dáng đầu. */ kieu?: number;
  /** Chất liệu của món. */ chat?: number;
  /** Hoa hái ngoài vườn đang cắm trong lọ. */ hoa?: HoaCat[];
  /** Gối tựa xếp thêm trên sofa, giường, và màu gối. */ goi?: number;
  mauGoi?: string;
  /** Mẫu tranh đã chọn cho khung, 0 đến 3. */ tranh?: number;
  /** Mã ảnh người chơi lồng vào khung, ảnh nằm trong kho riêng. */ anh?: string;
}
/** Một nhành hoa đã hái. */
export interface HoaCat {
  loai: string;
  mau: number;
}
/** Một căn phòng đã cất: đồ, tường sàn, lựa chọn trang trí. */
export interface CatPhong {
  mon: Mon3[];
  vo?: { tuong: string; san: string };
  trang?: Record<string, string>;
}
export interface Nha3 {
  /** Đã theo căn nhà hai tầng. */ hai?: 1;
  /** Kiểu mặt ngoài. */ kieu?: string;
  /** Đã xét chỗ kê góc chụp ảnh. */ gocAnh?: 1;
  /** Đã bày đồ phòng tắm một lần. */ tam?: 1;
  /** Đã treo thêm rèm mặt nam một lần. */ remNam?: 1;
  mon: Mon3[];
  vo: Record<string, { tuong: string; san: string }>;
  /** Trang trí từng phần: mã phòng hoặc 'ngoai' → mã khe → mã lựa chọn, danh mục ở du-lieu/trang-tri.ts. Chỉ ghi khe khác mặc định. */
  trang?: Record<string, Record<string, string>>;
  /** Căn phòng khách đã cất lúc bày cả bộ mới (`bo-khach-kem.ts`), để bày lại được. */ cat?: CatPhong;
  /** Các phòng khác đã cất, theo mã phòng. */ catPhong?: Record<string, CatPhong>;
  /** Mã các cửa sổ đang khép rèm. */ rem?: string[];
  /** Số trên biển nhà cạnh cửa, trống thì là hoa. */ bien?: string;
}
export interface PhongLuu {
  tuong: { id: string; mau: string };
  san: { id: string; mau: string };
  mon: Mon[];
}
export interface TienTrinh {
  phienBan: number;
  luc: number;
  daMoThu: boolean;
  dem: number;
  dangO: string;
  cacPhong: Record<string, PhongLuu>;
  nhanVat: NhanVat;
  boDo: (NhanVat | null)[];
  nha3: Nha3;
  mac3: NguoiMac;
  boDo3: (NguoiMac | null)[];
  /** Bộ đồ trước khi mặc thử váy cưới. */ truocCuoi?: NguoiMac;
  vuon: Cay[];
  /** Giỏ hoa đã hái, chờ mang vào cắm lọ. */ gio: HoaCat[];
  kyNiem: number[];
  /** Scrapbook: chỉ giữ những trang người chơi đã sửa hoặc thêm. Ảnh nằm trong kho riêng, ở đây chỉ có mã ảnh. */
  so: { sua: Record<string, Trang>; them: string[]; bia: string };
  cai: { buoi: 'that' | 'ngay' | 'chieu' | 'dem' | 'mua'; nhac: number; tieng: number; goiY: string[] };
}

/** Phòng đang đứng. */
export const phongDang = (t: TienTrinh): PhongLuu => t.cacPhong[t.dangO];

export const mac3MacDinh = (): NguoiMac => ({
  da: '#ffffff',
  toc: { id: 'toc-dai', mau: '#c4764f' },
  vay: { id: 'vay-hoa-nhi', mau: '#d8606c' },
  giay: { id: 'giay-bup-be', mau: '#8f3345' },
  phuKien: [
    { id: 'kep-hoa', mau: '#ffffff' },
    { id: 'day-chuyen', mau: '#ffffff' },
    { id: 'vong-tay', mau: '#ffffff' },
  ],
  ma: { mau: '', dam: 1 },
  mat: { mau: '#db7480', dam: 0.42 },
  moi: { mau: '#cf3f4b', dam: 0.8 },
});
export function moi(): TienTrinh {
  return {
    phienBan: PHIEN_BAN,
    luc: 0,
    daMoThu: false,
    dem: 20,
    dangO: cacPhong[0].id,
    cacPhong: Object.fromEntries(cacPhong.map((p) => [p.id, structuredClone(p.macDinh)])),
    nhanVat: {
      da: '#ffe6d6',
      toc: { id: 'xoan-loi', mau: '#4a332a' },
      vay: { id: 'hoa-nhi', mau: '#eab8b0' },
      giay: { id: 'bup-be', mau: '#c98b86' },
      phuKien: [],
      ma: { mau: '#f4a59b', dam: 0.75 },
      mat: { mau: '#d9a28f', dam: 0 },
      moi: { mau: '#dd7f78', dam: 0.35 },
      diem: { id: '', mau: '#f7b7c0' },
    },
    boDo: [null, null, null, null],
    nha3: bayKem(themDoTam(nha3MacDinh())),
    mac3: mac3MacDinh(),
    boDo3: [null, null, null, null],
    vuon: [],
    gio: [],
    kyNiem: [],
    so: { sua: {}, them: [], bia: '#cf8f86' },
    cai: { buoi: 'that', nhac: 0.6, tieng: 0.8, goiY: [] },
  };
}

const laObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const so = (v: unknown, a: number, b: number, mac: number) => (typeof v === 'number' && isFinite(v) ? Math.min(b, Math.max(a, v)) : mac);
const chu = (v: unknown, mac: string) => (typeof v === 'string' && v.length < 60 ? v : mac);
const hex = (v: unknown, mac: string) => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : mac);
const mac = (v: unknown): Mac | undefined => (laObj(v) && typeof v.id === 'string' ? { id: chu(v.id, ''), mau: hex(v.mau, '#ffffff') } : undefined);
const mang = (v: unknown): Record<string, unknown>[] => (Array.isArray(v) ? v.filter(laObj) : []);

function docNhanVat(v: unknown, goc: NhanVat): NhanVat {
  if (!laObj(v)) return goc;
  const td = (k: 'ma' | 'mat' | 'moi') => {
    const o = laObj(v[k]) ? (v[k] as Record<string, unknown>) : {};
    return { mau: hex(o.mau, goc[k].mau), dam: so(o.dam, 0, 1, goc[k].dam) };
  };
  const d = laObj(v.diem) ? v.diem : {};
  return {
    da: hex(v.da, goc.da),
    toc: mac(v.toc) ?? goc.toc,
    vay: mac(v.vay),
    ao: mac(v.ao),
    duoi: mac(v.duoi),
    khoac: mac(v.khoac),
    giay: mac(v.giay),
    phuKien: mang(v.phuKien)
      .map((m) => mac(m))
      .filter((m): m is Mac => !!m)
      .slice(0, 8),
    ma: td('ma'),
    mat: td('mat'),
    moi: td('moi'),
    diem: { id: chu(d.id, ''), mau: hex(d.mau, goc.diem.mau) },
  };
}

/** Cất váy cưới, mặc lại bộ đồ trước đó. Kiểu váy đã phối vẫn giữ ở `cuoi`. */
export function veDoThuong(tt: { mac3: NguoiMac; truocCuoi?: NguoiMac }) {
  if (tt.mac3.vay.id !== 'vay-cuoi') return;
  const c = tt.truocCuoi;
  tt.mac3.vay = c && c.vay.id !== 'vay-cuoi' ? { ...c.vay } : mac3MacDinh().vay;
  if (c?.khoac) tt.mac3.khoac = { ...c.khoac };
}
function docMac3(v: unknown): NguoiMac {
  const g = mac3MacDinh();
  if (!laObj(v)) return g;
  const td = (k: 'ma' | 'mat' | 'moi') => {
    const o = laObj(v[k]) ? (v[k] as Record<string, unknown>) : {};
    return { mau: k === 'ma' && o.mau === '' ? '' : hex(o.mau, g[k].mau), dam: so(o.dam, 0, 1, g[k].dam) };
  };
  const kh = mac(v.khoac);
  return {
    da: hex(v.da, g.da),
    toc: mac(v.toc) ?? g.toc,
    vay: mac(v.vay) ?? g.vay,
    giay: mac(v.giay) ?? g.giay,
    ...(kh ? { khoac: kh } : {}),
    phuKien: Array.isArray(v.phuKien)
      ? mang(v.phuKien)
          .map((m) => mac(m))
          .filter((m): m is Mac => !!m)
          .slice(0, 8)
      : g.phuKien,
    ma: td('ma'),
    mat: td('mat'),
    moi: td('moi'),
    ...(/^(hong|suong|dem)$/.test(chu(v.boTD, '')) ? { boTD: chu(v.boTD, '') } : {}),
    ...(laObj(v.cuoi) ? { cuoi: docCuoi(v.cuoi) } : {}),
  };
}
const docCuoi = (v: Record<string, unknown>): BoCuoi => {
  const g = cuoiMacDinh(),
    t = (k: 'than' | 'chan' | 'tay' | 'khan', trong: boolean) => {
      const x = chu(v[k], g[k]);
      return new RegExp(`^cuoi_${k}_[a-z]+$`).test(x) || (k === 'khan' && x === 'cuoi_luoc_ngoc') || (trong && x === '') ? x : g[k];
    };
  return {
    than: t('than', false),
    chan: t('chan', false),
    tay: t('tay', true),
    khan: t('khan', true),
    hoa: /^[a-n]?$/.test(chu(v.hoa, '')) ? chu(v.hoa, '') : '',
    mau: hex(v.mau, g.mau),
    ...(/^buc_(hoa|tim)$/.test(chu(v.buc, '')) ? { buc: chu(v.buc, '') } : {}),
  };
};

const laAnhMay = (v: unknown): v is string => typeof v === 'string' && /^may:[a-z0-9]{6,40}$/.test(v);
/** Số nhà: chỉ giữ chữ số, chữ cái, gạch chéo, gạch nối; tối đa sáu ký tự. */
export const docBien = (s: string) =>
  s
    .toUpperCase()
    .replace(/[^0-9A-Z/-]/g, '')
    .slice(0, 6);
/** Mã trang trí: chỉ nhận chữ thường, số, gạch nối. Mã chưa có trong danh mục thì giữ lại, lúc vẽ coi như mặc định. */
const MA_TRANG = /^[a-z0-9]{1,16}(-[a-z0-9]{1,16}){0,4}$/;
function docTrang3(v: unknown): Nha3['trang'] {
  if (!laObj(v)) return undefined;
  const ma = (s: unknown): s is string => typeof s === 'string' && MA_TRANG.test(s),
    r: NonNullable<Nha3['trang']> = {};
  for (const [noi, o] of Object.entries(v).slice(0, 20)) {
    if (!ma(noi) || !laObj(o)) continue;
    const d = Object.entries(o)
      .filter((q): q is [string, string] => ma(q[0]) && ma(q[1]))
      .slice(0, 40);
    if (d.length) r[noi] = Object.fromEntries(d);
  }
  return Object.keys(r).length ? r : undefined;
}
function docMon3(v: unknown, toiDa = 260): Mon3[] {
  return mang(v)
    .slice(0, toiDa)
    .map((m) => ({
      i: so(m.i, 0, 1e9, 0),
      id: chu(m.id, ''),
      x: so(m.x, -12, 12, 0),
      y: so(m.y, 0, 3, 0),
      z: so(m.z, m.tang ? -6 : -4, 4, 0),
      a: so(m.a, -7, 7, 0),
      mau: hex(m.mau, '#ffffff'),
      co: so(m.co, 0.5, 1.6, 1),
      ...(m.tat ? { tat: 1 as const } : {}),
      ...(m.tang ? { tang: 1 as const } : {}),
      ...(m.kieu ? { kieu: Math.round(so(m.kieu, 0, 40, 0)) } : {}),
      ...(m.chat ? { chat: Math.round(so(m.chat, 0, 9, 0)) } : {}),
      ...(m.goi ? { goi: Math.round(so(m.goi, 0, 3, 0)) } : {}),
      ...(typeof m.mauGoi === 'string' ? { mauGoi: hex(m.mauGoi, '#fdf1e0') } : {}),
      ...(Array.isArray(m.hoa) && m.hoa.length ? { hoa: docHoa(m.hoa, 3) } : {}),
      ...(typeof m.tranh === 'number' ? { tranh: Math.round(so(m.tranh, 0, 3, 0)) } : {}),
      ...(laAnhMay(m.anh) ? { anh: m.anh } : {}),
    }));
}
function docCat(v: unknown): CatPhong | undefined {
  if (!laObj(v) || !Array.isArray(v.mon)) return undefined;
  const vo = laObj(v.vo) && typeof v.vo.tuong === 'string' && typeof v.vo.san === 'string' ? { tuong: v.vo.tuong, san: v.vo.san } : null,
    trang = docTrang3({ khach: v.trang })?.khach;
  return { mon: docMon3(v.mon), ...(vo ? { vo } : {}), ...(trang ? { trang } : {}) };
}
/** Mọi món đang nằm trong các phòng đã cất. */
const monCat = (n: Nha3) => [n.cat, ...Object.values(n.catPhong ?? {})].flatMap((c) => c?.mon ?? []);
function docNha3(v: unknown): Nha3 {
  const g = nha3MacDinh();
  if (!laObj(v) || !Array.isArray(v.mon)) return bayKem(themDoTam(g));
  const vo = laObj(v.vo) ? v.vo : {};
  const r: Nha3 = {
    mon: docMon3(v.mon),
    vo: Object.fromEntries(
      Object.entries(g.vo).map(([k, d]) => {
        const o = laObj(vo[k]) ? (vo[k] as Record<string, unknown>) : {};
        return [k, { tuong: chu(o.tuong, d.tuong), san: chu(o.san, d.san) }];
      }),
    ),
  };
  // mỗi món một mã riêng, trùng thì món sau nhận mã mới
  const daCo = new Set<number>();
  for (const m of r.mon) {
    if (daCo.has(m.i)) m.i = Math.max(...daCo) + 1;
    daCo.add(m.i);
  }
  if (typeof v.kieu === 'string' && /^[a-z]{2,6}$/.test(v.kieu)) r.kieu = v.kieu;
  const rem = (Array.isArray(v.rem) ? v.rem : []).filter((x): x is string => typeof x === 'string' && /^[a-z]{2,8}-[a-z]{2,5}\d?$/.test(x)).slice(0, 20);
  if (rem.length) r.rem = [...new Set(rem)];
  const trang = docTrang3(v.trang);
  if (trang) r.trang = trang;
  const cat = docCat(v.cat);
  if (cat) r.cat = cat;
  for (const { phong: p } of BO_KEM) {
    if (p === 'khach') continue;
    const c = laObj(v.catPhong) ? docCat(v.catPhong[p]) : undefined;
    if (c) (r.catPhong ??= {})[p] = c;
  }
  if (typeof v.bien === 'string') {
    const b = docBien(v.bien);
    if (b) r.bien = b;
  }
  if (v.hai) {
    r.hai = 1;
    for (const m of r.mon) if (m.id === 'meo' && m.mau === '#ffffff') m.mau = '#f3c3bd';
    if (v.gocAnh) r.gocAnh = 1;
    if (v.tam) r.tam = 1;
    if (v.remNam) r.remNam = 1;
    themGocAnh(r);
    return themDoTam(themPhongTam(r));
  }
  // bản lưu của căn nhà một tầng: chưa dời món nào thì nhận cách bày mới; dời rồi thì phòng ngủ cũ chuyển lên phòng ngủ to ở tầng trên, giãn theo cỡ phòng
  const c = nha3Cu().mon;
  if (
    (r.mon.length === SO_MON_CU || r.mon.length === c.length) &&
    r.mon.every((m, k) => {
      const d = c[k];
      return m.i === d.i && m.id === d.id && m.mau === d.mau && Math.abs(m.x - d.x) + Math.abs(m.y - d.y) + Math.abs(m.z - d.z) + Math.abs(m.a - d.a) < 0.001;
    })
  )
    return themDoTam({ ...g, vo: r.vo, ...(r.trang ? { trang: r.trang } : {}) });
  for (const m of r.mon)
    if (m.x < -3.4) {
      m.x = Math.max(-3.19, Math.min(3.19, ((m.x + 5.74) * 6.4) / 4.4));
      m.z = Math.max(-2.59, Math.min(2.59, ((m.z + 0.4) * 5.2) / 4.4));
      if (m.z < -2.58 && Math.abs(Math.abs(m.x) - 1.9) < 0.8) m.x = Math.sign(m.x) * 0.95;
      /* chừa hai cửa sổ */ m.tang = 1;
    } else if (m.id === 'meo') m.mau = '#f3c3bd';
  r.mon.push(...g.mon.filter((m) => m.tang && m.x < -3.4));
  r.hai = 1;
  themGocAnh(r);
  return themDoTam(themPhongTam(r));
}

function docPhong(v: unknown, goc: PhongLuu): PhongLuu {
  if (!laObj(v)) return goc; // phòng mới thêm vào game sau bản lưu này
  const nen = (o: unknown, m: { id: string; mau: string }) => {
    const r = mac(o);
    return r && laObj(o) ? { id: r.id, mau: hex(o.mau, m.mau) } : m;
  };
  return {
    tuong: nen(v.tuong, goc.tuong),
    san: nen(v.san, goc.san),
    mon: mang(v.mon)
      .slice(0, 300)
      .map((m) => ({
        i: so(m.i, 0, 1e9, 0),
        id: chu(m.id, ''),
        x: so(m.x, 0, 1, 0.5),
        y: so(m.y, 0, 1, 0.8),
        mau: so(m.mau, 0, 20, 0),
        co: so(m.co, 0.5, 1.6, 1),
        lop: so(m.lop, -99, 99, 0),
        ...(m.lat ? { lat: 1 as const } : {}),
        ...(m.bat ? { bat: 1 as const } : {}),
        ...(typeof m.tren === 'number' ? { tren: m.tren } : {}),
      })),
  };
}

function docTrang(v: unknown): Trang {
  const o = laObj(v) ? v : {};
  const chuDai = (s: unknown, n: number) => (typeof s === 'string' ? s.slice(0, n) : undefined);
  return {
    nen: chu(o.nen, 'cham'),
    manh: mang(o.manh)
      .slice(0, 200)
      .filter((m) => ['anh', 'chu', 'sticker', 'bang'].includes(String(m.k)))
      .map((m) => {
        const r: Manh = {
          i: so(m.i, 0, 1e9, 0),
          k: m.k as Manh['k'],
          x: so(m.x, -0.2, 1.2, 0.5),
          y: so(m.y, -0.2, 1.2, 0.5),
          w: so(m.w, 0.04, 1.6, 0.4),
          goc: so(m.goc, -360, 360, 0),
        };
        if (typeof m.tl === 'number') r.tl = so(m.tl, 0.1, 8, 1);
        for (const k of ['anh', 'khung', 'phong', 'mau', 'hinh', 'hoaVan'] as const) {
          const s = chuDai(m[k], 60);
          if (s !== undefined) (r as unknown as Record<string, string>)[k] = s;
        }
        const c = chuDai(m.chu, 4000);
        if (c !== undefined) r.chu = c;
        return r;
      }),
    net: mang(o.net)
      .slice(0, 600)
      .map((n): Net => ({
        mau: hex(n.mau, '#5a4640'),
        day: so(n.day, 0.5, 60, 6),
        d: (Array.isArray(n.d) ? n.d : []).filter((x): x is number => typeof x === 'number' && isFinite(x)).slice(0, 4000),
      })),
  };
}
function docSo(v: unknown): TienTrinh['so'] {
  const o = laObj(v) ? v : {};
  const sua = Object.fromEntries(
    Object.entries(laObj(o.sua) ? o.sua : {})
      .slice(0, 200)
      .map(([k, t]) => [k, docTrang(t)]),
  );
  return { sua, them: (Array.isArray(o.them) ? o.them : []).filter((x): x is string => typeof x === 'string' && x in sua), bia: hex(o.bia, '#cf8f86') };
}

const docHoa = (v: unknown, n: number): HoaCat[] =>
  mang(v)
    .slice(0, n)
    .map((c) => ({ loai: chu(c.loai, ''), mau: Math.round(so(c.mau, 0, 20, 0)) }))
    .filter((c) => c.loai);
/** Đọc một gói dữ liệu bất kỳ (bản lưu cũ, mã dán vào) thành tiến trình hợp lệ. Không phải bản lưu của game thì trả về null. */
export function doc(v: unknown): TienTrinh | null {
  if (!laObj(v) || typeof v.phienBan !== 'number' || v.phienBan > PHIEN_BAN || !laObj(v.cacPhong)) return null;
  const g = moi();
  const nha = v.cacPhong;
  const cai = laObj(v.cai) ? v.cai : {};
  const t: TienTrinh = {
    phienBan: PHIEN_BAN,
    luc: so(v.luc, 0, 9e15, 0),
    daMoThu: v.daMoThu === true,
    dem: so(v.dem, 0, 1e9, 1000),
    dangO: cacPhong.some((p) => p.id === v.dangO) ? (v.dangO as string) : cacPhong[0].id,
    cacPhong: Object.fromEntries(cacPhong.map((p) => [p.id, docPhong(nha[p.id], g.cacPhong[p.id])])),
    nhanVat: docNhanVat(v.nhanVat, g.nhanVat),
    mac3: docMac3(v.mac3),
    boDo3: [0, 1, 2, 3].map((i) => {
      const b = Array.isArray(v.boDo3) ? v.boDo3[i] : null;
      return laObj(b) ? docMac3(b) : null;
    }),
    nha3: docNha3(v.nha3),
    boDo: [0, 1, 2, 3].map((i) => {
      const b = Array.isArray(v.boDo) ? v.boDo[i] : null;
      return laObj(b) ? docNhanVat(b, g.nhanVat) : null;
    }),
    ...(laObj(v.truocCuoi) ? { truocCuoi: docMac3(v.truocCuoi) } : {}),
    gio: docHoa(v.gio, 24),
    vuon: mang(v.vuon)
      .slice(0, 400)
      .map((c) => ({
        i: so(c.i, 0, 1e9, 0),
        loai: chu(c.loai, ''),
        mau: Math.round(so(c.mau, 0, 20, 0)),
        x: so(c.x, 0, 1, 0.5),
        y: so(c.y, 0, 1, 0.5),
        chang: Math.round(so(c.chang, 0, 3, 0)),
        luc: so(c.luc, 0, 9e15, Date.now()),
      })),
    kyNiem: (Array.isArray(v.kyNiem) ? v.kyNiem : []).filter((n): n is number => typeof n === 'number'),
    so: docSo(v.so),
    cai: {
      buoi: (['that', 'ngay', 'chieu', 'dem', 'mua'] as const).find((b) => b === cai.buoi) ?? 'that',
      nhac: so(cai.nhac, 0, 1, 0.6),
      tieng: so(cai.tieng, 0, 1, 0.8),
      goiY: Array.isArray(cai.goiY) ? cai.goiY.filter((s): s is string => typeof s === 'string') : [],
    },
  };
  const lonNhat = Math.max(
    0,
    ...Object.values(t.cacPhong).flatMap((p) => p.mon.map((m) => m.i)),
    ...t.nha3.mon.map((m) => m.i),
    ...monCat(t.nha3).map((m) => m.i),
    ...t.vuon.map((c) => c.i),
    ...Object.values(t.so.sua).flatMap((p) => p.manh.map((m) => m.i)),
  );
  if (t.dem <= lonNhat) t.dem = lonNhat + 1;
  // mở game lúc nào cũng là bộ đồ thường ngày; váy cưới đã phối còn nguyên trên giá
  veDoThuong(t);
  return t;
}

// ---------- Nơi cất ----------
const KHOA = 'anni6m.tien-trinh';
const KHOA_TRUOC = 'anni6m.ban-truoc';
let db: Promise<IDBDatabase | null> | null = null;
function moKho(): Promise<IDBDatabase | null> {
  return (db ??= new Promise((xong) => {
    try {
      const y = indexedDB.open('anni6m', 1);
      y.onupgradeneeded = () => {
        y.result.createObjectStore('tienTrinh');
        y.result.createObjectStore('anh');
      };
      y.onsuccess = () => xong(y.result);
      y.onerror = () => xong(null);
      y.onblocked = () => xong(null);
    } catch {
      xong(null);
    }
  }));
}
async function kho<T>(ten: 'tienTrinh' | 'anh', kieu: IDBTransactionMode, viec: (s: IDBObjectStore) => IDBRequest<T>): Promise<T | undefined> {
  const d = await moKho();
  if (!d) return undefined;
  return new Promise((xong) => {
    try {
      const y = viec(d.transaction(ten, kieu).objectStore(ten));
      y.onsuccess = () => xong(y.result);
      y.onerror = () => xong(undefined);
    } catch {
      xong(undefined);
    }
  });
}
/** Kho ảnh cho scrapbook: cất và lấy ảnh gốc theo mã. */
export const khoAnh = {
  cat: (ma: string, anh: Blob) => kho('anh', 'readwrite', (s) => s.put(anh, ma)),
  lay: (ma: string) => kho<Blob>('anh', 'readonly', (s) => s.get(ma)),
  bo: (ma: string) => kho('anh', 'readwrite', (s) => s.delete(ma)),
};

const docChuoi = (s: string | null | undefined) => {
  if (!s) return null;
  try {
    return doc(JSON.parse(s));
  } catch {
    return null;
  }
};
const layLS = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};

export async function moBanLuu(): Promise<TienTrinh> {
  const hen = new Promise<undefined>((x) => setTimeout(() => x(undefined), 1500)); // IndexedDB treo thì không bắt người chơi chờ
  const trongKho = await Promise.race([kho<string>('tienTrinh', 'readonly', (s) => s.get('moi-nhat')), hen]);
  const ban = [docChuoi(layLS(KHOA)), docChuoi(trongKho), docChuoi(layLS(KHOA_TRUOC))].filter((b): b is TienTrinh => !!b);
  ban.sort((a, b) => b.luc - a.luc);
  const chon = ban[0] ?? moi();
  if (ban[0])
    try {
      localStorage.setItem(KHOA_TRUOC, JSON.stringify(ban[0]));
    } catch {
      /* đầy hoặc bị chặn */
    }
  return chon;
}

/** Ghi ngay. Trả về false nếu trình duyệt không cho cất (thường là chế độ ẩn danh). */
export function luu(t: TienTrinh): boolean {
  t.luc = Date.now();
  const s = JSON.stringify(t);
  void kho('tienTrinh', 'readwrite', (k) => k.put(s, 'moi-nhat'));
  try {
    localStorage.setItem(KHOA, s);
    return true;
  } catch {
    // gần đầy: bỏ bản dự phòng cũ để nhường chỗ cho bản đang chơi
    try {
      localStorage.removeItem(KHOA_TRUOC);
      localStorage.setItem(KHOA, s);
      return true;
    } catch {
      return false;
    }
  }
}
export function xinLuuLau() {
  try {
    void navigator.storage?.persist?.();
  } catch {
    /* không hỗ trợ */
  }
}
export function ngheTabKhac(f: (t: TienTrinh) => void) {
  addEventListener('storage', (e) => {
    if (e.key === KHOA) {
      const t = docChuoi(e.newValue);
      if (t) f(t);
    }
  });
}

// ---------- Mã lưu nhà ----------
const tong = (s: string) => {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return h.toString(36).padStart(7, '0');
};
export function taoMa(t: TienTrinh): string {
  const s = lz.compressToEncodedURIComponent(JSON.stringify(t));
  return `NHA1.${s}.${tong(s)}`;
}
export function docMa(ma: string): TienTrinh | null {
  const m = ma.replace(/\s+/g, '').match(/NHA1\.([\w+\-$]+)\.([0-9a-z]{7})/);
  if (!m || tong(m[1]) !== m[2]) return null;
  return docChuoi(lz.decompressFromEncodedURIComponent(m[1]));
}

// ---------- File sao lưu: mã lưu kèm ảnh người chơi tự thêm ----------
const sangChu = (b: Blob) =>
  new Promise<string>((x, l) => {
    const f = new FileReader();
    f.onload = () => x(String(f.result));
    f.onerror = () => l(f.error);
    f.readAsDataURL(b);
  });
const maAnhTrong = (t: TienTrinh) => [
  ...new Set([
    ...Object.values(t.so.sua).flatMap((p) => p.manh.map((m) => m.anh).filter((a): a is string => !!a && a.startsWith('may:'))),
    ...[...t.nha3.mon, ...monCat(t.nha3)].map((m) => m.anh).filter((a): a is string => !!a),
  ]),
];
export async function taoFile(t: TienTrinh): Promise<Blob> {
  const anh: Record<string, string> = {};
  for (const m of maAnhTrong(t)) {
    const b = await khoAnh.lay(m);
    if (b) anh[m] = await sangChu(b);
  }
  return new Blob([JSON.stringify({ nhaMinh: 1, ma: taoMa(t), anh })], { type: 'application/json' });
}
/** Đọc file sao lưu hoặc file chỉ có mã. Ảnh được đưa vào kho trước, tiến trình trả về để người chơi xác nhận. */
export async function docFile(chuoi: string): Promise<TienTrinh | null> {
  let o: unknown;
  try {
    o = JSON.parse(chuoi);
  } catch {
    return docMa(chuoi);
  }
  if (!laObj(o) || typeof o.ma !== 'string') return null;
  const t = docMa(o.ma);
  if (!t) return null;
  for (const [m, d] of Object.entries(laObj(o.anh) ? o.anh : {})) {
    const p = typeof d === 'string' && m.startsWith('may:') ? d.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/) : null;
    if (p) await khoAnh.cat(m, new Blob([Uint8Array.from(atob(p[2]), (c) => c.charCodeAt(0))], { type: p[1] }));
  }
  return t;
}
