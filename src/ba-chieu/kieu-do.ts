// Dáng và chất liệu của từng món đồ. Dáng nặn sẵn nằm trong mo-hinh/do/phong_ngu_them.glb, mỗi món một nút; dáng nặn bằng mã ở do-kieu.ts.
import * as T from 'three';
import type { BoChat } from '../du-lieu/nha-3d';
import { vienMem } from './chat-lieu';
import { lapLai } from './anh-am';

export interface DangGlb {
  /** Tệp chứa nút, mặc định là TEP_KIEU. */ f?: string;
  nut: string[];
  co: number;
  nhuom?: RegExp;
  z?: number;
  /** Nâng hình lên khỏi gốc: món treo tường nhưng vẫn kê như đồ đứng. */ y?: number;
  /** Phần vải hay gỗ còn lại, giữ một màu. */ phu?: [RegExp, string];
  /** Món nhỏ đi kèm, đặt trước món chính. */ kem?: { nut: string; z: number; x?: number };
}
export const TEP_KIEU = 'do/phong_ngu_them',
  TEP_THAY = 'do/phong_thay_do',
  /** Đồ phòng khách kem gỗ sồi: chỉ tải khi có món trong tệp được bày hoặc hiện trong khay. */ TEP_KHACH = 'do/khach_do',
  /** Đồ phòng ngủ kem gỗ sồi, cũng tải sau. */ TEP_NGU = 'do/ngu_do',
  TEP_BEP = 'do/bep_do',
  TEP_TAM = 'do/tam_do',
  TEP_DOC = 'do/doc_do',
  TEP_THAY_KEM = 'do/thay_do',
  TEP_HOA_KEM = 'do/hoa_do',
  /** Kiểu hồng, hoa nhí và đồ treo để phối thêm. */ TEP_THEM = 'do/khach_them',
  TEP_TREO = 'do/treo_nho',
  /** Các tệp chỉ tải khi có món trong tệp được bày. */ TEP_SAU = [TEP_KHACH, TEP_NGU, TEP_BEP, TEP_TAM, TEP_DOC, TEP_THAY_KEM, TEP_HOA_KEM, TEP_THEM, TEP_TREO];
const VAI_MAY = /^(vai_xanh_la|chan_kem)$/,
  VAI_VANG = /^(vai_tim|chan_trang_hong|voan_man)$/;
const K = (nut: string): DangGlb => ({ f: TEP_KHACH, nut: [nut], co: 1, nhuom: /_mau/ });
const G = (nut: string, them: Partial<DangGlb> = {}): DangGlb => ({ f: TEP_NGU, nut: [nut], co: 1, nhuom: /_mau/, ...them }),
  B = (nut: string, them: Partial<DangGlb> = {}): DangGlb => ({ ...G(nut, them), f: TEP_BEP }),
  P = (nut: string, them: Partial<DangGlb> = {}): DangGlb => ({ ...G(nut, them), f: TEP_TAM }),
  S = (nut: string, them: Partial<DangGlb> = {}): DangGlb => ({ ...G(nut, them), f: TEP_DOC }),
  C = (nut: string, them: Partial<DangGlb> = {}): DangGlb => ({ ...G(nut, them), f: TEP_THAY_KEM }),
  H = (nut: string, them: Partial<DangGlb> = {}): DangGlb => ({ ...G(nut, them), f: TEP_HOA_KEM }),
  X = (...nut: string[]): DangGlb => ({ f: TEP_THEM, nut, co: 1 }),
  Y = (...nut: string[]): DangGlb => ({ f: TEP_TREO, nut, co: 1 }),
  VAI_GO: Partial<DangGlb> = { nhuom: /^vai_.*_mau/, phu: [/^go_mau/, '#efd8b6'] };
