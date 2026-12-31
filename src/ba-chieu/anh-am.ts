// Ánh ấm trong nhà, không thêm đèn thật: bóng nướng sẵn, đèn giấu hắt lên tường, vân nổi, bóng và vệt sáng mềm dưới chân đồ.
// Tắt sẵn. Mô hình .glb bật bằng đuôi trong tên chất liệu, tường nặn bằng mã thì gọi `lenAm(chất, tuỳ chọn)`:
//   _nuong     nhân với ảnh nướng: `occlusionTexture` ở bộ uv thứ hai, hoặc màu đỉnh thứ hai (COLOR_1). Đỏ = độ sáng, xanh lá = ánh ấm.
//   _hattren   đèn giấu ở trần hắt xuống tường;  _hatduoi  hắt từ sàn lên;  _hat120  khe sáng ngang ở độ cao 120 cm.
//   _vantuong, _vango, _vanvai   vân nổi vôi, gỗ, vải; tự chiếu theo mặt phẳng, không cần uv.
//   _led       dải đèn tự sáng.
// Nút tên `vet_sang...` trong .glb (một tấm phẳng nằm ngang) đổi thành vệt sáng quanh chân món, cùng cỡ tấm.
import * as T from 'three';
import { ngau } from './khoi';

/** Độ cao hai mặt sàn, như trong nha.ts (không nạp từ đó để hai tệp khỏi gọi vòng nhau). */
const SAN = 0.2,
  SAN2 = 3.12;

/** Độ mạnh của ánh ấm: ban ngày chỉ phảng phất, tối thì rõ. */
export const amLuc = { value: 0.3 };
const amMau = { value: new T.Color('#ffb56c') };
export interface TuyAm {
  /** Hắt từ trần, từ sàn, từ khe ngang; 0 là tắt, 1 là vừa. */ tren?: number;
  duoi?: number;
  khe?: number;
  /** Độ cao khe ngang, mét, tính từ mặt sàn. */ cao?: number;
  tuong?: number;
  go?: number;
  vai?: number;
  led?: number;
  /** Có ảnh nướng (aoMap) hay màu đỉnh thứ hai. */ nuong?: boolean;
}
/** Đọc tuỳ chọn từ tên chất liệu; không có đuôi nào thì trả null. */
export function docTen(ten: string): TuyAm | null {
  const r: TuyAm = {},
    co = (re: RegExp) => re.test(ten);
  if (co(/_nuong/)) r.nuong = true;
  if (co(/_hattren/)) r.tren = 1;
  if (co(/_hatduoi/)) r.duoi = 1;
  const k = /_hat(\d{2,3})/.exec(ten);
  if (k) Object.assign(r, { khe: 1, cao: Number(k[1]) / 100 });
  if (co(/_vantuong/)) r.tuong = 1;
  if (co(/_vango/)) r.go = 1;
  if (co(/_vanvai/)) r.vai = 1;
  if (co(/_led/)) r.led = 1;
  return Object.keys(r).length ? r : null;
}

/** Một ảnh pháp tuyến lặp được dùng chung: hai kênh đầu là mặt vôi quét tay, hai kênh sau là thớ gỗ. */
let anhVan: { value: T.DataTexture } | null = null;
function vanChung() {
  if (anhVan) return anhVan;
  const N = 256,
    cao = [new Float32Array(N * N), new Float32Array(N * N)],
    r = ngau(77);
  const song = (o: Float32Array, n: number, f: () => [number, number, number]) => {
    for (let i = 0; i < n; i++) {
      const [a, b, k] = f(),
        p = r() * 6.283;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) o[y * N + x] += Math.sin(((x * a + y * b) / N) * 6.2832 + p) * k;
    }
  };
  song(cao[0], 44, () => {
    const g = r() * 6.283,
      f = 5 + r() * 17;
    return [Math.round(Math.cos(g) * f), Math.round(Math.sin(g) * f), 0.75 / f];
  });
  song(cao[1], 30, () => {
    const b = Math.round(6 + r() * 58);
    return [Math.round((r() - 0.5) * 3), b, 1.6 / (5 + b)];
  });
  const d = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const i = y * N + x;
      cao.forEach((h, k) => {
        const dx = h[y * N + ((x + 1) % N)] - h[y * N + ((x + N - 1) % N)],
          dy = h[((y + 1) % N) * N + x] - h[((y + N - 1) % N) * N + x];
        d[i * 4 + k * 2] = 127.5 - Math.max(-1, Math.min(1, dx * 2.2)) * 127;
        d[i * 4 + k * 2 + 1] = 127.5 - Math.max(-1, Math.min(1, dy * 2.2)) * 127;
      });
    }
  const t = new T.DataTexture(d, N, N);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.magFilter = T.LinearFilter;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return (anhVan = { value: t });
}

