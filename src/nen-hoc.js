// ---------- Nên học (chỉ có ở web riêng) ----------
// Xếp thứ tự môn theo quy tắc cố định: ngày thi, hạn nộp, giờ còn thiếu trong tuần, buổi đã xếp hôm nay, lớp sắp tới, số ngày chưa học.
// Môn chưa có mục tiêu thì số giờ mỗi tuần nằm ở trường h của tv-<môn>.
const nhKhoa = m => tvMuc(m) || m.k, nhGio = (m, n) => { const u = tvMuc(m); return u ? gioTuan(lay(u), n) : (m.v || {}).h || 0; };
const nhDatGio = (m, g) => { const u = tvMuc(m), n = nayY(); if (!u) return ghi(m.id, { t: 'tv', n: m.n, x: [], ...(lay(m.id) || {}), h: g }); const v = lay(u), p = (v.ph || []).find(q => q.a <= n && n <= q.b); ghi(u, datGio(v, n, p ? p.b : cong(n, 365), g)); };
const nhMoc = () => { // mọi hạn và ngày thi sắp tới, gộp từ nhắc việc, môn thi và lịch
  const n = nayY(), o = [], da = new Set, vao = (y, ten, thi, K, f, id, x) => { for (const k of K) if (thi && da.has(y + k)) return; for (const k of K) if (thi) da.add(y + k); o.push({ y, ten, thi, K, f, id, x }); };
  for (const [id, t] of ds('thi')) if (t.y >= n) vao(t.y, 'Thi ' + t.n, 1, tvMon().filter(m => m.ids.includes(t.mu)).map(m => m.k).concat(t.mu ? [] : tvKhoa(t.n)), null, id);
  for (const [id, v] of ds('nhac')) if (!v.x && cach(n, v.y) >= -14) vao(v.y, v.n, v.y >= n && laThi(v.n) ? 1 : 0, tvKhoa(v.n), () => moNhac(id), id, () => xongNhac(id));
  for (const e of tatCa().values()) if (e.y >= n && cach(n, e.y) <= 60 && !e.x && !e.b && !e.nghi && e.g !== 'hoc' && laThi(e.ten)) { const K = tvKhoa(e.ten); if (K.length) vao(e.y, e.ten, 1, K, () => moEv(e.i), e.i); }
  return o.sort((a, b) => a.y < b.y ? -1 : a.y > b.y ? 1 : 0);
};
const nhNgay = c => c < 0 ? 'quá hạn ' + -c + ' ngày' : c === 0 ? 'hôm nay' : c === 1 ? 'ngày mai' : 'còn ' + c + ' ngày';
const nhTinh = () => {
  const n = nayY(), W = dauTuan(n), M = tvMon(), P = {}, moc = nhMoc(), T = Object.fromEntries(M.map(m => [m.k, { tuan: 0, cuoi: '', nay: null, lop: '' }])), chu = mu => M.find(m => m.k === mu || m.ids.includes(mu));
  for (let k = -14; k <= 1; k++) {
    const y = cong(n, k), lich = {}, tap = {};
    for (const e of trongNgay(y)) {
      if (e.a == null || e.nghi || e.b || e.g !== 'hoc' && laThi(e.ten)) continue; const K = tvKhoa(e.ten); if (!K.length) continue;
      for (const q of K) { if (e.g === 'hoc') { if (e.x) lich[q] = (lich[q] || 0) + e.z - e.a; else if (k === 0 && !T[q].nay) T[q].nay = e; } else if (e.g === 'lop' && k >= 0 && !daQua(e)) T[q].lop = T[q].lop || y; }
    }
    for (const t of tapNgay(y)) { const m = t.mu && chu(t.mu); if (m) tap[m.k] = (tap[m.k] || 0) + t.p; }
    for (const q of new Set([...Object.keys(lich), ...Object.keys(tap)])) { const p = Math.max(lich[q] || 0, tap[q] || 0); T[q].cuoi = y; if (y >= W) T[q].tuan += p; }
  }
  const qua = (cach(W, n) + 1) / 7;
  for (const m of M) {
    const t = T[m.k], g = nhGio(m, n) * 60, ly = []; let d = 0; const thi = moc.find(x => x.thi && x.K.includes(m.k)), han = moc.find(x => !x.thi && x.K.includes(m.k) && cach(n, x.y) <= 14);
    if (thi && cach(n, thi.y) <= 30) { const c = cach(n, thi.y); d += 25 + 60 * (1 - c / 30); ly.push('thi ' + nhNgay(c)); }
    if (han) { const c = cach(n, han.y); d += 15 + 50 * (1 - Math.max(0, c) / 14); ly.push('hạn "' + cat(han.ten, 50) + '" ' + nhNgay(c)); }
    if (t.nay) { d += 25; ly.push('đã xếp ' + gio(t.nay.a) + ' hôm nay'); }
    if (g > t.tuan) { d += 10 + 25 * Math.min(1, Math.max(0, g * qua - t.tuan) / g); ly.push('còn thiếu ' + khoang(Math.round(g - t.tuan)) + ' tuần này'); }
    if (t.lop) { d += 12; ly.push(t.lop === n ? 'có lớp hôm nay' : 'có lớp ngày mai'); }
    if (d && g && (!t.cuoi || cach(t.cuoi, n) >= 3)) { d += 10; if (t.cuoi) ly.push(cach(t.cuoi, n) + ' ngày chưa học'); }
    if (d && t.cuoi === n) d -= 12; // vừa học xong thì nhường môn khác
    P[m.k] = { m, d, ly, g, tuan: t.tuan, nay: t.nay, thi: thi && cach(n, thi.y) };
  }
  return { moc, L: Object.values(P).sort((a, b) => b.d - a.d) };
};
// Mở gì khi ngồi vào bàn: sát thi thì đề, còn lại là nguồn chính, rồi tài liệu ghim hoặc chưa đọc
const nhTl = p => {
  const R = tvMuc1(p.m).filter(r => r.x || r.s && r.u), diem = r => (r.chinh ? 40 : 0) + (r.l === 'gh' ? 30 : 0) + (r.x && r.x.x ? -50 : 0) + ((p.thi != null && p.thi <= 10 ? { de: 50, ct: 35, bt: 25 } : { bt: 15, gi: 12, ct: 8 })[r.l] || 0);
  return R.map(r => [diem(r), r]).sort((a, b) => b[0] - a[0] || b[1].mt - a[1].mt).slice(0, 3).map(x => x[1]);
};
const nhBat = p => { if (TAP && TAP.pha === 'hoc') { di('tap-trung'); return bao('Đang có một phiên chạy.'); } if (p.nay) return tapEv(p.nay.i); S.mu = nhKhoa(p.m); tenViec = null; di('tap-trung'); chay(dai, 'hoc', { mu: S.mu, ten: p.m.n }); };
const nhGioHop = () => {
  const M = tvMon(), n = nayY(), O = M.map(m => [m, h('input', { inputmode: 'decimal', value: nhGio(m, n) ? so(nhGio(m, n), 2) : '', placeholder: '0', autocomplete: 'off', 'aria-label': 'Giờ mỗi tuần cho ' + m.n })]);
  hop('Giờ học mỗi tuần', [h('p.phu', 'Để trống môn không cần học thêm. Trang so số giờ này với giờ bạn đã học để gợi ý.'), h('div', O.map(([m, i]) => h('label.nhg', h('span', m.n), i)))],
    [nut('Lưu', 'chinh', () => { const D = O.map(([m, i]) => [m, i.value.trim() ? soVao(i.value) : 0, i]), sai = D.find(([, g]) => g == null || g < 0 || g > 60); if (sai) { sai[2].focus(); return bao('Giờ mỗi tuần phải là số từ 0 tới 60.'); } for (const [m, g] of D) if (g !== nhGio(m, n)) nhDatGio(m, g); dongHop(); bao('Đã lưu giờ học mỗi tuần.'); }), nut('Thôi', '', dongHop)]);
};
const veNenHoc = () => {
  veBai('#nh-0');
  const { moc, L } = nhTinh(), X = L.filter(p => p.d > 0), p = X[0], n = nayY(), D = p ? nhTl(p) : [], mu1 = p && tvMuc(p.m), buoc = mu1 ? ((BAI[mu1] || lay(mu1) || {}).x || []).find(s => !s.d) : null, chu = q => { const s = q.ly.slice(0, 3).join(', '); return s ? s[0].toLocaleUpperCase('vi-VN') + s.slice(1) + '.' : ''; }, H = moc.filter(x => cach(n, x.y) <= 60).slice(0, 8);
  dat('#nh-1', [n, L.length, p && [p.m.k, p.m.n, p.ly, p.nay && p.nay.i], buoc && buoc.n, D.map(r => [r.n, r.u, r.x && r.x.i]), dai], () => !L.length ? [h('h2', 'Chưa có môn nào'), h('p.trong', 'Thêm các môn bạn đang học, rồi đặt ngày thi hoặc số giờ mỗi tuần. Trang sẽ xếp môn nào nên học trước.'), h('div.nuts', nut('Thêm môn', 'chinh', () => tvSua(), { 'data-k': 'm0' }))]
    : !p ? [h('h2', 'Chưa đủ để gợi ý'), h('p.trong', 'Thêm ngày thi, hạn nộp hoặc số giờ muốn học mỗi tuần cho từng môn.'), h('div.nuts', nut('Đặt giờ mỗi tuần', 'chinh', nhGioHop, { 'data-k': 'g0' }), nut('Thêm hạn, ngày thi', '', () => moNhac(null), { 'data-k': 'h0' }))]
    : [h('p.phu', 'Nên học trước'), h('h2.nhten', p.m.n), h('p', chu(p)), buoc && h('p', 'Phần tiếp theo: ' + buoc.n),
      h('div.nuts', nut('Học ' + (p.nay ? Math.min(p.nay.z - p.nay.a, 50) : dai) + ' phút', 'chinh', () => nhBat(p), { 'data-k': 'b' }), p.nay ? null : nut('Xếp 1 giờ vào lịch', '', () => xepHoc(buoc ? buoc.n : p.thi != null && p.thi <= 10 ? 'ôn thi' : 'tự học', '', tvMuc(p.m), p.m.n), { 'data-k': 'x' })),
      h('div.nhtl', h('h3', 'Tài liệu để mở'), D.length ? D.map(r => h('a.tln', { href: r.x ? tvU(r.x) : r.u, target: '_blank', rel: 'noopener' }, h('b', r.n), h('span', TVL.find(t => t[0] === r.l)[1]))) : h('p.phu', 'Môn này chưa có tài liệu.'), nut('Tất cả tài liệu của môn', 'nho', () => tvMo(p.m.k), { 'data-k': 't' }))]);
  $('#nh-2').hidden = !L.length; $('#nh-3').hidden = !L.length;
  dat('#nh-2', [n, L.map(q => [q.m.k, q.m.n, q.ly, q.g, q.tuan, q.d > 0])], () => { const K = X.slice(1, 5), T = L.filter(q => q.tuan); return [h('div.dauthe', h('h2', K.length ? 'Sau đó' : 'Các môn khác'), nut('Giờ mỗi tuần', 'nho', nhGioHop, { 'data-k': 'g' })), K.length ? K.map(q => h('div.nhr', h('button.tln', { type: 'button', onclick: () => tvMo(q.m.k), 'data-k': 'm' + q.m.k }, h('b', q.m.n), h('span', chu(q))), nut('Học', 'nho', () => nhBat(q), { 'data-k': 'b' + q.m.k, 'aria-label': 'Học ' + q.m.n }))) : h('p.trong', 'Chưa có môn nào khác cần học ngay.'),
    T.length ? h('div', h('h3', 'Đã học tuần này'), h('div.thanh', T.map(q => h('div.m', h('b', q.m.n), h('span.so', so(q.tuan / 60) + (q.g ? ' / ' + so(q.g / 60) : '') + ' giờ'), h('div.ong', h('i', { style: 'width:' + Math.min(100, q.g ? q.tuan / q.g * 100 : 100) + '%' })))))) : null]; });
  dat('#nh-3', [n, H.map(x => [x.id, x.y, x.ten])], () => [h('div.dauthe', h('h2', 'Hạn và ngày thi'), nut('Thêm', 'nho', () => moNhac(null), { 'data-k': 'h' })), H.length ? H.map(x => h('div.nhr', h(x.f ? 'button.tln' : 'div.tln', x.f ? { type: 'button', onclick: x.f, 'data-k': 'k' + x.id } : null, h('b', x.ten), h('span', ngayChu(x.y) + ', ' + nhNgay(cach(n, x.y)))), x.x ? oTick(0, x.ten, x.x, 'x' + x.id) : null)) : h('p.trong', 'Ghi tên môn trong tên hạn, ví dụ "Thi cuối kỳ Giải tích 2", để trang tính vào gợi ý.')]);
};