/** Khoá là mã món và số dáng. */
export const DANG_GLB: Record<string, DangGlb> = {
  'giuong#1': { nut: ['giuong_may'], co: 1.17, nhuom: VAI_MAY },
  'giuong#2': { nut: ['giuong_man'], co: 1.17, nhuom: VAI_VANG },
  'tu-dau-giuong#1': { nut: ['tu_dau_giuong_may'], co: 1.02, nhuom: VAI_MAY },
  'tu-dau-giuong#2': { nut: ['tu_dau_giuong_vang'], co: 1.02 },
  'ban-trang-diem#1': { nut: ['ban_trang_diem_may'], co: 1.08, nhuom: VAI_MAY, z: -0.2, kem: { nut: 'don_may', z: 0.27 } },
  'ban-trang-diem#2': { nut: ['ban_trang_diem_vang'], co: 1.08, nhuom: VAI_VANG, z: -0.2, kem: { nut: 'don_voso', z: 0.27 } },
  'pouf-len#1': { nut: ['don_may'], co: 1.08, nhuom: VAI_MAY },
  'pouf-len#2': { nut: ['don_voso'], co: 1.08, nhuom: VAI_VANG },
  'tu-quan-ao#1': { nut: ['tu_quan_ao_may', 'tu_ao_may_cua_trai', 'tu_ao_may_cua_phai'], co: 1.12, nhuom: /^(vai_xanh_la|chan_kem|dan_may)$/ },
  'tu-quan-ao#2': { nut: ['tu_quan_ao_man', 'tu_ao_man_cua_trai', 'tu_ao_man_cua_phai'], co: 1.12, nhuom: VAI_VANG },
  'guong-dung#0': { f: TEP_THAY, nut: ['guong_vom'], co: 0.96 },
  'guong-dung#1': { f: TEP_THAY, nut: ['guong_hoa'], co: 1 },
  'guong-dung#2': { f: TEP_THAY, nut: ['guong_bau'], co: 1 },
  'den-cay#1': { nut: ['den_cay_may'], co: 1.06 },
  'den-cay#2': { nut: ['den_cay_man'], co: 1.06, nhuom: /^(vai_tim|chan_trang_hong|voan_man|chup_den)$/ },
  'sofa-nhung#3': K('sofa_kem_lon'),
  'pouf-len#3': K('don_kem'),
  'pouf-len#4': K('sofa_kem_goc'),
  'ban-tra#3': K('ban_tra_kem'),
  'tham-det#3': K('tham_det_kem'),
  'tu-thap#2': K('ke_tivi_go'),
  'ke-treo#2': K('ke_treo_sang'),
  'guong-tron#3': K('guong_tron_sang'),
  'ghe-may-trung#2': K('ghe_om_kem'),
  'ban-ben#0': K('ban_ben_go'),
  'cay-la#3': K('cay_o_liu'),
  'cay-la#4': K('binh_canh_kho'),
  'den-nam#3': K('den_cau'),
  'den-tuong#0': K('den_tuong_oval'),
  'rem-voan#0': K('rem_voan_kem'),
  'giuong#3': G('giuong_bet_kem', VAI_GO),
  'tu-dau-giuong#3': G('tu_dau_giuong_treo', { y: 0.34, z: -0.205 }),
  'ban-trang-diem#3': G('ban_trang_diem_go'),
  'ke-treo#3': G('ke_trang_diem'),
  'guong-tron#4': G('guong_tron_nho_sang'),
  'ghe-ban#0': G('ghe_ban_tron', VAI_GO),
  'pouf-len#5': G('ghe_bang_kem', VAI_GO),
  'den-cay#3': G('den_cay_cong'),
  'den-tha#0': G('den_tha_nho'),
  'tham-det#4': G('tham_ngu_kem'),
  'tham-det#5': G('tham_doc_tron'),
  'guong-dung#3': G('guong_vom_dung', { z: -0.03 }),
  'khung-anh#3': G('tranh_vom_lon'),
  'cay-la#5': G('cay_la_ngu'),
  'gio-len#1': G('gio_may'),
  'dep-bong#1': G('dep_bong'),
  'chong-sach#2': G('sach_bat_dau_giuong'),
  'ban-an#0': B('ban_an_tron'),
  'ghe-ban#1': B('ghe_an_kem', VAI_GO),
  'den-ban#0': B('den_tha_gom'),
  'tham-det#6': B('tham_tron_kem'),
  'tham-det#7': B('tham_dai_kem'),
  'khung-anh#4': B('tranh_vom'),
  'rem-xep#0': B('rem_roman'),
  'bon-tam#0': P('bon_tam_trung', { nhuom: /^tuong_bon_mau/, phu: [/^go_mau/, '#edd0a6'] }),
  'voi-bon#0': P('voi_bon_dung'),
  'tu-rua#0': P('tu_rua_treo', { y: 0.46, z: -0.275 }),
  'guong-tron#5': P('guong_bo_tron_sang'),
  'gia-khan#0': P('gia_khan_go', VAI_GO),
  'don-khan#0': P('don_khan', VAI_GO),
  'tham-det#8': P('tham_tam'),
  'cay-la#6': P('cay_la_lon'),
  'cay-treo#2': P('ke_goc_cay_ru'),
  'gio-len#2': P('gio_khan', { nhuom: /^vai_gio/, phu: [/^vai_khan/, '#f6eee1'] }),
  'den-tha#1': P('den_tha_doi'),
  'chau-nho#3': P('binh_la_xanh'),
  'nen-doi#0': P('doi_nen'),
  'pouf-len#6': C('ghe_don_tron', VAI_GO),
  'pouf-len#7': C('ghe_cong_kem', VAI_GO),
  'pouf-len#8': C('don_tron_nau'),
  'tham-det#10': C('tham_tron_lon'),
  'ban-trang-diem#4': C('ban_trang_diem_treo', { y: 0.575, z: -0.23 }),
  'guong-tron#6': C('guong_vien_sang'),
  'cay-la#8': C('lo_canh_bong'),
  'rem-voan#1': C('rem_lop_doi', { nhuom: /^vai_rem_mau/, phu: [/^vai_voan_mau/, '#fbf4e8'] }),
  'rem-voan#2': C('rem_voan_hep'),
  'ghe-may-trung#3': X('ghe_banh_canh'),
  'ke-sach#2': X('ke_sach_bac_thang'),
  'tu-thap#4': X('tu_thap_vom'),
  'lo-suoi#1': X('lo_suoi_vom'),
  'lo-suoi#2': X('lo_suoi_gach'),
  'may-hat#1': X('may_hat_vali', 'may_hat_vali_dia'),
  'may-hat#2': X('may_hat_loa_hoa', 'may_hat_loa_hoa_dia'),
  'ke-treo#5': Y('ke_treo_may'),
  'day-den#1': Y('day_den_sao'),
  'day-den#2': Y('day_den_hoa'),
  'meo#1': Y('nem_meo_gio'),
  'meo#2': { ...Y('nem_meo_nha'), co: 1.22 },
  'cay-tha#0': Y('cay_treo_macrame'),
  'cay-tha#1': Y('cay_treo_may'),
  'cay-tha#2': Y('cay_treo_gom'),
  'chuong-gio#0': Y('chuong_gio'),
  'kinh-doc#0': Y('kinh_doc_sach'),
  'ghe-dai#1': Y('ghe_bang_hien'),
  'ghe-dai#0': H('ghe_cong_ngam', VAI_GO),
  'tham-det#11': H('tham_ngam'),
  'ban-ben#2': H('ban_nho_tron'),
  'tu-thap#3': H('ke_thap_go', { z: -0.17 }),
  'lo-day#0': H('lo_trong_bo', { z: -0.13 }),
  'guong-tron#7': H('guong_tron_vien'),
  'cay-la#9': H('be_cay_sang'),
  'rem-voan#3': H('rem_mong_hoa'),
  'ban-so#0': S('ban_so_ky_niem'),
  'ghe-ban#2': S('ghe_doc_vom', VAI_GO),
  'ke-treo#4': S('ke_ban_doi'),
  'bang-ghim#0': S('bang_ghim', VAI_GO),
  'goi-hoc#0': S('goi_va_chan_hoc'),
  'tham-det#9': S('tham_doc_kem'),
  'ban-ben#1': S('ban_tra'),
  'dem-ngoi#0': S('dem_ngoi'),
  'den-ban#1': S('den_tha_ba'),
  'khung-anh#5': S('tranh_nho_doi'),
  'cay-la#7': S('cay_doc'),
  'chau-nho#4': S('cay_ru_ke'),
  'den-nam#4': S('den_nam_kem'),
};