/** Lắp ánh ấm vào một chất liệu chuẩn. Mọi mức chỉ là số gửi vào cùng một cách tô, nên thêm bao nhiêu chất cũng không phải dịch thêm. */
export function lenAm<M extends T.Material>(m: M, o: TuyAm): M {
  const cu = m.onBeforeCompile,
    ck = m.customProgramCacheKey(),
    hat = { value: new T.Vector4(o.tren ?? 0, o.duoi ?? 0, o.khe ?? 0, o.cao ?? 1) },
    van = { value: new T.Vector4(o.tuong ?? 0, o.go ?? 0, o.vai ?? 0, o.led ?? 0) },
    anhNuong = !!(o.nuong && (m as unknown as T.MeshStandardMaterial).aoMap),
    dinh = !!(o.nuong && !anhNuong);
  m.userData.am = o;
  m.onBeforeCompile = (s, r) => {
    cu.call(m, s, r);
    Object.assign(s.uniforms, { uAmLuc: amLuc, uAmMau: amMau, uHat: hat, uVan: van, tVan: vanChung() });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\n${dinh ? 'attribute vec4 color_1; varying vec2 vNuong;' : ''}\nvarying vec3 vAmP, vAmN;`)
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
 { vec4 q = vec4(transformed, 1.); vec3 n = normal;
#ifdef USE_INSTANCING
 q = instanceMatrix * q; n = mat3(instanceMatrix) * n;
#endif
 vAmP = (modelMatrix * q).xyz; vAmN = mat3(modelMatrix) * n; ${dinh ? 'vNuong = color_1.rg;' : ''} }`,
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform float uAmLuc; uniform vec3 uAmMau; uniform vec4 uHat, uVan; uniform sampler2D tVan;
varying vec3 vAmP, vAmN; ${dinh ? 'varying vec2 vNuong;' : ''}`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
 if (uVan.x + uVan.y + uVan.z > 0.) {
  vec3 a = abs(vAmN); vec2 uv0 = a.y > max(a.x, a.z) ? vAmP.xz : (a.x > a.z ? vAmP.zy : vAmP.xy);
  vec2 d = uVan.x > 0. ? (texture2D(tVan, uv0 * .55).rg - .5) * .13 * uVan.x : vec2(0.);
  if (uVan.y > 0.) d += (texture2D(tVan, uv0 * vec2(.45, 1.3)).ba - .5) * .3 * uVan.y;
  if (uVan.z > 0.) { vec2 w = uv0 * 420.; float mo = 1. - smoothstep(1.2, 3.4, max(fwidth(w.x), fwidth(w.y))); d += vec2(cos(w.x) * sign(sin(w.y * .5)), cos(w.y) * sign(sin(w.x * .5))) * .2 * mo * uVan.z; }
  vec3 dw = a.y > max(a.x, a.z) ? vec3(d.x, 0., d.y) : (a.x > a.z ? vec3(0., d.y, d.x) : vec3(d.x, d.y, 0.));
  normal = normalize(normal + (viewMatrix * vec4(dw, 0.)).xyz);
 }`,
      )
      .replace('#include <aomap_fragment>', anhNuong ? 'vec2 nuong = texture2D(aoMap, vAoMapUv).rg;' : dinh ? 'vec2 nuong = vNuong;' : '#include <aomap_fragment>')
      .replace(
        '#include <opaque_fragment>',
        `{
  float y = vAmP.y - (vAmP.y > ${(SAN2 - 0.06).toFixed(2)} ? ${SAN2.toFixed(2)} : ${SAN.toFixed(2)}), t = max(0., 2.66 - y), k = y - uHat.w;
  float g = uHat.x * (.2 + .62 * exp(-t * 1.25) + .7 * exp(-t * 6.5));
  g += uHat.y * (.42 * exp(-y * 2.2) + .6 * exp(-y * 9.));
  g += uHat.z * (k > 0. ? exp(-k * 7.) : .85 * exp(k * 2.6));
  g *= 1. - .75 * clamp(normalize(vAmN).y, 0., 1.);
  ${anhNuong || dinh ? 'outgoingLight *= mix(1., nuong.r, .92); g += nuong.g;' : ''}
  outgoingLight += uAmMau * (diffuseColor.rgb * .8 + .06) * g * uAmLuc;
  outgoingLight = mix(outgoingLight, vec3(1.25, .98, .66) * (.72 + .55 * uAmLuc), uVan.w);
 }
 #include <opaque_fragment>`,
      );
  };
  m.customProgramCacheKey = () => ck + 'am' + (anhNuong ? 'a' : dinh ? 'd' : '');
  m.needsUpdate = true;
  return m;
}
/** Vải và tường màu kem: bớt sắc xanh của ánh trời trong bóng râm và sắc cam của đèn, để kem vẫn ra kem; tối thì thêm chút ánh đèn vào mặt khuất. Gọi sau `lenAm`. */
export function trungMau<M extends T.Material>(m: M): M {
  const cu = m.onBeforeCompile,
    ck = m.customProgramCacheKey();
  m.userData.trung = 1;
  m.onBeforeCompile = (s, r) => {
    cu.call(m, s, r);
    s.uniforms.uAmDem = amLuc;
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uAmDem;').replace(
      '#include <opaque_fragment>',
      `{ vec3 w = vec3(.3, .59, .11); outgoingLight = mix(outgoingLight, diffuseColor.rgb * vec3(1.05, 1., .92) * dot(outgoingLight, w) / max(dot(diffuseColor.rgb, w), .02), .62); outgoingLight += diffuseColor.rgb * vec3(1., .8, .58) * .17 * uAmDem; }
 #include <opaque_fragment>`,
    );
  };
  m.customProgramCacheKey = () => ck + 'tr';
  m.needsUpdate = true;
  return m;
}
/** Bản sao chất liệu không mang theo cách tô: lắp lại như bản gốc. */
export function lapLai(m: T.Material, goc: T.Material) {
  if (goc.userData.am) lenAm(m, goc.userData.am as TuyAm);
  if (goc.userData.trung) trungMau(m);
}
/** Đọc tên chất liệu trong cả nhóm và lắp ánh ấm cho những chất có đuôi. Gọi một lần lúc nạp tệp. */
export function lenAmNhom(g: T.Object3D) {
  g.traverse((o) => {
    if (!(o instanceof T.Mesh)) return;
    const m = o.material as T.Material;
    if (Array.isArray(m) || m.userData.am) return;
    const t = docTen(m.name);
    if (t) lenAm(m, t);
  });
}
export const capAm = (den: number) => {
  amLuc.value = 0.24 + 0.76 * T.MathUtils.clamp((den - 0.1) / 0.9, 0, 1);
};

