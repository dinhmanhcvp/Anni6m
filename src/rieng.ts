// Gói riêng: ngày, lời, ảnh và lá thư đã mã hoá (public/rieng/goi.json). Trong repo chỉ có bản mã, mở bằng câu mật khẩu.
// Tạo gói bằng tools/rieng/ma-hoa.mjs. Chưa có gói thì game chạy với chữ tạm.
export interface GoiRieng {
  nguoiNhan?: string;
  nguoiGui?: string;
  nhanVat?: string;
  /** Theo đúng thứ tự sáu cảnh. anh là ảnh dạng data:image/... */
  kyNiem?: { tieuDe?: string; ngay?: string; loi?: string; anh?: string }[];
  /** Theo mã bó hoa a, b, c... */
  hoa?: Record<string, { ngay?: string; loi?: string }>;
  thu?: string[];
}
interface Vo {
  v: number;
  goiY?: string;
  lap: number;
  muoi: string;
  iv: string;
  du: string;
}
const KHOA = 'anni6m.cau',
  giai = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
/** Gõ hoa hay thường, thừa dấu cách vẫn đúng. */
export const chuan = (s: string) => s.normalize('NFC').toLowerCase().replace(/\s+/g, '');
let vo: Promise<Vo | null> | null = null,
  dang: GoiRieng | null = null;
export const goiRieng = () => dang;
export function napVo(): Promise<{ goiY: string } | null> {
  vo ??= fetch('./rieng/goi.json')
    .then((r) => (r.ok ? (r.json() as Promise<Vo>) : null))
    .then((g) => (g && g.v === 1 && g.du ? g : null))
    .catch(() => null);
  return vo.then((g) => (g ? { goiY: g.goiY ?? '' } : null));
}
/** Thử một câu mật khẩu. Đúng thì trả về nội dung và nhớ trên máy này. */
export async function moGoi(cau: string): Promise<GoiRieng | null> {
  await napVo();
  const g = await vo;
  if (!g || !cau) return null;
  try {
    const goc = await crypto.subtle.importKey('raw', new TextEncoder().encode(chuan(cau)), 'PBKDF2', false, ['deriveKey']),
      khoa = await crypto.subtle.deriveKey(
        { name: 'PBKDF2', hash: 'SHA-256', salt: giai(g.muoi), iterations: g.lap },
        goc,
        { name: 'AES-GCM', length: 256 },
        false,
        ['decrypt'],
      );
    const ro = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: giai(g.iv) }, khoa, giai(g.du));
    dang = JSON.parse(new TextDecoder().decode(ro)) as GoiRieng;
    try {
      localStorage.setItem(KHOA, chuan(cau));
    } catch {
      /* chế độ riêng tư */
    }
    return dang;
  } catch {
    return null;
  }
}
/** Mở lại bằng câu đã nhớ trên máy. */
export async function moLai(): Promise<GoiRieng | null> {
  let c = '';
  try {
    c = localStorage.getItem(KHOA) ?? '';
  } catch {
    /* không có */
  }
  return c ? moGoi(c) : null;
}
