// Đồ trong nhà 3D: dựng từ bản lưu, tính chỗ đứng để tránh va, đèn, bóng dưới chân, chụp hình nhỏ cho khay.
import * as T from 'three';
import { gomBong, gonMon } from './nhe';
import type { HoaCat, Mon3, TienTrinh } from '../luu';
import { timHoa } from '../du-lieu/vuon';
import { hoaCat } from './gieo';
import { laHiem, tuSang } from './hoa-hiem';
import { PHONG_TAM, phong3, phongTren, phongTai, theoKieu, timDo3, type LoaiDo3 } from '../du-lieu/nha-3d';
import { dungDo, nanTruoc } from './do';
import { coGlb, napGlb, saoGlb } from './kho-glb';
import { SAN, SAN2, type Tuong } from './nha';
import { dongHo, vienMem } from './chat-lieu';
import type { Quang } from './quang';
import { nan3 } from './do-kieu';
import { ganPhan } from './do-song';
import { xepGoi } from './goi-them';
import { danAnh, hatKhung, khoaKhung } from './khung-tranh';
import { DANG_GLB, nhuomDang, TEP_KIEU, TEP_SAU, TEP_THAY, thayChat } from './kieu-do';
import { amLuc, trungMau } from './anh-am';

export interface Vat {
  x: number;
  z: number;
  w: number;
  d: number;
  a: number;
  r?: number;
}
export interface Den {
  p: T.Vector3;
  mau: string;
  luc: number;
  xa: number;
}
const DEN: Record<string, { p: [number, number, number]; mau: string; luc: number; xa: number }> = {
  'den-cay': { p: [0.29, 1.33, 0.21], mau: '#ffc880', luc: 5, xa: 6 },
  'den-nam': { p: [0, 0.2, 0.1], mau: '#ffc27a', luc: 2.4, xa: 4 },
  'lo-suoi': { p: [0, 0.45, 0.5], mau: '#ff9d55', luc: 2.7, xa: 4.6 },
  'banh-kem': { p: [0, 0.72, 0.12], mau: '#ffc98a', luc: 0.8, xa: 2.6 },
  'day-den': { p: [0, -0.2, 0.5], mau: '#ffd79a', luc: 1.6, xa: 3.6 },
  'goc-anh': { p: [0, 1.55, 0.35], mau: '#ffd39a', luc: 2.4, xa: 4 },
  'den-tha': { p: [0, -1.2, 0.2], mau: '#ffcf96', luc: 1.2, xa: 2.8 },
  'ban-so': { p: [-0.5, 1.1, 0.12], mau: '#ffcf96', luc: 1.2, xa: 2.6 },
  'den-ban': { p: [0, -1.05, 0], mau: '#ffcf96', luc: 3, xa: 4.6 },
  'den-tuong': { p: [0, 0.44, 0.45], mau: '#ffcf96', luc: 1.8, xa: 3.6 },
};
/** Dải đèn sau gương viền sáng, tính vào đám đèn chung như mọi ngọn đèn khác. */
const GUONG_SANG = { p: [0, 0.5, 0.6] as [number, number, number], mau: '#ffcb92', luc: 3.4, xa: 5.5 };
/** Đèn theo dáng: đèn mây và đèn tua rua có bóng ở giữa. */
const denCua = (m: Mon3): (typeof DEN)[string] | undefined => (m.id === 'guong-tron' ? (m.kieu! > 2 ? GUONG_SANG : undefined) : m.id === 'den-cay' && m.kieu ? { ...DEN['den-cay'], p: [0, 1.32, m.kieu === 3 ? 0.3 : 0] as [number, number, number] } : DEN[m.id]);
let tia: T.MeshBasicMaterial | null = null;
const khoBong = new Map<string, T.ShaderMaterial>();
/** Bóng mềm ôm theo chân đồ: đậm ở dưới, tan dần trong khoảng `le` mét quanh mép. Cỡ thật lấy từ tỉ lệ của tấm nên mép luôn mềm đều. */
function chatBong(tron: boolean, le: number, dam: number): T.ShaderMaterial {
  const k = `${tron}${le}${dam}`;
  let m = khoBong.get(k);
  if (!m) {
    m = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      uniforms: { le: { value: le }, dam: { value: dam } },
      vertexShader:
        'varying vec2 p, c; void main(){ c = vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz)); p = position.xy*c; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader:
        `varying vec2 p, c; uniform float le, dam; void main(){ vec2 h = c*.5 - le; float d = ${tron ? 'length(p/h)*min(h.x,h.y) - min(h.x,h.y)' : 'length(max(abs(p)-h+vec2(.08*step(.1,le)),0.)) - .08*step(.1,le)'}; float a = smoothstep(le, -le*.5, d); gl_FragColor = vec4(.27,.115,.07, a*a*dam); #include <colorspace_fragment>
}`.replace(' #include', '\n#include'),
    });
    khoBong.set(k, m);
  }
  return m;
}
export const tamBong = (w: number, d: number, tron: boolean, le: number, dam: number) => {
  const o = new T.Mesh(PHANG, chatBong(tron, le, dam));
  o.scale.set(w + le * 2, d + le * 2, 1);
  o.name = 'bong';
  o.raycast = () => {};
  return o;
};
const PHANG = new T.PlaneGeometry(1, 1);
let chatSang: T.ShaderMaterial | null = null;
/** Quầng ấm hắt lên tường quanh món treo có đèn giấu sau lưng; mạnh theo giờ như mọi ánh ấm khác. */
const tamSang = (w: number, h: number) => {
  chatSang ??= new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    uniforms: { luc: amLuc },
    vertexShader:
      'varying vec2 p, c; void main(){ c = vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz)); p = position.xy*c; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader:
      'varying vec2 p, c; uniform float luc; void main(){ vec2 h = c*.5 - .42; float r = min(h.x,h.y); vec2 q = max(abs(p)-h+r, 0.); float d = max(0., length(q)-r), t = 1. - smoothstep(0., .42, d); gl_FragColor = vec4(vec3(1.,.62,.34)*t*t*(.3+.7*exp(-d*9.))*(.16+.5*luc), 1.); }',
  });
  const o = new T.Mesh(PHANG, chatSang);
  o.scale.set(w + 0.84, h + 0.84, 1);
  o.name = 'vet-tuong';
  o.raycast = () => {};
  return o;
};

