// Phần cử động của đồ đạc: đĩa hát quay và cần kim, nốt nhạc bay, nến bánh kem thắp và thổi tắt.
// Mỗi phần là lưới con gắn vào món lúc dựng (ganPhan), DoSong.cap chạy mỗi khung.
import * as T from 'three';
import type { Mon3 } from '../luu';
import { dongHo } from './chat-lieu';
import { Khoi, type V3 } from './khoi';

const VANG = '#e2ad55',
  nua = Math.PI / 2,
  em = (t: number) => t * t * (3 - 2 * t),
  kep = (t: number) => Math.min(1, Math.max(0, t));
const yen = (o: T.Object3D) => {
  o.raycast = () => {};
  return o;
};

// ---------- Máy hát ----------
function diaHat(): T.Group {
  const k = new Khoi();
  k.tien(
    [
      [0, 0],
      [0.132, 0],
      [0.135, 0.003],
      [0.133, 0.0068],
      [0.1, 0.007],
      [0.047, 0.007],
      [0, 0.007],
    ],
    { mau: '#2c2526', vl: 'bong', seg: 56 },
  );
  for (let i = 0; i < 9; i++) {
    const r = 0.056 + i * 0.0085;
    k.tien(
      [
        [r, 0.0069],
        [r + 0.0012, 0.0076],
        [r + 0.0024, 0.0069],
      ],
      { mau: i % 4 === 3 ? '#5d5051' : '#433a3b', seg: 40, vl: 'bong' },
    );
  }
  k.tru(0.044, 0.0016, { at: [0, 0.007, 0], mau: '#f3c6bd', seg: 32, bo: 0.0008, vl: 'bong' });
  k.tien(
    [
      [0.036, 0.0086],
      [0.0368, 0.0091],
      [0.0376, 0.0086],
    ],
    { mau: '#c9606f', seg: 32, vl: 'bong' },
  );
  // nhãn lệch một chút nên nhìn là biết đĩa đang quay
  const g = new Khoi();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * nua * 4;
    g.cau(0.0052, { at: [0.021 + Math.cos(a) * 0.0068, 0.0087, Math.sin(a) * 0.0068], co: [1, 0.25, 1], mau: '#fffaf0', seg: 8 });
  }
  g.cau(0.004, { at: [0.021, 0.0092, 0], co: [1, 0.4, 1], mau: '#efbf52', seg: 8 });
  for (const [a, r] of [
    [2.5, 0.021],
    [3.1, 0.024],
    [3.7, 0.021],
  ])
    g.cau(0.0032, { at: [Math.cos(a) * r, 0.0088, Math.sin(a) * r], co: [1, 0.4, 1], mau: '#c9606f', seg: 8 });
  const b = k.xo.get('bong')!;
  // vệt sáng mềm toả theo rãnh đĩa
  for (let i = 0; i < b.p.length; i += 3) {
    const r = Math.hypot(b.p[i], b.p[i + 2]);
    if (b.p[i + 1] < 0.0064 || r < 0.046) continue;
    const a = Math.atan2(b.p[i + 2], b.p[i]),
      s = 1 + 1.5 * Math.pow(Math.abs(Math.cos(a - 0.4)), 14) + 0.9 * Math.pow(Math.abs(Math.cos(a - 1.7)), 22);
    for (let j = 0; j < 3; j++) b.c[i + j] *= s;
  }
  for (const x of g.xo.values()) {
    const o = b.p.length / 3;
    b.p.push(...x.p);
    b.n.push(...x.n);
    b.u.push(...x.u);
    b.c.push(...x.c);
    for (const i of x.i) b.i.push(i + o);
  }
  k.tru(0.0035, 0.007, { at: [0, 0.008, 0], mau: VANG, seg: 10, vl: 'bong' });
  const n = k.ra({ do: false });
  n.name = 'dia-hat';
  for (const c of n.children) c.userData.giuNet = true;
  n.position.set(-0.04, 0.161, 0);
  return n;
}
function canKim(): T.Group {
  const k = new Khoi();
  k.ong(
    [
      [0, 0, -0.045],
      [0, 0.003, 0],
      [0.004, 0.004, 0.06],
      [-0.004, 0.002, 0.13],
      [0, -0.006, 0.168],
    ],
    0.0042,
    { mau: VANG, vl: 'kim', seg: 8, doan: 20 },
  );
  k.tru(0.011, 0.022, { at: [0, 0, -0.062], xoay: [nua, 0, 0], mau: VANG, vl: 'kim', seg: 16, bo: 0.004 });
  k.cau(0.0085, { at: [0, 0.003, 0], mau: VANG, vl: 'kim', seg: 12 });
  k.hop(0.014, 0.008, 0.03, { at: [0, -0.011, 0.178], xoay: [0.22, 0, 0], mau: '#fff3dc', vl: 'kim', bo: 0.003 });
  k.ong(
    [
      [0, -0.014, 0.188],
      [0, -0.0205, 0.19],
    ],
    0.0012,
    { mau: '#7a4f3a', vl: 'kim', seg: 5, doan: 1 },
  );
  const n = k.ra({ do: false });
  n.name = 'can-kim';
  for (const c of n.children) c.userData.giuNet = true;
  n.position.set(0.148, 0.193, -0.115);
  n.rotation.order = 'YXZ';
  n.rotation.y = NGHI;
  return n;
}
const NGHI = 0.07,
  NGOAI = -0.42,
  TRONG = -0.71,
  /** Giây cho một mặt đĩa, hết thì cần tự nhấc về đầu. */ MAT_DIA = 150;

