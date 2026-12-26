// Cách bắt sáng riêng cho nhân vật: da ửng ấm ở ranh giới sáng tối, tóc có dải bóng, vải mềm, mặt không bị tóc đổ bóng lốm đốm.
import * as T from 'three';

/** Hướng tới mặt trời và độ sáng chung, cập nhật mỗi khung. */
export const nangNguoi = { huong: { value: new T.Vector3(0, 1, 0) }, mau: { value: new T.Color('#fff') }, sang: { value: 1 } };
type Loai = 'da' | 'mat' | 'toc' | 'vai';
const vat = (s: string, a: string, b: string) => { if (!s.includes(a)) console.warn('sac-nguoi: thiếu ' + a.slice(0, 40)); return s.replace(a, b); };
const PARS = T.ShaderChunk.lights_physical_pars_fragment, RAMP: Record<Loai, string> = {
  da: 'float w1 = dot(geometryNormal, directLight.direction)*.5+.5; float r1 = smoothstep(.34,.86,w1); vec3 irradiance = mix(vec3(.62,.2,.13)*smoothstep(.12,.6,w1), vec3(1.), r1) * directLight.color * .87;',
  mat: 'float w1 = dot(geometryNormal, directLight.direction)*.5+.5; float r1 = smoothstep(.3,.84,w1); vec3 irradiance = mix(vec3(.7,.27,.19)*smoothstep(.08,.55,w1), vec3(1.), r1) * directLight.color * .85;',
  toc: 'float w1 = dot(geometryNormal, directLight.direction)*.5+.5; vec3 irradiance = vec3(pow(w1,1.7)) * directLight.color * .86;',
  vai: 'float w1 = dot(geometryNormal, directLight.direction)*.5+.5; vec3 irradiance = mix(vec3(.3,.14,.12)*smoothstep(.2,.6,w1), vec3(1.), smoothstep(.36,.95,w1)) * directLight.color * .95;',
};
const GIAN: Record<Loai, string> = { da: 'vec3(1.24,1.,.88)', mat: 'vec3(1.1,1.,.965)', toc: 'vec3(1.04,.98,.96)', vai: 'vec3(1.13,1.01,.95)' };
const VIEN: Record<Loai, [number, number]> = { da: [.5, 3], mat: [.42, 3.2], toc: [.9, 3.4], vai: [.42, 3] };

/** Tấm màn sáng đứng sau nhân vật lúc thay đồ và trang điểm: cảnh lùi lại, nhân vật nổi lên. */
export function manNen(): T.Mesh<T.PlaneGeometry, T.ShaderMaterial> {
  const m = new T.Mesh(new T.PlaneGeometry(9, 9), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 0 }, san: { value: .74 }, trong: { value: new T.Color('#fff6ea') }, ngoai: { value: new T.Color('#f3c9b4') } }, vertexShader: 'varying vec2 v; void main(){ v = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: `varying vec2 v; uniform float k, san; uniform vec3 trong, ngoai;
 void main(){ float r = length(v*vec2(1.,.8)); vec3 c = mix(trong, ngoai, smoothstep(.2,2.1,r)); gl_FragColor = vec4(c, k*mix(.62,.8,smoothstep(.3,1.8,r))*smoothstep(-san-.02,-san+.55,v.y)); #include <colorspace_fragment>
 }`.replace(' #include', '\n#include') })); m.renderOrder = 3; m.visible = false; m.frustumCulled = false; return m;
}
export function sacNguoi(m: T.MeshStandardMaterial, loai: Loai) {
  const cu = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    cu.call(m, s, r); s.uniforms.uNH = nangNguoi.huong; s.uniforms.uNM = nangNguoi.mau; s.uniforms.uNS = nangNguoi.sang;
    s.vertexShader = vat(s.vertexShader, '#include <common>', '#include <common>\nuniform vec3 uNH;');
    const xa = loai === 'mat' ? .55 : loai === 'toc' ? .5 : .02; s.vertexShader = vat(s.vertexShader, '#include <shadowmap_vertex>', T.ShaderChunk.shadowmap_vertex.replace('directionalLightShadows[ i ].shadowNormalBias, 0 )', `directionalLightShadows[ i ].shadowNormalBias + uNH * ${xa.toFixed(2)}, 0 )`));
    let f = s.fragmentShader; f = vat(f, '#include <common>', '#include <common>\nuniform vec3 uNH; uniform vec3 uNM; uniform float uNS;'); f = vat(f, '#include <lights_physical_pars_fragment>', vat(PARS, 'vec3 irradiance = dotNL * directLight.color;', RAMP[loai]));
    f = vat(f, '#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n { vec3 Vn = normalize(vViewPosition); float nv = dot(normal, Vn); if (nv < .08) normal = normalize(normal + Vn * (.08 - nv)); }');
    if (loai !== 'da') f = vat(f, '#include <map_fragment>', T.ShaderChunk.map_fragment.replace('texture2D( map, vMapUv )', 'texture2D( map, vMapUv, -.7 )'));
    if (loai === 'toc') f = vat(f, '#include <color_fragment>', '#include <color_fragment>\n { float lt = dot(diffuseColor.rgb, vec3(.3,.59,.11)); diffuseColor.rgb = mix(vec3(lt), diffuseColor.rgb, .84) * vec3(.94,.92,.95); }');
    f = vat(f, '#include <lights_fragment_begin>', T.ShaderChunk.lights_fragment_begin.replaceAll('directionalLightShadow.shadowRadius', 'directionalLightShadow.shadowRadius * .4'));
    let cuoi = `reflectedLight.indirectDiffuse *= ${GIAN[loai]};`;
    // dải bóng trên tóc: chạy ngang theo độ cong của đầu, hai lớp, lệch nhẹ theo sợi
    if (loai === 'toc') cuoi += ` { vec3 Vt = normalize(vViewPosition); vec3 len = normalize((viewMatrix * vec4(0.,1.,0.,0.)).xyz); vec3 Tt = normalize(len - normal * dot(len, normal) + vec3(1e-4)); float soi = (fract(sin(dot(floor(vMapUv*vec2(90.,1.)), vec2(12.9,78.2)))*43758.5)-.5); vec3 Lt = normalize((viewMatrix * vec4(uNH*.55 + vec3(0.,.75,0.),0.)).xyz + Vt*.55); vec3 Ht = normalize(Lt + Vt); float a1 = dot(normalize(Tt + normal*(.10+soi*.10)), Ht), a2 = dot(normalize(Tt + normal*(-.14+soi*.16)), Ht); float b1 = pow(max(0.,1.-a1*a1), 90.), b2 = pow(max(0.,1.-a2*a2), 26.); float mt = smoothstep(.05,.55,dot(normal,Vt)); reflectedLight.directSpecular *= .12; reflectedLight.indirectSpecular *= .15; reflectedLight.directSpecular += uNS * mt * (b1 * vec3(1.,.82,.64) * .26 + b2 * diffuseColor.rgb * 1.5); }`;
    f = vat(f, '#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + cuoi);
    const [k, mu] = VIEN[loai]; f = vat(f, '#include <opaque_fragment>', `{ vec3 Vv = normalize(vViewPosition); float fr = pow(1. - clamp(dot(Vv, normal), 0., 1.), ${mu.toFixed(1)}); vec3 tr = normalize((viewMatrix * vec4(0.,1.,0.,0.)).xyz + (viewMatrix * vec4(uNH,0.)).xyz); outgoingLight += diffuseColor.rgb * uNM * uNS * fr * ${k.toFixed(2)} * (.35 + .65 * clamp(dot(normal, tr)*.7+.5, 0., 1.)); }\n#include <opaque_fragment>`);
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => 'nguoi-' + loai; return m;
}

