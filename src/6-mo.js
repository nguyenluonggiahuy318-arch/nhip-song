// ---------- Ghi nhanh ----------
const LOAIK = [['lich', 'Lịch'], ['nhac', 'Nhắc'], ['ghi', 'Ghi chú'], ['chi', 'Chi tiêu']];
const xemNhanh = (o1, hopx) => {
  const s = o1.value; if (!s.trim()) { S.nk = ''; hopx._sg = ''; return hopx.replaceChildren(); }
  const r = docNhanh(s, S.nk), t = r.n || 'Chưa có tên', t0 = r.k === 'lich' && trung(r.y, r.a, r.z);
  const cau = r.k === 'lich' ? t + ', ' + ngayGan(r.y).toLowerCase() + ' ' + gio(r.a) + '–' + gio(r.z) + (r.rr ? (r.rr.includes('DAILY') ? ', hằng ngày' : ', hằng tuần') : '') + (t0 ? '. Trùng giờ với ' + t0.ten : '') : r.k === 'nhac' ? t + ', ' + ngayGan(r.y).toLowerCase() + (r.a != null ? ' ' + gio(r.a) : '') : r.k === 'chi' ? (r.so ? tien(r.so) + ', ' + nhomChi(r.n).toLowerCase() : 'Chưa thấy số tiền, ví dụ 25k') : 'Lưu nguyên câu thành ghi chú';
  dat(hopx, [r.k, cau], () => [h('div.chonk', { role: 'group', 'aria-label': 'Lưu thành' }, LOAIK.map(([k, t]) => nut(t, '', () => { S.nk = k; xemNhanh(o1, hopx); }, { 'aria-pressed': String(r.k === k), 'data-k': k }))), h('span', cau)]);
};
const luuNhanh = (o1, hopx) => {
  const s = o1.value.trim(); if (!s) { o1.focus(); return false; } const r = docNhanh(s, S.nk);
  if (r.k === 'chi') { if (!r.so) { bao('Chưa thấy số tiền. Viết kiểu "cà phê 25k".'); return false; } luuChi(r.so, nhomChi(r.n), r.n, r.y || nayY()); }
  else if (r.k === 'ghi') { const id = 'ghi-' + idMoi(); ghi(id, { t: 'ghi', n: s.replace(/^(ghi chú|note):?\s*/i, ''), gm: 0, luc: Date.now() }); bao('Đã lưu ghi chú', 'Hoàn tác', () => ghi(id, null)); }
  else if (!r.n) { bao('Câu này chưa có tên việc.'); return false; }
  else if (r.k === 'nhac') { const id = 'nhac-' + idMoi(), v = { t: 'nhac', n: r.n, y: r.y, g1: r.a ?? null, gc: '', moc: 0, x: 0 }; ghi(id, v); baoGcal(id, v); bao('Đã thêm nhắc ' + r.n, 'Hoàn tác', () => { const c = lay(id); ghi(id, null); if (c && c.g) xoaEv(c.g); for (const [k, o] of ds('op')) if (o.nv === id) ghi(k, null); }); }
  else { const g = nhomEv(r.n); taoEv({ n: (g === 'hoc' ? '[Claude] ' : '') + r.n, y: r.y, a: r.a, z: r.z, ...(g === 'hoc' ? {} : { m: 'Nhóm: ' + NHOM[g] }), al: g === 'lop' ? 60 : 0, ...(r.rr ? { rr: r.rr } : {}) }, 'Đã thêm ' + r.n + ', ' + ngayGan(r.y).toLowerCase() + ' ' + gio(r.a)); S.cy = r.y; }
  o1.value = ''; S.nk = ''; xemNhanh(o1, hopx); return true;
};
const phimNhanh = (o1, hopx, xong) => { o1.addEventListener('input', () => xemNhanh(o1, hopx)); o1.addEventListener('keydown', v => { if (v.key === 'Enter' && !v.shiftKey && !v.isComposing && docNhanh(o1.value, S.nk).k !== 'ghi') { v.preventDefault(); if (luuNhanh(o1, hopx)) xong && xong(); } }); };
const moNhanh = s => {
  const x = h('div.xemtruoc', { 'aria-live': 'polite' }), t = h('textarea', { id: 'ng2', rows: 3, placeholder: 'Ví dụ: thi hóa 28/12 7h, cà phê 25k', value: s || '' }); phimNhanh(t, x, dongHop);
  hop('Ghi nhanh', [h('label.an', { for: 'ng2' }, 'Nội dung'), t, x], [nut('Lưu', 'chinh', () => { if (luuNhanh(t, x)) dongHop(); }), coAi() && nut('Nhờ Claude xếp lịch', '', () => moXep(t.value.trim())), nut('Điền từng ô', '', () => { const r = docNhanh(t.value, 'lich'); formEv(null, t.value.trim() ? { n: r.n, y: r.y, a: r.a, z: r.z, rr: r.rr || '', g: nhomEv(r.n) } : {}); })], () => ['nhanh', null, t.value]);
  xemNhanh(t, x); t.focus();
};

