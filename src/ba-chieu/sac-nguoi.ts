// Cách bắt sáng riêng cho nhân vật: da ửng ấm ở ranh giới sáng tối, tóc có dải bóng, vải mềm, mặt không bị tóc đổ bóng lốm đốm.
import * as T from 'three';
import { khoaDinh } from './khoi';

/** Hướng tới mặt trời và độ sáng chung, cập nhật mỗi khung. */
export const nangNguoi = { huong: { value: new T.Vector3(0, 1, 0) }, mau: { value: new T.Color('#fff') }, sang: { value: 1 } };
type Loai = 'da' | 'mat' | 'toc' | 'vai';
const vat = (s: string, a: string, b: string) => {
  if (!s.includes(a)) console.warn('sac-nguoi: thiếu ' + a.slice(0, 40));
  return s.replace(a, b);
};
const PARS = T.ShaderChunk.lights_physical_pars_fragment,
  RAMP: Record<Loai, string> = {
    da: 'float w1 = dot(geometryNormal, directLight.direction)*.5+.5; float r1 = smoothstep(.34,.86,w1); vec3 irradiance = mix(vec3(.62,.2,.13)*smoothstep(.12,.6,w1), vec3(1.), r1) * directLight.color * .87;',
    mat: 'float w1 = dot(geometryNormal, directLight.direction)*.5+.5; float r1 = smoothstep(.3,.84,w1); vec3 irradiance = mix(vec3(.7,.27,.19)*smoothstep(.08,.55,w1), vec3(1.), r1) * directLight.color * .85;',
    toc: 'float w1 = dot(geometryNormal, directLight.direction)*.5+.5; vec3 irradiance = vec3(pow(w1,1.7)) * directLight.color * .86;',
    vai: 'float w1 = dot(geometryNormal, directLight.direction)*.5+.5; vec3 irradiance = mix(vec3(.3,.14,.12)*smoothstep(.2,.6,w1), vec3(1.), smoothstep(.36,.95,w1)) * directLight.color * .95;',
  };
const GIAN: Record<Loai, string> = { da: 'vec3(1.24,1.,.88)', mat: 'vec3(1.1,1.,.965)', toc: 'vec3(1.04,.98,.96)', vai: 'vec3(1.13,1.01,.95)' };
const VIEN: Record<Loai, [number, number]> = { da: [0.5, 3], mat: [0.42, 3.2], toc: [0.5, 3.2], vai: [0.42, 3] };