let hinhNot: T.BufferGeometry | null = null,
  vlNot: T.ShaderMaterial | null = null;
function notNhac(): T.Mesh {
  if (!hinhNot) {
    const p: number[] = [],
      a: number[] = [],
      c: number[] = [],
      ix: number[] = [],
      N = 5,
      mau = ['#d9697e', '#e0a040', '#7fa68e', '#c98bb0', '#8fa6cf'].map((m) => new T.Color(m));
    const tam = (i: number, s: T.Shape) => {
      const g = new T.ShapeGeometry(s, 8),
        q = g.getAttribute('position'),
        o = p.length / 3;
      for (let j = 0; j < q.count; j++) {
        p.push(-0.04, 0.2, 0);
        a.push(q.getX(j), q.getY(j), i);
        c.push(mau[i].r, mau[i].g, mau[i].b);
      }
      for (const j of g.index!.array) ix.push(j + o);
    };
    const bau = (x: number, y: number) => {
        const s = new T.Shape();
        s.absellipse(x, y, 0.0125, 0.0092, 0, Math.PI * 2, false, 0.45);
        return s;
      },
      da = (...d: [number, number][]) => new T.Shape(d.map(([x, y]) => new T.Vector2(x, y)));
    for (let i = 0; i < N; i++) {
      const doi = i % 2 === 1,
        x0 = doi ? -0.017 : -0.006;
      tam(i, bau(x0, 0));
      tam(i, da([x0 + 0.0095, 0.002], [x0 + 0.0123, 0.002], [x0 + 0.0123, 0.046], [x0 + 0.0095, 0.046]));
      if (doi) {
        tam(i, bau(x0 + 0.034, 0.005));
        tam(i, da([x0 + 0.0435, 0.007], [x0 + 0.0463, 0.007], [x0 + 0.0463, 0.052], [x0 + 0.0435, 0.052]));
        tam(i, da([x0 + 0.0095, 0.038], [x0 + 0.0463, 0.044], [x0 + 0.0463, 0.053], [x0 + 0.0095, 0.047]));
      } else {
        const s = new T.Shape();
        s.moveTo(x0 + 0.0115, 0.046);
        s.quadraticCurveTo(x0 + 0.015, 0.032, x0 + 0.026, 0.028);
        s.quadraticCurveTo(x0 + 0.03, 0.02, x0 + 0.024, 0.012);
        s.quadraticCurveTo(x0 + 0.026, 0.024, x0 + 0.0115, 0.03);
        s.closePath();
        tam(i, s);
      }
    }
    const g = (hinhNot = new T.BufferGeometry());
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('aNot', new T.Float32BufferAttribute(a, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    g.setIndex(ix);
    g.boundingSphere = new T.Sphere(new T.Vector3(-0.04, 0.45, 0), 0.42);
    vlNot = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      uniforms: { t: dongHo, uK: { value: 1 } },
      vertexShader: `attribute vec3 aNot; attribute vec3 color; varying vec3 c; varying float a; uniform float t, uK;
 void main(){ float i = aNot.z, l = fract(t*.17 + i*.2), g = i*2.4 + 1.; c = color; a = smoothstep(0.,.18,l) * (1. - smoothstep(.55,1.,l)) * uK;
 vec3 q = position + vec3(sin(g)*(.05+.1*l) + sin(t*1.3+g)*.02*(1.+l), l*.4, cos(g)*(.04+.07*l));
 vec4 v = modelViewMatrix * vec4(q,1.); float s = length(modelMatrix[0].xyz) * (.72 + .5*smoothstep(0.,.3,l)), r = sin(t*1.1+g)*.24; v.xy += mat2(cos(r),sin(r),-sin(r),cos(r)) * aNot.xy * s; gl_Position = projectionMatrix * v; }`,
      fragmentShader: 'varying vec3 c; varying float a; void main(){ gl_FragColor = vec4(c, a*.92);\n#include <colorspace_fragment>\n}',
    });
  }
  const m = new T.Mesh(hinhNot, vlNot!);
  m.name = 'not-nhac';
  m.visible = false;
  m.renderOrder = 3;
  return yen(m) as T.Mesh;
}

