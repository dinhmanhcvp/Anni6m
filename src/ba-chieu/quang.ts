// Quầng sáng mềm quanh bóng đèn: mọi quầng vẽ chung một lượt, luôn quay về phía camera.
import * as T from 'three';

export interface Quang {
  x: number;
  y: number;
  z: number;
  r: number;
  mau: string;
  k: number;
}
export class QuangDen {
  readonly luoi: T.InstancedMesh;
  readonly luc = { value: 0 };
  private vt: T.InstancedBufferAttribute;
  private mau: T.InstancedBufferAttribute;
  private c = new T.Color();
  constructor(private toiDa = 90) {
    const g = new T.PlaneGeometry(2, 2);
    this.vt = new T.InstancedBufferAttribute(new Float32Array(toiDa * 4), 4);
    this.mau = new T.InstancedBufferAttribute(new Float32Array(toiDa * 3), 3);
    g.setAttribute('aVt', this.vt);
    g.setAttribute('aMau', this.mau);
    const m = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { luc: this.luc },
      vertexShader:
        'attribute vec4 aVt; attribute vec3 aMau; varying vec2 v; varying vec3 c; void main(){ v = position.xy; c = aMau; vec4 q = viewMatrix * vec4(aVt.xyz, 1.); q.xyz *= 1. - min(.4, .12 / max(.5, -q.z)); q.xy += position.xy * aVt.w; gl_Position = projectionMatrix * q; }',
      fragmentShader:
        'varying vec2 v; varying vec3 c; uniform float luc; void main(){ float r = length(v); if (r > 1.) discard; float a = (1. - r) * (1. - r); a = a * .55 + pow(1. - r, 6.) * .6; gl_FragColor = vec4(c * a * luc, 1.); }',
    });
    this.luoi = new T.InstancedMesh(g, m, toiDa);
    this.luoi.frustumCulled = false;
    this.luoi.count = 0;
    this.luoi.renderOrder = 4;
    this.luoi.raycast = () => {};
    this.luoi.name = 'quang-den';
  }
  dat(ds: Quang[]) {
    const n = Math.min(ds.length, this.toiDa);
    for (let i = 0; i < n; i++) {
      const q = ds[i];
      this.vt.setXYZW(i, q.x, q.y, q.z, q.r);
      this.c.set(q.mau).multiplyScalar(q.k);
      this.mau.setXYZ(i, this.c.r, this.c.g, this.c.b);
    }
    this.luoi.count = n;
    this.vt.needsUpdate = this.mau.needsUpdate = true;
  }
}