const khoMau = new Map<string, T.Material>();
/** Nhuộm vải của một dáng: vải chính lấy đúng màu đã chọn, chăn và màn nhạt hơn. */
export function nhuomDang<G extends T.Object3D>(g: G, re: RegExp | undefined, mau: string): G {
  if (re)
    g.traverse((o) => {
      if (!(o instanceof T.Mesh)) return;
      const m = o.material as T.MeshStandardMaterial;
      if (!re.test(m.name)) return;
      // tấm mây và chụp đèn: màu đầu giữ nguyên như mẫu, các màu sau mới nhuộm
      if (/^(dan_may|chup_den)$/.test(m.name) && /^#(b9cba3|f2b4bc)$/.test(mau)) return;
      const k = m.uuid + mau;
      let r = khoMau.get(k) as T.MeshStandardMaterial | undefined;
      if (!r) {
        r = m.clone();
        lapLai(r, m);
        r.color.set(mau);
        const t = m.name === 'chan_kem' ? 0.62 : m.name === 'chan_trang_hong' ? 0.5 : m.name === 'voan_man' ? 0.72 : m.name === 'dan_may' ? 0.3 : m.name === 'chup_den' ? 0.45 : 0;
        if (t) r.color.lerp(new T.Color('#fff6ec'), t);
        khoMau.set(k, r);
      }
      o.material = r;
    });
  return g;
}

const kho = new Map<string, T.Material>(),
  KIM = ['', '#d9dee6', '#e5a08c'],
  MAY: [string, number][] = [
    ['', 0],
    ['#fff4e2', 0.82],
    ['#6b4129', 0.72],
  ];
/** Đổi chất liệu các lưới của một món; vật liệu đã đổi được giữ lại để món sau dùng chung. */
export function thayChat(g: T.Object3D, bo: BoChat | undefined, i: number) {
  if (!bo || !i) return;
  g.traverse((o) => {
    if (!(o instanceof T.Mesh)) return;
    const m = o.material as T.MeshStandardMaterial;
    if (Array.isArray(m) || !m.isMeshStandardMaterial) return;
    const ten = m.name || o.name;
    let loai = '';
    if (bo === 'vai' && /^(vai|len)/.test(ten)) loai = 'vai';
    else if (bo === 'go' && /^go/.test(ten)) loai = 'go';
    else if (bo === 'may' && /^(may|may_dam|dan_may|go_mau)$/.test(ten)) loai = 'may';
    else if ((bo === 'vang' || bo === 'kim') && /^(dong|kim|vang)$/.test(ten)) loai = 'kim';
    if (!loai) return;
    const k = m.uuid + loai + i;
    let r = kho.get(k) as T.MeshStandardMaterial | undefined;
    if (!r) {
      r = m.clone();
      r.name = ten;
      if (loai === 'vai') {
        if (i === 1) {
          r.bumpMap = null;
          r.map = null;
          r.roughness = 1;
          r.color.multiplyScalar(0.86);
          vienMem(r, 1.5, '#fff1e6');
        } else {
          r.bumpMap = null;
          r.map = null;
          r.roughness = 0.3;
          r.metalness = 0.12;
          vienMem(r, 0.5, '#ffffff');
        }
      } else if (loai === 'go') {
        r.map = null;
        r.bumpMap = null;
        r.roughness = i === 1 ? 0.2 : 0.95;
        r.color.lerp(new T.Color('#ffffff'), 0.3);
      } else if (loai === 'may') {
        const [c, t] = MAY[i];
        r.color.lerp(new T.Color(c), t);
        if (ten === 'may_dam') r.color.multiplyScalar(0.86);
      } else {
        r.color.set(KIM[i]);
        if (r.vertexColors) {
          r.vertexColors = false;
        }
        r.metalness = i === 1 ? 0.55 : 0.6;
        r.roughness = 0.28;
      }
      kho.set(k, r);
    }
    o.material = r;
  });
}
