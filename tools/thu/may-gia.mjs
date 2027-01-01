// Máy giả để chơi bản 3D trong Node: trang, kho lưu, đồng hồ, máy vẽ. Mỗi tiến trình mở game đúng một lần.
//   const m = await moGame({ dist, query, kho, ve: true }); await m.chay(60); m.bam('Thay đồ'); m.kho() ...
// Đồng hồ là đồng hồ giả: setTimeout trong game chỉ chạy khi gọi chay(), nên 6 giây chờ trong game mất vài mili giây.
import { JSDOM } from 'jsdom';
import fs from 'fs';
import path from 'path';
import { createCanvas, loadImage, Path2D, DOMMatrix } from '@napi-rs/canvas';

/** Máy vẽ rỗng: đủ câu trả lời cho three.js chạy, không vẽ gì, nên một khung chỉ mất vài mili giây. */
function glGia(cv) {
  const so = {
    VERSION: 7938, SHADING_LANGUAGE_VERSION: 35724, MAX_TEXTURE_IMAGE_UNITS: 34930, MAX_VERTEX_TEXTURE_IMAGE_UNITS: 35660, MAX_TEXTURE_SIZE: 3379,
    MAX_CUBE_MAP_TEXTURE_SIZE: 34076, MAX_VERTEX_ATTRIBS: 34921, MAX_VERTEX_UNIFORM_VECTORS: 36347, MAX_VARYING_VECTORS: 36348, MAX_FRAGMENT_UNIFORM_VECTORS: 36349,
    MAX_SAMPLES: 36183, MAX_COMBINED_TEXTURE_IMAGE_UNITS: 35661, SCISSOR_BOX: 3088, VIEWPORT: 2978, MAX_UNIFORM_BUFFER_BINDINGS: 35375,
    ACTIVE_UNIFORMS: 35718, ACTIVE_ATTRIBUTES: 35721, LINK_STATUS: 35714, COMPILE_STATUS: 35713, FRAMEBUFFER_COMPLETE: 36053,
  };
  let dem = 0;
  const nho = new Map(),
    ham = {
      getParameter: (p) => p === so.VERSION ? 'WebGL 2.0' : p === so.SHADING_LANGUAGE_VERSION ? 'WebGL GLSL ES 3.00' : p === so.SCISSOR_BOX || p === so.VIEWPORT ? [0, 0, cv.width, cv.height] : p === so.MAX_TEXTURE_SIZE || p === so.MAX_CUBE_MAP_TEXTURE_SIZE ? 8192 : p === so.MAX_SAMPLES ? 4 : 1024 > p ? 0 : 32,
      getContextAttributes: () => ({ alpha: false, antialias: true, depth: true, stencil: false, premultipliedAlpha: true, preserveDrawingBuffer: false }),
      getShaderPrecisionFormat: () => ({ rangeMin: 127, rangeMax: 127, precision: 23 }),
      getExtension: () => null, getSupportedExtensions: () => [], isContextLost: () => false, getError: () => 0,
      getProgramParameter: (_, p) => (p === so.LINK_STATUS ? true : 0), getShaderParameter: () => true, getProgramInfoLog: () => '', getShaderInfoLog: () => '',
      checkFramebufferStatus: () => so.FRAMEBUFFER_COMPLETE, getUniformLocation: () => null, getAttribLocation: () => -1, getUniformBlockIndex: () => 0,
      clientWaitSync: () => 37146, getShaderSource: () => '',
    };
  return new Proxy({ canvas: cv, drawingBufferWidth: cv.width, drawingBufferHeight: cv.height, ...ham }, {
    get(o, k) {
      if (k in o) return o[k];
      if (typeof k !== 'string') return undefined;
      if (so[k] !== undefined) return so[k];
      if (/^[A-Z0-9_]+$/.test(k)) { if (!nho.has(k)) nho.set(k, 60000 + ++dem); return nho.get(k); }
      return (o[k] = /^create/.test(k) ? () => ({}) : () => {});
    },
  });
}

