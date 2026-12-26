// Chạy một lần: chép phông chữ (giấy phép OFL) và vẽ biểu tượng cho bản web riêng.
// node chuan-bi.mjs <thư mục gói @fontsource/be-vietnam-pro>
import { readFileSync, writeFileSync, copyFileSync, mkdirSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
const G = process.argv[2], W = new URL('docs/', import.meta.url).pathname; mkdirSync(W + 'chu', { recursive: true });
let css = '';
for (const w of [400, 500, 600, 700]) for (const b of ['latin-ext', 'vietnamese', 'latin']) {
  copyFileSync(`${G}/files/be-vietnam-pro-${b}-${w}-normal.woff2`, `${W}chu/${b}-${w}.woff2`);
  const r = /unicode-range: ([^;]+);/.exec(readFileSync(`${G}/${b}-${w}.css`, 'utf8'))[1];
  css += `@font-face{font-family:"Be Vietnam Pro";font-weight:${w};font-display:swap;src:url(chu/${b}-${w}.woff2) format("woff2");unicode-range:${r}}\n`;
}
writeFileSync(new URL('src/chu.css', import.meta.url), css); copyFileSync(G + '/LICENSE', W + 'chu/OFL.txt'); writeFileSync(W + '.nojekyll', '');
if (!existsSync(W + 'cau-hinh.js')) writeFileSync(W + 'cau-hinh.js', "// Mã ứng dụng Google (Client ID), dạng 123-abc.apps.googleusercontent.com. Đây không phải mật khẩu.\nwindow.NS_MA = '';\n");
const cay = '<path d="M12 2 6.6 9h2.2L4.6 14.6h3L3.4 20H11v2.4h2V20h7.6l-4.2-5.4h3L15.2 9h2.2z"/>';
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="#dfe9e2"/><stop offset="1" stop-color="#9dbfae"/></linearGradient></defs><rect width="512" height="512" fill="url(#a)"/><g fill="#6f9d88" transform="translate(20 190) scale(9)">${cay}</g><g fill="#6f9d88" transform="translate(276 190) scale(9)">${cay}</g><path d="M0 400q256-60 512 0v112H0z" fill="#4c7f69"/><g fill="#1f4a3a" transform="translate(100 92) scale(13)">${cay}</g></svg>`;
const { chromium } = createRequire(import.meta.url)('playwright'), br = await chromium.launch(), p = await br.newPage();
for (const s of [180, 192, 512]) { await p.setViewportSize({ width: s, height: s }); await p.setContent(`<style>*{margin:0}svg{display:block;width:${s}px;height:${s}px}</style>${svg}`); await p.screenshot({ path: `${W}hinh-${s}.png` }); }
await br.close(); console.log('xong');