// ---------- Nến bánh kem ----------
let vlNen: T.ShaderMaterial | null = null;
const khoNen = new Map<string, T.BufferGeometry>();
function ngonNen(bac: V3[]): T.Mesh {
  const kh = bac.map((b) => b.map((x) => x.toFixed(3)).join()).join('|');
  let g = khoNen.get(kh);
  if (!g) {
    g = new T.BufferGeometry();
    const p: number[] = [],
      u: number[] = [],
      ix: number[] = [];
    bac.forEach((b, i) => {
      for (const [x, y] of [
        [-1, 0],
        [1, 0],
        [1, 1],
        [-1, 1],
      ]) {
        p.push(...b);
        u.push(x, y, i);
      }
      const o = i * 4;
      ix.push(o, o + 1, o + 2, o, o + 2, o + 3);
    });
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('aO', new T.Float32BufferAttribute(u, 3));
    g.setIndex(ix);
    g.computeBoundingSphere();
    g.boundingSphere!.radius += 0.16;
    khoNen.set(kh, g);
  }
  vlNen ??= new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    uniforms: { t: dongHo, uSang: { value: 1 }, uKhoi: { value: -1 } },
    vertexShader: `attribute vec3 aO; varying vec2 v; varying float i, s; uniform float uSang;
 void main(){ i = aO.z; v = aO.xy; s = clamp(uSang*1.6 - mod(i*.37, .6), 0., 1.); vec4 q = modelViewMatrix * vec4(position,1.); float k = length(modelMatrix[0].xyz); vec3 len = normalize((viewMatrix * vec4(0.,1.,0.,0.)).xyz); q.xyz += len * aO.y * .15 * k + normalize(cross(len, normalize(-q.xyz))) * aO.x * .024 * k; q.z += .004; gl_Position = projectionMatrix * q; }`,
    fragmentShader: `varying vec2 v; varying float i, s; uniform float t, uKhoi;
 void main(){ float g = i*2.3; vec4 r = vec4(0.);
 if (s > .01) { float cao = (.3 + .025*sin(t*7.+g) + .02*sin(t*11.7+g*2.)) * (.35+.65*s), y = v.y/cao; float x = v.x + (sin(t*3.1+g)*.16 + sin(t*6.3+g*1.7)*.08)*y*y; float w = .56*sqrt(max(0.,min(y*3.4+.05,1.)))*pow(max(0.,1.-y),.62); float d = (w - abs(x))/.12; float a = smoothstep(0.,1.,d)*step(y,1.); vec3 c = mix(vec3(1.,.5,.13), vec3(1.,.83,.36), smoothstep(0.,2.4,d)); c = mix(c, vec3(1.,.97,.8), smoothstep(1.4,3.4,d)*(1.-y*.6)); c = mix(vec3(1.,.55,.3), c, smoothstep(.0,.22,y)); float hq = exp(-dot(vec2(v.x*1.15,(v.y-.13)*4.4),vec2(v.x*1.15,(v.y-.13)*4.4))*3.2)*.34; r = vec4(mix(vec3(1.,.72,.32), c, a), max(a, hq*(1.-abs(v.x))*smoothstep(-.02,.1,v.y))) * vec4(1.,1.,1.,smoothstep(0.,.25,s)); }
 if (uKhoi >= 0.) { float h = clamp(uKhoi - mod(i*.37,.6)*.6, 0., 3.); float dau = h*.62, y = v.y; float x = v.x - sin(y*9.-t*2.6+g)*.42*y - sin(y*17.-t*3.7+g*2.)*.14*y; float w = .1 + .34*y; float a = exp(-x*x/(w*w)*2.2) * smoothstep(dau+.02, dau-.3, y) * smoothstep(0.,.05,y) * (1.-smoothstep(.62,1.,y)) * (1.-smoothstep(.9,2.4,h)) * smoothstep(0.,.12,h); r = mix(r, vec4(.93,.9,.92, max(r.a, a*.5)), step(r.a, a*.5)); }
 if (r.a < .004) discard; gl_FragColor = r;\n#include <colorspace_fragment>
 }`.replace('\\n', '\n'),
  });
  const m = new T.Mesh(g, vlNen.clone());
  (m.material as T.ShaderMaterial).uniforms.t = dongHo;
  m.name = 'ngon-nen';
  m.renderOrder = 3;
  return yen(m) as T.Mesh;
}
/** Tìm chân từng ngọn lửa có sẵn trong mô hình bánh, gom theo chỗ đứng. */
function chanLua(g: T.Object3D): V3[] {
  g.updateMatrixWorld(true);
  const nguoc = g.matrixWorld.clone().invert(),
    v = new T.Vector3(),
    r: { x: number; z: number; y: number }[] = [];
  g.traverse((o) => {
    if (!(o instanceof T.Mesh) || (o.material as T.Material).name !== 'lua') return;
    const p = o.geometry.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).applyMatrix4(nguoc);
      const c = r.find((q) => Math.hypot(q.x - v.x, q.z - v.z) < 0.014);
      if (!c) r.push({ x: v.x, z: v.z, y: v.y });
      else if (v.y < c.y) Object.assign(c, { x: v.x, y: v.y, z: v.z });
    }
    o.visible = false;
  });
  return r.map((q) => [q.x, q.y - 0.002, q.z]);
}

