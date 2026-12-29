// Nhịp sống. Sự kiện gốc nằm ở Google Calendar; ghi chú, nhắc việc, mục tiêu, điểm, chi tiêu, phiên tập trung
// và thay đổi chưa gửi nằm trong db tại data/users/<id chủ trang>, mỗi mục một tài liệu, loại ở trường t.
// t (thêm ở 4-on.js và 5-nguon.js): op (thay đổi chờ gửi lên lịch) | luu (bản lưu sự kiện một tháng) | nhac | ghi | chi | muc (mục tiêu) | mon (điểm) | tap (phiên tập trung một ngày) | cd (cài đặt)
// Sự kiện: i id, r id chuỗi lặp, n tên gốc, y ngày, a/z phút bắt đầu/kết thúc, q ngày kết thúc (cả ngày, không tính), l nơi, m mô tả, al phút nhắc, f rảnh
const GON = !!RIENG; // web riêng chỉ có Nên học, Lịch, Tài liệu, Tập trung và Cài đặt
const TAI = !!(RIENG && RIENG.tai); // web riêng chạy độc lập, không nối Google
const CAL = 'Google Calendar', TZ = 'Asia/Ho_Chi_Minh';
const DN = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'], DND = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const NHOM = { lop: 'Lớp học', hoc: 'Tự học', cn: 'Cá nhân', han: 'Hạn' };

