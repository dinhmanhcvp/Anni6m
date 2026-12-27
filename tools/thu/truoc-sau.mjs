// Ghép ảnh trước (hàng trên) và sau (hàng dưới): node truoc-sau.mjs ra.jpg cu1.png cu2.png … -- moi1.png moi2.png …
import { createCanvas, loadImage } from '@napi-rs/canvas'; import fs from 'fs';
const [, , ra, ...f] = process.argv, g = f.indexOf('--'), hang = [f.slice(0, g), f.slice(g + 1)], im = await Promise.all(hang.map((h) => Promise.all(h.map((x) => loadImage(x)))));
const W = im[0][0].width, H = im[0][0].height, n = im[0].length, c = createCanvas(n * (W + 8) - 8, 2 * H + 8), v = c.getContext('2d'); v.fillStyle = '#fff'; v.fillRect(0, 0, c.width, c.height);
im.forEach((h, j) => { h.forEach((a, i) => v.drawImage(a, i * (W + 8), j * (H + 8))); v.fillStyle = 'rgba(255,250,242,.92)'; v.beginPath(); v.roundRect(14, j * (H + 8) + 14, 118, 46, 23); v.fill(); v.fillStyle = '#8a4a52'; v.font = '26px "DejaVu Sans"'; v.textAlign = 'center'; v.fillText(j ? 'Sau' : 'Trước', 73, j * (H + 8) + 46); });
fs.writeFileSync(ra, c.toBuffer('image/jpeg', 86));