// ---------- Chuyển mục và vẽ ----------
const VE = GON ? { 'nen-hoc': veNenHoc, lich: veLich, 'tai-lieu': veTaiLieu, 'tap-trung': () => veTap(), 'giao-dien': veGiaoDien } : { 'tong-quan': veTong, lich: veLich, 'nhac-viec': veNhac, 'tap-trung': () => veTap(), 'mon-hoc': veMon, 'tai-lieu': veTaiLieu, 'the-on': veOn, 'cap-nhat': veCap, 'ghi-chu': veGhi, 'chi-tieu': veChi, 'giao-dien': veGiaoDien };
const di = v => { v = VE[v] ? v : MUC[0][0]; if (location.hash.slice(1) !== v) { try { history.replaceState(null, '', '#' + v); } catch (e) { } } const doiMuc = S.v !== v; S.v = v; if (doiMuc && v === 'tai-lieu') setTimeout(tvCan, 0); if (doiMuc && v === 'giao-dien') $('#gd')._sg = ''; if (doiMuc) scrollTo(0, 0); layCan(); ve(); };
const noiLai = async () => {
  if (RIENG && RIENG.ma && !RIENG.con()) return RIENG.vao();
  if (!mcp && window.claude && claude.use) mcp = await claude.use('mcp').catch(() => null);
  if (!mcp) { S.gg = 'khong'; ve(); return bao('Trang chưa dùng được Google Calendar ở đây. Mở trang trong ứng dụng Claude rồi thử lại.'); }
  bao('Đang lấy lịch'); await layCan(true); if (S.gg === 'noi') { bao('Lịch đã mới nhất.'); guiHang(true); } else bao('Chưa lấy được lịch. ' + (GG[S.gg] || 'Thử lại sau') + '.');
};
const veBang = () => {
  const O = ds('op').filter(([, o]) => !(o.cho > Date.now())), L = ds('luu'), hong = S.gg !== 'cho' && S.gg !== 'noi', B = $('#bang');
  const vao = RIENG && RIENG.ma && !RIENG.con(), xem = L.length ? 'Đang xem bản lưu ' + (m => m.slice(11, 16) + ' ngày ' + dm(m.slice(0, 10)))(vn(Math.max(...L.map(l => l[1].luc)))) + '. ' : '';
  const cau = TAI ? (S.khongLuu ? [S.khongLuu] : S.san && RIENG.trong() && !O.length ? ['Trang đang trống. Có dữ liệu ở máy khác hoặc trong Claude thì chép ở đó, dán vào đây.', 'Dán dữ liệu', danTay] : null) : RIENG && RIENG.loi ? [RIENG.loi, 'Đăng nhập Google', () => RIENG.vao()]
    : vao && (hong || O.length) ? [xem + (O.length ? O.length + ' thay đổi chờ lên Google Calendar. ' : '') + 'Đăng nhập Google để thấy lịch mới nhất và đồng bộ các máy.', 'Đăng nhập Google', () => RIENG.vao()]
    : S.canPhep && O.length ? [O.length + ' thay đổi chưa lên Google Calendar vì chưa được cho phép.', 'Gửi lên lịch', () => guiHang(true)] : hong ? [xem ? xem + 'Nối Google Calendar để thấy lịch mới nhất.' : 'Nối Google Calendar để thấy lịch của bạn.', 'Nối Google Calendar', noiLai] : S.khongLuu ? [S.khongLuu, 'Thử lại', () => { S.khongLuu = ''; noiKho(); ve(); }] : null;
  B.hidden = !cau; if (cau) dat(B, cau.slice(0, 2), () => [h('span', cau[0]), cau[1] && nut(cau[1], 'chinh nho', cau[2])]);
};
const ve = () => {
  for (const [v] of MUC) $('#v-' + v).hidden = v !== S.v;
  const nh = ds('nhac').filter(([, v]) => !v.x && !v.moc && v.y <= nayY()).length, lo = viecLo().length, gy = choNhan().reduce((s, [, v]) => s + v.x.filter(m => !m.tt && m.y >= nayY()).length, 0), th = denHan().length, SO = { 'nhac-viec': nh, lich: lo, 'cap-nhat': gy, 'the-on': th };
  dat('#muc', [S.v, nh, lo, gy, th], () => MUC.map(([v, t, i]) => h('a', { href: '#' + v, 'data-v': v, 'data-k': v, title: t, 'aria-current': v === S.v ? 'page' : null }, ic(i), h('span', t), SO[v] ? h('i', SO[v]) : null)));
  if (GON) dat('#duoi', S.v, () => MUC.map(([v, t, i]) => h('a', { href: '#' + v, 'data-v': v, 'aria-current': v === S.v ? 'page' : null }, ic(i), t)));
  const D = ['tong-quan', 'lich', 'tap-trung'];
  if (!GON) dat('#duoi', [S.v, nh, gy, th], () => { const a = (v, t) => { const m = MUC.find(m => m[0] === v); return h('a', { href: '#' + v, 'data-v': v, 'aria-current': v === S.v ? 'page' : null }, ic(m[2]), t); }; return [a('tong-quan', 'Hôm nay'), a('lich', 'Lịch'), h('button.cong', { type: 'button', 'aria-label': 'Ghi nhanh', onclick: () => moNhanh() }, ic('cong')), a('tap-trung', 'Tập trung'), h('button', { type: 'button', 'aria-current': D.includes(S.v) ? null : 'page', onclick: () => hop('Các mục khác', h('div.nuts', { style: 'display:grid' }, MUC.filter(m => !D.includes(m[0])).map(([v, t, i]) => nut([ic(i), t, SO[v] ? h('i.dem1', SO[v]) : null], '', () => { dongHop(); di(v); }, { style: 'display:flex;gap:12px;align-items:center;min-height:52px' })))) }, ic('them'), 'Thêm', gy + nh ? h('i.dem1', gy + nh) : null)]; });
  veBang(); VE[S.v]();
};

