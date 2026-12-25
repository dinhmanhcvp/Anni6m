// Vẽ toàn bộ hình tạm (SVG) vào public/hinh. Chạy: npm run ve-hinh
// Khi có hình thật, chỉ cần bỏ file cùng tên đuôi .png hoặc .webp vào public/hinh, game tự ưu tiên file đó.
import { mkdirSync, writeFileSync } from 'node:fs';
import { doDac } from './ve-do-dac.mjs';
import { nguoi, mat, mieng, trangDiem, toc, trangPhuc } from './ve-nguoi.mjs';
import { tuong, san, cuaSo, nha, vuon, hoaVuon } from './ve-canh.mjs';

const goc = new URL('../public/hinh/', import.meta.url);
let dem = 0;
function ghi(ten, w, h, ruot) {
  if (!ruot) return;
  const thuMuc = ten.split('_')[0];
  mkdirSync(new URL(thuMuc + '/', goc), { recursive: true });
  const gon = ruot.replace(/(\d+\.\d{2})\d+/g, '$1').replace(/ +\/>/g, '/>');
  writeFileSync(new URL(`${thuMuc}/${ten}.svg`, goc), `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${gon}</svg>\n`);
  dem++;
}
for (const [id, [w, h, mau, net]] of Object.entries(doDac)) { ghi(`do_${id}_mau`, w, h, mau); ghi(`do_${id}_net`, w, h, net); }
for (const [id, [mau, net]] of Object.entries(nguoi)) { ghi(`nguoi_${id}_mau`, 600, 1200, mau); ghi(`nguoi_${id}_net`, 600, 1200, net); }
for (const [id, net] of Object.entries(mat)) ghi(`mat_${id}_net`, 600, 1200, net);
for (const [id, [mau, net]] of Object.entries(mieng)) { ghi(`mieng_${id}_mau`, 600, 1200, mau); ghi(`mieng_${id}_net`, 600, 1200, net); }
for (const [id, mau] of Object.entries(trangDiem)) ghi(`trang-diem_${id}_mau`, 600, 1200, mau);
for (const [id, [sm, sn, tm, tn]] of Object.entries(toc)) { ghi(`toc_${id}_sau_mau`, 600, 1200, sm); ghi(`toc_${id}_sau_net`, 600, 1200, sn); ghi(`toc_${id}_truoc_mau`, 600, 1200, tm); ghi(`toc_${id}_truoc_net`, 600, 1200, tn); }
for (const [id, [mau, net]] of Object.entries(trangPhuc)) { ghi(`${id}_mau`, 600, 1200, mau); ghi(`${id}_net`, 600, 1200, net); }
for (const [id, [mau, net]] of Object.entries(tuong)) { ghi(`tuong_${id}_mau`, 256, 256, mau); ghi(`tuong_${id}_net`, 256, 256, net); }
for (const [id, [mau, net]] of Object.entries(san)) { ghi(`san_${id}_mau`, 256, 256, mau); ghi(`san_${id}_net`, 256, 256, net); }
for (const [id, net] of Object.entries(cuaSo)) ghi(`canh_${id}_net`, 700, 700, net);
for (const [id, [w, h, mau, net]] of Object.entries(nha)) { ghi(`nha_${id}_mau`, w, h, mau); ghi(`nha_${id}_net`, w, h, net); }
for (const [id, [w, h, mau, net]] of Object.entries(vuon)) { ghi(`vuon_${id}_mau`, w, h, mau); ghi(`vuon_${id}_net`, w, h, net); }
for (const [id, [mau, duoi, tren]] of Object.entries(hoaVuon)) { ghi(`hoa_${id}_duoi`, 200, 300, duoi); ghi(`hoa_${id}_mau`, 200, 300, mau); ghi(`hoa_${id}_net`, 200, 300, tren); }
console.log(`Đã vẽ ${dem} file hình tạm.`);