/** Gắn phần cử động vào món vừa dựng. */
export function ganPhan(id: string, g: T.Group, kieu = 0) {
  const dia = id === 'may-hat' && kieu ? g.getObjectByName(kieu === 1 ? 'may_hat_vali_dia' : 'may_hat_loa_hoa_dia') : null;
  if (dia) {
    // dáng nặn sẵn có đĩa riêng, cần kim liền thân máy
    dia.name = 'dia-hat';
    const can = new T.Group();
    can.name = 'can-kim';
    g.add(can, notNhac());
    g.userData.song = 'hat';
  } else if (id === 'may-hat') {
    g.add(diaHat(), canKim(), notNhac());
    g.userData.song = 'hat';
  } else if (id === 'banh-kem') {
    const c = chanLua(g);
    if (!c.length) return;
    g.add(ngonNen(c));
    g.userData.song = 'nen';
  }
}

interface TrangHat {
  /** 0 cần nằm nghỉ, 1 kim trên đĩa. */ c: number;
  toc: number;
  chay: number;
}
export class DoSong {
  constructor(
    private nhom: Map<number, T.Group>,
    private tim: (i: number) => Mon3 | undefined,
  ) {}
  cap(dt: number, dangHat: boolean) {
    for (const [i, g] of this.nhom) {
      const s = g.userData.song as string | undefined;
      if (!s || !g.visible) continue;
      if (s === 'hat') this.hat(g, dt, dangHat);
      else this.nen(g, dt, !this.tim(i)?.tat);
    }
  }
  private hat(g: T.Group, dt: number, bat: boolean) {
    const q = (g.userData.hat ??= { c: 0, toc: 0, chay: 0 }) as TrangHat;
    if (!bat && !q.c && q.toc < 0.01) return;
    const dia = g.getObjectByName('dia-hat')!,
      can = g.getObjectByName('can-kim')!,
      not = g.getObjectByName('not-nhac')!;
    q.toc += ((bat || q.c > 0.7 ? 3.5 : 0) - q.toc) * Math.min(1, dt * (bat ? 2.4 : 1.1));
    dia.rotation.y -= q.toc * dt;
    q.c = kep(q.c + (bat ? dt : -dt) / 1.9);
    if (q.c >= 1) q.chay = (q.chay + dt / MAT_DIA) % 1;
    else if (!q.c) q.chay = 0;
    const cuoi = kep((q.chay - 0.975) / 0.025),
      vao = cuoi ? 1 - em(cuoi) : q.chay / 0.975,
      quay = em(kep((q.c - 0.22) / 0.5)),
      nhac = Math.max(em(kep(q.c / 0.2)) * (1 - em(kep((q.c - 0.76) / 0.24))), Math.sin(cuoi * Math.PI));
    can.rotation.y = NGHI + (NGOAI + (TRONG - NGOAI) * vao - NGHI) * quay + (q.c >= 1 ? Math.sin(dia.rotation.y) * 0.004 : 0);
    can.rotation.x = -0.13 * nhac;
    not.visible = q.c > 0.85;
  }
  private nen(g: T.Group, dt: number, bat: boolean) {
    const m = g.getObjectByName('ngon-nen') as T.Mesh,
      u = (m.material as T.ShaderMaterial).uniforms,
      cu = g.userData.nen as { bat: boolean; luc: number } | undefined,
      q = cu ?? (g.userData.nen = { bat, luc: 9 });
    if (!cu) u.uSang.value = bat ? 1 : 0;
    if (q.bat !== bat) {
      q.bat = bat;
      q.luc = 0;
    }
    q.luc += dt;
    u.uSang.value = kep(u.uSang.value + (bat ? dt / 0.9 : -dt / 0.55));
    u.uKhoi.value = !bat && q.luc < 4 ? Math.max(0, q.luc - 0.15) : -1;
    m.visible = bat || q.luc < 4;
  }
}