// ---------- Gắn nút có sẵn trong trang ----------
document.addEventListener('click', v => { const a = v.target.closest && v.target.closest('a[href^="#"]'); if (a) { v.preventDefault(); di(a.getAttribute('href').slice(1)); } });
addEventListener('hashchange', () => di(location.hash.slice(1)));
$('#truoc').append(ic('trai')); $('#sau').append(ic('phai')); $('#ctruoc').append(ic('trai')); $('#csau').append(ic('phai')); $('#hopx').append(ic('x'));
$('#truoc').onclick = () => chuyen(-1); $('#sau').onclick = () => chuyen(1); $('#veday').onclick = () => { S.cy = nayY(); S.cuon = ''; layCan(); ve(); };
$('#themlich').onclick = () => formEv(null, { y: S.cv === 'thang' && S.cy.slice(0, 7) !== nayY().slice(0, 7) ? S.cy : S.cv === 'ngay' ? S.cy : nayY() });
$('#tb-viec').onclick = () => { S.tb = 'viec'; nhoXem(); ve(); }; $('#tb-lop').onclick = () => { S.tb = 'lop'; nhoXem(); ve(); };
$('#nhoxep').onclick = () => moXep(); $('#nhoxep').prepend(ic('sao'));
$('#fnhap').onsubmit = v => { v.preventDefault(); docNhap(); }; $('#nl-chon').onclick = () => $('#nl-f').click(); $('#nl-f').onchange = v => { themTep([...v.target.files]); v.target.value = ''; };
$('#nl-c').onpaste = v => { const F = [...(v.clipboardData ? v.clipboardData.files : [])]; if (F.length) { v.preventDefault(); themTep(F); } };
for (const [t, k] of [['dragover', 1], ['dragleave', 0], ['drop', 0]]) $('#fnhap').addEventListener(t, v => { if (!v.dataTransfer || ![...v.dataTransfer.types].includes('Files')) return; v.preventDefault(); $('#fnhap').classList.toggle('tha', !!k); if (t === 'drop') themTep([...v.dataTransfer.files]); });
$('#tim').oninput = v => { S.q = v.target.value.trim(); ve(); }; $('#timghi').oninput = () => veGhi(); $('#tl-q').oninput = () => veTaiLieu(); $('#themghi').onclick = () => moGhi();
$('#tmuc').onchange = v => { S.mu = v.target.value; if (TAP) { TAP.mu = S.mu; luuTap(); } veTap(); };
$('#ctruoc').onclick = () => { S.ct = congT(S.ct, -1); ve(); }; $('#csau').onclick = () => { S.ct = congT(S.ct, 1); ve(); };
$('#ct-l').append(...CHI.map(c => h('option', { value: c }, c))); $('#ct-n').oninput = v => { if (!$('#ct-l')._tay) $('#ct-l').value = nhomChi(v.target.value) === 'Khác' ? $('#ct-l').value : nhomChi(v.target.value); }; $('#ct-l').onchange = () => { $('#ct-l')._tay = 1; };
$('#fchi').onsubmit = v => { v.preventDefault(); const s = docTien($('#ct-s').value); if (!s) { $('#ct-s').focus(); return bao('Viết số tiền kiểu 25k, 1tr2 hoặc 25000.'); } luuChi(s, $('#ct-l').value, $('#ct-n').value.trim(), $('#ct-y').value || nayY()); v.target.reset(); $('#ct-l')._tay = 0; };
$('#fnhac').onsubmit = v => { v.preventDefault(); const k = 'nhac-' + idMoi(), g = $('#nv-g').value, c = { t: 'nhac', n: $('#nv-n').value.trim(), y: $('#nv-y').value, g1: g ? phutO(g) : null, gc: '', moc: 0, x: 0 }; if (!c.n || !c.y) return; ghi(k, c); if ($('#nv-b').checked) baoGcal(k, c); v.target.reset(); bao('Đã thêm nhắc ' + c.n); };
phimNhanh($('#ng'), $('#ngx')); $('#fnhanh').onsubmit = v => { v.preventDefault(); luuNhanh($('#ng'), $('#ngx')); };
$('#hopx').onclick = dongHop; $('#hopf').onsubmit = v => { v.preventDefault(); const b = $('#hopc button.chinh'); if (b) b.click(); }; HOP.addEventListener('close', () => { layForm = null; document.body.append(BAO); }); HOP.addEventListener('click', v => { if (v.target === HOP && !layForm) dongHop(); });