/** Món dùng mô hình .glb nặn kĩ; còn lại nặn bằng mã. */
const MON_GLB: Record<string, { f: string; co: number; nhuom?: RegExp; z?: number }> = {
  giuong: { f: 'do/giuong', co: 1.17, nhuom: /vai_mau/ },
  'tu-quan-ao': { f: 'do/tu_quan_ao', co: 1.14, nhuom: /son_kem/ },
  'ban-trang-diem': { f: 'do/ban_trang_diem', co: 1.08, nhuom: /son_kem/, z: -0.19 },
  'ghe-may-trung': { f: 'do/ghe_may', co: 1.1, nhuom: /vai_mau|chan_mau/, z: 0.05 },
  'khay-tra': { f: 'do/bo_tra', co: 0.84 },
  'banh-kem': { f: 'do/banh_kem', co: 1 },
};
export const napDoGlb = () => Promise.allSettled(Object.values(MON_GLB).map((m) => napGlb(m.f)));
/** Nạp tệp các dáng thêm; đợi trước khi vào nhà nếu bản lưu đang dùng, còn lại nạp sau. */
export const napDang = () => Promise.all([napGlb(TEP_KIEU), napGlb(TEP_THAY)]);
export const coDang = () => coGlb(TEP_KIEU) && coGlb(TEP_THAY);
/** Tệp đồ phòng khách kem, phòng ngủ kem: chỉ tải lúc cần; tải xong thì gọi `khiCoKhach.xong` để dựng các món đang chờ. */
export const khiCoKhach: { xong?: () => void } = {};
type MaMon = { id: string; kieu?: number };
const tepSau = (m: MaMon) => {
  const f = DANG_GLB[`${m.id}#${m.kieu ?? 0}`]?.f;
  return f && TEP_SAU.includes(f) ? f : '';
};
export const canKhach = (m: MaMon) => !!tepSau(m);
/** Các tệp tải sau mà những món này cần đã về đủ chưa. */
export const coKhach = (...ds: MaMon[]) => ds.every((m) => !tepSau(m) || coGlb(tepSau(m)));
export const napKhach = (...ds: MaMon[]) => Promise.all([...new Set(ds.map(tepSau))].filter(Boolean).map(napTep));
const dangNap = new Map<string, Promise<void>>();
const napTep = (tep: string): Promise<void> => {
  let p = dangNap.get(tep);
  if (p) return p;
  p = napGlb(tep).then(
    (g) => {
      const guong = new T.MeshStandardMaterial({ name: 'guong_ve', vertexColors: true, roughness: 0.35, emissive: '#6b5544', emissiveIntensity: 0.35 });
      g.traverse((o) => {
        if (!(o instanceof T.Mesh)) return;
        const m = o.material as T.MeshStandardMaterial;
        if (/^(vai|tuong)_/.test(m.name) && !m.userData.trung) trungMau(m);
        // chao đèn vải tự sáng dịu, để ban đêm đèn bật trông ra đèn
        if (/^vai_chao/.test(m.name)) {
          m.emissive.set('#ffbf80');
          m.emissiveIntensity = 0.3;
        }
        if (m.name === 'guong') o.material = guong; // mặt gương của tệp này đã vẽ sẵn ánh phòng kem ở màu đỉnh
        if (m.name === 'den_hat') {
          m.color.set('#ffe3c2');
          m.emissive.set('#ffc793');
          m.emissiveIntensity = 1.05;
        }
      });
      khiCoKhach.xong?.();
    },
    (e) => {
      dangNap.delete(tep);
      throw e;
    },
  );
  dangNap.set(tep, p);
  return p;
};
const coTepDang = (m: { id: string; kieu?: number }) => (canKhach(m) ? coKhach(m) : coDang());
export const canDang = (m: Mon3) => !!DANG_GLB[`${m.id}#${m.kieu ?? 0}`];
let vlCat: T.Material | null = null,
  vlCatHiem: T.Material | null = null;
