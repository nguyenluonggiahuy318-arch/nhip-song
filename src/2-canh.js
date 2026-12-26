// ---------- Cảnh rừng ----------
const ngau = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
// Một cây thông: nửa trái đón sáng, nửa phải khuất bóng, tán sau đè lên tán trước
const thong = (x, y, c, m1, m2, n = 5) => {
  let s = '<path d="M' + (x - c * .025) + ' ' + y + 'h' + c * .05 + 'v' + -c * .16 + 'h' + -c * .05 + 'z" fill="' + m2 + '"/>';
  for (let i = n - 1; i >= 0; i--) { const t = y - c + i * c * .165, b = t + c * (.2 + i * .035), r = c * (.085 + i * .043); s += '<path d="M' + x + ' ' + t + 'Q' + (x - r * .35) + ' ' + (b - c * .07) + ' ' + (x - r) + ' ' + b + 'Q' + (x - r * .4) + ' ' + (b + c * .012) + ' ' + x + ' ' + (b - c * .02) + 'z" fill="' + m1 + '"/><path d="M' + x + ' ' + t + 'Q' + (x + r * .35) + ' ' + (b - c * .07) + ' ' + (x + r) + ' ' + b + 'Q' + (x + r * .4) + ' ' + (b + c * .012) + ' ' + x + ' ' + (b - c * .02) + 'z" fill="' + m2 + '"/>'; }
  return s;
};
const doiNui = (w, y, bd, sd, m) => { const r = ngau(sd), k = 5; let d = 'M0 ' + y, x = 0; for (let i = 0; i < k; i++) { const x2 = w * (i + 1) / k, y2 = y + (r() - .5) * bd; d += 'Q' + (x + x2) / 2 + ' ' + (y - bd * (.35 + r() * .75)) + ' ' + x2 + ' ' + y2; x = x2; } return '<path d="' + d + 'V2000H0z" fill="' + m + '"/>'; };
// Cảnh rộng w cao c: trời, mặt trời, ba lớp đồi trong sương, hai hàng thông
let soCanh = 0;
const veRung = (w, c, sd, o = {}) => {
  const r = ngau(sd), id = 'tr' + ++soCanh; let s = '<svg viewBox="0 0 ' + w + ' ' + c + '" preserveAspectRatio="xMid' + (o.tren ? 'YMid' : 'YMax') + ' slice" aria-hidden="true">';
  if (!o.trong) s += '<defs><linearGradient id="' + id + '" x2="0" y2="1"><stop stop-color="var(--t1)"/><stop offset="1" stop-color="var(--t2)"/></linearGradient></defs><rect width="' + w + '" height="' + c + '" fill="url(#' + id + ')"/><circle cx="' + w * .74 + '" cy="' + c * .3 + '" r="' + Math.min(w, c) * .1 + '" fill="var(--mt)"/>';
  s += doiNui(w, c * .62, c * .16, sd + 3, 'var(--d1)') + doiNui(w, c * .72, c * .13, sd + 9, 'var(--d2)');
  const hang = (n, y, cao, m1, m2) => { for (let i = 0; i < n; i++) { const x = w * (i + .2 + r() * .6) / n; s += thong(x, y + (r() - .3) * c * .035, cao * (.7 + r() * .55), m1, m2); } };
  const k = Math.max(4, Math.round(w / c * 9));
  hang(k * 2, c * .8, c * .15, 'var(--d3)', 'var(--c1)');
  s += doiNui(w, c * .84, c * .07, sd + 17, 'var(--d3)');
  hang(k, c * .93, c * .27, 'var(--c1)', 'var(--c2)');
  s += doiNui(w, c * .93, c * .05, sd + 23, 'var(--c2)');
  hang(Math.round(k * .6), c * 1.03, c * .38, 'var(--c3)', 'var(--c4)');
  return s + '</svg>';
};
// Cây lớn dần theo phiên học: t từ 0 tới 1
const veCay = t => {
  const c = 46 + 160 * t, n = Math.max(2, Math.min(6, Math.round(2 + t * 4)));
  return '<svg viewBox="0 0 230 240"><ellipse cx="115" cy="222" rx="92" ry="14" fill="var(--c2)"/><ellipse cx="115" cy="218" rx="80" ry="10" fill="var(--c1)"/>' + thong(115, 219, c * 1.02, 'var(--c1)', 'var(--c4)', n).replaceAll('var(--c1)', 'var(--cay1)').replaceAll('var(--c4)', 'var(--cay2)') + '</svg>';
};
const cayNho = p => { const k = Math.min(1, .45 + p / 90); return '<svg viewBox="0 0 26 30" role="img"><title>' + (+p || 0) + ' phút</title>' + thong(13, 29, 28 * k, 'var(--cay1)', 'var(--cay2)', p < 20 ? 3 : 4) + '</svg>'; };
const svg = s => { const t = document.createElement('template'); t.innerHTML = s; return t.content.firstChild; };
const CANH = [['suong', 'Rừng sương'], ['hoanghon', 'Hoàng hôn'], ['dem', 'Đêm trăng'], ['tron', 'Nền trơn']], MAU = [['den', 'Đen', 'light-dark(#14181a,#e9f0ea)'], ['reu', 'Rêu', 'light-dark(#2b5a44,#9fd0b4)'], ['ruou', 'Rượu vang', 'light-dark(#6d0f1c,#f0a3af)'], ['ho', 'Xanh hồ', 'light-dark(#1f5873,#9fcbe0)']];
const datKinh = k => { const s = document.documentElement.style; s.setProperty('--duc', k + '%'); s.setProperty('--duc2', Math.round(84 + (k - 55) * 16 / 45) + '%'); }; // --duc2: màn nhỏ không làm mờ nền nên thẻ phải đục hơn
const mauNen = () => { const c = cd(), d = document.documentElement; d.dataset.canh = c.canh; d.dataset.mau = c.mau; datKinh(c.kinh); d.classList.toggle('kinh', c.kinh < 96); };

