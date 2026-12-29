// Cảnh xa nhìn từ ban công và vườn: dòng sông, thuyền nan và sen. Núi và mây ở nui-xa.ts.
// Cả cụm chỉ vài lượt vẽ, không đổ bóng; màu theo bầu trời nên sáng, chiều, đêm đều hợp.
import * as T from 'three';
import { Khoi, matCong, ngau } from './khoi';
import { caoDat, SONG } from './dat';
import { dongHo } from './chat-lieu';

interface Troi { dinh: { value: T.Color }; chan: { value: T.Color }; mat: { value: T.Vector3 }; nang: { value: T.Color }; sao: { value: number } }
export function dungCanhXa(troi: Troi): T.Group {
  const g = new T.Group(); g.name = 'canh-xa';
  // dòng sông uốn từ chân núi đá xuống
  { const c = new T.CatmullRomCurve3(SONG.map(([x, z]) => new T.Vector3(x, 0, z))), p: number[] = [], u: number[] = [], ix: number[] = [], N = 90; for (let i = 0; i <= N; i++) { const q = c.getPoint(i / N), d = c.getTangent(i / N), w = 2.1 + .5 * Math.sin(i * .45) + .5 * (1 - i / N); for (const s of [-1, 1]) { const x = q.x + d.z * w * s, z = q.z - d.x * w * s; p.push(x, Math.max(caoDat(x, z), caoDat(q.x, q.z)) + .16, z); u.push(s, i / N); } if (i < N) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const h = new T.BufferGeometry(); h.setAttribute('position', new T.Float32BufferAttribute(p, 3)); h.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); h.setIndex(ix); const m = new T.Mesh(h, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { ...troi, t: dongHo }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec2 v; uniform vec3 chan, dinh; uniform float t, sao;
 void main(){ float b = smoothstep(1., .72, abs(v.x)); vec3 c = mix(dinh, chan, .35 + .3 * sin(v.y * 9. + v.x)); float g = smoothstep(.72, .95, sin(v.y * 210. - t * 1.1 + sin(v.x * 5. + v.y * 40.) * 1.6)) * .22; c = mix(c, vec3(.55, .78, .74), .28 * (1. - sao)) + g * (1. - sao * .7); gl_FragColor = vec4(c, b * .95); #include <colorspace_fragment>
 }`.replace(' #include', '\n#include') })); m.raycast = () => {}; g.add(m); }
  // hai chiếc thuyền nan và vài khóm sen trên sông
  { const k = new Khoi(), c = new T.CatmullRomCurve3(SONG.map(([x, z]) => new T.Vector3(x, 0, z))), thuyen = (u: number, co: number) => { const q = c.getPoint(u), d = c.getTangent(u); k.nhom({ at: [q.x, caoDat(q.x, q.z) + .3, q.z], xoay: [0, Math.atan2(d.x, d.z), 0], co }, () => { k.them(matCong((a, v) => { const z = (v - .5) * 4, w = .55 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(z) / 2, 2.4)), .6), g = (a - .5) * 2; return [g * w, .5 * Math.pow(Math.abs(g), 2) - .1 + .3 * Math.pow(Math.abs(z) / 2, 3), z]; }, 8, 14), { mau: '#a9744a', vl: 'may' }); k.them(matCong((a, v) => { const g = (a - .5) * Math.PI; return [Math.sin(g) * .56, .36 + Math.cos(g) * .62, (v - .5) * 1.3]; }, 10, 4), { mau: '#d8b27a', vl: 'may' }); k.cau(.16, { at: [0, .78, 1.15], mau: '#f1c7a6', seg: 8 }); k.tien([[0, .3], [.2, .3], [.13, .66], [0, .68]], { at: [0, 0, 1.15], mau: '#d98a86', seg: 8 }); k.tien([[0, 1.1], [.34, .86], [.35, .85], [0, .88]].reverse() as [number, number][], { at: [0, 0, 1.15], mau: '#ecd6a4', seg: 10 }); k.ong([[.3, 1.3, 1.5], [.7, -.2, 1.9]], .03, { mau: '#8a5a3f', seg: 5, doan: 1 }); }); }; thuyen(.6, 1.25); thuyen(.42, 1.15);
    const r = ngau(19); for (let i = 0; i < 46; i++) { const u = .38 + r() * .5, q = c.getPoint(u), d = c.getTangent(u), w = (r() < .5 ? -1 : 1) * (1.1 + r() * 1), x = q.x + d.z * w, z = q.z - d.x * w, y = caoDat(q.x, q.z) + .24; k.tru(.28 + r() * .22, .02, { at: [x, y, z], mau: r() < .5 ? '#7fae6c' : '#5c9a63', seg: 9, bo: .004 }); if (i % 3 === 0) k.cau(.15, { at: [x, y + .16, z], co: [1, 1.1, 1], mau: '#f4a9b5', mauTren: '#fde3e4', seg: 7 }); }
    const n = k.ra({ do: false, nhan: false }); n.traverse((o) => { o.raycast = () => {}; }); g.add(n); }
  return g;
}