// ---------- Mở trang ----------
const noiKho = async () => {
  const xin = n => claude.use(n).catch(() => null), [d, u] = await Promise.all([xin('db'), xin('user')]); let id = null; try { id = u && await u.id(); } catch (e) { }
  if (!d || !id) { S.khongLuu = 'Chưa nối được chỗ lưu' + (RIENG ? '' : ' của Claude') + '. Thay đổi đang giữ tạm trên máy này.'; return ve(); }
  kho = d.collection('data/users/' + id); const tm = setTimeout(() => { if (!S.san) { S.khongLuu = 'Dữ liệu tải lâu hơn thường lệ.'; ve(); } }, 10000);
  if (S.thoiNghe) S.thoiNghe();
  S.thoiNghe = kho.onSnapshot(s => {
    const cu = s.metadata.fromCache; if (cu && !s.docs.length) return; tho.clear(); for (const x of s.docs) tho.set(x.id, x.data()); L = null; EV = null;
    if (!cu) { clearTimeout(tm); S.khongLuu = ''; if (!S.san) { S.san = true; luuHet(); for (const f of choSan.splice(0)) f(); mauNen(); } }
    doi(); henGui(1200);
  }, () => { clearTimeout(tm); S.san = false; S.khongLuu = 'Mất kết nối chỗ lưu' + (RIENG ? '' : ' của Claude') + '. Thay đổi đang giữ tạm trên máy này.'; ve(); });
};
const batDau = d => {
  d = d || {}; mauNen();
  $('#canh').append(svg(veRung(1600, 1000, 7))); $('#rung2').append(svg(veRung(300, 330, 21, { trong: 1 }))); $('#rung3').append(svg(veRung(560, 300, 33, { trong: 1 })));
  if (d.cy) S.cy = d.cy; if (d.t && !TAP) { TAP = d.t; luuTap(); }
  if (d.o) for (const [k, v] of Object.entries(d.o)) { const e = document.getElementById(k); if (e && v) e.value = v; }
  xemNhanh($('#ng'), $('#ngx')); if (!$('#nv-y').value) $('#nv-y').value = nayY();
  di(location.hash.slice(1) || d.v || 'tong-quan');
  if (d.f) { const [k, id, v] = d.f; try { if (k === 'ev') { const e = id && tatCa().get(id); if (!id || e) formEv(e || null, v); } else if (k === 'nhac') moNhac(id, v); else if (k === 'muc') formMuc(id, v); else if (k === 'mon') formMon(id, null, v); else if (k === 'ghi') moGhi(id, v); else if (k === 'bo') formBo(id, v); else if (k === 'thi') formThi(id, v); else if (k === 'tlm') formSach(id[0], id[1], v); else if (k === 'xep') moXep(v); else if (k === 'tl') tvThem(v); else if (k === 'tvm') { tvSua(id ? tvLay(id) : null); if ($('#tv-n')) $('#tv-n').value = v.n; $('#tv-k').value = v.k; } else moNhanh(v); } catch (e) { } }
  khiSan(themLoTrinh);
  let phut = nayP(), lan = 0;
  setInterval(() => { if (TAP || S.v === 'tap-trung') veTap(); const p = nayP(); if (p !== phut) { phut = p; ve(); if (++lan % 4 === 0 && !document.hidden) Promise.resolve(layCan()).then(() => khiSan(nhanTich)); nguonCan(); tvCan(); } }, 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { ve(); layCan(); nguonCan(); } });
  let hr = 0; addEventListener('resize', () => { clearTimeout(hr); hr = setTimeout(ve, 120); });
  if (!window.claude || !claude.use) { S.gg = 'khong'; S.khongLuu = 'Mở trang trong Claude để lưu dữ liệu.'; return ve(); }
  if (TAI) { $('#nv-b').checked = false; $('#nv-b').closest('label').hidden = true; }
  if (RIENG) { RIENG.doiLich = () => { thang.clear(); EV = null; layCan(true); }; RIENG.khiDoi = ve; if (RIENG.gui) { const g = RIENG.gui; RIENG.gui = ''; khiSan(() => setTimeout(() => nhanDL(g, 1), 50)); } if (!TAI) khiSan(() => { for (const e of RIENG.donLich()) taoEv(e); }); RIENG.ranh = () => !HOP.open && !TAP && !/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || ''); RIENG.batDau(); }
  noiKho(); claude.use('mcp').catch(() => null).then(m => { mcp = m; if (!m) { S.gg = 'khong'; return ve(); } Promise.resolve(layCan()).then(() => khiSan(nhanTich)); khiSan(() => { nguonCan(); setTimeout(tvCan, 4000); }); });
  if (!RIENG) aiSan = claude.use('sample').catch(() => null).then(s => { ai = s; S.aiXong = 1; ve(); if (s) s.limits().then(l => { S.aiAnh = !!(l && l.images); }).catch(() => { }); });
};
const hot = window.claude && claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ v: S.v, cy: S.cy, t: TAP, f: layForm ? layForm() : null, o: Object.fromEntries(['ng', 'nv-n', 'nv-y', 'nv-g', 'ct-s', 'ct-n', 'ct-y', 'nl-c', 'tl-q'].map(k => [k, document.getElementById(k).value])) }));
if (hot && hot.ready) hot.ready(batDau); else batDau((hot && hot.data) || {});
