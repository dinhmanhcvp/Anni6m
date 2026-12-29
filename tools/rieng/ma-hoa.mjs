// Mã hoá nội dung riêng thành public/rieng/goi.json.
//   node tools/rieng/ma-hoa.mjs [thư mục, mặc định rieng-tu]
// Trong thư mục: noi-dung.json (xem noi-dung.mau.json cạnh file này) và ảnh. Trường "anh" ghi tên file ảnh.
// Câu mật khẩu lấy từ biến CAU, hoặc gõ khi được hỏi. Thư mục rieng-tu nằm trong .gitignore, đừng đưa lên repo.
import fs from 'node:fs'; import path from 'node:path'; import readline from 'node:readline/promises'; import { webcrypto as c } from 'node:crypto';
const dir = process.argv[2] ?? 'rieng-tu', f = path.join(dir, 'noi-dung.json'); if (!fs.existsSync(f)) { console.error('Chưa có', f); process.exit(1); }
const nd = JSON.parse(fs.readFileSync(f, 'utf8')); let cau = process.env.CAU; if (!cau) { const r = readline.createInterface({ input: process.stdin, output: process.stdout }); cau = await r.question('Câu mật khẩu: '); r.close(); }
const chuan = (s) => s.normalize('NFC').toLowerCase().replace(/\s+/g, ''); if (chuan(cau).length < 6) { console.error('Câu mật khẩu ngắn quá, ít nhất 6 chữ.'); process.exit(1); }
const kieu = { '.jpg': 'jpeg', '.jpeg': 'jpeg', '.png': 'png', '.webp': 'webp' };
for (const k of nd.kyNiem ?? []) if (k.anh && !k.anh.startsWith('data:')) { const t = path.join(dir, k.anh), m = kieu[path.extname(t).toLowerCase()]; if (!m) { console.error('Ảnh phải là jpg, png hoặc webp:', k.anh); process.exit(1); } const b = fs.readFileSync(t); if (b.length > 6e5) console.warn(k.anh, 'nặng', (b.length / 1e6).toFixed(1), 'MB, nên thu nhỏ còn khoảng 1200 điểm ảnh'); k.anh = `data:image/${m};base64,${b.toString('base64')}`; }
const goiY = nd.goiY ?? ''; delete nd.goiY; const muoi = c.getRandomValues(new Uint8Array(16)), iv = c.getRandomValues(new Uint8Array(12)), lap = 310000, b64 = (a) => Buffer.from(a).toString('base64');
const goc = await c.subtle.importKey('raw', new TextEncoder().encode(chuan(cau)), 'PBKDF2', false, ['deriveKey']), khoa = await c.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: muoi, iterations: lap }, goc, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const du = await c.subtle.encrypt({ name: 'AES-GCM', iv }, khoa, new TextEncoder().encode(JSON.stringify(nd))); const ra = process.env.RA ?? 'public/rieng/goi.json'; fs.mkdirSync(path.dirname(ra), { recursive: true });
fs.writeFileSync(ra, JSON.stringify({ v: 1, goiY, lap, muoi: b64(muoi), iv: b64(iv), du: b64(du) })); console.log('Đã ghi', ra, (fs.statSync(ra).size / 1024 | 0) + ' KB. Câu gợi ý hiện công khai:', goiY || '(không có)');
