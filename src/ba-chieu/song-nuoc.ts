// Khung của góc sông núi: dòng sông, chất liệu núi và nước, cách rải cây. Nặn bằng mã nên không phải tải thêm tệp nào.
import * as T from 'three';
import { ngau, nhieu, type V3 } from './khoi';
import { dongHo } from './chat-lieu';

const kep = T.MathUtils.clamp,
  muot = T.MathUtils.smoothstep,
  tron = T.MathUtils.lerp;
export const mau3 = (h: string): V3 => {
  const c = new T.Color(h);
  return [c.r, c.g, c.b];
};
export const pha = (a: V3, b: V3, t: number): V3 => [tron(a[0], b[0], t), tron(a[1], b[1], t), tron(a[2], b[2], t)];
/** Nhiễu nhiều lớp, 0..1. */
export const fb = (x: number, y: number, z: number, o = 3) => {
  let s = 0,
    w = 0,
    a = 1;
  for (let i = 0; i < o; i++) {
    s += nhieu(x * 2 ** i + i * 13, y * 2 ** i + i * 7, z * 2 ** i) * a;
    w += a;
    a *= 0.5;
  }
  return s / w;
};

// ---- dòng sông -------------------------------------------------------------
const TIM: [number, number][] = [
  [0, 6],
  [0, -4],
  [-2, -18],
  [2.5, -34],
  [9, -50],
  [9.5, -67],
  [1, -84],
  [-8, -99],
  [-9.5, -115],
  [-5, -130],
  [1, -144],
  [2, -158],
  [0, -174],
  [0, -196],
];
export const duong = new T.CatmullRomCurve3(
  TIM.map(([x, z]) => new T.Vector3(x, 0, z)),
  false,
  'centripetal',
);
duong.arcLengthDivisions = 900;
export const DAI = duong.getLength();
/** Các chặng theo mét đường sông. */
export const CHANG = { ben: 7, cau: 30, giua: 72, hang0: 126, hang1: 154, sen: 176, het: 190 };
const p0 = new T.Vector3(),
  t0 = new T.Vector3();
export interface Cho {
  x: number;
  z: number;
  /** hướng xuôi dòng */
  hx: number;
  hz: number;
}
export function tai(s: number): Cho {
  const u = kep(s / DAI, 0, 1);
  duong.getPointAt(u, p0);
  duong.getTangentAt(u, t0);
  return { x: p0.x + t0.x * Math.min(0, s), z: p0.z + t0.z * Math.min(0, s), hx: t0.x, hz: t0.z };
}
/** Nửa bề rộng mặt nước ở mét thứ s. */
export function rong(s: number) {
  const r = 4.5 + 1.1 * Math.sin(s * 0.11) + 0.5 * Math.sin(s * 0.31 + 1),
    ben = 1 - muot(s, 8, 24),
    hang = muot(s, CHANG.hang0 - 7, CHANG.hang0 - 1),
    ho = muot(s, CHANG.hang1 + 0.5, CHANG.hang1 + 12);
  return tron(tron(tron(r, 7.4, ben), 2.75, hang), 15, ho);
}
/** Điểm cách tim sông `d` mét về bên phải (âm là bên trái). */
export const ngang = (s: number, d: number): [number, number] => {
  const c = tai(s);
  return [c.x - c.hz * d, c.z + c.hx * d];
};
const mauDuong = Array.from({ length: 260 }, (_, i) => {
  const s = (i / 259) * DAI;
  return { ...tai(s), r: rong(s) };
});
/** Khoảng cách từ một điểm tới mép nước gần nhất (âm là dưới nước). */
export const toiBo = (x: number, z: number) => {
  let m = 1e9;
  for (const q of mauDuong) m = Math.min(m, Math.hypot(x - q.x, z - q.z) - q.r);
  return m;
};