/** Pháp tuyến trong file chỉ có 8 bit nên da và tóc bị gãy bậc: tính lại cho mịn. `tam` cho sẵn thì tóc nghiêng theo dáng đầu, bớt cảm giác từng thanh nhựa. */
export function minPhapTuyen(o: T.SkinnedMesh, tam: T.Vector3 | null = null, k = .5) {
  const g = o.geometry, p = g.getAttribute('position'), ix = g.index!, cu = g.getAttribute('normal'), goc = new Int32Array(p.count), gop = new Map<string, number>(), n = new Float32Array(p.count * 3), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), e = new T.Vector3(), f = new T.Vector3();
  // gộp đỉnh trùng chỗ, trừ khi hai pháp tuyến cũ quay ngược nhau (mép gấp)
  for (let i = 0; i < p.count; i++) { a.fromBufferAttribute(p, i); const kh = `${a.x.toFixed(4)},${a.y.toFixed(4)},${a.z.toFixed(4)}`; const q = gop.get(kh); b.fromBufferAttribute(cu, i); if (q !== undefined && b.dot(c.fromBufferAttribute(cu, q)) > .3) goc[i] = q; else { goc[i] = i; if (q === undefined) gop.set(kh, i); } }
  for (let i = 0; i < ix.count; i += 3) { const v = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)], P = v.map((q) => new T.Vector3().fromBufferAttribute(p, q)); e.subVectors(P[1], P[0]); f.subVectors(P[2], P[0]); const N = e.clone().cross(f); if (N.lengthSq() < 1e-14) continue; N.normalize(); for (let q = 0; q < 3; q++) { e.subVectors(P[(q + 1) % 3], P[q]).normalize(); f.subVectors(P[(q + 2) % 3], P[q]).normalize(); const w = Math.acos(T.MathUtils.clamp(e.dot(f), -1, 1)), r = goc[v[q]] * 3; n[r] += N.x * w; n[r + 1] += N.y * w; n[r + 2] += N.z * w; } }
  const ra = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const r = goc[i] * 3; a.set(n[r], n[r + 1], n[r + 2]); if (a.lengthSq() < 1e-12) a.fromBufferAttribute(cu, i); a.normalize(); b.fromBufferAttribute(cu, i); if (a.dot(b) < 0) a.negate(); if (tam) { c.fromBufferAttribute(p, i); o.applyBoneTransform(i, c); o.localToWorld(c); c.sub(tam); if (c.y < 0) c.y *= .12; c.normalize(); if (a.dot(c) > -.2) a.lerp(c, k).normalize(); } a.toArray(ra, i * 3); }
  g.setAttribute('normal', new T.BufferAttribute(ra, 3));
}
