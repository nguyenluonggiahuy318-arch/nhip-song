// ---------- Bài hôm nay của các môn đại cương ----------
// Lộ trình là các bước x của mục tiêu nhóm "mon": {n tên bài, d 1 đã học, y ngày tích, k 1 tích bù ở Môn học}. bd: ngày bắt đầu theo lộ trình.
// Bài đang học luôn là bước đầu tiên chưa có d. Không tích nghĩa là chưa học, nên bài đó tự lặp lại mà không cần việc gì chạy ngầm.
// Buổi học là sự kiện "[Claude] <môn>: <bài>". Tên bài trong các buổi sắp tới được tính lại theo lộ trình mỗi lần đọc lịch.
let BAI = {}; // mã mục tiêu -> {mu, m, x, s buổi học, U các bài chưa học, hien bài cho hôm nay (-1: hôm nay không có), xong, lo số ngày đã lỡ, nay buổi hôm nay}
const thuong = s => /^\p{Lu}\p{Ll}*(?=[\s,(]|$)/u.test(s) ? s[0].toLocaleLowerCase('vi-VN') + s.slice(1) : s, tachTen = t => { const k = t.indexOf(':'); return k < 0 ? [t.trim(), ''] : [t.slice(0, k).trim(), t.slice(k + 1).trim()]; };
const ganBai = m => {
  const n = nayY(), p = nayP(), theo = (a, b) => a.y < b.y ? -1 : a.y > b.y ? 1 : a.a - b.a; BAI = {};
  for (const [id, v] of ds('muc')) if (v.gr === 'mon' && (v.x || []).length) BAI[id] = { mu: id, m: v, x: v.x.map(s => ({ ...s })), s: [] };
  for (const e of m.values()) {
    if (!e.cl || e.g !== 'hoc' || e.a == null || e.r) continue; const B = BAI[khopMuc(e.ten)]; if (!B) continue; e.dc = 1;
    const c = kd(tachTen(e.ten)[1]), k = c ? B.x.findIndex(s => kd(s.n) === c) : -1; if (e.b || c && k < 0) continue; // buổi tự đặt tên khác thì để nguyên
    e.bai = { mu: B.mu, k }; B.s.push(e);
  }
  for (const B of Object.values(BAI)) {
    const bd = B.m.bd || cong(n, -14); B.s.sort(theo);
    for (const e of B.s) { const s = e.x && e.y >= bd && B.x[e.bai.k]; if (s && !s.d) { s.d = 1; s.y = e.y < n ? e.y : n; } } // ✅ đặt thẳng trong Google Calendar cũng là đã học
    const D = B.x.filter(s => s.d && s.y), hoc = D.filter(s => !s.k).map(s => s.y).sort().pop() || '', bu = D.filter(s => s.k).map(s => s.y).sort().pop() || '';
    B.U = B.x.map((s, k) => k).filter(k => !B.x[k].d); B.xong = B.x.reduce((o, s, k) => s.d && s.y === n && !s.k ? k : o, -1);
    const H = B.s.filter(e => e.y === n); B.nay = H.find(e => !e.x) || H[0] || null;
    B.lo = B.xong >= 0 ? 0 : new Set(B.s.filter(e => e.y < n && e.y >= bd && !e.x && e.y > hoc && e.y >= bu).map(e => e.y)).size;
    B.hien = B.xong >= 0 ? B.xong : B.U.length && (H.some(e => !e.x) || B.lo) ? B.U[0] : -1;
    // Tên bài cho các buổi từ hôm nay. Buổi hôm nay chưa qua thì coi như sẽ học; qua rồi mà chưa tích thì buổi sau lặp lại bài đó.
    let j = B.xong < 0 && H.some(e => !e.x && e.z > p) ? 1 : 0, y = '';
    for (const e of B.s) {
      if (e.x || e.y < n) { if (!e.x && e.bai.k < 0 && B.U.length) e.bai.k = B.U[0]; continue; }
      let k; if (e.y === n) k = B.hien; else { if (y && e.y !== y) j++; y = e.y; k = B.U[j] ?? -1; }
      if (k < 0 || k == null) continue; e.bai.k = k; const t = tachTen(e.ten)[0] + ': ' + thuong(B.x[k].n); if (kd(t) !== kd(e.ten)) { e.n0 = e.n; e.ten = t; e.n = '[Claude] ' + t; }
    }
  }
};
// Đưa tên bài mới của các buổi sắp tới lên lịch
const dongTen = mu => { tatCa(); for (const e of (BAI[mu] || { s: [] }).s.slice()) if (e.n0 && e.y >= nayY()) suaEv(e.i, { n: e.n }); };
const tenBai = (B, k) => k == null || k < 0 ? '' : B.x[k].n;
// Tích hoặc bỏ tích một bài. e: buổi được bấm (không có thì là các buổi hôm nay của môn)
const tichBai = (mu, k, bat, e) => {
  tatCa(); const B = BAI[mu], v = lay(mu), n = nayY(); if (!B || !v || !v.x[k]) return;
  const cu = v.x[k], D = B.s.filter(s => bat ? !s.x && (e && e.y !== n ? s.i === e.i : s.y === n) : s.x && s.bai.k === k).map(s => [s.i, s.n]), dat1 = q => { const c = lay(mu); if (c) ghi(mu, { ...c, x: c.x.map((s, j) => j === k ? q : s) }); };
  for (const [i, t] of D) suaEv(i, { n: (bat ? '✅ ' : '') + t.replace(/^[\s✅❌]+/u, '') });
  dat1(bat ? { n: cu.n, d: 1, y: e && e.y < n ? e.y : n } : { n: cu.n, d: 0 }); dongTen(mu); tatCa(); const s = BAI[mu] && tenBai(BAI[mu], BAI[mu].U[0]);
  bao(bat ? 'Đã học: ' + cu.n + (s ? '. Buổi sau: ' + thuong(s) + '.' : '. Hết lộ trình môn này.') : 'Chưa học: ' + cu.n + '. Bài này sẽ lặp lại.', 'Hoàn tác', () => { for (const [i, t] of D) suaEv(i, { n: t }); dat1(cu); dongTen(mu); bao('Đã hoàn tác'); });
};
// Tích ở danh sách bước trong Môn học: bài đã học từ trước, nên hôm nay sang luôn bài kế
const tichBu = (mu, k) => { tatCa(); const v = lay(mu), B = BAI[mu]; if (!v || !B) return; if (B.x[k].d) return tichBai(mu, k, false); ghi(mu, { ...v, x: v.x.map((s, j) => j === k ? { n: s.n, d: 1, y: nayY(), k: 1 } : s) }); dongTen(mu); };
// Lộ trình vừa sửa: các buổi sắp tới của môn nhận tên theo lộ trình mới
const doiLoTrinh = (mu, L) => { if (!mu || !L.length) return; tatCa(); const B = BAI[mu]; if (!B) return; for (const e of L) if (!tatCa().get(e.i)?.bai) suaEv(e.i, { n: '[Claude] ' + tachTen(e.ten)[0] }); dongTen(mu); };
// Bài được tích thẳng trên Google Calendar: ghi lại vào lộ trình để không phụ thuộc bản lưu của lịch
const nhanTich = () => { tatCa(); for (const B of Object.values(BAI)) if (B.x.some((s, k) => s.d && !B.m.x[k].d)) ghi(B.mu, { ...B.m, x: B.x }); };
const xepBai = mu => { const B = BAI[mu], n = nayY(), a = choTrong(n, 60, ban(n, new Set)); if (a == null) return bao('Hôm nay không còn chỗ trống 1 giờ.'); taoEv({ n: '[Claude] ' + B.m.n + ': ' + thuong(tenBai(B, B.hien)), y: n, a, z: a + 60, al: 0 }, 'Đã xếp ' + gio(a) + ' hôm nay'); };
const dongBai = B => {
  const x = B.xong >= 0, e = B.nay, sau = x && tenBai(B, B.U[0]), ten = tenBai(B, B.hien);
  return h('div.viec' + (x ? '.xong' : ''), oTick(x, B.m.n + ', ' + ten, () => tichBai(B.mu, B.hien, !x), 'b' + B.mu), h('button.t', { type: 'button', onclick: () => e ? moEv(e.i) : tvMo(B.mu), 'data-k': 'c' + B.mu }, h('b', ten), h('span', [B.m.n, e && gioEv(e), !x && B.lo ? 'lặp lại lần ' + B.lo : '', x && (sau ? 'buổi sau: ' + thuong(sau) : 'hết lộ trình')].filter(Boolean).join(' · '))), e || x ? null : nut('Xếp giờ', 'nho', () => xepBai(B.mu), { 'data-k': 'g' + B.mu, 'aria-label': 'Xếp giờ hôm nay cho ' + B.m.n }));
};
const veBai = q => {
  tatCa(); const L = Object.values(BAI).filter(B => B.hien >= 0).sort((a, b) => (a.nay ? a.nay.a : 1e4) - (b.nay ? b.nay.a : 1e4) || (a.m.o ?? 99) - (b.m.o ?? 99)), box = $(q); box.hidden = !L.length; if (!L.length) return;
  dat(box, [nayY(), L.map(B => [B.mu, B.m.n, tenBai(B, B.hien), B.xong, B.lo, B.nay && [B.nay.i, B.nay.a, B.nay.z], tenBai(B, B.U[0])])], () => [h('div.dauthe', h('h2', 'Bài đại cương hôm nay'), h('span.phu', L.filter(B => B.xong >= 0).length + '/' + L.length + ' đã học')), h('div.dong', L.map(dongBai)), h('p.phu', 'Học xong thì tích, buổi sau sang bài kế tiếp. Chưa tích thì hôm sau lặp lại bài này.')]);
};
// Lộ trình của một môn trong Môn học
const veLoTrinh = (id, m) => {
  const B = BAI[id], x = B ? B.x : m.x || [], xg = x.filter(s => s.d).length, li = (s, k) => h('li' + (s.d ? '.x' : ''), h('label', h('input', { type: 'checkbox', checked: !!s.d, 'data-k': 'b' + id + k, onchange: () => { if (B) return tichBu(id, k); const v = lay(id); ghi(id, { ...v, x: v.x.map((q, j) => j === k ? { ...q, d: q.d ? 0 : 1 } : q) }); } }), h('span', s.n)));
  if (!x.length) return h('p.phu', 'Chưa có bước nào.'); const dem = h('p.phu', xg + '/' + x.length + (B ? ' bài đã học' : ' bước xong')); if (x.length <= 6) return [h('ul', x.map(li)), dem];
  return [h('p', B && B.U.length ? 'Đang học: ' + thuong(tenBai(B, B.U[0])) : 'Đã học hết lộ trình.'), dem, h('details', { open: !!(S.moLT || {})[id], ontoggle: v => { S.moLT = { ...S.moLT, [id]: v.target.open }; } }, h('summary', 'Cả lộ trình'), h('p.phu', 'Bài nào học từ trước rồi thì tích ở đây, trang sẽ bỏ qua.'), h('ul', x.map(li)))];
};