/** Tấm màn sáng đứng sau nhân vật lúc thay đồ và trang điểm: cảnh lùi lại, nhân vật nổi lên. */
export function manNen(): T.Mesh<T.PlaneGeometry, T.ShaderMaterial> {
  const m = new T.Mesh(
    new T.PlaneGeometry(9, 9),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { k: { value: 0 }, san: { value: 0.74 }, trong: { value: new T.Color('#fff6ea') }, ngoai: { value: new T.Color('#f3c9b4') } },
      vertexShader: 'varying vec2 v; void main(){ v = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `varying vec2 v; uniform float k, san; uniform vec3 trong, ngoai;
 void main(){ float r = length(v*vec2(1.,.8)); vec3 c = mix(trong, ngoai, smoothstep(.2,2.1,r)); gl_FragColor = vec4(c, k*mix(.62,.8,smoothstep(.3,1.8,r))*smoothstep(-san-.02,-san+.55,v.y)); #include <colorspace_fragment>
 }`.replace(' #include', '\n#include'),
    }),
  );
  m.renderOrder = 3;
  m.visible = false;
  m.frustumCulled = false;
  return m;
}
const LUI_DA = 'if ( anDa > 0. ) { vec4 mvDa = mvPosition; mvDa.xyz *= 1. + anDa / max( .3, - mvDa.z ); gl_Position = projectionMatrix * mvDa; }';
export function sacNguoi(m: T.MeshStandardMaterial, loai: Loai) {
  const cu = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    cu.call(m, s, r);
    s.uniforms.uNH = nangNguoi.huong;
    s.uniforms.uNM = nangNguoi.mau;
    s.uniforms.uNS = nangNguoi.sang;
    s.vertexShader = vat(s.vertexShader, '#include <common>', '#include <common>\nuniform vec3 uNH;');
    const xa = loai === 'mat' ? 0.55 : loai === 'toc' ? 0.5 : 0.02;
    s.vertexShader = vat(
      s.vertexShader,
      '#include <shadowmap_vertex>',
      T.ShaderChunk.shadowmap_vertex.replace(
        'directionalLightShadows[ i ].shadowNormalBias, 0 )',
        `directionalLightShadows[ i ].shadowNormalBias + uNH * ${xa.toFixed(2)}, 0 )`,
      ),
    );
    let f = s.fragmentShader;
    // da đang nằm dưới vải thì lùi ra sau theo tia nhìn (chỗ trên màn hình giữ nguyên), nên vải luôn thắng, xem `cheNach`
    if (loai === 'da')
      s.vertexShader = vat(
        vat(s.vertexShader, '#include <common>', '#include <common>\nattribute float anDa;'),
        '#include <project_vertex>',
        '#include <project_vertex>\n' + LUI_DA,
      );
    f = vat(f, '#include <common>', '#include <common>\nuniform vec3 uNH; uniform vec3 uNM; uniform float uNS;');
    f = vat(f, '#include <lights_physical_pars_fragment>', vat(PARS, 'vec3 irradiance = dotNL * directLight.color;', RAMP[loai]));
    f = vat(
      f,
      '#include <normal_fragment_maps>',
      '#include <normal_fragment_maps>\n { vec3 Vn = normalize(vViewPosition); float nv = dot(normal, Vn); if (nv < .08) normal = normalize(normal + Vn * (.08 - nv)); }',
    );
    if (loai !== 'da' && loai !== 'toc')
      f = vat(f, '#include <map_fragment>', T.ShaderChunk.map_fragment.replace('texture2D( map, vMapUv )', 'texture2D( map, vMapUv, -.7 )'));
    if (loai === 'toc')
      f = vat(
        f,
        '#include <color_fragment>',
        '#include <color_fragment>\n { float lt = dot(diffuseColor.rgb, vec3(.3,.59,.11)); diffuseColor.rgb = mix(vec3(lt), diffuseColor.rgb, .84) * vec3(.94,.92,.95); }',
      );
    f = vat(
      f,
      '#include <lights_fragment_begin>',
      T.ShaderChunk.lights_fragment_begin.replaceAll('directionalLightShadow.shadowRadius', 'directionalLightShadow.shadowRadius * .4'),
    );
    let cuoi = `reflectedLight.indirectDiffuse *= ${GIAN[loai]};`;
    // tóc nặn theo lọn, màu nằm sẵn trên đỉnh: chỉ một quầng sáng mềm trên đỉnh đầu
    if (loai === 'toc')
      cuoi += ` { vec3 Vt = normalize(vViewPosition); vec3 Lt = normalize((viewMatrix * vec4(uNH*.5 + vec3(0.,.9,0.),0.)).xyz + Vt*.4); float b1 = pow(clamp(dot(normal, normalize(Lt + Vt)),0.,1.), 16.); reflectedLight.directSpecular *= .3; reflectedLight.indirectSpecular *= .3; reflectedLight.directSpecular += uNS * b1 * (diffuseColor.rgb * .9 + vec3(.045,.03,.02)); }`;
    f = vat(f, '#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + cuoi);
    const [k, mu] = VIEN[loai];
    f = vat(
      f,
      '#include <opaque_fragment>',
      `{ vec3 Vv = normalize(vViewPosition); float fr = pow(1. - clamp(dot(Vv, normal), 0., 1.), ${mu.toFixed(1)}); vec3 tr = normalize((viewMatrix * vec4(0.,1.,0.,0.)).xyz + (viewMatrix * vec4(uNH,0.)).xyz); outgoingLight += diffuseColor.rgb * uNM * uNS * fr * ${k.toFixed(2)} * (.35 + .65 * clamp(dot(normal, tr)*.7+.5, 0., 1.)); }\n#include <opaque_fragment>`,
    );
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => 'nguoi-' + loai;
  return m;
}

