// In nội dung khay trang trí ra chữ, không cần trình duyệt:  node tools/thu/xem-khay.mjs "the=phong&phan=den"   (cùng tham số với ?kiem-khay=trang-tri)
import { JSDOM } from 'jsdom';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), G = globalThis;
const { createServer } = await import(createRequire(GOC + '/package.json').resolve('vite').replace(/index\.cjs$/, 'dist/node/index.js'));
const v = await createServer({ root: GOC, server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
const { createCanvas } = await import('@napi-rs/canvas');
let hong = 0;
for (const q of process.argv.slice(2).length ? process.argv.slice(2) : ['', 'the=phong&phan=op', 'the=phong&phan=den', 'the=noi-that', 'the=do-nho&phan=tham', 'the=bo', 'san&the=ngoai&phan=kieu-nha', 'san&the=ngoai&phan=rao', 'mon=giuong', 'mon=khung-anh']) {
  const w = new JSDOM('<main id="khung"></main>', { url: 'https://nha.test/the-gioi.html?kiem-khay=trang-tri&' + q }).window;
  for (const k of ['window', 'document', 'location', 'HTMLElement', 'Element', 'Node']) G[k] = k === 'window' ? w : w[k];
  G.requestAnimationFrame = (f) => setTimeout(f, 0);
  w.HTMLCanvasElement.prototype.getContext = function () { return createCanvas(this.width || 1, this.height || 1).getContext('2d'); };
  w.Element.prototype.scrollIntoView = () => {};
  const { kiemKhay } = await v.ssrLoadModule('/src/ba-chieu/kiem-mat.ts');
  await kiemKhay(w.document.getElementById('khung')); await new Promise((r) => setTimeout(r, 20));
  const k = w.document.querySelector('.khay3'); if (!k) hong++;
  console.log(`\n[${q || 'mặc định'}] ${k?.querySelector('.ten-tay').textContent}`);
  for (const e of k?.querySelectorAll('.tab, .tt-nhom, .day, .tt-goi, .hang-mau, .hang-nut') ?? []) if (!e.closest('.tt-nhom .day, .tt-goi .hang-mau')) console.log('  ' + e.className.padEnd(14), [...e.querySelectorAll('button, .tt-nhan, .loi-nho')].map((b) => (b.matches('[aria-selected=true],[aria-pressed=true]') ? '*' : '') + (b.textContent || b.getAttribute('aria-label'))).join(' | '));
}
await v.close(); process.exit(hong ? 1 : 0);