/** Lọ cắm hoa hái ngoài vườn: thân lọ như cũ, nhành hoa xoè ra từ miệng lọ. */
function loCam(mau: string, hoa: HoaCat[]): T.Group {
  const g = dungDo('lo-hoa#trong', mau, 0);
  g.name = 'lo-hoa';
  vlCat ??= vienMem(new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.75 }), 0.3);
  if (hoa.some((c) => laHiem(c.loai))) vlCatHiem ??= tuSang(vienMem(new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.5 }), 0.3));
  hoa.forEach((c, i) => {
    const l = timHoa.get(c.loai);
    if (!l) return;
    const m = new T.Mesh(hoaCat(l.id, l.mau[c.mau % l.mau.length]), laHiem(l.id) ? vlCatHiem! : vlCat!),
      a = i * 2.1 + 0.5,
      n = hoa.length > 1 ? 0.24 : 0;
    m.position.set(Math.cos(a) * n * -0.13, 0, Math.sin(a) * n * -0.13);
    m.rotation.set(Math.sin(a) * n, l.id === 'huong-duong' ? 0.4 - i * 0.5 : i * 1.7, -Math.cos(a) * n, 'XZY');
    m.castShadow = m.receiveShadow = true;
    g.add(m);
  });
  g.userData.chung = true;
  return g;
}
/** Góc chụp ảnh nằm ở tệp riêng, tải sau (`goc-anh.ts`); chưa tải thì chỗ đó còn trống. */
export const xuongGocAnh: { dung?: (kieu: number) => T.Group } = {};
export function dungMon(id: string, mau: string, hat = 0, kieu = 0, chat = 0): T.Group {
  if (id === 'goc-anh') return xuongGocAnh.dung?.(kieu) ?? new T.Group();
  const q = DANG_GLB[`${id}#${kieu}`],
    m = MON_GLB[id];
  let g: T.Group;
  if (!coKhach({ id, kieu })) {
    void napKhach({ id, kieu }).catch((e) => console.warn('Chưa tải được đồ phòng kem', e));
    g = new T.Group();
    g.name = id;
    g.userData.chung = true;
    return g;
  }
  if (kieu && nan3[`${id}#${kieu}`]) {
    g = dungDo(`${id}#${kieu}`, mau, hat);
    g.name = id;
  } else if (q && coTepDang({ id, kieu })) {
    g = new T.Group();
    const s = nhuomDang(saoGlb(q.f ?? TEP_KIEU, '#ffffff', null, q.nut), q.nhuom, mau);
    s.scale.setScalar(q.co);
    if (q.phu) nhuomDang(s, ...q.phu);
    s.position.set(0, q.y ?? 0, q.z ?? 0);
    g.add(s);
    if (q.kem) {
      const b = nhuomDang(saoGlb(TEP_KIEU, '#ffffff', null, [q.kem.nut]), q.nhuom, mau);
      b.position.set(q.kem.x ?? 0, 0, q.kem.z);
      g.add(b);
    }
    g.name = id;
    g.userData.chung = true;
  } else if (!m || !coGlb(m.f)) {
    const l = timDo3.get(id);
    g = dungDo(id, l && kieu && q && !l.mau.includes(mau) ? (l.mau[0] ?? mau) : mau, hat);
  } else {
    g = new T.Group();
    const s = saoGlb(m.f, mau, m.nhuom ?? null);
    s.scale.setScalar(m.co);
    s.position.z = m.z ?? 0;
    g.add(s);
    g.name = id;
    g.userData.chung = true;
  }
  thayChat(g, theoKieu(timDo3.get(id)!, kieu)?.chat, chat);
  ganPhan(id, g, kieu);
  return g;
}

