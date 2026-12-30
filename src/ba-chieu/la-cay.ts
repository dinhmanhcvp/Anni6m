// Tán lá: hàng nghìn chùm lá nhỏ phủ ngoài khối cây, đung đưa theo gió. Pháp tuyến lấy theo khối tán nên sáng tối mềm, không lởm chởm.
import * as T from 'three';
import { ngau, nhieu } from './khoi';
import { dongHo, gio, haiMat, vienMem } from './chat-lieu';

export interface Khom {
  x: number;
  y: number;
  z: number;
  R: number;
  det: number;
}

/** Cả tán đưa nhẹ theo gió, từng chùm rung riêng. Cây càng cao đưa càng nhiều. */
export function gioTan(m: T.Material, luc = 0.012) {
  const cu = m.onBeforeCompile,
    ck = m.customProgramCacheKey?.() ?? '';
  m.onBeforeCompile = (s, r) => {
    cu.call(m, s, r);
    s.uniforms.uGio = dongHo;
    s.uniforms.uLucGio = gio;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uGio; uniform float uLucGio;').replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
 vec3 gT = instanceMatrix[3].xyz; float dT = sin(uGio * .9 + gT.x * .22 + gT.z * .17) + .45 * sin(uGio * 1.9 + gT.x * .5 + gT.y * .8);
 float rT = sin(uGio * 3.4 + gT.x * 5.3 + gT.y * 4.1 + gT.z * 6.7);
 vec3 lT = vec3(dT, rT * .22, dT * .55 + rT * .3) * gT.y * ${luc.toFixed(4)} * uLucGio;
 transformed += (lT * mat3(instanceMatrix)) / dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz);
 transformed.y += rT * dot(position.xz, position.xz) * 1.2 * uLucGio;`,
    );
  };
  m.customProgramCacheKey = () => ck + 'tan' + luc;
  return m;
}

function hinhHoc(p: number[], n: number[], c: number[], ix: number[]) {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  g.setIndex(ix);
  return g;
}

/** Chùm ba lá bầu, gân giữa hơi lõm. */
export function chumLa(dai = 0.15, rong = 0.085, so = 3): T.BufferGeometry {
  const p: number[] = [],
    n: number[] = [],
    c: number[] = [],
    ix: number[] = [];
  for (let i = 0; i < so; i++) {
    const a = (i / so) * 6.283 + 0.4,
      k = i % 2 ? 0.86 : 1,
      ca = Math.cos(a),
      sa = Math.sin(a),
      s = p.length / 3;
    const dat = (u: number, v: number, y: number, m: number) => {
      p.push(ca * v - sa * u, y, sa * v + ca * u);
      const nx = ca * v * 2.2,
        nz = sa * v * 2.2,
        l = Math.hypot(nx, 1, nz);
      n.push(nx / l, 1 / l, nz / l);
      c.push(m, m, m * 0.96);
    };
    const L = dai * k,
      W = (rong * k) / 2;
    dat(0, 0, 0, 0.74);
    dat(-W * 0.92, L * 0.36, L * 0.3, 0.95);
    dat(0, L * 0.4, L * 0.2, 0.84);
    dat(W * 0.92, L * 0.36, L * 0.3, 0.95);
    dat(-W * 0.74, L * 0.72, L * 0.3, 1.05);
    dat(W * 0.74, L * 0.72, L * 0.3, 1.05);
    dat(0, L, L * 0.14, 1.12);
    ix.push(s, s + 1, s + 2, s, s + 2, s + 3, s + 1, s + 4, s + 2, s + 2, s + 5, s + 3, s + 4, s + 6, s + 2, s + 2, s + 6, s + 5);
  }
  return hinhHoc(p, n, c, ix);
}
/** Bông hoa năm cánh tròn, lòng hoa hơi sẫm. */
export function bongHoa(r: number): T.BufferGeometry {
  const p: number[] = [0, r * 0.05, 0],
    n: number[] = [0, 1, 0],
    c: number[] = [0.9, 0.58, 0.62],
    ix: number[] = [];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * 6.283,
      s = p.length / 3;
    for (const [d, q, y, m] of [
      [-0.5, 0.5, 0.1, 0.93],
      [-0.42, 0.86, 0.26, 1],
      [0, 1.02, 0.3, 1.06],
      [0.42, 0.86, 0.26, 1],
      [0.5, 0.5, 0.1, 0.93],
    ]) {
      const x = Math.cos(a + d) * q,
        z = Math.sin(a + d) * q;
      p.push(x * r, y * r, z * r);
      const l = Math.hypot(x * 0.55, 1, z * 0.55);
      n.push((x * 0.55) / l, 1 / l, (z * 0.55) / l);
      c.push(m, m, m);
    }
    ix.push(0, s + 1, s, 0, s + 2, s + 1, 0, s + 3, s + 2, 0, s + 4, s + 3);
  }
  return hinhHoc(p, n, c, ix);
}

/** Phủ lá hoặc hoa lên các khối tán. `mat` là số chùm trên một mét vuông mặt tán. */
export function phuTan(
  khom: Khom[],
  hinh: T.BufferGeometry,
  mat: number,
  duoi: string[],
  tren: string[],
  hat: number,
  tt: { co?: [number, number]; luc?: number; vien?: string; kin?: (k: Khom, x: number, y: number, z: number) => boolean } = {},
): T.InstancedMesh {
  const r = ngau(hat),
    mt: T.Matrix4[] = [],
    mc: T.Color[] = [],
    n = new T.Vector3(),
    q = new T.Quaternion(),
    q2 = new T.Quaternion(),
    up = new T.Vector3(0, 1, 0),
    D = duoi.map((v) => new T.Color(v)),
    S = tren.map((v) => new T.Color(v)),
    [c0, c1] = tt.co ?? [0.75, 1.3];
  for (const k of khom) {
    const so = Math.round(4 * Math.PI * k.R * k.R * mat);
    for (let i = 0; i < so; i++) {
      const v = 1 - (2 * (i + r())) / so,
        a = i * 2.39996 + r() * 0.5,
        h = Math.sqrt(Math.max(0, 1 - v * v));
      n.set(Math.cos(a) * h, v, Math.sin(a) * h);
      if (n.y < -0.86) continue;
      const go = 1 + (nhieu(n.x * 1.9 + k.x * 3, n.y * 1.9 + k.y, n.z * 1.9 + k.z * 3) - 0.5) * 0.34 + r() * 0.08,
        x = k.x + n.x * k.R * go,
        y = k.y + n.y * k.R * k.det * go,
        z = k.z + n.z * k.R * go;
      if (khom.some((d) => d !== k && Math.hypot(x - d.x, (y - d.y) / d.det, z - d.z) < d.R * 0.9)) continue;
      if (tt.kin?.(k, x, y, z)) continue;
      n.x += (r() - 0.5) * 0.5;
      n.z += (r() - 0.5) * 0.5;
      n.y += r() * 0.25;
      n.normalize();
      q.setFromUnitVectors(up, n);
      q2.setFromAxisAngle(up, r() * 6.283);
      q.multiply(q2);
      const s = c0 + r() * r() * (c1 - c0);
      mt.push(new T.Matrix4().compose(new T.Vector3(x, y, z), q, new T.Vector3(s, s, s)));
      const e = T.MathUtils.smoothstep(n.y + (r() - 0.5) * 0.5, -0.55, 0.95);
      mc.push(D[Math.floor(r() * D.length)].clone().lerp(S[Math.floor(r() * S.length)], e));
    }
  }
  const m = haiMat(
      gioTan(vienMem(new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.82 }), 0.3, tt.vien ?? '#e9f5b0'), tt.luc ?? 0.012),
    ),
    im = new T.InstancedMesh(hinh, m, mt.length);
  mt.forEach((v, i) => {
    im.setMatrixAt(i, v);
    im.setColorAt(i, mc[i]);
  });
  im.receiveShadow = true;
  im.castShadow = false;
  im.computeBoundingSphere();
  return im;
}

/** Hoa dại ít mặt: cánh tròn quanh nhị, dùng cho hàng trăm bông nhỏ. */
export function hoaDep(r: number, so: number, mau: string, nhi: string): T.BufferGeometry {
  const A = new T.Color(mau),
    N = new T.Color(nhi),
    p: number[] = [],
    n: number[] = [],
    c: number[] = [],
    ix: number[] = [],
    w = (Math.PI / so) * 0.95,
    dat = (a: number, q: number, y: number, m: T.Color, k: number) => {
      const x = Math.cos(a) * q,
        z = Math.sin(a) * q;
      p.push(x * r, y * r, z * r);
      const l = Math.hypot(x * 0.5, 1, z * 0.5);
      n.push((x * 0.5) / l, 1 / l, (z * 0.5) / l);
      c.push(m.r * k, m.g * k, m.b * k);
    };
  for (let i = 0; i < so; i++) {
    const a = (i / so) * 6.283,
      s = p.length / 3;
    dat(a, 0.16, 0.06, A, 0.82);
    dat(a - w, 0.72, 0.2, A, 0.97);
    dat(a + w, 0.72, 0.2, A, 0.97);
    dat(a, 1.02, 0.24, A, 1.05);
    ix.push(s, s + 2, s + 1, s + 1, s + 2, s + 3);
  }
  const s = p.length / 3;
  dat(0, 0, 0.3, N, 1.08);
  for (let i = 0; i < 7; i++) dat((i / 7) * 6.283, 0.28, 0.14, N, 0.86);
  for (let i = 0; i < 7; i++) ix.push(s, s + 1 + ((i + 1) % 7), s + 1 + i);
  return hinhHoc(p, n, c, ix);
}
/** Một cánh hoa đào đang rơi: đầu tròn có khuyết nhỏ, lòng cong. */
export function canhDao(r: number): T.BufferGeometry {
  const p: number[] = [0, 0, -r * 0.12],
    n: number[] = [0, 0, 1],
    c: number[] = [1, 1, 1],
    ix: number[] = [],
    M = 16;
  for (let i = 0; i < M; i++) {
    const a = (i / M) * 6.283,
      d = Math.abs(((a / 6.283 + 0.5) % 1) - 0.5) * 2,
      q = 1 - 0.22 * Math.exp(-d * d * 90) - 0.16 * Math.pow(d, 3),
      x = Math.sin(a) * q * 0.72,
      y = Math.cos(a) * q;
    p.push(x * r, y * r, r * (x * x * 0.75 + y * y * 0.2 - 0.1));
    const l = Math.hypot(x, y * 0.4, 1.2);
    n.push(-x / l, (-y * 0.4) / l, 1.2 / l);
    c.push(1, 1, 1);
    ix.push(0, 1 + i, 1 + ((i + 1) % M));
  }
  return hinhHoc(p, n, c, ix);
}