export async function moGame({ dist, query = 'thu&cam', kho: khoDau = {}, w = 390, h = 844, dpr = 1, ve = false, kdb = null, chan = '', doiFile = {} } = {}) {
  const D = path.resolve(dist) + '/', G = globalThis;
  const js = fs.readFileSync(D + 'the-gioi.html', 'utf8').match(/src="\.\/(assets\/[^"]+)"/)[1];
  const win = new JSDOM('<main id="khung"><canvas id="canh"></canvas></main>', { url: 'https://nha.test/the-gioi.html?' + query, pretendToBeVisual: false }).window;
  for (const k of ['document', 'location', 'HTMLElement', 'HTMLCanvasElement', 'HTMLTextAreaElement', 'Element', 'Node', 'getComputedStyle', 'MutationObserver', 'HTMLImageElement', 'Event', 'MouseEvent', 'CustomEvent', 'FileReader']) G[k] = win[k];
  G.window = win;
  // ---------- Kho lưu ----------
  const nho = new Map(Object.entries(khoDau)), CHI = chan;
  let tran = Infinity;
  const loiKho = (t) => { const e = new Error(t); e.name = t; return e; };
  const ls = {
    getItem: (k) => { if (CHI === 'doc') throw loiKho('SecurityError'); return nho.has(k) ? nho.get(k) : null; },
    setItem: (k, v) => {
      if (CHI) throw loiKho(CHI === 'doc' ? 'SecurityError' : 'QuotaExceededError');
      let n = String(v).length + k.length;
      for (const [a, b] of nho) if (a !== k) n += a.length + b.length;
      if (n > tran) throw loiKho('QuotaExceededError');
      nho.set(k, String(v));
    },
    removeItem: (k) => { nho.delete(k); }, clear: () => nho.clear(),
  };
  Object.defineProperty(G, 'localStorage', { get() { if (CHI === 'mat') throw loiKho('SecurityError'); return ls; }, configurable: true });
  if (kdb) {
    const yc = (f) => { const y = {}; queueMicrotask(() => { try { y.result = f(); y.onsuccess?.(); } catch (e) { y.error = e; y.onerror?.(); } }); return y; };
    G.indexedDB = { open: () => yc(() => ({ createObjectStore() {}, transaction: () => ({ objectStore: (t) => { const s = (kdb[t] ??= {}); return { get: (k) => yc(() => s[k]), put: (v, k) => yc(() => { s[k] = v; }), delete: (k) => yc(() => { delete s[k]; }) }; } }) })) };
  } else G.indexedDB = undefined;
  // ---------- Đồng hồ ----------
  const setT = setTimeout, nghi = (ms = 0) => new Promise((r) => setT(r, ms));
  let t = 1000, sttHen = 1;
  const hen = new Map();
  G.setTimeout = (f, ms = 0, ...a) => { hen.set(++sttHen, { t: t + Math.max(0, +ms || 0), f: () => f(...a) }); return sttHen; };
  G.clearTimeout = (i) => { hen.delete(i); };
  G.setInterval = (f, ms) => { const i = ++sttHen; const lap = () => { hen.set(i, { t: t + ms, f: () => { lap(); f(); } }); }; lap(); return i; };
  G.clearInterval = G.clearTimeout;
  win.setTimeout = G.setTimeout; win.clearTimeout = G.clearTimeout; win.setInterval = G.setInterval; win.clearInterval = G.clearInterval;
  Object.defineProperty(G, 'performance', { value: { now: () => t, mark() {}, measure() {} }, configurable: true });
  const chayHen = () => { for (const [i, q] of [...hen].sort((a, b) => a[1].t - b[1].t)) if (q.t <= t && hen.has(i)) { hen.delete(i); try { q.f(); } catch (e) { lois.push('HẸN ' + (e.stack ?? e)); } } };
  // ---------- Trang ----------
  Object.defineProperty(G, 'navigator', { value: win.navigator, configurable: true });
  G.addEventListener = win.addEventListener.bind(win); G.removeEventListener = win.removeEventListener.bind(win); G.self = G; G.devicePixelRatio = dpr;
  G.matchMedia = () => ({ matches: false }); G.Path2D = Path2D; G.DOMMatrix = DOMMatrix;
  const soCo = []; G.ResizeObserver = class { constructor(f) { soCo.push(f); } observe() {} };
  let W = w, H = h;
  Object.defineProperty(win.HTMLElement.prototype, 'clientWidth', { get: () => W });
  Object.defineProperty(win.HTMLElement.prototype, 'clientHeight', { get: () => H });
  win.Element.prototype.scrollIntoView = () => {};
  // Vite chờ tệp css của phần tải sau: ở đây coi như tới ngay
  { const dau = win.document.head, g = dau.appendChild.bind(dau); dau.appendChild = (e) => { const r = g(e); if (e.tagName === 'LINK') queueMicrotask(() => e.dispatchEvent(new win.Event('load'))); return r; }; }
  const taiLai = { so: 0 };
  G.location = { search: win.location.search, href: win.location.href, origin: win.location.origin, hash: '', reload: () => { taiLai.so++; } };
  // ---------- Khung vẽ 2D và máy vẽ ----------
  const giu = new WeakMap(), lay = (e) => { let c = giu.get(e); const a = e.width || 1, b = e.height || 1; if (!c || c.width !== a || c.height !== b) { c = createCanvas(a, b); giu.set(e, c); } return c; };
  const P = win.HTMLCanvasElement.prototype, chinh = win.document.getElementById('canh');
  P.setPointerCapture = () => {};
  const createGL = ve ? (await import('gl')).default : null, shaderHong = [];
  let gl;
  const px = (s, flip) => { const c = s instanceof win.HTMLCanvasElement ? lay(s) : s, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; if (!flip) return [c.width, c.height, new Uint8Array(d)]; const r = new Uint8Array(d.length), k = c.width * 4; for (let y = 0; y < c.height; y++) r.set(d.subarray(y * k, y * k + k), (c.height - 1 - y) * k); return [c.width, c.height, r]; };
  P.getContext = function (k) {
    if (/webgl/.test(k)) {
      if (this !== chinh) return null;
      if (gl) return gl;
      if (!ve) return (gl = glGia(this));
      gl = createGL(W * dpr, H * dpr, { antialias: true, preserveDrawingBuffer: true, alpha: false }, { contextType: 'webgl2' }); gl.canvas ??= this;
      let flip = false; const ps = gl.pixelStorei.bind(gl);
      gl.pixelStorei = (p, v) => (p === gl.UNPACK_FLIP_Y_WEBGL ? ((flip = !!v), ps(p, false)) : ps(p, v));
      for (const n of ['texImage2D', 'texSubImage2D']) { const f = gl[n].bind(gl); gl[n] = (...a) => { const s = a[a.length - 1]; if (s instanceof win.HTMLCanvasElement || s?.getContext) { const [x, y, d] = px(s, flip); return n === 'texImage2D' ? f(a[0], a[1], a[2], x, y, 0, a[a.length - 3], a[a.length - 2], d) : a.length === 7 ? f(a[0], a[1], a[2], a[3], x, y, a[4], a[5], d) : f(a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7], d); } return f(...a); }; }
      const cs = gl.compileShader.bind(gl); gl.compileShader = (s) => { cs(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) shaderHong.push(gl.getShaderInfoLog(s)); };
      return gl;
    }
    const that = this, boc = (x) => (x instanceof win.HTMLCanvasElement ? lay(x) : (x?._n ?? x));
    return (this._ctx ??= new Proxy({}, { get(_, k) { const g = lay(that).getContext('2d'), v = g[k]; if (k === 'drawImage') return (i, ...a) => g.drawImage(boc(i), ...a); if (k === 'createPattern') return (i, m) => g.createPattern(boc(i), m); return typeof v === 'function' ? v.bind(g) : v; }, set(_, k, v) { lay(that).getContext('2d')[k] = v; return true; } }));
  };
  // ---------- Tệp ----------
  G.ProgressEvent = class { constructor(t, o) { Object.assign(this, { type: t }, o); } };
  const fetchGoc = G.fetch, ten = (u) => { const s = String(u?.url ?? u); return s.startsWith('blob:') || s.startsWith('data:') ? null : decodeURIComponent(s.replace('https://nha.test/', '').replace(/^\.\//, '').split('?')[0]); };
  let dangTai = 0;
  G.Request = class { constructor(u) { this.url = String(u); } };
  G.fetch = async (u) => { const f = ten(u); if (!f) return fetchGoc(String(u?.url ?? u)); if (f in doiFile) return new Response(doiFile[f] ?? '', { status: doiFile[f] === null ? 404 : 200 }); return fs.existsSync(D + f) ? new Response(fs.readFileSync(D + f), { status: 200 }) : new Response('', { status: 404 }); };
  G.createImageBitmap = async (b) => { dangTai++; try { const i = await loadImage(Buffer.from(await b.arrayBuffer())); const c = createCanvas(i.width, i.height); c.getContext('2d').drawImage(i, 0, 0); c.close = () => {}; return c; } finally { dangTai--; } };
  G.Image = class { set src(v) { this._s = v; loadImage(v.startsWith('data:') ? Buffer.from(v.slice(v.indexOf(',') + 1), 'base64') : fs.readFileSync(D + ten(v))).then((i) => { this._n = i; this.width = this.naturalWidth = i.width; this.height = this.naturalHeight = i.height; this.onload?.(); }, (e) => this.onerror?.(e)); } get src() { return this._s; } };
  // ---------- Lỗi ----------
  const lois = [], loi1 = (a) => a.map((x) => x?.stack ?? String(x)).join(' ').slice(0, 1200);
  console.error = (...a) => lois.push(loi1(a)); console.warn = (...a) => lois.push('W ' + loi1(a));
  process.on('unhandledRejection', (e) => lois.push('HỨA ' + (e?.stack ?? e)));
  let q = [];
  G.requestAnimationFrame = win.requestAnimationFrame = (f) => (q.push(f), q.length); G.cancelAnimationFrame = () => {};
  const t0 = Date.now();
  await import('file://' + D + js);
  const cho = () => win.document.documentElement.dataset.cho;
  for (let i = 0; i < 1500 && !(q.length && !cho() && i > 3); i++) { await nghi(10); t += 10; chayHen(); if (/Có lỗi|Máy này/.test(win.document.querySelector('.man-che')?.textContent ?? '')) break; }
  const veHam = ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced'], that = Object.fromEntries(veHam.map((n) => [n, gl?.[n]?.bind?.(gl)])), tat = () => {};
  const bat = (co) => { if (ve && gl) for (const n of veHam) gl[n] = co ? that[n] : tat; };
  bat(false);
  const doc = win.document;
  const m = {
    win, doc, lois, shaderHong, gl: () => gl, t: () => t, moMat: Date.now() - t0, nghi, thu: () => win.thu,
    khoTho: nho, kdb, tranKho: (n) => { tran = n; }, coKho: () => [...nho].reduce((n, [a, b]) => n + a.length + b.length, 0),
    /** Tua n khung, mỗi khung ms. truoc(i) gọi trước mỗi khung; ve: số khung cuối được vẽ thật. */
    async chay(n, { ms = 33.3, truoc, ve: k = 0 } = {}) {
      for (let i = 0; i < n; i++) {
        t += ms; bat(i >= n - k); chayHen(); truoc?.(i);
        const a = q; q = [];
        for (const f of a) try { f(t); } catch (e) { lois.push('KHUNG ' + (e.stack ?? e)); }
        await nghi();
      }
      bat(false);
    },
    /** Chờ tới khi f() đúng, tối đa n khung. */
    async toi(f, n = 900, o = {}) { for (let i = 0; i < n; i += 3) { if (f()) return true; await m.chay(3, o); if (dangTai) await nghi(4); } return !!f(); },
    /** Chờ tệp đang nạp thật (đồng hồ thật). */
    async tai(ms = 400) { for (let i = 0; i < ms / 20; i++) { await nghi(20); await m.chay(1); } },
    nut: (ten, cha = doc) => [...cha.querySelectorAll('button')].find((b) => (typeof ten === 'string' ? b.textContent.includes(ten) || b.getAttribute('aria-label')?.includes(ten) : ten.test(b.textContent))),
    bam(ten, cha) { if (!ten) return false; const b = typeof ten === 'object' && ten.click ? ten : m.nut(ten, cha); if (!b || b.disabled) return false; b.click(); return true; },
    chu: (chon) => doc.querySelector(chon)?.textContent ?? '',
    re(loai, x, y, id = 1) { const e = new win.Event(loai, { bubbles: true }); Object.assign(e, { clientX: x, clientY: y, pointerId: id }); chinh.dispatchEvent(e); },
    doiCo(a, b) { W = a; H = b; if (ve) gl.getExtension('STACKGL_resize_drawingbuffer')?.resize(a * dpr, b * dpr); soCo.forEach((f) => f([])); },
    phim(k, xuong) { win.dispatchEvent(new win.KeyboardEvent(xuong ? 'keydown' : 'keyup', { key: k })); },
    roi() { win.dispatchEvent(new win.Event('pagehide')); },
    kho: () => Object.fromEntries(nho),
    luu: () => JSON.parse(nho.get('anni6m.tien-trinh') ?? 'null'),
    chup(tep, o) { const pw = gl.drawingBufferWidth, ph = gl.drawingBufferHeight, b = new Uint8Array(pw * ph * 4); gl.readPixels(0, 0, pw, ph, gl.RGBA, gl.UNSIGNED_BYTE, b); const c = createCanvas(pw, ph), im = c.getContext('2d').createImageData(pw, ph); for (let y = 0; y < ph; y++) im.data.set(b.subarray((ph - 1 - y) * pw * 4, (ph - y) * pw * 4), y * pw * 4); for (let i = 3; i < im.data.length; i += 4) im.data[i] = 255; c.getContext('2d').putImageData(im, 0, 0); if (tep) fs.writeFileSync(tep, c.toBuffer('image/png')); return c; },
    taiLai,
  };
  return m;
}
/** Ghép các khung đã chụp thành một tấm, mỗi ô có chữ. */
export function ghep(ds, cot, tep, ti = 1) {
  const w = Math.round(ds[0].c.width * ti), h = Math.round(ds[0].c.height * ti), hang = Math.ceil(ds.length / cot), c = createCanvas(w * cot, (h + 16) * hang), g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.font = '12px sans-serif'; g.fillStyle = '#222';
  ds.forEach((d, i) => { const x = (i % cot) * w, y = ((i / cot) | 0) * (h + 16); g.drawImage(d.c, x, y + 16, w, h); g.fillText(d.ten, x + 3, y + 12, w - 6); });
  fs.writeFileSync(tep, c.toBuffer('image/jpeg', 88));
}