// ---------- Đồ nghề ----------
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const IC = {
  nha: 'M3 11 12 4l9 7v9h-6v-6H9v6H3z', lich: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', chuong: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4', cay: 'M12 3 7 10h2.500L6 15h12l-3.500-5H17zM12 15v6', sach: 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v13c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v13',
  ghi: 'M5 4h14v11l-5 5H5zM14 20v-5h5M8.500 9h7M8.500 13h3', vi: 'M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 7l11-3v3M16 13.500h.01', mau: 'M12 3a9 9 0 1 0 0 18c1.500 0 2-1 2-2 0-1.500 1-2 2-2h2c2 0 3-2 3-5 0-5-4-9-9-9zM8 9h.01M12 7h.01M16 9h.01M7 13h.01',
  tep: 'M3 6h6l2 2.500h10V19H3zM7.500 13h9M7.500 16h5',
  thu: 'M3 6h18v12H3zM3 7l9 7 9-7', the: 'M4 8l9-4 7 14-9 4zM11 9l3 6', nhap: 'M12 15V4M7.500 8.500 12 4l4.500 4.500M4 14v6h16v-6', sao: 'M12 3l2.200 6.300L21 12l-6.800 2.700L12 21l-2.200-6.300L3 12l6.800-2.700z', trai: 'M14 6l-6 6 6 6', phai: 'M10 6l6 6-6 6', x: 'M6 6l12 12M18 6 6 18', ok: 'M5 12.500 10 17l9-10', cong: 'M12 5v14M5 12h14', them: 'M5 12h.01M12 12h.01M19 12h.01', di: 'M5 12h13M13 6l6 6-6 6', am: 'M4 10v4h4l5 4V6L8 10zM16.500 9a4 4 0 0 1 0 6', ghim: 'M9 4h6l-1 6 3 3H7l3-3zM12 13v7'
};
const ic = k => { const t = document.createElement('template'); t.innerHTML = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="' + IC[k] + '"/></svg>'; return t.content.firstChild; };
// h('div.lop', {thuoctinh}, con...). Chữ luôn vào bằng append nên không thành mã.
const h = (t, a, ...k) => {
  const [g, ...c] = t.split('.'), e = document.createElement(g || 'div');
  if (c.length) e.className = c.join(' ');
  if (a != null && (typeof a !== 'object' || a.nodeType || Array.isArray(a))) { k.unshift(a); a = null; }
  for (const x in a || {}) { const v = a[x]; if (v == null || v === false) continue; if (x.startsWith('on')) e[x] = v; else if (x === 'value' || x === 'checked') e[x] = v; else e.setAttribute(x, v === true ? '' : v); }
  for (const y of k.flat(3)) if (y != null && y !== false && y !== '') e.append(y);
  return e;
};
const nut = (chu, c, f, a) => h('button' + (c ? '.' + c.trim().replace(/ /g, '.') : ''), { type: 'button', onclick: f, ...a }, chu);
const p2 = n => String(n).padStart(2, '0');
// Mọi giờ trên trang là giờ Việt Nam (UTC+7, không đổi giờ mùa), dù máy đặt múi giờ nào
const vn = (ms = Date.now()) => new Date(ms + 252e5).toISOString();
const nayY = () => vn().slice(0, 10), nayP = () => { const t = vn(); return +t.slice(11, 13) * 60 + +t.slice(14, 16); };
const thu = y => new Date(y + 'T00:00:00Z').getUTCDay();
const cong = (y, n) => { const d = new Date(y + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const cach = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5), dauTuan = y => cong(y, -((thu(y) + 6) % 7));
const congT = (m, n) => { const k = +m.slice(0, 4) * 12 + +m.slice(5, 7) - 1 + n; return Math.floor(k / 12) + '-' + p2(k % 12 + 1); };
const gio = p => { p = ((p % 1440) + 1440) % 1440; return Math.floor(p / 60) + ':' + p2(p % 60); }, gioO = p => gio(p).padStart(5, '0'), phutO = s => /^\d\d?:\d\d/.test(s) ? +s.split(':')[0] * 60 + +s.split(':')[1] : null;
const dm = y => +y.slice(8) + '/' + +y.slice(5, 7), ngayChu = y => DND[thu(y)] + ' ' + dm(y);
const ngayGan = y => ({ '-1': 'Hôm qua', 0: 'Hôm nay', 1: 'Ngày mai' })[cach(nayY(), y)] || ngayChu(y);
const khoang = m => { m = Math.max(0, Math.round(m)); const g = Math.floor(m / 60), p = m % 60; return g ? g + ' giờ' + (p ? ' ' + p + ' phút' : '') : p + ' phút'; };
const so = (x, n = 1) => (+x).toLocaleString('vi-VN', { maximumFractionDigits: n }), tien = x => Math.round(x).toLocaleString('vi-VN') + ' đ';
const kd = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
const hoa = s => (s = s.trim()) && s[0].toLocaleUpperCase('vi-VN') + s.slice(1), idMoi = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const docL = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, catL = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
// Vẽ lại một hộp chỉ khi dữ liệu đổi, và trả con trỏ về đúng nút cũ (đánh dấu bằng data-k)
const dat = (box, sg, tao) => {
  box = typeof box === 'string' ? $(box) : box; sg = JSON.stringify(sg);
  if (box._sg === sg) return; box._sg = sg;
  const f = box.contains(document.activeElement) && document.activeElement.dataset.k, cu = box.scrollTop;
  box.replaceChildren(...[tao()].flat(3).filter(x => x != null && x !== false));
  box.scrollTop = cu;
  if (f) { const e = [...box.querySelectorAll('[data-k]')].find(e => e.dataset.k === f); if (e) e.focus({ preventScroll: true }); }
};

// ---------- Trạng thái và chỗ lưu ----------
const S = { v: 'tong-quan', san: false, gg: 'cho', luc: 0, tb: 'viec', cv: 'thang', cy: nayY(), loc: '', tab: 'muc', hk: '', ct: nayY().slice(0, 7), nk: '', ...docL('ns-xem', {}) };
S.cy = nayY(); S.ct = nayY().slice(0, 7);
const nhoXem = () => catL('ns-xem', { cv: S.cv, tb: S.tb, loc: S.loc, tab: S.tab, tvm: S.tvm });
const tho = new Map(Object.entries(docL('ns-kho', {}))), phu = new Map(Object.entries(docL('ns-cho', {}))); // tho: bản đã lưu, phu: đang chờ lưu (null là xóa)
let kho = null, mcp = null, hang = Promise.resolve(), henVe = 0, henCat = 0, L = null;
const lay = id => { const v = phu.has(id) ? phu.get(id) : tho.get(id); return v || null; };
const ds = t => { L = L || gom(); return L[t] || []; }; // [[id, tài liệu]]
const gom = () => { const o = {}, m = new Map(tho); for (const [k, v] of phu) v === null ? m.delete(k) : m.set(k, v); for (const [k, v] of m) if (v && v.t) (o[v.t] = o[v.t] || []).push([k, v]); return o; };
const cd = () => ({ mau: 'den', canh: 'suong', kinh: 78, gpa: 3.4, tc: 124, ns: 0, ds: 480, de: 1350, mx: 300, ...(lay('cd') || {}) });
const doi = () => { L = null; EV = null; clearTimeout(henVe); henVe = setTimeout(ve, 0); clearTimeout(henCat); henCat = setTimeout(() => { catL('ns-kho', Object.fromEntries(tho)); catL('ns-cho', Object.fromEntries(phu)); }, 400); };
const luuMot = async (id, v) => { try { await (v === null ? kho.doc(id).delete() : kho.doc(id).set(v)); v === null ? tho.delete(id) : tho.set(id, v); if (phu.get(id) === v) phu.delete(id); S.loiGhi = ''; } catch (e) { S.loiGhi = 'Chưa lưu được vào ' + (RIENG ? 'máy này' : 'Claude') + ', trang sẽ tự thử lại.'; clearTimeout(S.hg); S.hg = setTimeout(luuHet, 15000); } doi(); };
const ghi = (id, v) => { phu.set(id, v); doi(); return hang = hang.then(() => kho && phu.get(id) === v ? luuMot(id, v) : 0); };
const luuHet = () => { for (const [id, v] of [...phu]) hang = hang.then(() => kho && phu.get(id) === v ? luuMot(id, v) : 0); };
const choSan = []; // việc cần đọc bản mới nhất rồi mới ghi
const khiSan = f => S.san ? f() : choSan.push(f);
const datCd = x => { ghi('cd', { ...(lay('cd') || {}), ...x, t: 'cd' }); mauNen(); };

const BAO = $('#bao'); let henBao = 0;
const bao = (chu, nutChu, f) => {
  const [s, b] = BAO.children; s.textContent = chu; b.hidden = !f; b.textContent = nutChu || ''; b.onclick = () => { BAO.hidden = true; f && f(); };
  ($('dialog[open]') || document.body).append(BAO); BAO.hidden = false; clearTimeout(henBao); henBao = setTimeout(() => { BAO.hidden = true; }, f ? 7000 : 4500);
};

// ---------- Sự kiện ----------
let EV = null, evL = ''; // mọi sự kiện sau khi áp thay đổi chờ gửi, tính lại mỗi phút vì tên bài phụ thuộc giờ hiện tại
const thang = new Map; // 'YYYY-MM' -> {luc, g, x} lấy trực tiếp từ Google trong lần mở này
const LOPRE = /lich hoc hk|\bcs ?[12]\b|gdqp|quoc phong/, LOPTEN = /^(lop|thi|hoc bu|kiem tra)\b/;
const xet = e => {
  const n = e.n || '', m = e.m || '', c = n.replace(/^[\s✅❌]+/u, ''), cl = /^\[claude\]/i.test(c), nh = (/Nhóm: (Lớp học|Tự học|Cá nhân|Nhắc việc)/.exec(m) || [])[1], ten = c.replace(/^\[claude\]\s*/i, '') || 'Không tên', kt = kd(ten);
  const g = nh === 'Lớp học' ? 'lop' : nh === 'Tự học' ? 'hoc' : nh === 'Cá nhân' ? 'cn' : nh ? 'nv' : cl ? 'hoc' : e.a == null && /\bthi\b|han |nop /.test(kt) ? 'han' : LOPRE.test(kd(m + ' ' + (e.l || ''))) || LOPTEN.test(kt) ? 'lop' : 'cn';
  return { ...e, ten, g, cl, x: /^\s*✅/u.test(n), b: /^\s*❌/u.test(n), nghi: /\(.*nghỉ\)$/i.test(ten), cod: /Lịch cố định/.test(m) || !!e.r };
};
const tatCa = () => {
  const ph = vn().slice(0, 16); if (EV && evL === ph) return EV; evL = ph;
  const m = new Map;
  // tháng nào đã lấy trực tiếp thì bản lưu của tháng đó không dùng nữa
  const co = new Set([...thang.keys()]);
  for (const [, d] of ds('luu')) if (!co.has(d.m)) for (const e of d.x) m.set(e.i, e);
  for (const d of [...thang.values()].sort((a, b) => a.luc - b.luc)) for (const e of d.x) m.set(e.i, e);
  for (const [, o] of ds('op').sort((a, b) => a[1].luc - b[1].luc)) {
    if (o.k === 'xoa') m.delete(o.e); else if (o.k === 'tao') m.set(o.e, { i: o.e, ...o.d, cho: 1 }); else if (m.has(o.e)) m.set(o.e, { ...m.get(o.e), ...o.d, cho: 1 });
  }
  EV = new Map([...m].map(([k, e]) => [k, xet(e)]).filter(([, e]) => e.g !== 'nv')); ganBai(EV); return EV;
};
const trongNgay = y => [...tatCa().values()].filter(e => e.a == null ? e.y <= y && y < (e.q || cong(e.y, 1)) : e.y === y).sort((p, q) => (p.a ?? -1) - (q.a ?? -1) || (p.z || 0) - (q.z || 0));
const daQua = e => e.y < nayY() || e.y === nayY() && e.a != null && e.z <= nayP();
const viecLo = () => [...tatCa().values()].filter(e => e.g === 'hoc' && !e.dc && e.a != null && !e.x && !e.b && daQua(e) && cach(e.y, nayY()) <= 14).sort((a, b) => a.y < b.y ? -1 : a.y > b.y ? 1 : a.a - b.a);
const coCaNgay = y => trongNgay(y).some(e => e.a == null && e.y === y); // mốc trùng ngày với sự kiện cả ngày thì chỉ hiện sự kiện
const nhacNgay = y => ds('nhac').filter(([, v]) => v.y === y && !v.x && !(v.moc && coCaNgay(y)));

// Gửi thay đổi lên Google Calendar. Thay đổi hiện ngay, nằm trong hàng chờ tới khi Google nhận.
const MAY = docL('ns-may', '') || idMoi(); catL('ns-may', MAY); // máy nào tạo thay đổi thì máy đó gửi; máy khác chỉ gửi hộ sau 2 phút
const opId = i => 'op-' + i.replace(/[^\w-]/g, '_'), THAT = new Map; // mã tạm -> mã thật sau khi Google nhận, để hoàn tác vẫn trúng sự kiện
const suaEv = (i, d, chu, ho) => {
  i = THAT.get(i) || i; const e = tatCa().get(i); if (!e) return;
  const cu = Object.fromEntries(Object.keys(d).map(k => [k, e[k] ?? (k === 'a' || k === 'z' || k === 'q' ? null : k === 'al' ? -1 : '')])), id = opId(i), o = lay(id);
  ghi(id, { t: 'op', k: o ? o.k : 'sua', e: i, d: { ...(o ? o.d : {}), ...d }, luc: o ? o.luc : Date.now(), may: MAY, ...(o && o.nv ? { nv: o.nv } : {}) });
  if (chu) bao(chu, ho === false ? '' : 'Hoàn tác', ho === false ? null : () => suaEv(i, cu, 'Đã hoàn tác', false));
  henGui();
};
const taoEv = (d, chu, nv) => { d = Object.fromEntries(Object.entries(d).filter(([, v]) => v !== undefined)); const i = 'tam-' + idMoi(); ghi(opId(i), { t: 'op', k: 'tao', e: i, d, luc: Date.now(), may: MAY, ...(nv ? { nv } : {}) }); if (chu) bao(chu, 'Hoàn tác', () => xoaEv(i)); henGui(); return i; };
const xoaEv = (i, chu) => {
  i = THAT.get(i) || i; const id = opId(i), o = lay(id), e = tatCa().get(i);
  if (o && o.k === 'tao' && !S.dangGui) ghi(id, null); else ghi(id, { t: 'op', k: 'xoa', e: i, d: {}, luc: Date.now(), may: MAY, cho: chu ? Date.now() + 7500 : 0 });
  if (chu) bao(chu, 'Hoàn tác', () => { const p = lay(id); if (o && o.k === 'tao') ghi(id, o); else if (p) ghi(id, o || null); else if (e) taoEv({ n: e.n, y: e.y, a: e.a, z: e.z, q: e.q, l: e.l, m: e.m, al: e.al }); henGui(); });
  henGui(chu ? 7600 : 0);
};
// Việc đầu tiên trùng giờ, để báo khi thêm hoặc dời
const trung = (y, a, z, tru) => trongNgay(y).find(e => e.a != null && e.i !== tru && !e.f && !e.b && !e.nghi && e.a < z && e.z > a);
const danhDau = (i, k) => { const e = tatCa().get(i); if (!e) return; if (k === 'x' && e.bai && e.bai.k >= 0) return tichBai(e.bai.mu, e.bai.k, !e.x, e); const goc = e.n.replace(/^[\s✅❌]+/u, ''), n = k === 'x' && !e.x ? '✅ ' + goc : k === 'b' && !e.b ? '❌ ' + goc : goc; suaEv(i, { n }, n === goc ? 'Đã bỏ dấu ' + e.ten : k === 'x' ? 'Xong: ' + e.ten : 'Đã bỏ: ' + e.ten); };
const doiGio = (i, y, a, chu) => { const e = tatCa().get(i); if (!e) return; const d = e.a == null ? { y, q: cong(y, cach(e.y, e.q || cong(e.y, 1))) } : { y, a, z: a + e.z - e.a }; const t = e.a != null && trung(y, a, d.z, i); suaEv(i, d, chu || 'Đã dời sang ' + ngayGan(y).toLowerCase() + (e.a == null ? '' : ' ' + gio(a)) + (t ? ', trùng với ' + t.ten : '')); };

const goi = r => { let p = r && r.payload; if (p === undefined || p === null) { const c = ((r && r.content) || []).find(c => c.type === 'text'); p = c && c.text; } if (typeof p === 'string') try { p = JSON.parse(p); } catch (e) { p = {}; } return p || {}; };
const docEv = e => {
  const o = { i: e.id, n: e.summary || '' };
  if (e.recurringEventId) o.r = e.recurringEventId;
  if (e.start && e.start.date) { o.y = e.start.date; o.q = (e.end && e.end.date) || cong(o.y, 1); }
  else if (e.start && e.start.dateTime) { const s = Date.parse(e.start.dateTime), z = Date.parse((e.end || e.start).dateTime), t = vn(s); if (isNaN(s)) return null; o.y = t.slice(0, 10); o.a = +t.slice(11, 13) * 60 + +t.slice(14, 16); o.z = o.a + Math.max(5, Math.round((z - s) / 6e4)); }
  else return null;
  if (e.location) o.l = e.location; if (e.description) o.m = String(e.description).slice(0, 600);
  const r = (e.overrideReminders || [])[0]; if (r) o.al = r.minutes || 0; if (e.availability === 'AVAILABILITY_FREE') o.f = 1;
  return e.status === 'cancelled' ? null : o;
};
const iso = (y, p) => { while (p >= 1440) { y = cong(y, 1); p -= 1440; } return y + 'T' + gioO(p) + ':00'; };
const thamSo = d => {
  const o = {};
  if (d.n != null) o.summary = d.n;
  if (d.y != null) { o.timeZone = TZ; if (d.a == null) { o.allDay = true; o.startTime = d.y + 'T00:00:00'; o.endTime = (d.q || cong(d.y, 1)) + 'T00:00:00'; } else { if (d.q === null) o.allDay = false; o.startTime = iso(d.y, d.a); o.endTime = iso(d.y, d.z); } }
  if (d.l != null) o.location = d.l; if (d.m != null) o.description = d.m;
  if (d.al != null) { if (d.al < 0) o.useDefaultReminders = false; else o.overrideReminders = [{ method: 'popup', minutes: d.al }]; }
  if (d.rr) o.recurrenceData = ['RRULE:' + d.rr];
  return o;
};
const dangLay = new Map;
const layThang = (m, ep) => {
  if (!mcp || dangLay.has(m)) return dangLay.get(m); const t = thang.get(m); if (!ep && t && Date.now() - t.luc < 240000) return;
  const p = (async () => {
    try {
      const x = new Map, gui = S.soGui || 0; let tok, n = 0;
      do { const r = goi(await mcp.callTool(CAL, 'list_events', { startTime: m + '-01T00:00:00', endTime: congT(m, 1) + '-01T00:00:00', timeZone: TZ, pageSize: 250, orderBy: 'startTime', ...(tok ? { pageToken: tok } : {}) }, { cache: { refresh: true } })); if (!Array.isArray(r.events)) { if (!n && Object.keys(r).length && !('timeZone' in r || 'accessRole' in r)) throw { code: 'la' }; } for (const e of r.events || []) { const o = docEv(e); if (o) x.set(o.i, o); } tok = r.nextPageToken; } while (tok && ++n < 12);
      dangLay.delete(m);
      if (gui !== (S.soGui || 0)) return layThang(m, true);
      const v = [...x.values()], id = 'luu-' + m, cu = lay(id); thang.set(m, { luc: Date.now(), x: v }); S.gg = 'noi'; S.luc = Date.now(); henGui();
      if (!TAI && (!cu || JSON.stringify(cu.x) !== JSON.stringify(v))) khiSan(() => ghi(id, { t: 'luu', m, luc: Date.now(), x: v }));
    } catch (e) { dangLay.delete(m); if (!thang.size || /approval|connected|reauth|policy|granted|chua_bat/.test(e && e.code)) S.gg = (e && e.code) || 'loi'; }
    doi();
  })();
  dangLay.set(m, p); return p;
};
const layCan = ep => { const n = nayY(), ms = new Set([cong(n, -7), n, cong(n, 14)].map(y => y.slice(0, 7))); if (S.v === 'lich') { const d = S.cv === 'thang' ? S.cy.slice(0, 7) + '-01' : S.cy, c = S.cv === 'thang' ? cong(congT(S.cy.slice(0, 7), 1) + '-01', -1) : S.cy; for (const y of [S.cy, dauTuan(d), cong(dauTuan(c), 6)]) ms.add(y.slice(0, 7)); } return Promise.all([...ms].map(m => layThang(m, ep))); };
let henG = 0, hanG = 0; // hẹn gửi: giữ lần sớm nhất
const henGui = (ms = 300) => { const t = Date.now() + ms; if (hanG && hanG <= t) return; clearTimeout(henG); hanG = t; henG = setTimeout(() => { hanG = 0; guiHang(); }, ms); };
const DUNG = /approval_required|server_not_connected|needs_reauth|blocked_by_policy|not_granted|permission|chua_bat/;
// Kho gửi lại bản sao của chính thay đổi đang gửi: so nội dung, không so đối tượng
const chuoiD = d => JSON.stringify(Object.keys(d || {}).sort().map(k => [k, d[k]])), cungOp = (p, q) => !!p && !!q && (p === q || p.k === q.k && p.e === q.e && p.luc === q.luc && (p.cho || 0) === (q.cho || 0) && chuoiD(p.d) === chuoiD(q.d));
const guiHang = async tay => {
  if (!mcp || S.dangGui || S.gg === 'cho') return; if (S.canPhep && !tay) return; S.dangGui = true; S.canPhep = ''; let sau = 0;
  for (const [id, o0] of ds('op').sort((a, b) => a[1].luc - b[1].luc)) {
    const o = lay(id); if (!o || o.loi && !tay || o.may !== MAY && Date.now() - o.luc < 12e4) continue; if (o.cho > Date.now()) { sau = Math.max(300, o.cho - Date.now() + 100); continue; }
    if (o.k === 'sua' && o.e.startsWith('tam-')) { ghi(id, null); continue; }
    try {
      let moi = null;
      if (o.k === 'tao') {
        const co = Date.now() - o.luc > 45000 && [...thang.values()].flatMap(t => t.x).find(e => e.n === o.d.n && e.y === o.d.y && e.a === o.d.a); // đã tạo ở lần gửi trước mà chưa kịp nhận trả lời
        moi = co || docEv(goi(await mcp.callTool(CAL, 'create_event', { ...thamSo(o.d), ...(RIENG ? { ma: o.e } : {}) }))) || null;
        if (moi) THAT.set(o.e, moi.i);
        if (moi && !co) { const t = thang.get(moi.y.slice(0, 7)); if (t) t.x.push(moi); }
        if (o.nv && moi) { const v = lay(o.nv); if (v) ghi(o.nv, { ...v, g: moi.i }); }
      } else if (o.k === 'xoa') { if (!o.e.startsWith('tam-')) await mcp.callTool(CAL, 'delete_event', { eventId: o.e }); for (const t of thang.values()) t.x = t.x.filter(e => e.i !== o.e); }
      else { await mcp.callTool(CAL, 'update_event', { eventId: o.e, ...thamSo(o.d) }); const c = tatCa().get(o.e); for (const t of thang.values()) t.x = t.x.map(e => e.i === o.e ? { ...e, ...o.d } : e); if (o.d.y && c && !(thang.get(o.d.y.slice(0, 7)) || { x: [] }).x.some(e => e.i === o.e)) { const t = thang.get(o.d.y.slice(0, 7)), g = [...thang.values()].flatMap(t => t.x).find(e => e.i === o.e); if (t && g) t.x.push(g); } }
      S.soGui = (S.soGui || 0) + 1; S.gg = 'noi'; EV = null;
      const ht = lay(id);
      if (cungOp(ht, o)) ghi(id, null); else if (o.k === 'tao' && moi) { ghi(id, null); if (ht) ghi(opId(moi.i), { ...ht, k: ht.k === 'xoa' ? 'xoa' : 'sua', e: moi.i }); }
      if (o.k === 'tao' && (!moi || o.d.rr)) { const m = o.d.y.slice(0, 7); setTimeout(() => { layThang(m, true); layThang(congT(m, 1), true); }, 900); }
    } catch (e) {
      const c = (e && e.code) || 'loi', tin = String((e && e.message) || '');
      if (DUNG.test(c)) { S.canPhep = c; break; }
      if (o.k !== 'tao' && /not.?found|404|410|deleted/i.test(tin)) { ghi(id, null); bao('Việc này không còn trên ' + (TAI ? 'lịch.' : 'Google Calendar.')); continue; }
      if (c === 'tool_error') { ghi(id, { ...o, loi: 1 }); bao('Google Calendar chưa nhận một thay đổi. Xem ở mục Màu và kính.'); continue; }
      sau = 20000; break;
    }
  }
  S.dangGui = false; doi(); if (sau) henGui(sau); else if (!S.canPhep && ds('op').some(([, o]) => !o.loi)) henGui(600);
};

// ---------- Mang dữ liệu sang nơi khác ----------
const chayLuong = async (o, L) => new Uint8Array(await new Response(new Blob([o]).stream().pipeThrough(L)).arrayBuffer());
const nen = async s => { const b = await chayLuong(s, new CompressionStream('deflate-raw')); let c = ''; for (let i = 0; i < b.length; i += 8192) c += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(c).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const giaiNen = async s => new TextDecoder().decode(await chayLuong(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), new DecompressionStream('deflate-raw')));
const TVNHE = 40; // bản gửi qua đường dẫn chỉ mang chừng này tài liệu mỗi môn, để đường dẫn không quá dài
const goiDL = nhe => { const m = new Map(tho); for (const [k, v] of phu) v === null ? m.delete(k) : m.set(k, v); return JSON.stringify({ ung_dung: 'nhip-song', v: 1, d: Object.fromEntries([...m].filter(([k]) => !/^(op|luu)-/.test(k)).map(([k, v]) => [k, nhe && v.t === 'tv' && v.x.length > TVNHE ? { ...v, x: v.x.slice(0, TVNHE) } : v])), ...(TAI ? { s: RIENG.lich() } : { th: [...new Set([...thang.keys(), ...ds('luu').map(([, d]) => d.m)])], l: [...tatCa().values()].map(e => Object.fromEntries(['i', 'r', 'n', 'y', 'a', 'z', 'q', 'l', 'm', 'al', 'f'].filter(k => e[k] != null && e[k] !== '').map(k => [k, e[k]]))) }) }); };
const chepDL = async () => { let s = goiDL(); try { s = 'NS1:' + await nen(s); } catch (e) { } try { await navigator.clipboard.writeText(s); bao('Đã chép toàn bộ dữ liệu.'); } catch (e) { hop('Chép dữ liệu', [h('p', 'Giữ vào ô, chọn tất cả rồi chép.'), h('textarea', { rows: 6, readonly: true, value: s, id: 'dl-c' })], [nut('Xong', 'chinh', dongHop)]); $('#dl-c').select(); } };

// ---------- Mục tiêu, giờ học, xếp lại ----------
const khopMuc = ten => { const k = ' ' + kd(ten).replace(/[^a-z0-9]+/g, ' ') + ' '; let o = null, d = 0; for (const [id, m] of ds('muc')) for (const w of [...(m.kw || []), kd(m.n)]) if (w && w.length > d && k.includes(' ' + w + ' ')) { o = id; d = w.length; } return o; };
const gioTuan = (m, y) => { const p = (m.ph || []).find(p => p.a <= y && y <= p.b); return p ? p.h : 0; };
const tapNgay = y => (lay('tap-' + y) || {}).x || [];
// Phút đã học và phút đã xếp của từng mục tiêu trong tuần. Phiên tập trung nằm trong một việc đã xong chỉ tính một lần.
const demTuan = w => {
  const o = {}; for (let k = 0; k < 7; k++) {
    const y = cong(w, k), a = {}, b = {};
    for (const e of trongNgay(y)) { if (e.g !== 'hoc' && !(e.g === 'lop' && /nhật/i.test(e.ten)) || e.a == null || e.nghi || e.b) continue; const m = khopMuc(e.ten); if (!m) continue; o[m] = o[m] || { l: 0, x: 0 }; o[m].x += e.z - e.a; if (e.x || e.g === 'lop' && daQua(e)) a[m] = (a[m] || 0) + e.z - e.a; }
    for (const t of tapNgay(y)) if (t.mu) b[t.mu] = (b[t.mu] || 0) + t.p;
    for (const m of new Set([...Object.keys(a), ...Object.keys(b)])) { o[m] = o[m] || { l: 0, x: 0 }; o[m].l += Math.max(a[m] || 0, b[m] || 0); }
  } return o;
};
const DI = e => { const l = kd(e.l || ''); return /\bcs ?2\b|gdqp/.test(l) ? [120, 90] : /\bcs ?1\b/.test(l) ? [30, 30] : null; };
const duongDi = y => { const L = trongNgay(y).filter(e => e.a != null && !e.nghi && DI(e)); if (!L.length) return null; const c = L.reduce((a, b) => b.z > a.z ? b : a); return { di: L[0].a - DI(L[0])[0], den: L[0], ve: c.z + DI(c)[1] }; };
const ban = (y, tru) => { const d = duongDi(y), o = trongNgay(y).filter(e => e.a != null && !e.f && !e.b && !e.nghi && !tru.has(e.i)).map(e => [e.a, e.z]); if (d) o.push([d.di, d.ve]); return o.concat([[705, 780], [1080, 1140]]); };
// Phút bắt đầu của chỗ trống đầu tiên dài dai phút trong ngày, tránh các khoảng bận B. Không có thì null
const choTrong = (y, dai, B) => { const c = cd(); for (let s = Math.max(c.ds, y === nayY() ? Math.ceil((nayP() + 10) / 15) * 15 : 0); s + dai <= c.de; s += 15) if (!B.some(([a, z]) => s < z + 10 && s + dai > a - 10)) return s; return null; };
const xepLai = viec => {
  const c = cd(), tru = new Set(viec.map(e => e.i)), them = {}, kq = [];
  for (const e of viec) {
    const dai = Math.min(e.z - e.a, 180), mu = khopMuc(e.ten) || e.ten; let ok = null;
    for (let k = 0; k < 14 && !ok; k++) {
      const y = cong(nayY(), k), t = them[y] = them[y] || { b: [], p: trongNgay(y).filter(x => x.g === 'hoc' && x.a != null && !x.b && !tru.has(x.i)).reduce((s, x) => s + x.z - x.a, 0), mu: {} };
      if (t.p + dai > c.mx || (t.mu[mu] || 0) >= 1) continue;
      const s = choTrong(y, dai, ban(y, tru).concat(t.b));
      if (s != null) { ok = { e, y, a: s }; t.b.push([s, s + dai]); t.p += dai; t.mu[mu] = (t.mu[mu] || 0) + 1; }
    }
    kq.push(ok || { e });
  } return kq;
};

// ---------- Điểm ----------
const THANG = [[8.5, 4, 'A'], [8, 3.5, 'B+'], [7, 3, 'B'], [6.5, 2.5, 'C+'], [5.5, 2, 'C'], [5, 1.5, 'D+'], [4, 1, 'D'], [0, 0, 'F']];
const diemMon = m => { let s = 0, w = 0; for (const c of m.c || []) { s += (c.d ?? c.u ?? 0) * c.w; w += c.w; } const d = w ? s / w : 0, q = THANG.find(t => d + 1e-9 >= t[0]); return { d, q: q[1], c: q[2], xong: (m.c || []).every(c => c.d != null) }; };
const gpaHk = L => { let a = 0, b = 0; for (const [, m] of L) if (m.tc > 0) { a += diemMon(m).q * m.tc; b += m.tc; } return { g: b ? a / b : 0, tc: b, a }; };
const canThi = m => { const t = (m.c || []).filter(c => c.d == null); if (t.length !== 1) return []; const c = t[0], w = m.c.reduce((s, x) => s + x.w, 0), co = m.c.reduce((s, x) => s + (x.d ?? 0) * x.w, 0); return THANG.slice(0, 6).map(([k, , ch]) => [ch, Math.ceil(((k * w - co) / c.w) * 10 - 1e-6) / 10]).filter(([, v]) => v <= 10 && v > 0); };
const soVao = s => { s = String(s).trim().replace(',', '.'); return s === '' || isNaN(s) ? null : +s; };

// ---------- Đọc câu ghi nhanh ----------
const THUSO = { hai: 1, ba: 2, tu: 3, nam: 4, sau: 5, bay: 6 };
const docTien = s => { const m = /^(\d+(?:[.,]\d+)*)\s*(k|nghìn|ngàn|tr|triệu|đ|đồng|vnd)?\s*(\d)?$/i.exec(String(s).trim()); if (!m) return null; const u = (m[2] || '').toLowerCase(), g = /^(k|ngh|ng|tr)/.test(u) ? parseFloat(m[1].replace(',', '.')) : +m[1].replace(/[.,](?=\d{3})/g, ''); return Math.round(/^tr/.test(u) ? g * 1e6 + (m[3] ? m[3] * 1e5 : 0) : /^(k|ng)/.test(u) ? g * 1000 : g); };
const docNhanh = (s, ep) => {
  const r = { goc: s.trim() }, T = '(?<![\\p{L}\\d])', D = '(?![\\p{L}\\d])'; let c = ' ' + s.replace(/\s+/g, ' ').trim() + ' ', m;
  const lam = (re, f) => { const k = new RegExp(T + '(?:' + re + ')' + D, 'iu').exec(c); if (k && f(k) !== false) { c = c.slice(0, k.index) + ' ' + c.slice(k.index + k[0].length); return true; } };
  if (lam('ghi chú:?|note:?', () => 1)) r.k = 'ghi';
  lam('(?:nhắc|nhớ|hạn chót|hạn|deadline)(?: tôi| mình)?:?', () => { r.k = r.k || 'nhac'; });
  if (/(?<![\p{L}])nộp(?![\p{L}])/iu.test(c) && !r.k) r.k = 'nhac';
  const n = nayY();
  lam('mỗi ngày|hằng ngày|hàng ngày', () => { r.rr = 'FREQ=DAILY'; });
  if (lam('mỗi tuần|hằng tuần|hàng tuần', () => 1) || lam('mỗi(?= (?:thứ|t\\d|cn|chủ))', () => 1)) r.tuan = 1;
  const sau = lam('tuần sau|tuần tới', () => 1) ? 1 : 0;
  lam('(?:ngày )?(?:(\\d{1,2})[/-](\\d{1,2})(?:[/-](20\\d\\d))?|(\\d{1,2})\\.(\\d{1,2})\\.(20\\d\\d))', k => { if (k[4]) [k[1], k[2], k[3]] = k.slice(4, 7); const d = +k[1], t = +k[2]; if (d < 1 || d > 31 || t < 1 || t > 12) return false; let y = (k[3] || n.slice(0, 4)) + '-' + p2(t) + '-' + p2(d); if (!k[3] && y < cong(n, -30)) y = +n.slice(0, 4) + 1 + y.slice(4); if (cong(y, 0) !== y) return false; r.y = y; })
    || lam('hôm nay|bữa nay|tối nay|chiều nay|sáng nay', k => { r.y = n; const b = kd(k[0]); r.bu = /^toi/.test(b) ? 't' : /^chieu/.test(b) ? 'c' : ''; }) || lam('ngày mai|sáng mai|chiều mai|tối mai|mai', k => { r.y = cong(n, 1); const b = kd(k[0]); r.bu = /^toi/.test(b) ? 't' : /^chieu/.test(b) ? 'c' : ''; }) || lam('ngày mốt|ngày kia|mốt', () => { r.y = cong(n, 2); })
    || lam('thứ ([2-7]|hai|ba|tư|năm|sáu|bảy)|t([2-7])|(chủ nhật|cn)', k => { const v = k[3] ? 0 : k[2] ? k[2] - 1 : THUSO[kd(k[1])] ?? k[1] - 1; r.y = cong(sau ? cong(dauTuan(n), 7) : n, 0); while (thu(r.y) !== v) r.y = cong(r.y, 1); });
  if (r.y) lam('(?:sáng |chiều |tối )?thứ (?:[2-7]|hai|ba|tư|năm|sáu|bảy)(?: ngày)?|chủ nhật', () => 1);
  if (sau && !r.y) r.y = cong(n, 7);
  if (r.tuan) { r.y = r.y || n; r.rr = 'FREQ=WEEKLY;BYDAY=' + ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'][thu(r.y)]; }
  lam('(?:lúc |vào lúc |từ )?(\\d{1,2})(?:\\s*(?:h|giờ|g)\\s*|:(?=\\d))([0-5]\\d(?!\\d|\\s*(?:phút|tiếng|k|tr)))?\\s*(?:(?:-|–|đến|tới)\\s*(\\d{1,2})\\s*(?:(?:(?:h|giờ|g)\\s*|:(?=\\d))([0-5]\\d(?!\\d))?)?)?(?:\\s*(sáng|chiều|tối|trưa))?', k => {
    let a = +k[1], z = k[3] == null ? null : +k[3]; if (a > 24 || z > 24) return false; const b = k[5] ? kd(k[5])[0] === 's' ? 's' : kd(k[5]).startsWith('tr') ? 'c' : kd(k[5])[0] : r.bu; if ((b === 'c' || b === 't') && a < 12 && !(kd(k[5] || '') === 'trua' && a >= 10)) { a += 12; if (z != null && z < 12) z += 12; }
    r.a = a === 24 ? 1439 : a * 60 + +(k[2] || 0); if (z != null) { r.z = z * 60 + +(k[4] || 0); if (r.z <= r.a) r.z += r.z + 720 > r.a ? 720 : 1440; }
  });
  lam('(\\d+(?:[.,]\\d+)?)\\s*(tiếng|phút)(\\s*rưỡi)?', k => { if (r.a == null) return false; r.z = r.a + Math.round(k[1].replace(',', '.') * (k[2] === 'phút' ? 1 : 60)) + (k[3] ? 30 : 0); });
  if (r.a == null) lam('(\\d+(?:[.,]\\d+)?)\\s*(k|nghìn|ngàn|tr|triệu|đ|đồng|vnd)(\\d)?|\\d{1,3}(?:[.,]\\d{3})+', k => { r.so = docTien(k[0]); r.k = r.k || 'chi'; });
  c = c.replace(/\s+/g, ' ').replace(/ [:,;](?= )/g, ''); for (let t = ''; t !== c;) { t = c; c = c.replace(/^[\s,.:;-]+|[\s,.:;-]+$/g, '').replace(/\s+(vào|lúc|ngày|ở|tại|trước|từ)$/iu, ''); }
  r.n = hoa(c) || ''; r.k = ep || r.k || (r.a != null || r.rr ? 'lich' : r.y ? 'nhac' : 'ghi');
  if (r.k === 'lich') { r.y = r.y || (r.a != null && r.a <= nayP() ? cong(n, 1) : n); r.a = r.a ?? 480; r.z = r.z || r.a + 60; }
  if (r.k === 'nhac') r.y = r.y || n;
  return r;
};
const nhomEv = ten => { const k = kd(ten); return LOPTEN.test(k) ? 'lop' : khopMuc(ten) || /^(on|hoc|lam bai|doc)\b/.test(k) ? 'hoc' : 'cn'; };
const nhomChi = s => { const k = kd(s); return /com|an |pho|bun|cafe|ca phe|tra sua|nuoc|banh|mi\b/.test(k + ' ') ? 'Ăn uống' : /xang|grab|xe|bus|ve /.test(k + ' ') ? 'Đi lại' : /sach|vo |but|photo|khoa hoc|hoc phi/.test(k + ' ') ? 'Học tập' : /nha|tro|dien|internet|wifi/.test(k) ? 'Nhà ở' : /luong|me cho|ba cho|hoc bong|thu nhap/.test(k) ? 'Thu vào' : 'Khác'; };
const CHI = ['Ăn uống', 'Đi lại', 'Học tập', 'Nhà ở', 'Sức khỏe', 'Vui chơi', 'Khác', 'Thu vào'];