/** Nướng vào đỉnh cho mặt phẳng nặn bằng mã: chia lưới, mỗi đỉnh tính bóng khuất và ánh hắt theo hàm (x, z) đưa vào. */
export function matNuong(x0: number, x1: number, z0: number, z1: number, y: number, o: number, f: (x: number, z: number) => [number, number]) {
  const w = x1 - x0,
    d = z1 - z0,
    g = new T.PlaneGeometry(w, d, Math.round(w / o), Math.round(d / o)).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y, (z0 + z1) / 2),
    p = g.getAttribute('position'),
    c = new Uint8Array(p.count * 4).fill(255);
  for (let i = 0; i < p.count; i++) {
    const [a, b] = f(p.getX(i), p.getZ(i));
    c[i * 4] = Math.round(Math.max(0, Math.min(1, a)) * 255);
    c[i * 4 + 1] = Math.round(Math.max(0, Math.min(1, b)) * 255);
  }
  g.setAttribute('color_1', new T.BufferAttribute(c, 4, true));
  return g;
}

/** Bóng mềm và vệt sáng dưới chân mọi món, vẽ chung một lượt. Bóng thì làm tối, vệt sáng thì cộng thêm, nhờ màu nhân sẵn độ trong. */
export class ChanDo {
  readonly luoi: T.Mesh;
  private g = new T.InstancedBufferGeometry();
  private a: T.InstancedBufferAttribute;
  private b: T.InstancedBufferAttribute;
  private c: T.InstancedBufferAttribute;
  private n = 0;
  /** Cộng dồn để biết có gì đổi không; không đổi thì khỏi gửi lại lên máy vẽ. */
  private tong = 0;
  private tongCu = -1;
  constructor(private toiDa = 220) {
    const q = new T.PlaneGeometry(1, 1);
    this.g.index = q.index;
    this.g.setAttribute('position', q.getAttribute('position'));
    const them = (ten: string) => {
      const t = new T.InstancedBufferAttribute(new Float32Array(toiDa * 4), 4);
      t.setUsage(T.DynamicDrawUsage);
      this.g.setAttribute(ten, t);
      return t;
    };
    this.a = them('iA');
    this.b = them('iB');
    this.c = them('iC');
    this.luoi = new T.Mesh(
      this.g,
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        blending: T.CustomBlending,
        blendSrc: T.OneFactor,
        blendDst: T.OneMinusSrcAlphaFactor,
        uniforms: { luc: amLuc },
        vertexShader: `attribute vec4 iA, iB, iC; varying vec2 p, h; varying vec4 c; varying vec2 e;
void main(){ float le = abs(iB.z); h = iB.xy * .5; p = position.xy * (iB.xy + 2. * le); e = vec2(le, iB.w); c = iC;
 vec3 q = iB.z > 0. ? vec3(p.x, 0., -p.y) : vec3(p.x, p.y, 0.); float s = sin(iA.w), k = cos(iA.w);
 gl_Position = projectionMatrix * viewMatrix * vec4(iA.xyz + vec3(q.x * k + q.z * s, q.y, -q.x * s + q.z * k), 1.); }`,
        fragmentShader: `varying vec2 p, h; varying vec4 c; varying vec2 e; uniform float luc;
void main(){ float m = min(h.x, h.y), r = mix(min(.09, m), m, e.y); vec2 q = abs(p) - h + r; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r, t = clamp(1. - d / e.x, 0., 1.);
 if (c.r + c.g + c.b < .001) { float a = c.a * (.62 * t * t * (3. - 2. * t) * (d > 0. ? t : 1.) + .38 * smoothstep(e.x * .28, -e.x * .12, d)); gl_FragColor = vec4(vec3(.23, .10, .05) * a, a); }
 else { float g = d > 0. ? t * t * (.42 + .58 * exp(-d * 9.)) : exp(d * 5.); gl_FragColor = vec4(c.rgb * g * c.a * luc, 0.); } }`,
      }),
    );
    this.luoi.frustumCulled = false;
    this.luoi.raycast = () => {};
    this.luoi.name = 'chan-do';
    this.g.instanceCount = 0;
  }
  dau() {
    this.n = 0;
    this.tong = 0;
  }
  private ghi(x: number, y: number, z: number, xoay: number, w: number, d: number, le: number, tron: number, r: number, g: number, b: number, k: number) {
    if (this.n >= this.toiDa) return;
    const i = this.n++;
    this.tong = this.tong * 1.0000019 + (x * 3.1 + y * 7.3 + z * 11.7 + xoay * 5.9 + w * 17.3 + d * 13.1 + r + k * 2.3) * (1 + i * 0.37);
    this.a.setXYZW(i, x, y, z, xoay);
    this.b.setXYZW(i, w, d, le, tron);
    this.c.setXYZW(i, r, g, b, k);
  }
  bong(x: number, y: number, z: number, xoay: number, w: number, d: number, tron: boolean, le = 0.28, dam = 0.6) {
    this.ghi(x, y, z, xoay, w, d, le, tron ? 1 : 0, 0, 0, 0, dam);
  }
  /** Vệt sáng trên sàn; `dung` thì tấm đứng, quay mặt về +Z trước khi xoay. */
  vet(x: number, y: number, z: number, xoay: number, w: number, d: number, le = 0.55, k = 0.6, dung = false) {
    this.ghi(x, y, z, xoay, w, d, dung ? -le : le, 0, 1, 0.61, 0.34, k * 0.86);
  }
  xong() {
    if (this.tong === this.tongCu && this.n === this.g.instanceCount) return;
    this.tongCu = this.tong;
    this.g.instanceCount = this.n;
    for (const t of [this.a, this.b, this.c]) {
      t.clearUpdateRanges();
      t.addUpdateRange(0, this.n * 4);
      t.needsUpdate = true;
    }
  }
}
/** Món nào có đèn giấu dưới chân, và mạnh bao nhiêu. */
export const VET_MON: Record<string, number> = { 'sofa-nhung': 0.62, 'tu-thap': 0.6, 'ke-sach': 0.5, 'lo-suoi': 0.4, giuong: 0.6 };
const hop3 = new T.Box3();
/** Vệt sáng khai trong mô hình (nút `vet_sang...`), đọc một lần cho mỗi món, theo trục riêng của món. */
export function vetTrong(g: T.Object3D): [number, number, number, number, number][] {
  if (!g.userData.vetSang) {
    const r: [number, number, number, number, number][] = [],
      nguoc = new T.Matrix4();
    g.updateMatrixWorld(true);
    nguoc.copy(g.matrixWorld).invert();
    g.traverse((o) => {
      if (!(o instanceof T.Mesh) || !o.name.startsWith('vet_sang')) return;
      o.visible = false;
      o.geometry.computeBoundingBox();
      hop3.copy(o.geometry.boundingBox!).applyMatrix4(o.matrixWorld).applyMatrix4(nguoc);
      r.push([(hop3.min.x + hop3.max.x) / 2, hop3.min.y, (hop3.min.z + hop3.max.z) / 2, hop3.max.x - hop3.min.x, hop3.max.z - hop3.min.z]);
    });
    g.userData.vetSang = r;
  }
  return g.userData.vetSang;
}
