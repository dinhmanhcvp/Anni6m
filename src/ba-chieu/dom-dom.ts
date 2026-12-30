// Đom đóm trong vườn khi trời tối: một lượt vẽ, bay và chớp ngay trong shader, tự ẩn ban ngày và khi vào nhà.
import * as T from 'three';
import { RAO } from './dat';

export class DomDom {
  readonly diem: T.Points;
  private u = { t: { value: 0 }, sang: { value: 0 }, co: { value: 1 }, y: { value: 0 } };
  constructor(n = 60) {
    let r = 77;
    const so = () => (r = (r * 16807) % 2147483647) / 2147483647,
      p = new Float32Array(n * 3),
      k = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      let x = 0,
        z = 0;
      do {
        x = RAO.x0 + 0.5 + so() * (RAO.x1 - RAO.x0 - 1);
        z = 4.6 + so() * (RAO.z1 - 4.8);
      } while (Math.abs(x - 0.6) < 0.5 && so() < 0.8);
      p.set([x, 0.3 + so() * so() * 1.7, z], i * 3);
      k.set([so() * 40, 0.6 + so() * 0.8], i * 2);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(p, 3));
    g.setAttribute('k', new T.BufferAttribute(k, 2));
    g.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 8), 16);
    const m = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: this.u,
      vertexShader: `attribute vec2 k; uniform float t, co, y; varying float v; void main(){ float q = t * .32 * k.y + k.x; vec3 p = position + vec3(sin(q) * .7 + sin(q * 2.3) * .22, sin(q * 1.7) * .22 + y, cos(q * .8) * .7); float c = sin(t * 1.25 * k.y + k.x * 3.); v = smoothstep(-.1, .75, c); vec4 e = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * e; gl_PointSize = min(co * .4 / max(1.2, -e.z), 64.); }`,
      fragmentShader: `uniform float sang; varying float v; void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = smoothstep(1., 0., d); a = a * a * .5 + smoothstep(.22, .06, d); gl_FragColor = vec4(mix(vec3(.72, .86, .28), vec3(1., .95, .62), smoothstep(.45, 0., d)), a * v * sang); }`,
    });
    this.diem = new T.Points(g, m);
    this.diem.raycast = () => {};
    this.diem.visible = false;
    this.diem.name = 'dom-dom';
    this.diem.updateMatrixWorld();
  }
  cap(dt: number, t: number, o: { toi: number; ngoai: boolean; mua: boolean; cao: number }) {
    const d = o.ngoai && !o.mua ? T.MathUtils.clamp((o.toi - 0.55) * 2.6, 0, 1) : 0;
    this.u.sang.value += (d - this.u.sang.value) * Math.min(1, dt * 0.9);
    this.diem.visible = this.u.sang.value > 0.02;
    this.u.t.value = t % 5000;
    this.u.co.value = o.cao;
  }
}
