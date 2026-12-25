import { readdirSync, statSync } from 'node:fs';
import { join, relative, extname } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

// Quét public/hinh rồi đưa cho game danh sách "tên hình -> file".
// Cùng một tên thì ưu tiên webp, png, rồi mới tới hình tạm svg,
// nên thay hình thật chỉ là bỏ file vào thư mục, không sửa mã.
const UU_TIEN = ['.webp', '.png', '.jpg', '.svg'];
function quetHinh(): Plugin {
  const goc = join(__dirname, 'public', 'hinh');
  const id = 'virtual:hinh';
  const quet = () => {
    const ds: Record<string, string> = {};
    const di = (d: string) => {
      for (const f of readdirSync(d)) {
        const p = join(d, f);
        if (statSync(p).isDirectory()) { di(p); continue; }
        const duoi = extname(f).toLowerCase();
        if (!UU_TIEN.includes(duoi)) continue;
        const ten = f.slice(0, -duoi.length);
        const cu = ds[ten];
        if (!cu || UU_TIEN.indexOf(duoi) < UU_TIEN.indexOf(extname(cu).toLowerCase()))
          ds[ten] = 'hinh/' + relative(goc, p).replaceAll('\\', '/');
      }
    };
    di(goc);
    return ds;
  };
  return {
    name: 'quet-hinh',
    resolveId: (s) => (s === id ? '\0' + id : undefined),
    load: (s) => (s === '\0' + id ? `export default ${JSON.stringify(quet())}` : undefined),
    configureServer(sv) {
      const tai = (p: string) => {
        if (!p.startsWith(goc)) return;
        const m = sv.moduleGraph.getModuleById('\0' + id);
        if (m) sv.moduleGraph.invalidateModule(m);
        sv.ws.send({ type: 'full-reload' });
      };
      sv.watcher.on('add', tai).on('unlink', tai);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [quetHinh()],
  build: { target: 'es2020', assetsInlineLimit: 0, chunkSizeWarningLimit: 900, rollupOptions: { input: { index: join(__dirname, 'index.html'), theGioi: join(__dirname, 'the-gioi.html') } } },
});