// ---------- Âm thanh nền ----------
const AM = [['mua', 'Mưa'], ['gio', 'Gió qua rừng'], ['suoi', 'Suối'], ['song', 'Sóng biển'], ['lua', 'Lửa trại'], ['trang', 'Tiếng ồn trắng'], ['nau', 'Tiếng ồn nâu']];
let ac = null; const loa = {};
const taoTieng = k => {
  const R = ac.sampleRate, n = R * 7, f = R >> 1, b = ac.createBuffer(1, n, R), d = b.getChannelData(0), w = new Float32Array(n + f); let p = 0, q = 0, x = 0;
  for (let i = 0; i < w.length; i++) {
    const r = Math.random() * 2 - 1, t = i / R; p = (p + .02 * r) / 1.02; q += (r - q) * .18;
    if (k === 'trang') x = r * .22; else if (k === 'nau') x = p * 3; else if (k === 'mua') { x = (r - q) * .16 + (Math.random() < .0009 ? r * .55 : 0); } else if (k === 'gio') x = p * 2.6 * (.55 + .45 * Math.sin(t * .9) * Math.sin(t * .37 + 1)); else if (k === 'suoi') x = (q - p * .8) * .5 * (.75 + .25 * Math.sin(t * 5.1) * Math.sin(t * 2.3)); else if (k === 'song') x = (p * 1.9 + q * .22) * (.18 + .82 * Math.sin(Math.PI * ((t / 7.5) % 1)) ** 2); else { x = p * 1.5; if (Math.random() < .00035) w.no = 260; if (w.no > 0) { x += r * .5 * w.no / 260; w.no -= 1; } }
    w[i] = x;
  }
  for (let i = 0; i < n; i++) d[i] = i < f ? w[i] * (i / f) + w[n + i] * (1 - i / f) : w[i]; // nối đuôi vào đầu để lặp không nghe tiếng khựng
  return b;
};
const muc1 = k => (docL('ns-am', {})[k] ?? 50) / 100;
const batAm = async k => {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') await ac.resume();
    if (loa[k]) { const l = loa[k]; delete loa[k]; l.g.gain.setTargetAtTime(0, ac.currentTime, .15); setTimeout(() => l.s.stop(), 700); }
    else { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = taoTieng(k); s.loop = true; g.gain.value = 0; s.connect(g).connect(ac.destination); s.start(); g.gain.setTargetAtTime(muc1(k), ac.currentTime, .3); loa[k] = { s, g }; }
  } catch (e) { bao('Trình duyệt chưa cho phát tiếng. Bấm lại lần nữa.'); }
  veTap();
};
const chuongKeu = () => { if (!ac || ac.state !== 'running') return; [660, 880, 990].forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .28; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.3, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + 1.1); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 1.2); }); };
