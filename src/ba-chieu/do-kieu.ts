// Các dáng thêm nặn bằng mã cho phòng khách: sofa, bàn trà, thảm, kệ sách. Khoá là mã món và số dáng.
import * as T from 'three';
import { goi, matCong, ngau, tron, type Khoi, type V3 } from './khoi';
import { canhLa, chauHoa, hoaHong, hoaNho, sach, sachMau, type Nan } from './do';

const VANG = '#e6b45c', nua = Math.PI / 2, MAY = '#cf9a5e', MAY_DAM = '#a8733f'; void goi;
const vongTron = (r: number, y: number, n = 24, co = 1): V3[] => Array.from({ length: n }, (_, i): V3 => { const a = i / n * Math.PI * 2; return [Math.cos(a) * r, y, Math.sin(a) * r * co]; });
/** Gối vuông có hoa ở giữa. */
const goiHoa = (k: Khoi, at: V3, xoay: V3, mau: string, hoa: string, w = .4) => k.nhom({ at, xoay }, () => { k.goi(w, .15, w * .92, { xoay: [nua, 0, 0], mau, vl: 'vai', phong: .68 }); hoaHong(k, .045, hoa, { at: [0, .01, .084], xoay: [nua, 0, 0] }); });

export const nan3: Record<string, Nan> = {
  // sofa lưng vỏ sò, chân đồng
  'sofa-nhung#1': (k, m) => {
    const s = tron(m, '#fff', .12); for (const x of [-.68, .68]) for (const z of [-.2, .28]) { k.ong([[x, .16, z], [x * 1.06, 0, z * 1.1]], (t) => .02 - .008 * t, { mau: VANG, vl: 'kim', seg: 10, doan: 2 }); k.cau(.014, { at: [x * 1.06, .012, z * 1.1], mau: VANG, vl: 'kim', seg: 8 }); }
    k.tien([[0, .15], [.93, .15], [.95, .165], [.95, .185], [.93, .2], [0, .2]], { mau: VANG, vl: 'kim', seg: 56, co: [1, 1, .47], at: [0, 0, .03] });
    // thân dưới xếp múi
    k.them(matCong((u, v) => { const a = -u * Math.PI * 2, r = .94 * (1 + .016 * Math.abs(Math.cos(a * 15)) * Math.sin(v * Math.PI)), b = 1 - Math.pow(Math.abs(v * 2 - 1), 6) * .03; return [Math.cos(a) * r * b, .2 + v * .19, Math.sin(a) * r * b * .47 + .03]; }, 180, 8, true), { mau: m, vl: 'vai', toi: .2 });
    k.tien([[.0, .52], [.6, .518], [.84, .505], [.925, .47], [.945, .43], [.93, .392], [0, .385]].reverse() as [number, number][], { mau: s, vl: 'vai', seg: 56, co: [1, 1, .47], at: [0, 0, .035] }); k.ong(vongTron(.94, .392, 36, .47).map(([x, y, z]): V3 => [x, y, z + .035]), .009, { mau: tron(m, '#fff', .32), vl: 'vai', kin: true, doan: 90, seg: 6 });
    // lưng: mười một múi toả từ giữa như vỏ sò
    const n = 11; for (let i = 0; i < n; i++) { const t = (i / (n - 1) - .5) * 2, a = t * 1.18, x = Math.sin(a), z = -.3 + .3 * Math.pow(Math.abs(t), 2.4), cao = .64 * Math.cos(a * .62), y0 = .36; k.ong([[x * .62, y0, z + .05], [x * .8, y0 + cao * .5, z - .02], [x * .99, y0 + cao * .96, z - .09]], (q) => .062 + .062 * Math.sin(Math.min(1, q * 1.06) * nua), { mau: i % 2 ? m : tron(m, '#fff', .05), vl: 'vai', seg: 14, doan: 12, dep: .92, sang: .08 }); }
    k.cau(.055, { at: [0, .5, -.13], mau: tron(m, '#fff', .25), vl: 'vai', seg: 14 });
    goiHoa(k, [-.56, .66, .02], [-.32, .5, .08], '#fdeedb', '#e58a8f', .36); goiHoa(k, [.56, .66, .02], [-.32, -.5, -.08], tron(m, '#fff', .55), '#fff3ea', .36);
  },
  // sofa khung mây, nệm rời
  'sofa-nhung#2': (k, m) => {
    const W = 1.94, D = .8; const g = (ds: V3[], r = .026, mau = MAY, doan?: number) => k.ong(ds, r, { mau, vl: 'go', seg: 10, ...(doan ? { doan } : {}) });
    for (const s of [-1, 1]) { const x = s * (W / 2 - .03); g([[x, 0, D / 2 - .06], [x, .34, D / 2 - .05], [x, .58, D / 2 - .1], [x, .64, D / 2 - .26], [x, .66, -.1], [x, .8, -D / 2 + .08], [x * .985, .5, -D / 2 + .03], [x, 0, -D / 2 + .03]], .03, MAY, 40); g([[x, .26, D / 2 - .06], [x, .26, -D / 2 + .04]], .02, MAY_DAM); for (let i = 0; i < 5; i++) { const z = D / 2 - .15 - i * .12; k.ong([[x, .27, z], [x, .64, z - .02]], .009, { mau: MAY, vl: 'go', seg: 6, doan: 2 }); } for (const y of [.34, .56]) k.tien([[.034, 0], [.036, .03], [.034, .06]], { at: [x, y - .03, D / 2 - .06], mau: MAY_DAM, vl: 'may', hoaVan: .3, seg: 12 }); }
    k.hop(W - .08, .05, D - .1, { at: [0, .25, 0], mau: MAY_DAM, vl: 'may', bo: .015, hoaVan: .5 }); g([[-W / 2 + .03, .235, D / 2 - .05], [0, .235, D / 2 - .03], [W / 2 - .03, .235, D / 2 - .05]], .026);
    // tựa lưng đan, viền vòm
    { const s = new T.Shape(); s.moveTo(-W / 2 + .05, 0); s.lineTo(W / 2 - .05, 0); s.lineTo(W / 2 - .05, .36); s.bezierCurveTo(W * .36, .5, W * .2, .56, 0, .57); s.bezierCurveTo(-W * .2, .56, -W * .36, .5, -W / 2 + .05, .36); s.closePath(); k.tam(s, .022, { at: [0, .4, -D / 2 + .02], xoay: [-.1, 0, 0], mau: '#dcae74', vl: 'may', hoaVan: .42 }); }
    g([[-W / 2 + .04, .78, -D / 2 + .02], [-W * .3, .92, -D / 2 - .01], [0, .97, -D / 2 - .02], [W * .3, .92, -D / 2 - .01], [W / 2 - .04, .78, -D / 2 + .02]], .03, MAY, 30);
    for (const s of [-1, 1]) { k.goi(.92, .2, .7, { at: [s * .45, .4, .03], mau: '#fff3e2', vl: 'vai', phong: .34, bo: 5 }); k.ong([[s * .03, .41, .375], [s * .45, .415, .388], [s * .87, .41, .375]], .008, { mau: m, seg: 6 }); k.nhom({ at: [s * .45, .7, -.24], xoay: [-.24, 0, 0] }, () => k.goi(.86, .2, .46, { xoay: [nua, 0, 0], mau: '#fff3e2', vl: 'vai', phong: .45, bo: 4 })); }
    goiHoa(k, [-.68, .68, .0], [-.3, .35, .1], m, '#fff3ea'); goiHoa(k, [.66, .67, .0], [-.3, -.35, -.1], tron(m, '#fff', .5), '#e58a8f', .36); k.nhom({ at: [.3, .64, .02], xoay: [-.3, -.12, .06] }, () => k.goi(.34, .13, .3, { xoay: [nua, 0, 0], mau: tron(m, '#5b3a2c', .16), vl: 'len', phong: .7 }));
  },
  // bàn trống mây
  'ban-tra#1': (k, m) => {
    k.tien([[0, .02], [.3, .02], [.33, .03], [.3, .22], [.33, .41], [.3, .425], [0, .425]], { mau: '#d9a469', vl: 'may', seg: 40, hoaVan: .36 }); for (const [y, r] of [[.022, .335], [.225, .307], [.415, .335]] as const) k.ong(vongTron(r, y, 18), .017, { mau: MAY, vl: 'go', kin: true, doan: 60, seg: 8 });
    for (let i = 0; i < 14; i++) { const a = i / 14 * nua * 4; k.ong([[Math.cos(a) * .335, .03, Math.sin(a) * .335], [Math.cos(a) * .31, .22, Math.sin(a) * .31], [Math.cos(a) * .335, .41, Math.sin(a) * .335]], .009, { mau: MAY_DAM, vl: 'go', seg: 6, doan: 6 }); }
    k.tien([[0, .43], [.41, .43], [.43, .438], [.436, .454], [.43, .472], [.41, .478], [0, .478]], { mau: m, vl: 'go', seg: 48 }); k.ong(vongTron(.31, .479, 20), .0035, { mau: tron(m, '#5b3a2c', .25), kin: true, doan: 60, seg: 5 });
  },
  // bàn mặt đá, chân đồng uốn cánh hoa
  'ban-tra#2': (k, m) => {
    const v: V3[] = []; for (let i = 0; i < 80; i++) { const a = i / 80 * nua * 4, r = .435 + .018 * Math.abs(Math.cos(a * 5)); v.push([Math.cos(a) * r, 0, Math.sin(a) * r]); } const s = new T.Shape(v.map(([x, , z]) => new T.Vector2(x, z))); k.tam(s, .034, { at: [0, .478, 0], xoay: [nua, 0, 0], mau: tron('#fffaf3', m, .4), vl: 'bong', vat: .008, cong: 1 });
    k.ong(v.filter((_, i) => i % 2 === 0).map(([x, , z]): V3 => [x * 1.01, .459, z * 1.01]), .0085, { mau: VANG, vl: 'kim', kin: true, doan: 120, seg: 6 }); { const r = ngau(17); for (let i = 0; i < 5; i++) { const a = r() * 6.28, b = a + .5 + r() * .9; k.ong([[Math.cos(a) * .4, .4785, Math.sin(a) * .4], [Math.cos(a + .2) * .16, .4785, Math.sin(b) * .18], [Math.cos(b + 1.6) * .38, .4785, Math.sin(b + 1.6) * .38]], .0022, { mau: tron('#d8c6bd', m, .25), vl: 'bong', seg: 4, doan: 18 }); } }
    for (let i = 0; i < 5; i++) { const a = i / 5 * nua * 4 + .3, d = .24; const p = (r: number, y: number, q: number): V3 => [Math.cos(a + q) * r, y, Math.sin(a + q) * r]; k.ong([p(.1, .445, 0), p(.34, .33, d), p(.33, .12, d * .8), p(.25, .012, 0), p(.33, .12, -d * .8), p(.34, .33, -d), p(.1, .445, 0)], .0085, { mau: VANG, vl: 'kim', seg: 7, doan: 44 }); } k.ong(vongTron(.25, .012, 20), .01, { mau: VANG, vl: 'kim', kin: true, doan: 48, seg: 7 }); k.ong(vongTron(.12, .444, 16), .01, { mau: VANG, vl: 'kim', kin: true, doan: 36, seg: 7 });
  },
  // thảm lông hình bông hoa
  'tham-det#1': (k, m) => {
    const R = (a: number) => 1 - .15 * Math.pow(1 - Math.abs(Math.cos(a * 4)), 1.6), sac = [m, tron(m, '#fff', .38), '#fff3e4', '#f3d08a'], ban = [1.34, 1.06, .8, .3];
    ban.forEach((r, i) => k.them(matCong((u, v) => { const a = u * nua * 4, q = i === 3 ? 1 : R(a), t = Math.min(1, v * 1.02), y = .012 + i * .0055 + .012 * Math.sqrt(Math.max(0, 1 - Math.pow(t, 10))) * (.92 + .08 * Math.sin(u * 190 + v * 60)); return [Math.cos(a) * r * q * t, v === 1 ? .002 : y, Math.sin(a) * r * q * t]; }, 128, 12, true), { mau: sac[i], vl: 'len', hoaVan: .55 }));
    for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * nua * 4; k.ong([[Math.cos(a) * .34, .046, Math.sin(a) * .34], [Math.cos(a) * .62, .046, Math.sin(a) * .62]], .007, { mau: tron(m, '#fff', .3), seg: 5, doan: 3 }); }
  },
  // thảm chữ nhật ô vuông, tua hai đầu
  'tham-det#2': (k, m) => {
    const W = 2.6, D = 1.76, nx = 13, nz = 9, o = W / nx, q = D / nz; k.hop(W + .05, .014, D + .05, { at: [0, .009, 0], mau: m, vl: 'vai', bo: .006 });
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const c = i % 2 + j % 2; const g = new T.PlaneGeometry(o * .985, q * .985); k.them(g, { at: [-W / 2 + (i + .5) * o, .0172, -D / 2 + (j + .5) * q], xoay: [-nua, 0, 0], mau: c === 0 ? '#fff4e4' : c === 1 ? tron(m, '#fff4e4', .5) : m, vl: 'len', hoaVan: .5 }); if (c === 0) hoaNho(k, .034, i % 4 ? '#f1b9b0' : '#f2cf8b', { at: [-W / 2 + (i + .5) * o, .021, -D / 2 + (j + .5) * q] }); }
    const r = ngau(8); for (const s of [-1, 1]) for (let i = 0; i < 44; i++) { const z = -D / 2 + (i + .5) * D / 44; k.ong([[s * (W / 2 + .02), .012, z], [s * (W / 2 + .11), .007, z + (r() - .5) * .03]], .0075, { mau: '#fbeedd', seg: 4, doan: 1 }); }
  },
  // kệ vòm khung đồng, tầng gỗ sơn
  'ke-sach#1': (k, m) => {
    const W = .92, D = .3, H = 1.98, r = W / 2 - .02, vom = (z: number): V3[] => { const ds: V3[] = [[-r, 0, z], [-r, .7, z], [-r, H - r * .8, z]]; for (let i = 1; i < 12; i++) { const a = Math.PI - i / 12 * Math.PI; ds.push([Math.cos(a) * r, H - r * .8 + Math.sin(a) * r * .8, z]); } ds.push([r, H - r * .8, z], [r, .7, z], [r, 0, z]); return ds; };
    for (const z of [-D / 2 + .02, D / 2 - .02]) { k.ong(vom(z), .013, { mau: VANG, vl: 'kim', seg: 8, doan: 70 }); for (const s of [-1, 1]) k.cau(.02, { at: [s * r, .012, z], mau: VANG, vl: 'kim', seg: 10 }); } for (const [x, y] of [[-r, H - r * .8], [r, H - r * .8], [0, H]] as const) k.ong([[x, y, -D / 2 + .02], [x, y, D / 2 - .02]], .009, { mau: VANG, vl: 'kim', seg: 6, doan: 1 });
    // hoa đồng trong vòm
    k.nhom({ at: [0, H - .17, -D / 2 + .03], xoay: [nua, 0, 0] }, () => hoaNho(k, .07, '#f0c777', { n: 6, nhuy: '#fff3d8' })); for (const s of [-1, 1]) canhLa(k, [[s * .07, H - .17, -D / 2 + .03], [s * .2, H - .2, -D / 2 + .03], [s * .3, H - .3, -D / 2 + .03]], '#a9b98c', 7, .06);
    const rr = ngau(23), tang = [.1, .5, .9, 1.3]; tang.forEach((y, t) => { k.hop(W - .05, .028, D - .03, { at: [0, y - .014, 0], mau: m, vl: 'go', bo: .01 }); k.ong([[-W / 2 + .03, y - .014, D / 2 - .012], [W / 2 - .03, y - .014, D / 2 - .012]], .006, { mau: VANG, vl: 'kim', seg: 6, doan: 1 }); let x = t % 2 ? -.02 : -W / 2 + .06; const het = t % 2 ? W / 2 - .06 : .1; if (t < 3) while (x < het) { const w = .026 + rr() * .028, h = .2 + rr() * .11; if (x + w > het) break; sach(k, w, h, .18 + rr() * .04, sachMau[Math.floor(rr() * 8)], { at: [x + w / 2, y, .01] }); x += w + .002; } });
    k.nhom({ at: [.27, .1, .02] }, () => { k.tien([[0, 0], [.1, 0], [.12, .02], [.13, .16], [.115, .17], [.1, .05], [0, .04]], { mau: '#d9a469', vl: 'may', seg: 24, hoaVan: .3 }); for (const [x, z, c] of [[-.04, .02, '#e9a9a4'], [.045, .03, '#fff0e0'], [0, -.04, '#a9c3b4']] as const) k.cau(.052, { at: [x, .16, z], mau: c, vl: 'len', seg: 14 }); });
    k.nhom({ at: [-.26, .5, .02] }, () => { chauHoa(k, .07, .11, '#fff3e0', '#c8566a'); for (let i = 0; i < 6; i++) { const a = i * 1.05; canhLa(k, [[0, .1, 0], [Math.cos(a) * .07, .17, Math.sin(a) * .06 + .02], [Math.cos(a) * .12, .1 - i % 3 * .05, Math.sin(a) * .06 + .1]], '#7ba36c', 7, .05); } });
    k.nhom({ at: [.26, .9, .02] }, () => { k.tien([[0, 0], [.05, 0], [.07, .04], [.065, .1], [.03, .15], [.035, .18], [.03, .18], [0, .1]], { mau: '#f3c3bd', vl: 'bong', seg: 22 }); for (let i = 0; i < 6; i++) { const a = i * 1.1, q = i ? .06 : 0; k.ong([[0, .16, 0], [Math.cos(a) * q, .27 - q * .4, Math.sin(a) * q]], .003, { mau: '#6f9160', seg: 5, doan: 2 }); hoaHong(k, .032, ['#fff0e2', '#e58a8f', '#f6c9bd'][i % 3], { at: [Math.cos(a) * q, .275 - q * .4, Math.sin(a) * q], xoay: [Math.sin(a) * .7 * (q ? 1 : 0), 0, -Math.cos(a) * .7 * (q ? 1 : 0)] }); } });
    k.nhom({ at: [-.2, 1.3, .01] }, () => { for (const [y, w, c] of [[.02, .24, '#a9bfd3'], [.055, .21, '#f1c6bd'], [.088, .19, '#fbe6c8']] as const) k.hop(w, .033, .16, { at: [0, y, 0], xoay: [0, y * 3, 0], mau: c, vl: 'vai', bo: .006 }); k.tien([[0, 0], [.03, 0], [.034, .05], [.03, .055], [0, .05]], { at: [0, .105, 0], mau: '#fff6ea', vl: 'bong', seg: 18 }); k.cau(.012, { at: [0, .172, 0], mau: '#ffd27a', vl: 'den', co: [.7, 1.4, .7], seg: 8 }); }); k.nhom({ at: [.2, 1.3, .02], xoay: [0, -.2, 0] }, () => { k.hop(.17, .21, .018, { at: [0, .11, 0], xoay: [-.12, 0, 0], mau: VANG, vl: 'kim', bo: .008 }); k.hop(.135, .175, .012, { at: [0, .111, .008], xoay: [-.12, 0, 0], mau: '#fff6e8', bo: .002 }); k.nhom({ at: [0, .11, .018], xoay: [nua - .12, 0, 0] }, () => hoaNho(k, .045, '#e58a8f')); });
  },
};