// ---- chất liệu -------------------------------------------------------------
export const uS = { troi: { value: new T.Color('#dfe8e4') }, chieu: { value: 0 }, am: { value: new T.Color('#ffd0a0') } };
/** Một ảnh cho cả góc này: đỏ là chùm lá, lục là vân đá, lam là vảy sáng mặt nước. */
function anhVan(): T.Texture {
  const N = 256,
    lop = (f: (g: CanvasRenderingContext2D) => void) => {
      const c = document.createElement('canvas');
      c.width = c.height = N;
      const g = c.getContext('2d')!;
      f(g);
      return g.getImageData(0, 0, N, N).data;
    },
    quanh = (x: number, y: number, r: number, f: (x: number, y: number) => void) => {
      for (const i of [-N, 0, N]) for (const j of [-N, 0, N]) if (x + i > -r && x + i < N + r && y + j > -r && y + j < N + r) f(x + i, y + j);
    };
  const r = ngau(71),
    la = lop((g) => {
      g.fillStyle = '#6a6a6a';
      g.fillRect(0, 0, N, N);
      for (let i = 0; i < 2100; i++) {
        const k = i / 2100,
          m = Math.round(70 + 130 * k * (0.55 + 0.45 * r()) + 30 * r()),
          a = r() * 6.28,
          d = 6 + r() * 6;
        g.fillStyle = `rgb(${m},${m},${m})`;
        quanh(r() * N, r() * N, 14, (x, y) => {
          g.beginPath();
          g.ellipse(x, y, d, d * 0.42, a, 0, 6.3);
          g.fill();
        });
      }
    }),
    da = lop((g) => {
      g.fillStyle = '#9a9a9a';
      g.fillRect(0, 0, N, N);
      for (let i = 0; i < 420; i++) {
        const m = Math.round(90 + 150 * r()),
          w = 1 + r() * 7,
          h = 16 + r() * 70;
        g.fillStyle = `rgba(${m},${m},${m},.3)`;
        quanh(r() * N, r() * N, 90, (x, y) => {
          g.beginPath();
          g.ellipse(x, y, w, h, (r() - 0.5) * 0.12, 0, 6.3);
          g.fill();
        });
      }
    }),
    nuoc = lop((g) => {
      g.fillStyle = '#000';
      g.fillRect(0, 0, N, N);
      for (let i = 0; i < 250; i++) {
        const d = 3 + r() * r() * 17,
          h = 0.8 + d * 0.13 * (0.5 + r()),
          b = (r() - 0.5) * 5,
          m = Math.round(130 + 125 * r());
        g.fillStyle = `rgb(${m},${m},${m})`;
        quanh(r() * N, r() * N, 24, (x, y) => {
          g.beginPath();
          g.moveTo(x - d, y);
          g.quadraticCurveTo(x - d * 0.2, y - h * 1.6 + b, x + d, y + b * 0.3);
          g.quadraticCurveTo(x + d * 0.1, y + h * 1.6 + b * 0.6, x - d, y);
          g.fill();
        });
      }
    });
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d')!,
    o = g.createImageData(N, N);
  for (let i = 0; i < N * N * 4; i += 4) {
    o.data[i] = la[i];
    o.data[i + 1] = da[i];
    o.data[i + 2] = nuoc[i];
    o.data[i + 3] = 255;
  }
  g.putImageData(o, 0, 0);
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}
let van: T.Texture | null = null;
export const vanChung = () => (van ??= anhVan());
export const boVan = () => {
  van?.dispose();
  van = null;
};
/** Núi, bờ, tán cây: màu ở đỉnh, thêm vân lá và vân đá theo chỗ trong không gian. `la`: 1 là lá, 0 là đá, -1 là lấy theo độ xanh của đỉnh. */
export function chatNui(la: number, co = 0.3, tt: T.MeshLambertMaterialParameters = {}) {
  const m = new T.MeshLambertMaterial({ vertexColors: true, ...tt });
  m.onBeforeCompile = (s) => {
    s.uniforms.uVan = { value: vanChung() };
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vCho; varying vec3 vPhap;')
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
{ vec4 q = vec4(transformed, 1.); vec3 n = objectNormal;
#ifdef USE_INSTANCING
 q = instanceMatrix * q; n = mat3(instanceMatrix) * n;
#endif
 vCho = (modelMatrix * q).xyz; vPhap = normalize(n); }`,
      );
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vCho; varying vec3 vPhap; uniform sampler2D uVan;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
{ vec3 w = pow(abs(normalize(vPhap)), vec3(4.)); w /= w.x + w.y + w.z; vec3 q = vCho * ${co.toFixed(3)};
 vec3 v = texture2D(uVan, q.zy).rgb * w.x + texture2D(uVan, q.xz).rgb * w.y + texture2D(uVan, q.xy).rgb * w.z;
 float xa = smoothstep(70., 14., length(vViewPosition)), l = ${la < 0 ? 'smoothstep(.0, .16, diffuseColor.g - diffuseColor.r)' : la.toFixed(2)};
 diffuseColor.rgb *= mix(1., mix(.36 + 1.05 * v.g, .22 + 1.5 * v.r, l), .25 + .75 * xa); }`,
      )
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal); nonPerturbedNormal = normal;')
      .replace(
        '#include <opaque_fragment>',
        'outgoingLight += diffuseColor.rgb * vec3(.20, .24, .16) * pow(1. - abs(dot(normalize(vViewPosition), normal)), 2.4);\n#include <opaque_fragment>',
      );
  };
  m.customProgramCacheKey = () => 'nui' + la + co;
  return m;
}
/** Lay theo gió, cho lau sậy: đỉnh càng cao càng đưa. */
export function layLau(m: T.Material) {
  const cu = m.onBeforeCompile,
    ck = m.customProgramCacheKey();
  m.onBeforeCompile = (s, r) => {
    cu.call(m, s, r);
    s.uniforms.uGio = dongHo;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uGio;')
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n{ vec3 g = instanceMatrix[3].xyz; float k = position.y * position.y; transformed.x += k * .05 * (sin(uGio * 1.1 + g.x * .4 + g.z * .3) + .5 * sin(uGio * 2.7 + g.z)); transformed.z += k * .03 * sin(uGio * 1.4 + g.x); }',
      );
  };
  m.customProgramCacheKey = () => ck + 'lau';
  return m;
}
/** Mặt nước: xanh rêu, ngả màu trời ở góc nhìn là, vảy sáng trôi, trong hang thì ánh đèn vàng. */
export function chatNuoc() {
  return new T.ShaderMaterial({
    fog: true,
    uniforms: T.UniformsUtils.merge([T.UniformsLib.fog, {}]),
    vertexShader: `attribute vec3 aNuoc; varying vec3 vW, vN; varying float vX;
#include <fog_pars_vertex>
void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = aNuoc; vec4 mvPosition = viewMatrix * w; vX = -mvPosition.z; gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}`,
    fragmentShader: `uniform sampler2D uVan; uniform float uGio, uChieu; uniform vec3 uTroi, uAm; varying vec3 vW, vN; varying float vX;
#include <common>
#include <fog_pars_fragment>
void main(){
 vec2 q = vW.xz; float t = uGio;
 float s1 = texture2D(uVan, q * vec2(.145,.21) + vec2(t * .006, t * .013)).b, s2 = texture2D(uVan, q * vec2(.088,.13) + vec2(.3 - t * .008, t * .009)).b;
 float n = texture2D(uVan, q * .021 + t * .002).g, n2 = texture2D(uVan, q * .05 + .4 + vec2(t * .01, 0.)).r;
 vec3 d = normalize(cameraPosition - vW); float fr = pow(1. - clamp(d.y, 0., 1.), 3.2);
 float gan = vN.x, hang = vN.y, den = vN.z;
 vec3 day = mix(vec3(.030,.098,.030), vec3(.105,.170,.030), smoothstep(.42,.72, n));
 day = mix(day, mix(vec3(.022,.105,.080), vec3(.055,.180,.130), n), uChieu);
 float soc = texture2D(uVan, vec2(dot(q, vec2(.11,.03)) , t * .004)).g * .6 + n2 * .6;
 vec3 nuiB = mix(vec3(.030,.078,.022), vec3(.085,.150,.040), soc) * mix(1., 1.35, uChieu);
 vec3 bong = mix(mix(uTroi, day * 1.5, mix(.62, .45, uChieu)), nuiB, clamp(gan * 1.25 + .28 - .25 * uChieu, 0., 1.));
 vec3 c = mix(day, bong, .12 + .80 * fr);
 float xa = smoothstep(46., 6., vX), v = s1 * .75 + s2 * .75; float vay = smoothstep(.34, .62, v) * mix(.34, 1., xa) * mix(.55, 1., smoothstep(.35,.62,n));
 c = mix(c, uTroi * 1.02, vay * .66 * (1. - gan * .6));
 vec3 toi = vec3(.010,.013,.010) * (1. + n); toi += uAm * den * (.10 + .55 * vay + .25 * fr); c = mix(c, toi, hang);
 gl_FragColor = vec4(c, 1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}`,
  });
}
export function ganNuoc(m: T.ShaderMaterial) {
  m.uniforms.uVan = { value: vanChung() };
  m.uniforms.uGio = dongHo;
  m.uniforms.uTroi = uS.troi;
  m.uniforms.uChieu = uS.chieu;
  m.uniforms.uAm = uS.am;
  return m;
}

