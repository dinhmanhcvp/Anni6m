// Ảnh nền mặt đất quanh nhà: cỏ loang nhiều sắc, mép lối cát có sỏi, bóng chân mềm dưới đá, rào, cây, ghế. Một ảnh, không thêm lượt vẽ.
import * as T from 'three';
import { ngau, nhieu } from './khoi';

/** Vùng có ảnh nền chi tiết (mét). */
export const VUNG = { x0: -13, z0: -9, w: 32, d: 36 };
/** Vệt tối mềm: tròn (x, z, bán kính, mép mềm, đậm) hoặc hộp xoay (thêm nửa sâu và góc). */
export interface VetToi {
  x: number;
  z: number;
  r: number;
  mem: number;
  dam: number;
  d?: number;
  goc?: number;
}

export function anhNen(tt: {
  co(x: number, z: number): T.Color;
  loi(x: number, z: number): number;
  dat(x: number, z: number): number;
  toi: VetToi[];
}): T.DataTexture {
  const W = 832,
    H = 936,
    K = 4,
    w = W / K + 2,
    h = H / K + 2,
    mx = VUNG.w / W,
    mz = VUNG.d / H,
    r = ngau(404);
  const tho = new Float32Array(w * h * 5);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const x = VUNG.x0 + i * K * mx,
        z = VUNG.z0 + j * K * mz,
        c = tt.co(x, z),
        o = (j * w + i) * 5;
      tho[o] = c.r;
      tho[o + 1] = c.g;
      tho[o + 2] = c.b;
      tho[o + 3] = tt.loi(x, z) + (nhieu(x * 1.7, z * 1.7) - 0.5) * 0.34 + (nhieu(x * 5.2, z * 5.2) - 0.5) * 0.16;
      tho[o + 4] = tt.dat(x, z);
    }
  const mau = new Float32Array(W * H * 3),
    hat = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) hat[i] = r();
  const B = (x: number, y: number) => hat[(x * 73 + y * 151 + ((x * y) % 61)) & 4095],
    cat = new T.Color('#ead3a8'),
    cat2 = new T.Color('#d8b688'),
    dat = new T.Color('#8f6247');
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      const a = i / K,
        b = j / K,
        i0 = a | 0,
        j0 = b | 0,
        u = a - i0,
        v = b - j0,
        o = (j0 * w + i0) * 5,
        p = o + 5,
        q = o + w * 5,
        s = q + 5,
        L = (k: number) => (tho[o + k] * (1 - u) + tho[p + k] * u) * (1 - v) + (tho[q + k] * (1 - u) + tho[s + k] * u) * v;
      const n1 = B(i, j),
        n2 = B((i >> 1) + 9, j >> 1),
        m = 0.955 + n1 * 0.05 + n2 * 0.05;
      let R = L(0) * m,
        G = L(1) * (m + 0.012),
        Bl = L(2) * m;
      const l = L(3) + (n1 - 0.5) * 0.05 + (n2 - 0.5) * 0.05,
        t = 1 - T.MathUtils.smoothstep(l, 0.6, 0.78),
        mep = Math.exp(-Math.pow((l - 0.72) / 0.1, 2)) * 0.2;
      if (t > 0) {
        const e = T.MathUtils.clamp((l - 0.1) / 0.6, 0, 1) * 0.7 + n2 * 0.15,
          hs = 0.96 + n1 * 0.07;
        R += ((cat.r + (cat2.r - cat.r) * e) * hs - R) * t;
        G += ((cat.g + (cat2.g - cat.g) * e) * hs - G) * t;
        Bl += ((cat.b + (cat2.b - cat.b) * e) * hs - Bl) * t;
      }
      const f = 1 - mep;
      R *= f;
      G *= f;
      Bl *= f;
      const d = L(4);
      if (d > 0) {
        const hs = 0.94 + n1 * 0.06 + n2 * 0.06;
        R += (dat.r * hs - R) * d;
        G += (dat.g * hs - G) * d;
        Bl += (dat.b * hs - Bl) * d;
      }
      const c = (j * W + i) * 3;
      mau[c] = R;
      mau[c + 1] = G;
      mau[c + 2] = Bl;
    }
  const to = (v: VetToi) => {
    const co = v.goc ? Math.cos(v.goc) : 1,
      si = v.goc ? Math.sin(v.goc) : 0,
      tam = Math.hypot(v.r, v.d ?? 0) + v.mem,
      i0 = Math.max(0, Math.floor((v.x - tam - VUNG.x0) / mx)),
      i1 = Math.min(W - 1, Math.ceil((v.x + tam - VUNG.x0) / mx)),
      j0 = Math.max(0, Math.floor((v.z - tam - VUNG.z0) / mz)),
      j1 = Math.min(H - 1, Math.ceil((v.z + tam - VUNG.z0) / mz));
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) {
        const x = VUNG.x0 + (i + 0.5) * mx - v.x,
          z = VUNG.z0 + (j + 0.5) * mz - v.z;
        let k: number;
        if (v.d === undefined) k = Math.hypot(x, z) - v.r;
        else {
          const X = x * co - z * si,
            Z = x * si + z * co;
          k = Math.hypot(Math.max(0, Math.abs(X) - v.r), Math.max(0, Math.abs(Z) - v.d));
        }
        const e = T.MathUtils.clamp(1 - k / v.mem, 0, 1),
          f = e * e * (3 - 2 * e) * v.dam * (k <= 0 && v.d !== undefined && v.d > 1 ? 0.4 : 1);
        if (f <= 0) continue;
        const c = (j * W + i) * 3;
        mau[c] *= 1 - f * 0.82;
        mau[c + 1] *= 1 - f * 0.86;
        mau[c + 2] *= 1 - f * 0.78;
      }
  };
  tt.toi.forEach(to);
  // sỏi li ti lẫn trong cát, chấm nhỏ
  for (let n = 0; n < 9000; n++) {
    const i = 1 + ((r() * (W - 3)) | 0),
      j = 1 + ((r() * (H - 3)) | 0),
      o = (((j / K) | 0) * w + ((i / K) | 0)) * 5,
      l = tho[o + 3];
    if (l > 0.8 || tho[o + 4] > 0) continue;
    const k = r() < 0.5 ? 1.13 : 0.84,
      c = (j * W + i) * 3;
    for (let q = 0; q < 3; q++) {
      mau[c + q] *= k;
      mau[c + 3 + q] *= (1 + k) / 2;
      mau[c + W * 3 + q] *= 0.9;
    }
  }
  const ra = new Uint8Array(W * H * 4),
    S = (v: number) => {
      v = v < 0 ? 0 : v > 1 ? 1 : v;
      return (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055) * 255;
    };
  for (let i = 0; i < W * H; i++) {
    ra[i * 4] = S(mau[i * 3]);
    ra[i * 4 + 1] = S(mau[i * 3 + 1]);
    ra[i * 4 + 2] = S(mau[i * 3 + 2]);
    ra[i * 4 + 3] = 255;
  }
  const t = new T.DataTexture(ra, W, H, T.RGBAFormat);
  t.colorSpace = T.SRGBColorSpace;
  t.magFilter = T.LinearFilter;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

/** Trải ảnh nền lên mặt đất, mép ngoài tan dần vào màu đỉnh. */
export function traiNen(m: T.Material, t: T.Texture) {
  const cu = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    cu.call(m, s, r);
    s.uniforms.uNen = { value: t };
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vNen;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n vNen = position.xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vNen; uniform sampler2D uNen;').replace(
      '#include <color_fragment>',
      `vec3 vanG = diffuseColor.rgb;
#include <color_fragment>
 { vec2 cN = vec2(${VUNG.w.toFixed(1)}, ${VUNG.d.toFixed(1)}), uN = (vNen - vec2(${VUNG.x0.toFixed(1)}, ${VUNG.z0.toFixed(1)})) / cN, eN = min(uN, 1. - uN) * cN; diffuseColor.rgb = mix(diffuseColor.rgb, vanG * texture2D(uNen, clamp(uN, 0., 1.)).rgb, smoothstep(0., 2., min(eN.x, eN.y))); }`,
    );
  };
  m.customProgramCacheKey = () => 'nen-dat';
  return m;
}