/** Lửa lò sưởi: vài lưỡi lửa mềm bằng mã, bập bùng theo giờ của cảnh. */
let vlLua: T.ShaderMaterial | null = null;
function lua(): T.Group {
  vlLua ??= new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
    uniforms: { t: dongHo },
    vertexShader:
      'varying vec2 v; varying float h; void main(){ v = uv; vec4 w = modelMatrix * vec4(position,1.); h = w.x*3.7 + w.z*5.1; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec2 v; varying float h; uniform float t;
 float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); vec4 a = fract(sin(vec4(dot(i,vec2(12.9,78.2)), dot(i+vec2(1,0),vec2(12.9,78.2)), dot(i+vec2(0,1),vec2(12.9,78.2)), dot(i+vec2(1,1),vec2(12.9,78.2))))*43758.5); return mix(mix(a.x,a.y,f.x), mix(a.z,a.w,f.x), f.y); }
 void main(){ float y = v.y, x = (v.x-.5)*2.; x += (n(vec2(y*3.-t*2.2, h+t*.3))-.5)*.75*y; float cao = .62 + .3*n(vec2(t*1.7, h)) - abs(x)*.55; float r = .8*pow(max(0.,1.-y/max(cao,.05)),.55)*smoothstep(0.,.08,y+.05); float d = smoothstep(r, r*.35, abs(x))*step(y,cao); d *= .75+.35*n(vec2(x*4.+h, y*5.-t*3.4)); vec3 c = mix(vec3(1.,.28,.06), vec3(1.,.78,.3), smoothstep(.15,.95,d*(1.25-y))); gl_FragColor = vec4(c*d*1.15, d); }`,
  });
  const g = new T.Group();
  g.name = 'lua';
  for (const [x, z, w, c, a] of [
    [0, 0.05, 0.44, 0.44, 0],
    [-0.09, 0.03, 0.3, 0.36, 0.5],
    [0.1, 0.07, 0.28, 0.33, -0.5],
  ] as const) {
    const m = new T.Mesh(new T.PlaneGeometry(w, c), vlLua);
    m.position.set(x, 0.2 + c / 2, z);
    m.rotation.y = a;
    m.raycast = () => {};
    g.add(m);
  }
  return g;
}
/** Bóng mềm chạy dọc chân tường, để đồ và sàn bớt phẳng. */
function bongChan(ph = phong3, san = SAN): T.Mesh {
  const p: number[] = [],
    c: number[] = [],
    ix: number[] = [];
  const R = 0.62;
  for (const f of ph) {
    const y = san + 0.006,
      { x0, x1, z0, z1 } = f;
    for (const q of [
      [x0, z0, x1, z0, 0, 1],
      [x0, z1, x1, z1, 0, -1],
      [x0, z0, x0, z1, 1, 0],
      [x1, z0, x1, z1, -1, 0],
    ]) {
      const [a, b, d, e, nx, nz] = q;
      for (const [k, m] of [
        [0, 0.46],
        [0.1, 0.27],
        [0.34, 0.1],
        [1, 0],
      ]) {
        p.push(a + nx * R * k, y, b + nz * R * k, d + nx * R * k, y, e + nz * R * k);
        for (let i = 0; i < 2; i++) c.push(0.22, 0.09, 0.05, m);
      }
      const o = p.length / 3 - 8;
      for (let i = 0; i < 3; i++) {
        const s = o + i * 2;
        ix.push(s, s + 2, s + 1, s + 1, s + 2, s + 3);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(c, 4));
  g.setIndex(ix);
  const m = new T.Mesh(
    g,
    new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, forceSinglePass: true, polygonOffset: true, polygonOffsetFactor: -2 }),
  );
  m.renderOrder = 1;
  return m;
}

/** Góc chụp ảnh chỉ chắn ở rèm, tủ máy và ghế đôn; khoảng giữa để đứng vào chụp. */
const vatGocAnh = (m: Mon3): Vat[] => {
  const c = Math.cos(m.a),
    s = Math.sin(m.a);
  return [
    { x: 0, z: -0.42, w: 1.5, d: 0.12, a: m.a },
    { x: -0.6, z: 0.2, w: 0.38, d: 0.3, a: m.a },
    { x: 0.45, z: -0.1, w: 0, d: 0, a: 0, r: 0.17 },
  ].map((v) => ({ ...v, x: m.x + (v.x * c + v.z * s) * m.co, z: m.z + (-v.x * s + v.z * c) * m.co, w: v.w * m.co, d: v.d * m.co, ...(v.r ? { r: v.r * m.co } : {}) }));
};
const sanMon = (m: Mon3) => (m.tang ? SAN2 : SAN);
export class DoNha {
  readonly goc = new T.Group();
  readonly nhom = new Map<number, T.Group>();
  private hinh = new Map<number, string>();
  vat: Vat[] = [];
  vatTren: Vat[] = [];
  /** Dựng dần: món chưa dựng nằm trong `hang`, mỗi lần `dungMot` một món. Chỗ va chạm thì có ngay từ đầu. */
  tu = false;
  readonly hang = new Set<number>();
  private duoc = -1;
  /** Món gần chỗ đứng nhất mà tệp hình đã về; -1 là chưa có món nào dựng được. */
  keTiep(x: number, z: number, tang: number, het: boolean): number {
    let r = -1,
      g = 1e9;
    for (const i of this.hang) {
      const m = this.tim(i),
        f = m && MON_GLB[m.id];
      if (m && !het && (canDang(m) ? !coTepDang(m) : f && !coGlb(f.f))) continue;
      // đồ nhỏ đứng trên bàn, trên kệ thì tới sau món đỡ nó
      const d = m ? Math.hypot(m.x - x, m.z - z) + ((m.tang ?? 0) === tang ? 0 : 20) + (this.loai(m)?.be === 'nho' ? 5 : 0) : 0;
      if (d < g) {
        g = d;
        r = i;
      }
    }
    return r;
  }
  private sanCo = new Map<number, { g: T.Group; kh: string }>();
  private khoa(m: Mon3) {
    return `${m.id}${m.mau}#${m.kieu ?? 0}#${m.chat ?? 0}${m.hoa && !m.kieu ? JSON.stringify(m.hoa) : ''}${canDang(m) && coTepDang(m) ? 'x' : ''}${khoaKhung(m)}${m.goi ? `g${m.goi}${m.mauGoi ?? ''}` : ''}${m.id === 'goc-anh' && xuongGocAnh.dung ? 'g' : ''}`;
  }
  private nanMon(m: Mon3) {
    const g = m.id === 'lo-hoa' && m.hoa?.length && !m.kieu ? loCam(m.mau, m.hoa) : dungMon(m.id, m.mau, hatKhung(m), m.kieu, m.chat);
    if (m.goi) xepGoi(g, m);
    return g;
  }
  /** Như `dungMot` nhưng chia ba mẩu: nặn, gọn đỉnh, bóng. */
  async dungDan(i: number, lam: <R>(f: () => R) => Promise<R>) {
    const m = this.tim(i);
    if (m && this.loai(m)) {
      const kh = this.khoa(m),
        rieng = m.kieu ? `${m.id}#${m.kieu}` : m.id;
      if (!canKhach(m) && !(m.id === 'lo-hoa' && m.hoa?.length) && (m.kieu ? nan3[rieng] : !MON_GLB[m.id])) await lam(() => nanTruoc(rieng, m.mau, hatKhung(m)));
      const g = await lam(() => this.nanMon(m));
      if (!g.userData.chung) await lam(() => gonMon(g));
      await lam(() => gomBong(g, 0.022));
      this.sanCo.set(i, { g, kh });
    }
    return lam(() => (this.hang.has(i) ? this.dungMot(i) : undefined));
  }
  dungMot(i: number) {
    this.hang.delete(i);
    this.duoc = i;
    this.capNhat();
    this.duoc = -1;
    if (!this.hang.size) this.tu = false;
    return this.nhom.get(i);
  }
  dungHet() {
    if (!this.tu) return;
    this.tu = false;
    this.hang.clear();
    this.capNhat();
  }
  readonly chan = [
    bongChan(),
    bongChan(
      phongTren.filter((p) => p.id !== 'bancong'),
      SAN2,
    ),
  ];
  constructor(
    private tt: () => TienTrinh,
    private tuong: Tuong[],
  ) {
    this.goc.name = 'do';
    this.goc.add(...this.chan);
  }
  loai(m: Mon3): LoaiDo3 | undefined {
    const l = timDo3.get(m.id);
    return l && theoKieu(l, m.kieu);
  }
  tim(i: number) {
    return this.tt().nha3.mon.find((m) => m.i === i);
  }
  /** Món ở phòng khác đã đổi màu mà chưa dựng lại, làm dần sau. */ readonly sau = new Set<number>();
  /** Dựng lại những gì đã đổi so với lần trước. `chi`: chỉ dựng lại ngay món trong phòng đó (và món `mon`), món phòng khác ghi vào `sau`. */
  capNhat(chi?: string, mon?: number) {
    const con = new Set<number>();
    this.vat = [];
    this.vatTren = [];
    for (const m of this.tt().nha3.mon) {
      const l = this.loai(m);
      if (!l) continue;
      if (m.tang && m.z < -2.75 && (!PHONG_TAM || !/^(moi|kem)$/.test(this.tt().nha3.kieu ?? 'moi'))) continue; // đồ trong phòng tắm: chưa mở phòng thì cất, vẫn giữ trong bản lưu
      con.add(m.i);
      const kh = this.khoa(m);
      let g = this.nhom.get(m.i);
      if (!g && this.tu && this.duoc !== m.i) this.hang.add(m.i);
      else if (g && chi !== undefined && m.i !== mon && g.userData.phong !== chi && this.hinh.get(m.i) !== kh) this.sau.add(m.i);
      else if (!g || this.hinh.get(m.i) !== kh) {
        if (g) this.bo(g);
        const co = this.sanCo.get(m.i);
        this.sanCo.delete(m.i);
        if (co?.kh === kh) g = co.g;
        else {
          g = this.nanMon(m);
          if (!g.userData.chung) gonMon(g);
          gomBong(g, 0.022);
        }
        danAnh(g, m);
        g.userData.i = m.i;
        if (m.id === 'lo-suoi') {
          const f = lua();
          if (m.kieu) f.position.set(m.kieu === 1 ? -0.18 : 0, m.kieu === 1 ? 0.08 : 0.04, m.kieu === 1 ? 0 : -0.02);
          g.add(f);
        }
        if (m.id === 'goc-anh' || l.khoa) {
          /* bóng chân đã có sẵn trong hình */
        } else if (l.be === 'san' || l.be === 'nho') {
          const san = l.be === 'san',
            o = san ? tamBong(l.w * 0.94, l.d * 0.94, !!l.tron, 0.2, m.id === 'giuong' && m.kieu === 3 ? 0.12 : 0.62) : tamBong(l.w * 0.8, l.d * 0.8, l.w === l.d, 0.045, 0.5);
          o.rotation.x = -Math.PI / 2;
          o.position.y = san ? 0.026 : 0.004;
          g.add(o);
        } else if ((/^(rem-voan|rem-xep|den-tha|cay-treo|gia-khan|bang-ghim)$/.test(m.id) && canKhach(m)) || (m.id === 'khung-anh' && m.kieu === 5)) {
          /* rèm rủ trước kính, đèn thả: không in bóng lên tường */
        } else if (l.be === 'tuong' && canKhach(m) && m.id !== 'khung-anh' && m.id !== 'day-den' && !(m.id === 'ke-treo' && m.kieu === 5)) {
          const o = tamSang(l.w, l.cao ?? l.w);
          o.position.set(0, (l.cao ?? l.w) / 2, 0.004);
          g.add(o);
        } else if (l.be === 'tuong' && m.id !== 'day-den') {
          const b = new T.Box3().setFromObject(g);
          if (m.id === 'ke-treo' && !m.kieu) {
            b.min.y = -0.05;
            b.max.y = 0.06;
          }
          if (m.id === 'cay-treo') {
            b.min.set(-0.15, -0.2, 0);
            b.max.set(0.15, 0.12, 0);
          }
          const o = tamBong(
            b.max.x - b.min.x,
            b.max.y - b.min.y,
            (m.id === 'guong-tron' && m.kieu !== 1) || (m.id === 'khung-anh' && m.kieu === 1) || (m.id === 'ke-treo' && m.kieu === 1) || m.id === 'cay-treo',
            0.075,
            0.42,
          );
          o.position.set((b.max.x + b.min.x) / 2, (b.max.y + b.min.y) / 2 - 0.03, 0.006);
          g.add(o);
        }
        this.nhom.set(m.i, g);
        this.hinh.set(m.i, kh);
        this.goc.add(g);
      }
      this.xep(m, g);
      if (m.id === 'goc-anh') (m.tang ? this.vatTren : this.vat).push(...vatGocAnh(m));
      else if (l.be === 'san' && !l.khoa)
        (m.tang ? this.vatTren : this.vat).push(
          l.tron ? { x: m.x, z: m.z, w: 0, d: 0, a: 0, r: (l.w / 2) * m.co * 0.94 } : { x: m.x, z: m.z, w: l.w * m.co, d: l.d * m.co, a: m.a },
        );
    }
    for (const [i, g] of this.nhom)
      if (!con.has(i)) {
        this.bo(g);
        this.nhom.delete(i);
        this.hinh.delete(i);
      }
  }
  private bo(g: T.Group) {
    this.goc.remove(g);
    (g.getObjectByName('bong-tho') as T.Mesh | undefined)?.geometry.dispose();
    if (!g.userData.chung)
      g.traverse((o) => {
        if (o instanceof T.Mesh && o.geometry !== PHANG) o.geometry.dispose();
      });
  }
  xep(m: Mon3, g = this.nhom.get(m.i)) {
    if (!g) return;
    g.position.set(m.x, sanMon(m) + m.y, m.z);
    g.userData.tang = m.tang ?? 0;
    {
      const b = this.loai(m)?.be;
      g.userData.nho = b === 'nho' || b === 'tham' || m.id === 'gio-len' || m.id === 'dep-bong';
    }
    g.rotation.y = m.a;
    g.scale.setScalar(m.co);
    g.userData.phong = phongTai(m.x, m.z, m.tang)?.id ?? (m.tang ? 'ngu' : 'khach');
    g.userData.tuong = null;
    if (this.loai(m)?.be === 'tuong') {
      let gan = 0.3;
      for (const t of this.tuong) {
        if (t.phong !== g.userData.phong) continue;
        const c = t.nhom.position,
          d = Math.abs((m.x - c.x) * t.ra[0] + (m.z - c.z) * t.ra[2]);
        if (d < gan) {
          gan = d;
          g.userData.tuong = t;
        }
      }
    }
    g.traverse((o) => {
      if (o.name === 'den') o.visible = true;
    });
    this.sang(m, g);
  }
  /** Đèn tắt thì bóng đèn chuyển màu nguội. */
  private sang(m: Mon3, g: T.Group) {
    const l = g.getObjectByName('lua');
    if (l) l.visible = !m.tat;
    if ((m.id === 'den-cay' && m.kieu) || /^den-(tuong|tha|ban)$/.test(m.id) || (m.id === 'den-nam' && m.kieu === 3))
      g.traverse((o) => {
        if (o.name === 'vet-tuong') o.visible = !m.tat;
        if (!(o instanceof T.Mesh)) return;
        const v = o.material as T.MeshStandardMaterial;
        if (v.name !== 'chup_den' && v.name !== 'den_hat') return;
        o.userData.bat ??= v;
        if (m.tat && !o.userData.tat) {
          const c = v.clone();
          c.emissiveIntensity = 0;
          if (v.name === 'den_hat') c.color.set('#efe4d4');
          o.userData.tat = c;
        }
        o.material = m.tat ? o.userData.tat : o.userData.bat;
      });
    const den = g.children.find((c) => c.name === 'den') as T.Mesh | undefined;
    if (!den) return;
    if (m.tat) {
      tia ??= new T.MeshBasicMaterial({ vertexColors: true, color: '#8d8478' });
      den.userData.bat ??= den.material;
      den.material = tia;
    } else if (den.userData.bat) den.material = den.userData.bat;
  }
  /** Quầng sáng của mọi đèn đang bật trong nhà. */
  quang(): Quang[] {
    const r: Quang[] = [];
    for (const m of this.tt().nha3.mon) {
      if (m.tat || !DEN[m.id] || !this.nhom.get(m.i)?.visible) continue;
      const c = Math.cos(m.a),
        s = Math.sin(m.a),
        them = (x: number, y: number, z: number, b: number, mau: string, k: number) =>
          r.push({ x: m.x + (x * c + z * s) * m.co, y: sanMon(m) + m.y + y * m.co, z: m.z + (-x * s + z * c) * m.co, r: b, mau, k });
      if (m.id === 'day-den' && m.kieu) for (let i = 1; i < 12; i++) them(-1.1 + (i / 12) * 2.2, m.kieu === 1 ? -0.22 : -0.12, 0.06, 0.15, m.kieu === 1 ? '#ffd98f' : '#ffb7a0', 0.42);
      else if (m.id === 'day-den')
        for (let i = 1; i < 12; i++) them(-1.1 + (i / 12) * 2.2, -0.24 * Math.sin((i / 12) * Math.PI) - 0.045, 0.06, 0.15, '#ffcf85', 0.5);
      else if (m.id === 'den-tha' && m.kieu) for (const [x, y] of [[-0.06, -0.62], [0.06, -0.86]]) them(x, y, 0, 0.26, '#ffc489', 0.22);
      else if (m.id === 'ban-so') them(-0.52, 1.08, 0.06, 0.34, '#ffc489', 0.4);
      else if (m.id === 'den-ban' && m.kieu) for (const [x, y] of [[-0.36, -0.7], [0, -0.96], [0.36, -0.8]]) them(x, y, 0, 0.32, '#ffc489', 0.36);
      else if (m.id === 'den-ban') them(0, -1.12, 0, 0.7, '#ffc489', 0.36);
      else if (m.id === 'den-tha') them(0, -1.16, 0, 0.42, '#ffc489', 0.4);
      else if (m.id === 'den-cay' && m.kieu) them(0, 1.36, m.kieu === 3 ? 0.28 : 0, 0.66, '#ffc27a', 0.5);
      else if (m.id === 'den-cay') them(0.29, 1.36, 0.21, 0.62, '#ffc27a', 0.5);
      else if (m.id === 'banh-kem') them(0, 0.36, 0, 0.36, '#ffb45e', 0.42);
      else if (m.id === 'den-nam') them(0, 0.15, 0.06, 0.42, '#ffb978', 0.5);
      else if (m.id === 'den-tuong') them(0, 0.44, 0.06, 0.6, '#ffc489', 0.3);
      else if (m.id === 'goc-anh') {
        for (const x of [-0.7, 0.7]) them(x, 1.508, -0.31, 0.34, '#ffcf8f', 0.45);
        for (let i = 0; i < 8; i++) them((i / 7 - 0.5) * 1.36, 1.722, -0.35, 0.11, '#ffcf85', 0.4);
      }
      else them(0, 0.42, 0.3, 0.85, '#ff9a55', 0.42);
    }
    return r;
  }
  den(tang = 0): Den[] {
    return this.tt()
      .nha3.mon.filter((m) => denCua(m) && !m.tat && (m.tang ?? 0) === tang)
      .map((m) => {
        const d = denCua(m)!,
          c = Math.cos(m.a),
          s = Math.sin(m.a);
        return { p: new T.Vector3(m.x + d.p[0] * c + d.p[2] * s, sanMon(m) + m.y + d.p[1], m.z - d.p[0] * s + d.p[2] * c), mau: d.mau, luc: d.luc, xa: d.xa };
      });
  }
}