/** Pháp tuyến trong file chỉ có 8 bit nên da và tóc bị gãy bậc: tính lại cho mịn. `tam` cho sẵn thì tóc nghiêng theo dáng đầu, bớt cảm giác từng thanh nhựa. */
export function minPhapTuyen(o: T.SkinnedMesh, tam: T.Vector3 | null = null, k = 0.5) {
  const g = o.geometry,
    p = g.getAttribute('position'),
    ix = g.index!,
    cu = g.getAttribute('normal'),
    goc = new Int32Array(p.count),
    gop = new Map<number, number>(),
    n = new Float32Array(p.count * 3),
    a = new T.Vector3(),
    b = new T.Vector3(),
    c = new T.Vector3(),
    e = new T.Vector3(),
    f = new T.Vector3();
  // gộp đỉnh trùng chỗ, trừ khi hai pháp tuyến cũ quay ngược nhau (mép gấp)
  for (let i = 0; i < p.count; i++) {
    const kh = khoaDinh(p, i);
    const q = gop.get(kh);
    b.fromBufferAttribute(cu, i);
    if (q !== undefined && b.dot(c.fromBufferAttribute(cu, q)) > 0.3) goc[i] = q;
    else {
      goc[i] = i;
      if (q === undefined) gop.set(kh, i);
    }
  }
  const P = [new T.Vector3(), new T.Vector3(), new T.Vector3()],
    N = new T.Vector3();
  for (let i = 0; i < ix.count; i += 3) {
    for (let q = 0; q < 3; q++) P[q].fromBufferAttribute(p, ix.getX(i + q));
    e.subVectors(P[1], P[0]);
    f.subVectors(P[2], P[0]);
    N.crossVectors(e, f);
    if (N.lengthSq() < 1e-14) continue;
    N.normalize();
    for (let q = 0; q < 3; q++) {
      e.subVectors(P[(q + 1) % 3], P[q]).normalize();
      f.subVectors(P[(q + 2) % 3], P[q]).normalize();
      const w = Math.acos(T.MathUtils.clamp(e.dot(f), -1, 1)),
        r = goc[ix.getX(i + q)] * 3;
      n[r] += N.x * w;
      n[r + 1] += N.y * w;
      n[r + 2] += N.z * w;
    }
  }
  const ra = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const r = goc[i] * 3;
    a.set(n[r], n[r + 1], n[r + 2]);
    if (a.lengthSq() < 1e-12) a.fromBufferAttribute(cu, i);
    a.normalize();
    b.fromBufferAttribute(cu, i);
    if (a.dot(b) < 0) a.negate();
    if (tam) {
      c.fromBufferAttribute(p, i);
      o.applyBoneTransform(i, c);
      o.localToWorld(c);
      c.sub(tam);
      if (c.y < 0) c.y *= 0.12;
      c.normalize();
      if (a.dot(c) > -0.2) a.lerp(c, k).normalize();
    }
    a.toArray(ra, i * 3);
  }
  g.setAttribute('normal', new T.BufferAttribute(ra, 3));
}

/** Áo khoác luôn vẽ trước áo váy bên trong: nhích về phía máy quay một chút, chỗ ngực và eo váy không lòi qua mép áo. */
export function keoToi(m: T.Material, bao = 0.014) {
  const cu = m.onBeforeCompile,
    ck = m.customProgramCacheKey?.() ?? '';
  m.onBeforeCompile = (s, r) => {
    cu.call(m, s, r);
    s.vertexShader = s.vertexShader.replace(
      '#include <project_vertex>',
      `#include <project_vertex>\n { vec4 mvK = mvPosition; mvK.xyz *= 1. - ${bao.toFixed(3)} / max( .3, - mvK.z ); gl_Position = projectionMatrix * mvK; }`,
    );
  };
  m.customProgramCacheKey = () => ck + 'keo' + bao;
}

/** Nét viền mảnh: bản sao lật mặt, phồng theo pháp tuyến, sẫm hơn màu gốc. */
export function netVien(x: T.Mesh, mau: string, day = 0.0021, lui = 0.014) {
  const m = new T.MeshBasicMaterial({ color: mau, side: T.BackSide });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float anDa;');
    s.vertexShader = s.vertexShader
      .replace(
        '#include <project_vertex>',
        `vec3 nV = normalize( normalMatrix * NV ); vec4 mvPosition = modelViewMatrix * vec4( transformed, 1.0 ); mvPosition.xyz += nV * ${day.toFixed(5)} * clamp( -mvPosition.z * .42, .55, 3. ); mvPosition.xyz *= 1. + ${lui.toFixed(3)} / max( .3, -mvPosition.z ); gl_Position = projectionMatrix * mvPosition; ${LUI_DA}`,
      )
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvec3 NV = normal;')
      .replace(
        '#include <skinning_vertex>',
        `#include <skinning_vertex>
#ifdef USE_SKINNING
 { mat4 sm = skinWeight.x * boneMatX + skinWeight.y * boneMatY + skinWeight.z * boneMatZ + skinWeight.w * boneMatW; NV = ( bindMatrixInverse * sm * bindMatrix * vec4( normal, 0. ) ).xyz; }
#endif`,
      );
  };
  m.customProgramCacheKey = () => 'vien-net' + day + lui;
  const o = x.clone(false) as T.Mesh;
  o.material = m;
  o.name = '';
  o.castShadow = o.receiveShadow = false;
  o.frustumCulled = false;
  if (x instanceof T.SkinnedMesh) (o as T.SkinnedMesh).bind(x.skeleton, x.bindMatrix);
  o.position.set(0, 0, 0);
  o.quaternion.identity();
  o.scale.set(1, 1, 1);
  x.add(o);
  return o;
}
