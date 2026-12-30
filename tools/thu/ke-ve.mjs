// Kê từng lượt vẽ trong một khung hình, gom theo nhánh cảnh: node tools/thu/ke-ve.mjs <thư mục bản dựng> "query" [số khung] [số dòng]
// Dùng máy vẽ rỗng nên nhanh; VE=chinh|bong chỉ kê một loại. LUU=tệp bản lưu. CHI=1: kê từng lưới, không gom.
import fs from 'fs';
import { moGame } from './may-gia.mjs';
const [, , dist, q = '', kh = '260', dong = '60'] = process.argv;
const m = await moGame({ dist, query: 'thu&cam&' + q, kho: process.env.LUU ? { 'anni6m.tien-trinh': fs.readFileSync(process.env.LUU, 'utf8') } : {} }); await m.toi(() => m.thu(), 1500); const t = m.thu();
await m.chay(+kh);
let ds = [];
const tg = (o, g) => { const n = g.index ? g.index.count : g.getAttribute('position')?.count ?? 0, r = g.drawRange; return (Math.min(n, r.count) / 3) * (o.isInstancedMesh ? o.count : 1); };
const ten = (o) => { const r = []; for (let p = o; p && p !== t.canh; p = p.parent) r.unshift(p.name || (p.userData.i !== undefined ? 'mon' + p.userData.i : p.type[0].toLowerCase())); return r.join('/'); };
const mon = new Map(t.tt().nha3.mon.map((x) => [x.i, x.id]));
t.canh.traverse((o) => { if (!o.isMesh && !o.isSprite && !o.isPoints && !o.isLine) return; const a = o.onBeforeRender, b = o.onBeforeShadow; o.onBeforeRender = function (...x) { ds.push(['chinh', o, x[3], x[4]]); return a.apply(this, x); }; o.onBeforeShadow = function (...x) { ds.push(['bong', o, x[4], x[5]]); return b.apply(this, x); }; });
await m.chay(1);
const kep = (o) => { let p = o, k = null; while (p && p !== t.canh) { if (p.userData.i !== undefined) k = p; p = p.parent; } return k; };
const gom = new Map(), tong = { chinh: [0, 0], bong: [0, 0] };
for (const [l, o, g, vl] of ds) { const n = tg(o, g), x = kep(o); tong[l][0]++; tong[l][1] += n; if (process.env.VE && process.env.VE !== l) continue; const k = l + ' ' + (x && !process.env.CHI ? 'ĐỒ ' + (mon.get(x.userData.i) ?? x.userData.i) + ' ' + x.userData.phong : ten(o) + (process.env.CHI ? ` [${vl?.name || vl?.type}${o.isInstancedMesh ? ' ×' + o.count : ''}${vl?.transparent ? ' trong' : ''}] ${vl?.uuid.slice(0, 4)}` : '')); const c = gom.get(k) ?? [0, 0]; c[0]++; c[1] += n; gom.set(k, c); }
console.log(q, 'chính', tong.chinh[0], (tong.chinh[1] / 1e3) | 0, 'bóng', tong.bong[0], (tong.bong[1] / 1e3) | 0, 'cộng', tong.chinh[0] + tong.bong[0], ((tong.chinh[1] + tong.bong[1]) / 1e3) | 0);
for (const [k, c] of [...gom].sort((a, b) => b[1][0] - a[1][0] || b[1][1] - a[1][1]).slice(0, +dong)) console.log(String(c[0]).padStart(5), String((c[1] / 1e3).toFixed(1)).padStart(7), k);
process.exit(0);