/** Chụp một vật thành hình vuông nền trong, dùng cho khay đồ và tủ áo. */
export class MayChup {
  private canh = new T.Scene();
  private may = new T.PerspectiveCamera(24, 1, 0.05, 40);
  private dich: T.WebGLRenderTarget;
  private kho = new Map<string, HTMLCanvasElement>();
  private bang = new Uint8Array(256);
  constructor(
    private ve: T.WebGLRenderer,
    moiTruong: T.Texture | null,
    private co = 176,
  ) {
    this.dich = new T.WebGLRenderTarget(co, co);
    this.canh.environment = moiTruong;
    this.canh.environmentIntensity = 0.4;
    const n = new T.DirectionalLight('#fff0d8', 2.6);
    n.position.set(-2, 4, 5);
    this.canh.add(n, new T.HemisphereLight('#ffffff', '#e2bd9a', 1.7));
    for (let i = 0; i < 256; i++) {
      const l = i / 255;
      this.bang[i] = Math.round((l <= 0.0031308 ? l * 12.92 : 1.055 * Math.pow(l, 1 / 2.4) - 0.055) * 255);
    }
  }
  private hang = new Map<string, { lay: () => { vat: T.Object3D; hop: T.Box3; xong: () => void }; goc: number; ra: HTMLCanvasElement[]; cho: number }>();
  /** Trả ngay một khung trống, hình vẽ dần ở các khung sau: vẽ và đọc cả khay trong một lần làm màn hình khựng nửa giây. */
  chup(khoa: string, lay: () => { vat: T.Object3D; hop: T.Box3; xong: () => void }, goc = 0.45): HTMLCanvasElement {
    const r = document.createElement('canvas');
    r.width = r.height = this.co;
    const cu = this.kho.get(khoa);
    if (cu) {
      r.getContext('2d')!.drawImage(cu, 0, 0);
      return r;
    }
    r.style.opacity = '0';
    r.style.transition = 'opacity .25s';
    const j = this.hang.get(khoa);
    if (j) j.ra.push(r);
    else this.hang.set(khoa, { lay, goc, ra: [r], cho: 0 });
    return r;
  }
  /** Dịch trước cách tô của một nhóm theo ánh sáng của khay, gọi lúc đứng yên. */
  am(g: T.Object3D) {
    const v = this.ve,
      tt = v.getRenderTarget();
    v.setRenderTarget(this.dich);
    v.compile(g, this.may, this.canh);
    v.setRenderTarget(tt);
  }
  /** Mỗi khung hình vẽ một hình còn chờ; hình của khay đã đóng thì bỏ. */
  lam() {
    if (!this.hang.size) return;
    for (const [khoa, j] of [...this.hang]) {
      if (!j.ra.some((c) => c.isConnected)) {
        if (++j.cho > 90) this.hang.delete(khoa);
        continue;
      }
      this.hang.delete(khoa);
      try {
        const c = this.ve1(khoa, j.lay, j.goc);
        for (const r of j.ra) {
          r.getContext('2d')!.drawImage(c, 0, 0);
          r.style.opacity = '1';
        }
      } catch (e) {
        console.warn('hình khay', khoa, e);
      }
      return;
    }
  }
  private ve1(khoa: string, lay: () => { vat: T.Object3D; hop: T.Box3; xong: () => void }, goc: number): HTMLCanvasElement {
    const { vat, hop, xong } = lay(),
      cha = vat.parent;
    this.canh.add(vat);
    vat.updateMatrixWorld(true);
    const s = hop.getBoundingSphere(new T.Sphere()),
      d = (s.radius / Math.sin(T.MathUtils.degToRad(12))) * 1.02;
    this.may.position.set(s.center.x + Math.sin(goc) * d * 0.95, s.center.y + d * 0.28, s.center.z + Math.cos(goc) * d * 0.95);
    this.may.lookAt(s.center);
    this.may.updateMatrixWorld();
    const v = this.ve,
      tt = v.getRenderTarget(),
      bongTu = v.shadowMap.autoUpdate,
      m = new T.Color(),
      a = v.getClearAlpha();
    v.getClearColor(m);
    v.shadowMap.autoUpdate = false;
    v.setClearColor('#000000', 0);
    v.setRenderTarget(this.dich);
    v.clear();
    v.render(this.canh, this.may);
    const b = new Uint8Array(this.co * this.co * 4);
    v.readRenderTargetPixels(this.dich, 0, 0, this.co, this.co, b);
    v.setRenderTarget(tt);
    v.setClearColor(m, a);
    v.shadowMap.autoUpdate = bongTu;
    this.canh.remove(vat);
    if (cha) cha.add(vat);
    xong();
    const c = document.createElement('canvas');
    c.width = c.height = this.co;
    const g = c.getContext('2d')!,
      im = g.createImageData(this.co, this.co);
    for (let y = 0; y < this.co; y++)
      for (let x = 0; x < this.co; x++) {
        const i = (y * this.co + x) * 4,
          j = ((this.co - 1 - y) * this.co + x) * 4;
        for (let k = 0; k < 3; k++) im.data[i + k] = this.bang[b[j + k]];
        im.data[i + 3] = b[j + 3];
      }
    g.putImageData(im, 0, 0);
    this.kho.set(khoa, c);
    return c;
  }
}
void phong3;
