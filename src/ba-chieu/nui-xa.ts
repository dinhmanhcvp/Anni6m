// Núi xa vẽ sẵn: hai dải cong trước ban công, một ảnh, một lượt vẽ. Trái nhà nhìn ra (+x): núi trong mây; phải (-x): núi đá vôi.
import * as T from 'three';
interface Troi {
  dinh: { value: T.Color };
  chan: { value: T.Color };
  mat: { value: T.Vector3 };
  nang: { value: T.Color };
  sao: { value: number };
}
const DO = Math.PI / 180,
  R = 130,
  N = 28,
  H = 6,
  TAM = new T.Vector3(0, 4.85, 3.5);
/** Ảnh có nền trong: qua thẻ ảnh để giữ đúng mép mờ (vài đời Safari nhân sẵn độ trong khi dùng ImageBitmap). */
async function napAnh(ten: string): Promise<T.Texture> {
  const url = './mo-hinh/nha/' + ten;
  let hinh: HTMLImageElement | ImageBitmap;
  if (typeof HTMLImageElement === 'function' && 'decode' in HTMLImageElement.prototype) {
    const im = new Image();
    im.crossOrigin = 'anonymous';
    im.src = url;
    await im.decode();
    hinh = im;
  } else hinh = await createImageBitmap(await (await fetch(url)).blob());
  const anh = new T.Texture(hinh);
  anh.flipY = false;
  anh.colorSpace = T.SRGBColorSpace;
  anh.needsUpdate = true;
  return anh;
}
export async function dungNuiMoi(troi: Troi, dongHo: { value: number }): Promise<T.Mesh> {
  const anh = await napAnh('nui_xa.webp');
  anh.anisotropy = 4;
  anh.wrapS = T.ClampToEdgeWrapping;
  const p: number[] = [],
    u: number[] = [],
    ix: number[] = [];
  // mép trái ảnh A là phương +95,5 độ, mép phải là -0,5; ảnh B từ +0,5 tới -95,5 (góc tính từ +z sang +x)
  for (const [k, a0] of [
    [0, 95.5],
    [1, 0.5],
  ] as const) {
    const goc = p.length / 3;
    for (let j = 0; j <= H; j++)
      for (let i = 0; i <= N; i++) {
        const a = (a0 - (i / N) * 96) * DO,
          v = (-2 + (j / H) * 24) * DO;
        p.push(TAM.x + Math.sin(a) * R, TAM.y + Math.tan(v) * R, TAM.z + Math.cos(a) * R);
        u.push(i / N, 1 - (k ? 0 : 0.5) - (0.0015 + (j / H) * 0.497));
      }
    for (let j = 0; j < H; j++)
      for (let i = 0; i < N; i++) {
        const a = goc + j * (N + 1) + i,
          b = a + N + 1;
        ix.push(a, a + 1, b, a + 1, b + 1, b);
      }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
  g.setIndex(ix);
  const m = new T.Mesh(
    g,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      uniforms: { ...troi, t: dongHo, anh: { value: anh } },
      vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform sampler2D anh; uniform vec3 chan, dinh, nang; uniform float sao; varying vec2 v;
void main(){ vec4 a = texture2D(anh, v); if (a.a < .004) discard; vec3 c = a.rgb; float s = dot(c, vec3(.3, .59, .11)); vec3 trua = vec3(.80, .92, .97);
 c *= mix(vec3(1.), chan / trua, .78); c = mix(c, vec3(s) * vec3(.20, .26, .46) * .95, sao * .86); gl_FragColor = vec4(c, a.a);
 #include <colorspace_fragment>
}`,
    }),
  );
  m.name = 'nui-xa';
  m.renderOrder = -1;
  m.frustumCulled = false;
  m.raycast = () => {};
  return m;
}
/** Mây trôi: tám tấm luôn quay về máy quay, một lượt vẽ, 16 tam giác. Thay mây khối. */
export async function dungMayTroi(troi: Troi, dongHo: { value: number }): Promise<T.Mesh> {
  const anh = await napAnh('may_troi.webp');
  const h = new T.InstancedBufferGeometry(),
    q = new T.PlaneGeometry(1, 1);
  h.index = q.index;
  h.setAttribute('position', q.getAttribute('position'));
  h.setAttribute('uv', q.getAttribute('uv'));
  const o: number[] = [];
  for (let i = 0; i < 9; i++) o.push(i * 0.698 + (i % 3) * 0.19, 34 + ((i * 37) % 23), 26 + ((i * 17) % 13), i % 4);
  h.setAttribute('o', new T.InstancedBufferAttribute(new Float32Array(o), 4));
  h.instanceCount = 9;
  const m = new T.Mesh(
    h,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { ...troi, t: dongHo, anh: { value: anh } },
      vertexShader:
        'attribute vec4 o; uniform float t; varying vec2 v; void main(){ float a = o.x + t * .0035; v = vec2((uv.x + mod(o.w, 2.)) * .5, (1. - uv.y + floor(o.w * .5)) * .5); vec4 p = modelViewMatrix * vec4(sin(a) * 118., o.y, cos(a) * 118., 1.); p.xy += position.xy * vec2(1., .25) * o.z; gl_Position = projectionMatrix * p; }',
      fragmentShader: `uniform sampler2D anh; uniform vec3 chan; uniform float sao; varying vec2 v;
void main(){ vec4 a = texture2D(anh, v); vec3 c = a.rgb * mix(vec3(1.), chan / vec3(.80, .92, .97), .7); c = mix(c, vec3(.16, .2, .36) * dot(a.rgb, vec3(.34)) * 1.5, sao * .88); gl_FragColor = vec4(c, a.a * mix(.96, .6, sao));
 #include <colorspace_fragment>
}`,
    }),
  );
  m.name = 'may-troi';
  m.renderOrder = -2;
  m.frustumCulled = false;
  m.raycast = () => {};
  return m;
}