// ---- nặn mặt cong có màu theo hướng mặt ------------------------------------
export interface MatLuoi {
  g: T.BufferGeometry;
  nu: number;
  nv: number;
  /** độ xanh ở từng đỉnh, để biết chỗ nào mọc cây */
  xanh: Float32Array;
}
/** `f(u, v)` cho chỗ; `to(điểm, pháp tuyến, u, v)` cho màu và độ xanh. */
export function luoiMau(
  f: (u: number, v: number) => V3,
  nu: number,
  nv: number,
  to: (p: V3, n: V3, u: number, v: number) => { mau: V3; xanh: number },
  khep = false,
  lat = false,
): MatLuoi {
  const S = nu + 1,
    N = S * (nv + 1),
    p = new Float32Array(N * 3),
    ix: number[] = [];
  for (let i = 0; i <= nv; i++) for (let j = 0; j <= nu; j++) p.set(f(j / nu, i / nv), (i * S + j) * 3);
  for (let i = 0; i < nv; i++)
    for (let j = 0; j < nu; j++) {
      const a = i * S + j,
        b = a + S;
      if (lat) ix.push(a, b, a + 1, b, b + 1, a + 1);
      else ix.push(a, a + 1, b, b, a + 1, b + 1);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(p, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  const n = g.getAttribute('normal') as T.BufferAttribute;
  if (khep)
    for (let i = 0; i <= nv; i++) {
      const a = i * S,
        b = a + nu,
        v = new T.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
      n.setXYZ(a, v.x, v.y, v.z);
      n.setXYZ(b, v.x, v.y, v.z);
    }
  const c = new Float32Array(N * 3),
    xanh = new Float32Array(N);
  for (let i = 0; i <= nv; i++)
    for (let j = 0; j <= nu; j++) {
      const k = i * S + j,
        r = to([p[k * 3], p[k * 3 + 1], p[k * 3 + 2]], [n.getX(k), n.getY(k), n.getZ(k)], j / nu, i / nv);
      c.set(r.mau, k * 3);
      xanh[k] = r.xanh;
    }
  g.setAttribute('color', new T.BufferAttribute(c, 3));
  return { g, nu, nv, xanh };
}
const DA0 = mau3('#8d9088'),
  DA1 = mau3('#e9e6da'),
  XA0 = mau3('#2c5434'),
  XA1 = mau3('#64914a');
/** Màu núi đá vôi: chỗ dốc lộ đá xám có vệt trắng, chỗ thoải và trên đỉnh phủ xanh. */
export const toNui =
  (H: number, xanhThem = 0) =>
  (p: V3, n: V3): { mau: V3; xanh: number } => {
    const q = fb(p[0] * 0.33, p[1] * 0.12, p[2] * 0.33, 3),
      soc = fb(p[0] * 1.1, p[1] * 0.14, p[2] * 1.1, 2),
      t = p[1] / H,
      x = muot(n[1] + 1.25 * (q - 0.47) + 0.5 * muot(t, 0.45, 0.75) + 0.42 * (1 - muot(t, 0, 0.3)) + 0.2 + xanhThem, 0.02, 0.42),
      da = pha(DA0, DA1, muot(soc, 0.34, 0.72)).map((v) => v * (1 - 0.3 * (1 - muot(t, 0, 0.1)))) as V3;
    return { mau: pha(da, pha(XA0, XA1, soc), x), xanh: x };
  };
/** Một ngọn núi đá vôi: chân đứng, lưng hơi thắt, đỉnh tròn. */
export function nui(cx: number, cz: number, R: number, H: number, hat: number, min = 1): MatLuoi {
  const tc = 0.46,
    d0 = 1.06 - 0.16 * tc - 0.1 * Math.sin(tc * 4.2),
    s = hat * 3.1;
  return luoiMau(
    (u, v) => {
      const a = u * 6.28318,
        x0 = Math.sin(a),
        z0 = Math.cos(a),
        k = kep((v - tc) / (1 - tc), 0, 1),
        pr = v < tc ? 1.06 - 0.16 * v - 0.1 * Math.sin(v * 4.2) : d0 * Math.sqrt(Math.max(0, 1 - k ** 1.75)),
        y = H * (v < tc ? (v / tc) * 0.46 : 0.46 + 0.54 * Math.sin((k * Math.PI) / 2) ** 0.9),
        g1 = fb(x0 * 2.4 + s, y * 0.05 + s, z0 * 2.4),
        g2 = fb(x0 * 7 + s, y * 0.1, z0 * 7 + s, 2),
        g3 = fb(x0 * 3 + s, (y * 0.55) / Math.max(1, H / 14), z0 * 3),
        r = R * pr * (1 + 0.75 * (g1 - 0.5) + 0.24 * (g2 - 0.5) * Math.min(1, pr * 1.4)) * (1 + 0.14 * (g3 - 0.5));
      return [cx + r * x0 * (1 + 0.12 * Math.sin(hat)), y * (1 + 0.07 * (g2 - 0.5)) - 0.5, cz + r * z0];
    },
    Math.round(46 * min),
    Math.round(22 * min),
    toNui(H),
    true,
  );
}
/** Chọn chỗ mọc cây trên mặt núi: nơi xanh, ưu tiên nửa trên và sát nước. `thay` bỏ những chỗ không bao giờ nhìn thấy. */
export function choCay(m: MatLuoi, so: number, hat: number, thay: (x: number, y: number, z: number, nx: number, nz: number) => boolean) {
  const r = ngau(hat),
    p = m.g.getAttribute('position'),
    n = m.g.getAttribute('normal'),
    ds: { x: number; y: number; z: number; nx: number; ny: number; nz: number }[] = [],
    S = m.nu + 1;
  for (let thu = 0; ds.length < so && thu < so * 14; thu++) {
    const i = Math.floor(r() * (m.nv - 1)),
      j = Math.floor(r() * m.nu),
      a = i * S + j,
      w = m.xanh[a];
    if (r() > w * w) continue;
    const u = r(),
      v = r(),
      l = (q: T.BufferAttribute | T.InterleavedBufferAttribute, k: 'getX' | 'getY' | 'getZ') =>
        tron(tron(q[k](a), q[k](a + 1), u), tron(q[k](a + S), q[k](a + S + 1), u), v),
      o = { x: l(p, 'getX'), y: l(p, 'getY'), z: l(p, 'getZ'), nx: l(n, 'getX'), ny: l(n, 'getY'), nz: l(n, 'getZ') };
    if (o.y > 0.1 && thay(o.x, o.y, o.z, o.nx, o.nz)) ds.push(o);
  }
  return ds;
}
/** Một bụi cây: lõi tối bên trong, lá to xếp vòng quanh, tối ở chân, sáng ở ngọn. `la` = 0 là bản xa, chỉ còn khối lồi lõm. */
export function buiCay(hat: number, la = 40, dai = 0.52): T.BufferGeometry {
  const g0 = new T.IcosahedronGeometry(1, la && la < 34 ? 0 : 1),
    p = g0.getAttribute('position'),
    r = ngau(hat),
    P: number[] = [],
    N: number[] = [],
    C: number[] = [],
    I: number[] = [],
    chi = new Map<string, number>(),
    go = (x: number, y: number, z: number) => 0.66 + 0.68 * fb(x * 1.5 + hat * 7, y * 1.5, z * 1.5 + hat, 2),
    them = (x: number, y: number, z: number, nx: number, ny: number, nz: number, m: number) => {
      P.push(x, y, z);
      N.push(nx, ny, nz);
      C.push(m, m, m);
      return P.length / 3 - 1;
    },
    sang = (y: number) => 0.44 + 0.66 * muot(y, -0.75, 0.95),
    loi = la ? (la < 34 ? 0.92 : 0.8) : 1;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      k = `${x.toFixed(3)},${y.toFixed(3)},${z.toFixed(3)}`;
    let c = chi.get(k);
    if (c === undefined) {
      const q = go(x, y, z) * loi;
      chi.set(k, (c = them(x * q, y * q * 0.84, z * q, x, y * 0.9 + 0.1, z, sang(y) * (la ? 0.66 : 0.9))));
    }
    I.push(c);
  }
  const n = new T.Vector3(),
    e = new T.Vector3(),
    d = new T.Vector3(),
    o = new T.Vector3();
  for (let i = 0; i < la; i++) {
    const y = 1 - (1.72 * (i + r())) / la,
      a = i * 2.39996 + r() * 0.6,
      h = Math.sqrt(Math.max(0, 1 - y * y));
    n.set(Math.cos(a) * h, y, Math.sin(a) * h);
    const q = go(n.x, n.y, n.z) * (0.72 + 0.16 * r());
    o.copy(n).multiplyScalar(q);
    o.y *= 0.84;
    // lá ngả ra ngoài, hơi rủ xuống
    d.set(r() - 0.5, r() * 0.5 - 0.62, r() - 0.5)
      .multiplyScalar(1.1)
      .addScaledVector(n, 0.72)
      .normalize();
    e.crossVectors(d, n).normalize();
    const L = dai * (0.75 + 0.5 * r()),
      W = L * 0.27,
      m = sang(y) * (0.84 + 0.32 * r()),
      nx = n.x * 0.9,
      ny = n.y * 0.8 + 0.32,
      nz = n.z * 0.9,
      b = them(o.x, o.y, o.z, nx, ny, nz, m * 0.72);
    for (const sg of [1, -1])
      them(o.x + d.x * L * 0.45 + e.x * W * sg + n.x * 0.05, o.y + d.y * L * 0.45 + e.y * W * sg + n.y * 0.05, o.z + d.z * L * 0.45 + e.z * W * sg + n.z * 0.05, nx, ny, nz, m);
    them(o.x + d.x * L, o.y + d.y * L - 0.03, o.z + d.z * L, nx, ny, nz, m * 1.16);
    I.push(b, b + 1, b + 3, b, b + 3, b + 2);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  g.setIndex(I);
  g0.dispose();
  return g;
}
/** Khóm lau: lá dài uốn cong, vài bông trắng ngà. */
export function khomLau(hat: number): T.BufferGeometry {
  const r = ngau(hat),
    P: number[] = [],
    N: number[] = [],
    C: number[] = [],
    I: number[] = [],
    A = mau3('#55783a'),
    B = mau3('#a9bf68'),
    K = mau3('#e9dcb8');
  for (let i = 0; i < 13; i++) {
    const a = r() * 6.28,
      bong = i > 10,
      h = bong ? 1.15 + r() * 0.3 : 0.6 + r() * 0.5,
      nga = bong ? 0.16 : 0.2 + r() * 0.38,
      w = bong ? 0.011 : 0.02 + r() * 0.012,
      x = (r() - 0.5) * 0.3,
      z = (r() - 0.5) * 0.3,
      ca = Math.cos(a),
      sa = Math.sin(a),
      s = P.length / 3;
    for (let j = 0; j < 4; j++) {
      const t = j / 3,
        y = h * (t - 0.16 * t * t * (bong ? 0.3 : 1)),
        d = nga * t * t,
        m = pha(A, B, t),
        ww = w * (j === 3 ? 0.15 : 1 - 0.3 * t);
      for (const q of [-1, 1]) {
        P.push(x + ca * d - sa * ww * q, y, z + sa * d + ca * ww * q);
        N.push(ca * 0.25, 0.95, sa * 0.25);
        C.push(...m);
      }
      if (j) I.push(s + j * 2 - 2, s + j * 2 - 1, s + j * 2, s + j * 2, s + j * 2 - 1, s + j * 2 + 1);
    }
    if (bong) {
      const e = P.length / 3,
        X = x + ca * nga,
        Z = z + sa * nga,
        Y = h * 0.9;
      for (const [dx, dy, dw] of [
        [0, -0.06, 0.006],
        [0.03, 0.1, 0.035],
        [0.08, 0.3, 0.004],
      ])
        for (const q of [-1, 1]) {
          P.push(X + ca * dx - sa * dw * q, Y + dy, Z + sa * dx + ca * dw * q);
          N.push(0, 1, 0);
          C.push(...K);
        }
      I.push(e, e + 1, e + 2, e + 2, e + 1, e + 3, e + 2, e + 3, e + 4, e + 4, e + 3, e + 5);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  g.setIndex(I);
  return g;
}
