// ---------- Tài liệu theo môn ----------
// t thêm: tv (tài liệu của một môn, mã tv-<mã môn>: n tên môn, kw từ khóa thêm, rg 1 là môn thêm ngay ở đây, x tài liệu [{i mã, n tên, ty kiểu, mt giờ sửa, o d1|d2|mail|tay, u đường dẫn khi không dựng lại được từ mã,
//   g thư mục hoặc người gửi, sz cỡ, th 1 là tên tệp có tên môn, lo loại tự chọn, gh ghim, x đã đọc, tay 1 là tự thêm}], an mã đã bỏ khỏi môn, td thư mục tự theo dõi {mã: tên}, dm mail đã đọc thân, luc lần tìm gần nhất)
// Ghi chú gắn môn ở trường mh (mã môn, '-' là không gắn); th 1 là bản tổng hợp, tep 1 là chữ rút từ một tệp đưa lên.
const TVK = { tm: 'Thư mục', pdf: 'PDF', bt: 'Bảng tính', tc: 'Trình chiếu', tl: 'Tài liệu', ch: 'Chữ', ma: 'Mail', ng: 'Đường dẫn' };
const TVL = [['ng', 'Nguồn học'], ['gh', 'Đã ghim'], ['th', 'Bản tổng hợp'], ['ct', 'Công thức, tóm tắt'], ['gi', 'Giáo trình, bài giảng'], ['bt', 'Bài tập'], ['de', 'Đề thi, kiểm tra'], ['kh', 'Khác'], ['tm', 'Thư mục'], ['ma', 'Mail'], ['ghi', 'Ghi chú và tệp đã đưa lên'], ['bo', 'Thẻ ôn']], TVCHON = TVL.filter(([k]) => /^(ct|gi|bt|de|kh)$/.test(k));
const tvTach = s => kd(String(s || '').normalize('NFC').replace(/(\p{Ll})(\p{Lu})/gu, '$1 $2')).replace(/[^a-z0-9]+/g, ' ').trim();
// Dạng để so tên: không dấu, y thành i, số La Mã thành số
const tvChuan = s => tvTach(s).replace(/\biii\b/g, '3').replace(/\bii\b/g, '2').replace(/\bi\b/g, '1').replace(/y/g, 'i');
const TVBO = /\bthpt\b|\bdgnl\b|danh gia nang luc|\bv act\b|\bhsa\b|\btsa\b|\b(?:lop|toan|li|hoa|dai so|giai tich) 1[0-2]\b/; // tài liệu ôn vào đại học
const tvTy = m => /folder/.test(m) ? 'tm' : /pdf/.test(m) ? 'pdf' : /spreadsheet|excel|csv/.test(m) ? 'bt' : /presentation|powerpoint/.test(m) ? 'tc' : /document|word/.test(m) ? 'tl' : /text/.test(m) ? 'ch' : '';
const tvU = x => linkOk(x.u) || (x.ty === 'tm' ? 'https://drive.google.com/drive/folders/' : x.ty === 'bt' ? 'https://docs.google.com/spreadsheets/d/' : x.ty === 'tl' ? 'https://docs.google.com/document/d/' : 'https://drive.google.com/file/d/') + encodeURIComponent(x.i) + (x.ty === 'tm' ? '' : x.ty === 'bt' || x.ty === 'tl' ? '/edit' : '/view');
const maDrive = u => { const m = /^https:\/\/(?:drive|docs)\.google\.com\/(?:.*?\/)?(?:d|folders)\/(?:e\/)?([\w-]{15,})/.exec(u) || /^https:\/\/drive\.google\.com\/.*[?&]id=([\w-]{15,})/.exec(u); return m && !/\/forms\//.test(u) ? m[1] : ''; };
const tyLink = u => /\/folders\//.test(u) ? 'tm' : /\/spreadsheets\//.test(u) ? 'bt' : /\/document\//.test(u) ? 'tl' : /\/presentation\//.test(u) ? 'tc' : maDrive(u) ? '' : 'ng';
const tvNgay = ms => { if (!ms) return ''; const y = vn(ms).slice(0, 10); return y.slice(0, 4) === nayY().slice(0, 4) || cach(y, nayY()) < 200 ? luc1(ms) : dm(y) + '/' + y.slice(0, 4); };
const bam = s => { let a = 5381; for (const c of s) a = (a * 33 ^ c.codePointAt(0)) >>> 0; return a.toString(36) + s.length.toString(36); };

// Danh sách môn: gộp môn ở phần Điểm với mục tiêu cùng tên, thêm môn tự tạo ở đây
let TVM = null;
const tvMon = () => {
  const TV = ds('tv'); if (TVM && TVM.g === L) return TVM.x;
  const G = ds('muc').map(([id, m]) => ({ id, m, n: hoa(m.n.replace(/^ôn\s+/i, '')) })), da = new Set, M = [], doc = new Map(TV);
  for (const [id, m] of ds('mon')) { const q = G.find(g => !da.has(g.id) && (kd(g.n) === kd(m.n) || (g.m.kw || []).includes(kd(m.n)))); if (q) da.add(q.id); M.push({ k: id, n: m.n, ids: [id, ...(q ? [q.id] : [])], kw: q ? q.m.kw || [] : [], hk: m.hk || 'HK?', o: m.o ?? 99 }); }
  for (const g of G) if (!da.has(g.id)) M.push({ k: g.id, n: g.n, ids: [g.id], kw: g.m.kw || [], hk: g.m.gr === 'mon' ? 'Môn khác' : 'Ngoài trường', o: g.m.o ?? 99 });
  const co = new Set(M.flatMap(m => m.ids)); for (const [id, v] of TV) if (!co.has(id.slice(3))) M.push({ k: id.slice(3), n: v.n || 'Môn cũ', ids: [id.slice(3)], kw: [], hk: 'Tự thêm', o: 99, rg: 1 });
  const TT = h => /^HK/.test(h) ? 0 : { 'Môn khác': 1, 'Tự thêm': 2 }[h] || 3;
  for (const m of M) {
    m.id = 'tv-' + (m.ids.find(i => doc.has('tv-' + i)) || m.k); m.v = doc.get(m.id) || null;
    const W = tvTach(m.n).split(' ').filter(Boolean), so = /^\d+$/.test(W[W.length - 1]) ? W.pop() : '', tat = W.length > 2 || W.length > 1 && so ? W.map(w => w[0]).join('') + so : ''; // giải tích 1 → gt1, đại số tuyến tính → dstt
    m.tu = [...new Set([m.n, kd(m.n), ...m.kw, ...((m.v && m.v.kw) || []), tat].map(s => s.trim()).filter(s => s.length > 1))];
    m.re = [...new Set(m.tu.map(s => tvChuan(s).replace(/([a-z])(\d)/g, '$1 $2')))].filter(s => s.length > 1).map(c => new RegExp('(?<![a-z0-9])' + c.split(' ').join(' ?') + (/\d$/.test(c) ? '(?!\\d)' : '(?![a-z0-9])'), 'g'));
  }
  M.sort((a, b) => TT(a.hk) - TT(b.hk) || (a.hk < b.hk ? -1 : a.hk > b.hk ? 1 : 0) || a.o - b.o); TVM = { g: L, x: M }; return M;
};
const tvLay = k => tvMon().find(m => m.k === k || m.ids.includes(k)) || null, tvMuc = m => m.ids.find(i => i.startsWith('muc-')) || '';
// Tên này thuộc môn nào: cụm dài nhất thắng, "Thí nghiệm vật lý 1" không rơi vào Vật lý 1
const tvKhoa = s => { const t = tvChuan(s), K = [], o = []; if (!t) return o; for (const m of tvMon()) for (const r of m.re) for (const q of t.matchAll(r)) K.push([q.index, q.index + q[0].length, m.k]); K.sort((a, b) => b[1] - b[0] - (a[1] - a[0])); for (const k of K) if (!o.some(p => p[2] !== k[2] && p[0] < k[1] && k[0] < p[1])) o.push(k); return [...new Set(o.map(k => k[2]))]; };
const tvThuoc = (ten, tm) => { if (TVBO.test(tvChuan(ten + ' ' + (tm || '')))) return []; const K = tvKhoa(ten); return K.length ? K : tvKhoa(tm); };
const tvLoai = x => {
  if (x.lo) return x.lo; if (x.ty === 'tm' || x.ty === 'ma') return x.ty; const s = ' ' + tvTach(x.n) + ' ';
  if (/ record /.test(s)) return 'gi'; if (/(?<!\p{L})(?<!(?:chủ|vấn|chuyên|tiêu|mô|nhan)\s)đề(?!\p{L})(?!\s*cương)/iu.test(String(x.n).normalize('NFC')) || / (de (thi|on|gk|ck|giua|cuoi|minh hoa|du doan|tham khao|kiem tra)|giai de|exam|midterm|final|quiz|mock|kiem tra) /.test(s)) return 'de';
  if (/ (cong thuc|tom tat|ly thuyet|formula|cheat ?sheet|so do tu duy|mindmap) /.test(s)) return 'ct'; if (/ (bai tap|btvn|btl|bt|loi giai|vi du|homework|exercises?|problems?|worksheet|workbook) /.test(s)) return 'bt';
  return / (giao trinh|sach|bai giang|slides?|chuong|chapter|lesson|lecture|unit|bai|buoi|de cuong|syllabus|giao an|textbook) /.test(s) ? 'gi' : 'kh';
};

// Thêm tài liệu vào một môn. Giữ những gì bạn đã đánh dấu, bỏ bản trùng, không đưa lại thứ bạn đã bỏ.
const tvDau = x => x.sz ? tvTach(x.n).slice(0, 60) + '|' + x.sz : x.i, tvGiu = x => x.gh || x.x || x.tay || x.lo ? 1 : 0;
const tvXepHang = X => X.sort((a, b) => tvGiu(b) - tvGiu(a) || (b.ty === 'tm') - (a.ty === 'tm') || (b.th || 0) - (a.th || 0) || b.mt - a.mt);
const tvGop = (m, moi, them) => {
  const cu = lay(m.id), v = cu || { t: 'tv', n: m.n, x: [] }, M = new Map(v.x.map(x => [x.i, x])), an = new Set(v.an || []), D = new Set(v.x.map(tvDau));
  for (const x of moi) {
    const c = M.get(x.i), d = tvDau(x); if (x.tay) { an.delete(x.i); an.delete(d); }
    if (c) { if (x.o === 'mail' && c.o !== 'mail') continue; const giu = {}; for (const k of ['lo', 'gh', 'x', 'tay', 'th']) if (c[k]) giu[k] = c[k]; M.set(x.i, { ...x, ...(c.tay && x.o !== 'tay' ? { n: c.n } : {}), ...giu, ...(x.g || !c.g ? {} : { g: c.g }) }); continue; }
    if (an.has(x.i) || an.has(d) || D.has(d)) continue; D.add(d); M.set(x.i, x);
  }
  const s = { ...v, n: m.n, x: tvXepHang([...M.values()]).slice(0, 160), ...(v.an ? { an: [...an] } : {}), ...them }, bo = ({ luc, ...r }) => JSON.stringify(r);
  if (!cu || bo(cu) !== bo(s) || them && them.luc) ghi(m.id, s); return s.x.length - v.x.length;
};
const tvSuaX = (m, i, d) => { const v = lay(m.id); if (v) ghi(m.id, { ...v, x: v.x.map(x => { if (x.i !== i) return x; const y = { ...x, ...d }; for (const k in y) if (!y[k] && k !== 'n' && k !== 'mt' && k !== 'ty') delete y[k]; return y; }) }); };
// Tệp mới trên Drive và mail vừa đọc: đưa vào đúng môn
const tvGom = () => {
  if (RIENG || !S.san) return; const t = lay('tl'), Y = ds('gy'), sg = [tvMon().map(m => m.tu.join()).join('|'), t && t.x.length + '.' + Math.max(0, ...t.x.map(x => x.mt)) + '.' + (t.an || []).length, Y.length, Math.max(0, ...Y.map(([, v]) => v.d))].join('#'); if (S.tvSg === sg) return; S.tvSg = sg;
  const M = new Map, vao = (K, x) => { for (const k of K) { if (!M.has(k)) M.set(k, []); M.get(k).push(x); } };
  if (t) { const an = new Set(t.an || []); for (const x of t.x) { if (an.has(x.i) || /folder/.test(x.ty)) continue; const g = (t.tm || {})[x.p] || '', K = tvKhoa(x.n); vao(tvThuoc(x.n, g), { i: x.i, n: x.n, ty: tvTy(x.ty), mt: x.mt, o: x.o, ...(x.sz ? { sz: x.sz } : {}), ...(g ? { g } : {}), ...(K.length ? { th: 1 } : {}) }); } }
  for (const [id, v] of Y) if (v.s === 'mail' && (v.tp || / (tai lieu|tai nguyen|file|de thi|cong thuc|record|slide|bai giang|loi giai|sach) /.test(' ' + tvTach(v.n) + ' ')) && v.u) vao(tvKhoa(v.n), { i: 'm' + id.slice(5), n: tenGon(v.n), ty: 'ma', mt: v.d, o: 'mail', u: v.u, ...(v.g ? { g: v.g } : {}) });
  for (const [k, X] of M) { const m = tvLay(k); if (m) tvGop(m, X); }
};

// ---------- Tìm trong Drive và mail cho một môn ----------
const cho = n => CANTAY.test((NT[n.k] || {}).ma || ''); // nguồn đang chờ bạn cho phép: không tự gọi lại
const tvLoiNg = (n, e) => { const c = (e && e.code) || '', s = loiNg(n, e); if (CANTAY.test(c)) { NT[n.k] = { ...(NT[n.k] || {}), ma: c, loi: s }; catL('ns-ng', NT); } return s; };
const TVD = {}; let tvChuoi = Promise.resolve();
const linkMail = s => { // đường dẫn Drive trong thân mail, kèm chữ đứng trước nó
  const o = []; let truoc = ''; for (const l of locKin(s).split('\n')) {
    const U = [...l.matchAll(/https:\/\/[^\s\]\[)(<>"']+/g)].map(q => q[0].replace(/[.,;:]+$/, '')), chu = l.replace(/https?:\/\/\S+/g, ' ').replace(/^[\s\-–•*\d.)\]\[(]+/, '').replace(/[\s:：([\]→>-]+$/, '').trim();
    for (const u of new Set(U)) { const i = maDrive(u); if (i && !o.some(q => q.i === i)) o.push({ i, u, n: cat(chu.length > 3 ? chu : truoc, 120) }); } if (chu.length > 3) truoc = chu;
  } return o;
};
const tvTim = (m0, tay) => {
  const T = TVD[m0.k] = TVD[m0.k] || {}; if (T.dang || !mcp || RIENG) return; const thieu = tay ? [] : NGUON.filter(cho); if (thieu.length === NGUON.length) return; T.thieu = thieu; T.dang = 1; T.thu = Date.now(); T.loi = ''; if (S.v === 'tai-lieu') ve();
  return tvChuoi = tvChuoi.then(async () => {
    const m = tvLay(m0.k); if (!m) return; const v = lay(m.id) || {}, X = [], loi = [], tu = m.tu.slice(0, 9), cua = s => tvKhoa(s).includes(m.k), dm1 = new Set(v.dm || []); let ok = 0;
    loi.push(...thieu.map(n => loiNg(n, NT[n.k])).map((s, i) => /Trang|Chưa/.test(s) ? thieu[i].sv + ': ' + s : s)); const N = NGUON.filter(n => n.k !== 'mail' && !thieu.includes(n) && !(n.k === 'd2' && !tay && (NT.d2 || {}).ma === 'server_not_connected'));
    await Promise.all(N.map(async n => {
      try {
        const F = ((await goiMcp(n.sv, 'search_files', { query: tu.map(s => "title contains '" + s.replace(/[\\']/g, '\\$&') + "'").join(' or '), pageSize: 80, excludeContentSnippets: true })).files || []).filter(f => f && f.id && f.title), tm = {}, da = new Set;
        const nap = (f, trong) => { if (da.has(f.id) || /^(image|video|audio)\//.test(f.mimeType || '') || /json|zip|octet|shortcut|google-apps\.(form|map|site|script)/.test(f.mimeType || '')) return; const K = tvThuoc(f.title, trong ? tm[f.parentId] : ''), th = cua(f.title); if (TVBO.test(tvChuan(f.title)) || (th ? 0 : trong ? tvKhoa(f.title).length : !K.includes(m.k))) return; da.add(f.id); const g = cat(tm[f.parentId] || '', 80); X.push({ i: f.id, n: cat(f.title, 160), ty: tvTy(f.mimeType || ''), mt: Date.parse(f.modifiedTime) || 0, o: n.k, ...(+f.fileSize ? { sz: +f.fileSize } : {}), ...(g ? { g } : {}), ...(th ? { th: 1 } : {}) }); };
        const TM = F.filter(f => /folder/.test(f.mimeType || '')); for (const f of TM) tm[f.id] = f.title;
        const hopM = TM.filter(f => cua(f.title) && !TVBO.test(tvChuan(f.title))), idM = new Set(hopM.map(f => f.id)), goc = hopM.filter(f => !idM.has(f.parentId)).sort((a, b) => (Date.parse(b.viewedByMeTime) || 0) - (Date.parse(a.viewedByMeTime) || 0) || Date.parse(b.modifiedTime) - Date.parse(a.modifiedTime)).slice(0, 6), id = [...new Set([...Object.keys(v.td || {}), ...tvNguon(m).filter(q => tyLink(q.u || '') === 'tm').map(q => maDrive(q.u)), ...goc.map(f => f.id)])].filter(Boolean).slice(0, 12);
        for (const f of goc) nap(f); for (const q of tvNguon(m)) if (q.u) tm[maDrive(q.u)] = tm[maDrive(q.u)] || q.n; for (const [i, t] of Object.entries(v.td || {})) tm[i] = tm[i] || t; let trang = '';
        for (let k = 0; id.length && k < 2; k++) {
          const hoi = (p, I = id) => goiMcp(n.sv, 'search_files', { query: I.map(i => "'" + i + "' in ancestors").join(' or '), orderBy: 'modifiedTime desc', pageSize: 100, excludeContentSnippets: true, ...(p ? { pageToken: p } : {}) });
          let r; try { r = await hoi(trang); } catch (e) { if (CANTAY.test((e && e.code) || '')) throw e; if (k) break; const RR = await Promise.all(id.map(i => hoi('', [i]).catch(() => goiMcp(n.sv, 'search_files', { query: "parentId = '" + i + "'", pageSize: 100, excludeContentSnippets: true }).catch(() => ({}))))); r = { files: RR.flatMap(x => x.files || []) }; } // một thư mục hỏng hoặc thuộc tài khoản kia thì hỏi từng cái
          const R = (r.files || []).filter(f => f && f.id && f.title); for (const f of R) if (/folder/.test(f.mimeType || '')) tm[f.id] = f.title; for (const f of R) if (!/folder/.test(f.mimeType || '')) nap(f, 1); trang = r.nextPageToken; if (!trang) break;
        }
        for (const f of F) if (!/folder/.test(f.mimeType || '')) nap(f); ok++;
      } catch (e) { if (!(n.k === 'd2' && e && e.code === 'server_not_connected')) loi.push(tvLoiNg(n, e)); }
    }));
    const dmMoi = []; if (!thieu.includes(NGUON[0])) try {
      const c = tu.filter(s => s !== kd(m.n)).map(s => '"' + s.replace(/"/g, '') + '"').join(' '), r = await goiMcp('Gmail', 'search_threads', { query: '{' + c + '} {has:attachment has:drive has:document has:spreadsheet has:presentation "drive.google.com" "docs.google.com"} -in:sent newer_than:400d', pageSize: 25 }), co = new Set, D = [];
      for (const t of r.threads || []) { const q = (t.messages || []).slice().sort((a, b) => Date.parse(b.date) - Date.parse(a.date))[0], u = linkOk(t.viewUrl || q && q.viewUrl); let u1 = u; try { u1 = decodeURIComponent(u); } catch (e) { } if (!q || !u || TRUONG && !u1.includes(TRUONG) || KIN.test(q.subject || '')) continue; const K = tvKhoa(q.subject || ''), ky = khoaTen(q.subject); if (!(K.includes(m.k) || !K.length && cua(q.snippet || '')) || co.has(ky)) continue; co.add(ky); const g = cat(((q.addressDisplayNames || []).find(x => x.emailAddress === q.sender) || {}).displayName || '', 60), d = Date.parse(q.date) || 0; X.push({ i: 'm' + t.id, n: tenGon(q.subject) || 'Mail', ty: 'ma', mt: d, o: 'mail', u, ...(g ? { g } : {}) }); D.push({ id: t.id, d, g, K }); }
      ok++; const Q = [], co1 = new Set((v.x || []).map(x => x.i)); await Promise.all(D.filter(x => !dm1.has(x.id)).slice(0, 8).map(async x => { try { const M = (await goiMcp('Gmail', 'get_thread', { threadId: x.id })).messages || []; dmMoi.push(x.id); for (const q of linkMail(M.map(y => y.plaintextBody || '').join('\n'))) if (!co1.has(q.i) && !Q.some(z => z.i === q.i)) Q.push({ ...q, d: x.d, g: x.g, K: x.K }); } catch (e) { } }));
      let hoiTen = 0; await Promise.all(Q.slice(0, 40).map(async q => { // hỏi Drive tên thật của tệp, không được thì giữ chữ đứng trước đường dẫn
        let ten = '', ty = tyLink(q.u); if (hoiTen++ < 10) for (const n of N.slice().reverse()) try { const r = await goiMcp(n.sv, 'get_file_metadata', { fileId: q.i, excludeContentSnippets: true }), f = r.file || r; if (f && f.title) { ten = cat(f.title, 160); ty = tvTy(f.mimeType || '') || ty; break; } } catch (e) { if (CANTAY.test((e && e.code) || '')) break; }
        const K1 = tvKhoa(q.n), K = K1.length ? K1 : tvKhoa(ten).length ? tvKhoa(ten) : q.K, x = { i: q.i, n: ten || q.n || 'Tài liệu trong mail', ty, mt: q.d, o: 'mail', u: q.u, ...(q.g ? { g: q.g } : {}) }; if (!K1.length && K.length > 1) return;
        if (K.includes(m.k)) X.push(x); for (const k of K1) if (k !== m.k) { const m2 = tvLay(k); if (m2) tvGop(m2, [x]); } // mail môn này có đường dẫn của môn khác
      }));
    } catch (e) { loi.push(tvLoiNg(NGUON[0], e)); }
    const m2 = tvLay(m.k); if (m2 && ok) { X.sort((a, b) => (a.o === 'mail') - (b.o === 'mail')); tvGop(m2, X, { ...(loi.length > thieu.length ? {} : { luc: Date.now() }), dm: [...dm1, ...dmMoi].slice(-60) }); } T.loi = [...new Set(loi)].join(' ');
  }).catch(() => { T.loi = 'Chưa tìm được, trang sẽ tự thử lại.'; }).then(() => { T.dang = 0; ve(); });
};
// Tự tìm lại: môn đang mở sau 12 giờ, các môn khác lần lượt mỗi ngày một lần
const tvCan = () => {
  if (RIENG || !mcp || !S.san || !batNg() || document.hidden || !NGUON.every(n => (NT[n.k] || {}).luc || (NT[n.k] || {}).ma)) return; const n = Date.now(), duoc = m => { const t = TVD[m.k] || {}; return n - (t.thu || 0) > (t.loi ? 36e5 : 9e5); }, tuoi = m => ((TVD[m.k] || {}).thieu || []).some(q => !cho(q)) ? 1e13 : n - ((m.v || {}).luc || 0), M = tvMon();
  const c = S.v === 'tai-lieu' && M.find(m => m.k === S.tvm); if (c && tuoi(c) > 432e5 && duoc(c)) return void tvTim(c);
  if (Object.values(TVD).some(t => t.dang) || !NGUON.some(q => q.k !== 'mail' && (NT[q.k] || {}).luc && !cho(q)) || n - (S.tvNen || 0) < 15e4) return; const x = M.filter(m => tuoi(m) > 864e5 && duoc(m)).sort((a, b) => tuoi(b) - tuoi(a))[0]; if (x) { S.tvNen = n; tvTim(x); }
};

// ---------- Trang Tài liệu ----------
const TVC = new Set; let TVMO = ''; // TVC: đang chọn, TVMO: nhóm đang mở hết
const tvGhi = m => ds('ghi').filter(([, v]) => v.mh ? m.ids.includes(v.mh) : tvKhoa(v.n.split('\n')[0]).includes(m.k)), tvBo = m => GON ? [] : ds('bo').filter(([, b]) => b.mu ? m.ids.includes(b.mu) : tvKhoa(b.n).includes(m.k)), tvTen = k => (k && k !== '-' && tvLay(k) || {}).n || '';
const tvS = m => tvMuc(m) || (m.rg ? m.id : m.k), tvNguon = m => m.ids.concat(m.id).flatMap(i => (lay(maSach(i)) || { x: [] }).x.map(q => ({ ...q, mu: i }))); // nguồn học của môn, kể cả sách giấy
const tvTep = m => { const N = new Set(tvNguon(m).map(q => maDrive(q.u || '')).filter(Boolean)); return ((m.v || {}).x || []).filter(x => !N.has(x.i)); }, tvDem = m => tvTep(m).length + tvNguon(m).length + tvGhi(m).length + tvBo(m).length;
const tvChua = () => { if (RIENG) return []; const co = new Set(ds('tv').flatMap(([, v]) => [...v.x.map(x => x.i), ...(v.an || [])])), td = new Set(ds('tv').flatMap(([, v]) => Object.keys(v.td || {}))); return nhomTl().filter(g => !td.has(g.k) && !g.L.every(x => co.has(x.i)) && !tvThuoc(g.ten, '').length && !g.L.some(x => tvThuoc(x.n, '').length)); };
const tvMo = k => { const m = tvLay(k); if (m) S.tvm = m.k; $('#tl-q').value = ''; TVMO = ''; TVC.clear(); nhoXem(); if (S.v === 'tai-lieu') { ve(); tvCan(); } else di('tai-lieu'); };
const tvMuc1 = m => { // mọi thứ của một môn, thành các dòng cùng dạng
  const N = tvNguon(m).map(q => { const v = layS(q.mu), u = linkOk(q.u), i = maDrive(u); return { ...(i && !/\/folders\//.test(u) ? { c: 's:' + q.mu + ':' + q.i } : {}), m, s: q, u, chinh: v.c === q.i, n: q.n, mt: 0, l: 'ng', t: [q.g, !v.c && v.gy === q.i && 'Gợi ý: bắt đầu với nguồn này.'], ...(i ? { x: { i, n: q.n, ty: tyLink(u), o: 'tay', u } } : {}) }; });
  const X = tvTep(m).map(x => ({ c: 'x:' + m.k + ':' + x.i, m, x, n: x.n, mt: x.mt, l: x.gh ? 'gh' : tvLoai(x), t: [TVK[x.ty], tvNgay(x.mt), x.g, x.x && 'đã đọc'] }));
  const G = tvGhi(m).map(([id, v]) => { const [d, ...r] = v.n.split('\n'); return { c: 'g:' + id, m, g: id, n: d, mt: v.luc, l: v.gm ? 'gh' : v.th ? 'th' : 'ghi', t: [v.th ? 'Claude soạn' : v.tep ? 'Tệp đã đưa lên' : 'Ghi chú', tvNgay(v.luc), cat(r.join(' '), 60)] }; });
  return [...N, ...X, ...G, ...tvBo(m).map(([id, b]) => ({ m, b: id, n: b.n, mt: b.luc || 0, l: 'bo', t: [b.x.length + ' thẻ', denHan(id).length ? denHan(id).length + ' thẻ cần ôn' : 'hết thẻ hôm nay'] }))];
};
const soTen = new Intl.Collator('vi', { numeric: true }), tvSap = L => L.sort((a, b) => { if (a.s && b.s) return 0; const p = vn(a.mt).slice(0, 10), q = vn(b.mt).slice(0, 10); return p === q ? soTen.compare(a.n, b.n) : p < q ? 1 : -1; });
const tvDong = (r, coMon) => {
  if (r.s) return h('div.tlr.ngu', { 'data-tl': 's:' + r.s.i }, r.c ? h('label.tlc', h('input', { type: 'checkbox', checked: TVC.has(r.c), 'aria-label': 'Chọn ' + r.n, 'data-k': 'c' + r.c, onchange: v => { v.target.checked ? TVC.add(r.c) : TVC.delete(r.c); veTlChon(); } })) : h('span.tlc', ic(r.x ? 'tep' : 'sach')),
    h('div', h(r.u ? 'a.tln' : 'div.tln', r.u ? { href: r.u, target: '_blank', rel: 'noopener' } : null, h('b', r.n), h('span', [coMon && r.m.n, ...r.t].filter(Boolean).map(t => t.replace(/\.$/, '')).join('. '))), nut(r.chinh ? 'Nguồn chính' : 'Chọn làm chính', 'nho', () => chonSach(r.s.mu, r.s.i), { 'aria-pressed': String(r.chinh), 'aria-label': (r.chinh ? 'Nguồn chính: ' : 'Chọn làm chính: ') + r.n, 'data-k': 'p' + r.s.mu + r.s.i })),
    nut(ic('them'), 'tron tran', () => formSach(r.s.mu, r.s.i), { 'aria-label': 'Sửa ' + r.n, 'data-k': 'v' + r.s.mu + r.s.i }));
  const meta = [coMon && r.m.n, ...r.t].filter(Boolean).join(', '), nd = [h('b', r.n), h('span', meta)];
  return h('div.tlr' + (r.x && r.x.x ? '.doc' : ''), { 'data-tl': r.c || 'b:' + r.b }, r.c ? h('label.tlc', h('input', { type: 'checkbox', checked: TVC.has(r.c), 'aria-label': 'Chọn ' + r.n, 'data-k': 'c' + r.c, onchange: v => { v.target.checked ? TVC.add(r.c) : TVC.delete(r.c); veTlChon(); } })) : h('span.tlc', ic('the')),
    r.x ? h('a.tln', { href: tvU(r.x), target: '_blank', rel: 'noopener' }, nd) : h('button.tln', { type: 'button', 'data-k': 'n' + (r.c || r.b), onclick: () => r.b ? denHan(r.b).length ? (di('the-on'), batOn(r.b)) : xemBo(r.b) : tvXem(r.g) }, nd),
    r.x ? nut(ic('them'), 'tron tran', () => tvViec(r.m, r.x.i), { 'aria-label': 'Việc khác với ' + r.n, 'data-k': 'v' + r.c }) : h('span'));
};
const veTaiLieu = () => {
  tvGom(); const M = tvMon(), C = tvChua(), q = $('#tl-q').value.trim(); if (S.tvm !== '?' && !M.some(m => m.k === S.tvm) || S.tvm === '?' && !C.length) { const T = ds('thi').filter(([, t]) => t.y >= nayY()).sort((a, b) => a[1].y < b[1].y ? -1 : 1).map(([, t]) => M.find(m => m.ids.includes(t.mu) || tvKhoa(t.n).includes(m.k))).find(Boolean); S.tvm = (T || M.slice().sort((a, b) => tvDem(b) - tvDem(a))[0] || {}).k || ''; }
  const m = M.find(m => m.k === S.tvm), T = (m && TVD[m.k]) || {}, D = M.map(m => [m.k, m.n, m.hk, tvDem(m)]), H = [...new Set(D.map(d => d[2]))], AI = coAi();
  $('#tl-mo').textContent = RIENG ? 'Đường dẫn, ghi chú và tệp đã đưa lên, chia theo từng môn.' : 'Tệp trên Google Drive, mail, ghi chú và thẻ ôn, gom theo từng môn. Đánh dấu vài tài liệu để Claude tổng hợp.';
  dat('#tl-mon', [D, S.tvm, C.length], () => [
    h('label.tlchon', 'Môn', (() => { const s = h('select', { 'data-k': 'chon', id: 'tl-s' }, H.map(g => h('optgroup', { label: g }, D.filter(d => d[2] === g).map(d => h('option', { value: d[0] }, d[1] + (d[3] ? ' (' + d[3] + ')' : ''))))), C.length ? h('option', { value: '?' }, 'Chưa xếp môn (' + C.length + ')') : null); s.value = S.tvm; s.onchange = () => { s.value === '?' ? (S.tvm = '?', TVC.clear(), $('#tl-q').value = '', nhoXem(), ve()) : tvMo(s.value); }; return s; })()),
    h('div.tlds', H.map(g => [h('h3', g), D.filter(d => d[2] === g).map(d => nut([h('span', d[1]), h('small.so', d[3] || '')], '', () => tvMo(d[0]), { 'aria-pressed': String(d[0] === S.tvm), 'data-k': 'm' + d[0] }))]), C.length ? [h('h3', 'Mới'), nut([h('span', 'Chưa xếp môn'), h('small.so', C.length)], '', () => { S.tvm = '?'; TVC.clear(); $('#tl-q').value = ''; nhoXem(); ve(); }, { 'aria-pressed': String(S.tvm === '?'), 'data-k': 'm?' })] : null),
    nut('Thêm môn', 'nho', () => tvSua(), { 'data-k': 'tm' })]);
  if (S.tvm === '?' && !q) {
    dat('#tl-dau', ['?', C.length], () => [h('h2', 'Chưa xếp môn'), h('p.phu', 'Tệp mới trên Google Drive mà tên không nói rõ thuộc môn nào. Chọn môn một lần, lần sau trang tự nhớ thư mục đó.')]);
    return void dat('#tl-ds', ['?', C.map(g => [g.k, g.ten, g.mt, g.L.length]), D.map(d => d[1])], () => { veTlChon(); return C.slice(0, 40).map(g => h('div.tlx', h('div', h('b', g.ten), h('span', [g.nhom ? g.L.length + ' tệp' : loaiTl(g.L[0].ty), luc1(g.mt)].join(', '))), h('div.nuts', (() => { const s = chon('tlx-' + g.k, [['', 'Xếp vào môn'], ...M.map(m => [m.k, m.n])], ''); s.setAttribute('aria-label', 'Xếp ' + g.ten + ' vào môn'); s.onchange = () => tvGan(g, s.value); return s; })(), g.nhom || !g.L[0].u ? null : h('a.nutlk.phu2', { href: g.L[0].u, target: '_blank', rel: 'noopener' }, 'Mở'), nut('Ẩn', 'tran', () => { const t = lay('tl'), an = t.an || []; ghi('tl', { ...t, an: [...an, ...g.L.map(x => x.i)].slice(-300) }); bao('Đã ẩn ' + g.ten, 'Hoàn tác', () => ghi('tl', { ...lay('tl'), an })); }, { 'aria-label': 'Ẩn ' + g.ten })))); });
  }
  if (!m) { dat('#tl-dau', 'trong', () => [h('h2', 'Chưa có môn nào'), h('p.trong', GON ? 'Bấm Thêm môn để bắt đầu chia tài liệu.' : 'Thêm môn ở đây hoặc ở mục Môn học, tài liệu sẽ gom về theo tên môn.')]); return void dat('#tl-ds', 'trong', () => { veTlChon(); return []; }); }
  const thi = ds('thi').map(([, t]) => t).filter(t => t.y >= nayY() && (m.ids.includes(t.mu) || tvKhoa(t.n).includes(m.k))).sort((a, b) => a.y < b.y ? -1 : 1)[0], luc = (m.v || {}).luc;
  dat('#tl-dau', [m.k, m.n, tvDem(m), T.dang, T.loi, luc && luc1(luc), thi && thi.y, nayY(), !!mcp], () => [h('div.dauthe', h('h2', m.n), h('div.nuts', nut('Thêm tài liệu', 'nho chinh', () => tvThem(), { 'data-k': 'them' }), !RIENG && nut(T.dang ? 'Đang tìm…' : 'Tìm lại', 'nho', () => tvTim(m, 1), { disabled: !!T.dang || !mcp, 'data-k': 'tim' }), nut('Từ khóa', 'nho', () => tvSua(m), { 'data-k': 'kw' }))),
    h('p.phu', { 'aria-live': 'polite' }, [tvDem(m) + ' mục', thi && (thi.y === nayY() ? 'thi hôm nay' : 'còn ' + cach(nayY(), thi.y) + ' ngày tới ngày thi'), T.dang ? 'đang tìm trong Drive và mail' : luc && !RIENG ? 'tìm lần cuối ' + luc1(luc) : ''].filter(Boolean).join(', ')), T.loi && h('p.hai', T.loi)]);
  const R = q ? M.flatMap(tvMuc1) : tvMuc1(m), kq = tvTach(q).split(' ').filter(Boolean), Rq = q ? R.filter(r => { const s = ' ' + tvTach([r.m.n, r.n, r.x && r.x.g].join(' ')); return kq.every(w => s.includes(w)); }) : R;
  dat('#tl-ds', [m.k, q, TVMO, AI, Rq.map(r => [r.c || r.b || r.s.i, r.n, r.l, r.t, r.m.n, r.chinh, r.u]), !q && T.dang && !R.length], () => {
    veTlChon(); if (q) { const L = tvSap(Rq); return L.length ? [h('h3', L.length + ' kết quả ở mọi môn'), h('div', L.slice(0, 80).map(r => tvDong(r, 1)))] : h('p.trong', 'Không có tài liệu nào khớp.'); }
    if (!R.length) return h('p.trong', T.dang ? 'Đang tìm tài liệu ' + m.n + ' trong Google Drive và mail.' : RIENG ? 'Chưa có tài liệu nào. Dán đường dẫn Drive, YouTube hoặc đưa tệp lên bằng nút Thêm tài liệu.' : 'Chưa thấy tài liệu nào mang tên môn này. Thêm từ khóa để trang nhận ra, hoặc dán đường dẫn bằng nút Thêm tài liệu.');
    return TVL.map(([k, t]) => { const L = tvSap(R.filter(r => r.l === k)); if (!L.length || TVMO && TVMO !== k) return null; const mo = TVMO === k; return h('section.tlk', h('div.dauthe', h('h3', t + ' ', h('span.phu.so', L.length)), L.length > 6 ? nut(mo ? 'Thu lại' : 'Xem cả ' + L.length, 'nho tran', () => { TVMO = mo ? '' : k; ve(); }, { 'data-k': 'mo' + k, 'aria-expanded': String(mo) }) : null), L.slice(0, mo ? 200 : 6).map(r => tvDong(r))); });
  });
};
const tvDaChon = () => { const co = new Map(tvMon().flatMap(tvMuc1).filter(r => r.c).map(r => [r.c, r])); return [...TVC].map(c => co.get(c)).filter(Boolean); };
const veTlChon = () => {
  const L = tvDaChon(), B = $('#tl-chon'), m = L.length ? L[0].m : null; B.hidden = !L.length; dat(B, [L.map(r => r.c), coAi(), L.every(r => r.x && r.x.x)], () => { if (!m) return []; const xong = L.every(r => r.s || r.x && r.x.x), X = L.filter(r => r.x && !r.s);
    return [h('b', L.length + ' đã chọn'), h('div.nuts', coAi() ? [nut([ic('sao'), 'Tổng hợp'], 'chinh', () => tvHop(m, L), { 'data-k': 'th' }), nut('Soạn thẻ', '', v => tvThe(m, L, v.target), { 'data-k': 'st' })] : nut('Chép để hỏi Claude', 'chinh', () => tvChep(m, L), { 'data-k': 'ch' }), X.length ? nut(xong ? 'Chưa đọc' : 'Đã đọc', '', () => { const M = new Map; for (const r of X) M.set(r.m.k, [...(M.get(r.m.k) || []), r.x.i]); for (const [k, I] of M) { const id = tvLay(k).id, v = lay(id); ghi(id, { ...v, x: v.x.map(x => { if (!I.includes(x.i)) return x; const { x: _, ...y } = x; return xong ? y : { ...y, x: 1 }; }) }); } bao(xong ? 'Đã bỏ dấu đã đọc' : 'Đã đánh dấu đã đọc ' + X.length + ' tài liệu'); }, { 'data-k': 'dd' }) : null), nut(ic('x'), 'tron tran', () => { TVC.clear(); for (const e of $$('#tl-ds input[type=checkbox]')) e.checked = false; veTlChon(); }, { 'aria-label': 'Bỏ chọn', 'data-k': 'bc' })]; });
};

// ---------- Hộp thoại của mục Tài liệu ----------
const nutBan = async (b, f, chu) => { const c = [...b.childNodes]; b.disabled = true; b.textContent = chu || 'Đang đọc…'; try { await f(); } catch (e) { bao(e && e.chu ? e.chu : e && e.code && !TATAI.includes(e.code) && !/rate_limited|refused|session_expired/.test(e.code) ? 'Chưa đọc được tài liệu này. Mở ra để xem trực tiếp.' : loiAi(e)); } b.disabled = false; b.replaceChildren(...c); };
// Chữ của một tài liệu: ghi chú trên trang, thân mail, hoặc tệp Drive (thử cả hai tài khoản khi chỉ có đường dẫn)
const tvChu = async r => {
  if (r.g) return lay(r.g).n; const x = r.x; if (x.ty === 'ma') return locKin(((await goiMcp('Gmail', 'get_thread', { threadId: x.i.slice(1) })).messages || []).map(y => y.plaintextBody || '').join('\n\n')); if (x.ty === 'tm' || x.ty === 'ng' || x.o === 'tay' && !maDrive(tvU(x))) return '';
  let loi = null; for (const k of x.o === 'd1' ? ['d1'] : x.o === 'd2' ? ['d2'] : ['d2', 'd1']) { const n = NGUON.find(n => n.k === k); if (!n) continue; try { const s = locKin((await goiMcp(n.sv, 'read_file_content', { fileId: x.i })).fileContent || ''); if (s.trim()) return s; } catch (e) { loi = e; } } if (loi) throw loi; return '';
};
const tvDoc = async (L, bao1) => { // đọc nhiều tài liệu, chia đều chỗ cho từng cái
  const N = L.slice(0, 8), moi = Math.floor(56000 / N.length), co = [], hong = []; let k = 0;
  await Promise.all(N.map(async (r, j) => { try { const s = (await tvChu(r)).trim(); s.length < (r.g ? 3 : 30) ? hong.push(r.n) : co.push({ j, n: r.n, s: s.slice(0, moi), dai: s.length > moi }); } catch (e) { if (CANTAY.test((e && e.code) || '')) throw e; hong.push(r.n); } bao1 && bao1(++k, N.length); }));
  return { co: co.sort((a, b) => a.j - b.j), hong };
};
const TVKIEU = [['tt', 'Tóm tắt lý thuyết', 'tóm tắt lý thuyết theo từng chủ đề: định nghĩa, định lý, điều kiện áp dụng, chỗ hay nhầm'], ['ct', 'Công thức cần nhớ', 'gom các công thức và quy tắc cần nhớ theo chủ đề, mỗi ý ghi công thức kèm lúc nào dùng'], ['db', 'Dạng bài và cách giải', 'liệt kê các dạng bài thường gặp, dấu hiệu nhận ra và các bước giải ngắn gọn'], ['dc', 'Đề cương ôn thi', 'lập đề cương ôn thi xếp theo mức quan trọng, mỗi phần ghi điều phải biết và việc cần luyện']];
const tvHop = (m, L) => {
  if (!coAi()) return tvChep(m, L); if (L.length > 8) return bao('Mỗi lần tổng hợp tối đa 8 tài liệu. Bỏ bớt ' + (L.length - 8) + ' cái.'); let kieu = 'tt', dang = 0;
  const B = h('div.chonk', { role: 'group', 'aria-label': 'Kiểu tổng hợp' }, TVKIEU.map(([k, t]) => nut(t, '', v => { kieu = k; for (const b of B.children) b.setAttribute('aria-pressed', String(b === v.currentTarget)); }, { 'aria-pressed': String(k === kieu) }))), P = h('p.phu', { 'aria-live': 'polite' }, 'Claude đọc nội dung các tài liệu này rồi viết một bản ngắn, lưu vào môn ' + m.n + '. Thường mất khoảng một phút.');
  hop('Tổng hợp ' + L.length + ' tài liệu', [B, h('ul.tlul', L.map(r => h('li', r.n))), o('Muốn tập trung vào gì (không bắt buộc)', { id: 'tl-y', maxlength: 200, autocomplete: 'off', placeholder: 'phần tích phân suy rộng' }), P], [nut('Tổng hợp', 'chinh', async v => {
    if (dang) return; dang = 1; const b = v.target, yc = $('#tl-y').value.trim(); b.disabled = true; b.textContent = 'Đang đọc…'; const con = () => P.isConnected && HOP.open;
    try {
      const { co, hong } = await tvDoc(L, (k, n) => { P.textContent = 'Đã mở ' + k + '/' + n + ' tài liệu.'; }); if (!co.length) throw { chu: 'Không đọc được chữ trong các tài liệu này. Tệp quét ảnh, thư mục và đường dẫn ngoài Google Drive thì trang chưa đọc được.' };
      P.textContent = 'Claude đang viết' + (hong.length ? '. Không đọc được: ' + hong.map(s => cat(s, 50)).join(', ') : '') + '.'; b.textContent = 'Đang viết…';
      const R = await hoiJson(LUAT + 'Bạn giúp ' + TOI() + ' học môn ' + m.n + '. Từ ' + co.length + ' tài liệu bên dưới, hãy ' + TVKIEU.find(k => k[0] === kieu)[2] + '. Gộp ý trùng giữa các tài liệu, tài liệu nói khác nhau thì ghi rõ khác ở đâu.' + (yc ? ' Tập trung vào: ' + yc + '.' : '') + ' Viết tiếng Việt, câu ngắn, giữ thuật ngữ gốc. Công thức viết bằng ký tự Unicode, không dùng LaTeX.\nTrả về DUY NHẤT JSON {"n":"tên bản tổng hợp, tối đa 10 từ","muc":[{"h":"tiêu đề phần","y":["mỗi ý một hoặc hai câu"],"ng":[số thứ tự tài liệu làm nguồn]}],"hoi":[["câu hỏi tự kiểm tra","đáp án ngắn"]]}. Từ 3 đến 10 phần, mỗi phần 2 đến 8 ý, 4 đến 8 câu hỏi.\n\n' + co.map((c, i) => 'TÀI LIỆU ' + (i + 1) + ': ' + c.n + (c.dai ? ' (phần đầu)' : '') + '\n' + c.s).join('\n\n'), {});
      const M = (Array.isArray(R && R.muc) ? R.muc : []).map(q => q && ({ h: cat(q.h, 120), y: (Array.isArray(q.y) ? q.y : []).map(y => cat(y, 600)).filter(Boolean), ng: (Array.isArray(q.ng) ? q.ng : []).filter(n => n >= 1 && n <= co.length) })).filter(q => q && q.y.length).slice(0, 14); if (!M.length) throw { chu: 'Claude chưa rút được ý nào từ các tài liệu này.' };
      const HO = (Array.isArray(R.hoi) ? R.hoi : []).filter(q => Array.isArray(q) && q[0]).slice(0, 12), ten = cat(R.n, 90) || TVKIEU.find(k => k[0] === kieu)[1] + ' ' + m.n;
      const s = [ten, ...M.flatMap(q => ['', '■ ' + (q.h || 'Ý chính') + (co.length > 1 && q.ng.length ? ' [' + q.ng.join(', ') + ']' : ''), ...q.y.map(y => '• ' + y)]), ...(HO.length ? ['', '■ Tự kiểm tra', ...HO.flatMap(q => ['• ' + cat(q[0], 300), ...(q[1] ? ['→ ' + cat(q[1], 400)] : [])])] : []), '', '■ Nguồn', ...co.map((c, i) => (i + 1) + '. ' + c.n + (c.dai ? ' (chỉ đọc phần đầu)' : '')), ...hong.map(t => 'Không đọc được: ' + t)].join('\n');
      const id = 'ghi-' + idMoi(); ghi(id, { t: 'ghi', n: s, gm: 0, luc: Date.now(), mh: m.k, th: 1 }); TVC.clear(); for (const e of $$('#tl-ds input[type=checkbox]')) e.checked = false; veTlChon(); const mo = con(); if (mo) tvXem(id); if (!mo || hong.length) bao('Đã lưu bản tổng hợp vào ' + m.n + (hong.length ? '. Không đọc được ' + hong.length + ' tài liệu, tên ghi ở phần Nguồn' : '') + '.', mo ? '' : 'Mở', mo ? null : () => tvXem(id));
    } catch (e) { const c = e && e.chu || (e && CANTAY.test(e.code || '') && !TATAI.includes(e.code) ? 'Trang chưa được phép đọc Drive hoặc mail.' : loiAi(e)); if (con()) { P.textContent = c; b.disabled = false; b.textContent = 'Thử lại'; } else bao(c); }
    dang = 0;
  }), nut('Thôi', '', dongHop)]);
};
const tvThe = (m, L, b) => nutBan(b, async () => { const { co } = await tvDoc(L); if (!co.length) throw { chu: 'Không đọc được chữ trong các tài liệu này.' }; const T = await xinThe('môn ' + m.n + ', theo: ' + co.map(c => c.n).join('; '), co.map(c => '[' + c.n + ']\n' + c.s.slice(0, Math.floor(30000 / co.length))).join('\n\n')); if (!T.length) throw { chu: 'Claude chưa soạn được thẻ nào từ các tài liệu này.' }; formBo(null, { n: cat(co.length === 1 ? co[0].n.replace(/\.\w{2,5}$/, '') : m.n + ', ' + dm(nayY()), 80), mu: tvMuc(m), x: T.map(dongThe).join('\n') }); }, 'Đang soạn…');
const tvChep = async (m, L) => {
  const s = 'Tổng hợp giúp tôi các tài liệu môn ' + m.n + ' dưới đây: ý chính theo chủ đề, công thức cần nhớ, dạng bài thường gặp và vài câu tự kiểm tra.\n\n' + L.map((r, i) => (i + 1) + '. ' + r.n + (r.x ? '\n' + tvU(r.x) : '\n' + lay(r.g).n.split('\n').slice(1).join('\n').slice(0, 12000))).join('\n\n');
  try { await navigator.clipboard.writeText(s); bao('Đã chép ' + L.length + ' tài liệu. Dán vào Claude để tổng hợp.'); } catch (e) { hop('Chép để hỏi Claude', [h('p', 'Giữ vào ô, chọn tất cả rồi chép.'), h('textarea', { rows: 8, readonly: true, value: s, id: 'dl-c' })], [nut('Xong', 'chinh', dongHop)]); $('#dl-c').select(); }
};
// Đọc một ghi chú: tiêu đề phần bắt đầu bằng ■, ý bằng •, đáp án bằng →
const tvXem = id => {
  const v = lay(id); if (!v) return; if (!v.th && !v.tep) return moGhi(id); const [ten, ...D] = v.n.split('\n'), m = tvLay(v.mh), K = [], day = t => K.length && K[K.length - 1].tagName === t ? K[K.length - 1] : (K.push(h(t.toLowerCase())), K[K.length - 1]);
  for (const l of D.slice(0, 1500)) { const s = l.trim(); if (!s) continue; if (s.startsWith('■')) K.push(h('h3', s.slice(1).trim())); else if (s.startsWith('•')) day('UL').append(h('li', s.slice(1).trim())); else if (s.startsWith('→') && K.length && K[K.length - 1].tagName === 'UL') K[K.length - 1].lastChild.append(h('span.phu', s.slice(1).trim())); else K.push(h('p', s)); }
  hop(ten, h('div.tlx1', K), [coAi() && m && nut('Soạn thẻ ôn', 'chinh', b => tvThe(m, [{ g: id, n: ten }], b.target)), nut('Sửa', coAi() ? '' : 'chinh', () => moGhi(id)), nut('Chép', '', async () => { try { await navigator.clipboard.writeText(v.n); bao('Đã chép.'); } catch (e) { bao('Máy này không cho chép tự động. Bấm Sửa rồi chép trong ô.'); } }), nut('Xóa', 'hai', () => { dongHop(); ghi(id, null); bao('Đã xóa ' + cat(ten, 50), 'Hoàn tác', () => ghi(id, v)); })]);
};
const tvViec = (m, i) => {
  m = tvLay(m.k); const x = ((m && m.v || {}).x || []).find(x => x.i === i); if (!x) return; const r = { m, x, n: x.n }, doc = coAi() && x.ty !== 'tm' && x.ty !== 'ng', M = tvMon();
  const sM = chon('tv-m', M.map(q => [q.k, q.n]), m.k), sL = chon('tv-l', [['', 'Tự nhận ra'], ...TVCHON], x.lo || '');
  sL.onchange = () => { tvSuaX(m, i, { lo: sL.value }); bao('Đã xếp loại lại'); };
  sM.onchange = () => { const d = tvLay(sM.value), cu = lay(m.id), cd1 = lay(d.id); tvBoRa(m, x); tvGop(d, [{ ...x, tay: 1 }]); dongHop(); bao('Đã chuyển sang ' + d.n, 'Hoàn tác', () => { ghi(m.id, cu); ghi(d.id, cd1); }); };
  hop(x.n, [h('p.phu', [TVK[x.ty], tvNgay(x.mt), x.g].filter(Boolean).join(', ')), h('div.nuts', h('a.nutlk', { href: tvU(x), target: '_blank', rel: 'noopener' }, 'Mở'), doc && nut('Tổng hợp', '', () => tvHop(m, [r])), doc && nut('Soạn thẻ ôn', '', v => tvThe(m, [r], v.target)), doc && x.ty !== 'ma' && nut('Tìm ngày giờ', '', v => nutBan(v.target, async () => { const c = await docTl({ i: x.i, n: x.n, mt: x.mt, u: tvU(x), o: x.o === 'd2' ? 'd2' : x.o === 'd1' ? 'd1' : NGUON[2] ? 'd2' : 'd1' }); bao(c ? 'Tìm thấy ' + c + ' mục, xem ở phần Cập nhật.' : 'Tài liệu này không có hạn hay sự kiện nào.'); })), nut('Xếp một buổi học', '', () => xepHoc(x.n, tvU(x), tvMuc(m), m.n))), h('div.doi', o('Môn', 0, sM), o('Loại', 0, sL))],
    [nut('Làm nguồn chính', '', () => { const mu = tvS(m), c = layS(mu), cu = lay(maSach(mu)), id = idMoi(); ghi(maSach(mu), { ...c, x: [...c.x, { i: id, n: x.n, g: x.g || '', u: tvU(x) }], c: id }); dongHop(); bao(cat(x.n, 50) + ' là nguồn chính của ' + m.n, 'Hoàn tác', () => ghi(maSach(mu), cu)); }), nut(x.gh ? 'Bỏ ghim' : 'Ghim lên đầu', '', () => { tvSuaX(m, i, { gh: x.gh ? 0 : 1 }); dongHop(); }), nut(x.x ? 'Đánh dấu chưa đọc' : 'Đã đọc', '', () => { tvSuaX(m, i, { x: x.x ? 0 : 1 }); dongHop(); }), nut('Bỏ khỏi môn', 'hai', () => { const cu = lay(m.id); tvBoRa(m, x); dongHop(); bao('Đã bỏ ' + cat(x.n, 50) + ' khỏi môn', 'Hoàn tác', () => ghi(m.id, cu)); })]);
};
const tvBoRa = (m, x) => { const v = lay(m.id), { [x.i]: _, ...td } = v.td || {}; ghi(m.id, { ...v, x: v.x.filter(y => y.i !== x.i), an: [...new Set([...(v.an || []), x.i, tvDau(x)])].slice(-300), ...(v.td ? { td } : {}) }); TVC.delete('x:' + m.k + ':' + x.i); };
const tvGan = (g, k) => { const m = tvLay(k); if (!m) return; const cu = lay(m.id), t = lay('tl') || {}; tvGop(m, g.L.map(x => ({ i: x.i, n: x.n, ty: tvTy(x.ty), mt: x.mt, o: x.o, tay: 1, ...(x.sz ? { sz: x.sz } : {}), ...((t.tm || {})[x.p] ? { g: t.tm[x.p] } : {}) })), g.nhom || /folder/.test(g.L[0].ty) ? { td: { ...((cu || {}).td || {}), [g.k]: g.ten } } : null); bao('Đã xếp ' + cat(g.ten, 50) + ' vào ' + m.n, 'Hoàn tác', () => ghi(m.id, cu)); };
const tvSua = m => { // không có m: thêm môn mới
  const v = m && lay(m.id) || {}, td = Object.entries(v.td || {}), sKw = (v.kw || []).join(', ');
  hop(m ? 'Từ khóa của ' + m.n : 'Thêm môn', [!m || m.rg ? o('Tên môn', { id: 'tv-n', value: m ? m.n : '', maxlength: 80, autocomplete: 'off', placeholder: 'Vẽ kỹ thuật' }) : null, o('Từ khóa thêm, cách nhau bằng dấu phẩy', { id: 'tv-k', value: sKw, maxlength: 200, autocomplete: 'off', placeholder: m ? 'tên lớp, tên nhóm học' : 'vkt, technical drawing' }), h('p.phu', (m ? 'Đang nhận tài liệu có tên: ' + [...new Set(m.tu.filter(s => s !== kd(m.n) || s === m.n))].join(', ') + '. ' : '') + 'Không cần viết dấu. Tên tệp, tên thư mục hoặc tiêu đề mail có một trong các cụm này sẽ được gom về môn.'),
    td.length ? h('div', h('h3', 'Thư mục đang theo dõi'), td.map(([i, n]) => h('div.chid', { style: 'grid-template-columns:minmax(0,1fr) auto' }, h('div', n), nut('Bỏ', 'nho tran', b => { const c = lay(m.id), { [i]: _, ...r } = c.td || {}; ghi(m.id, { ...c, td: r }); b.target.closest('.chid').remove(); })))) : null, (v.an || []).length ? h('div', nut('Lấy lại tài liệu đã bỏ', 'nho', b => { ghi(m.id, { ...lay(m.id), an: [] }); b.target.disabled = true; bao(RIENG ? 'Đã xóa danh sách đã bỏ.' : 'Đang tìm lại các tài liệu đã bỏ.'); S.tvSg = ''; tvTim(tvLay(m.k), 1); })) : null],
    [nut('Lưu', 'chinh', () => { const n = $('#tv-n') ? $('#tv-n').value.trim() : m.n, kw = [...new Set($('#tv-k').value.split(',').map(s => s.trim().toLowerCase()).filter(s => s.length > 1))].slice(0, 12); if (!n) { $('#tv-n').focus(); return bao('Môn này chưa có tên.'); } if (!m && tvMon().some(q => kd(q.n) === kd(n))) return bao('Đã có môn ' + n + '.'); const id = m ? m.id : 'tv-r' + idMoi(); ghi(id, { t: 'tv', x: [], ...(lay(id) || {}), n, kw, ...(!m || m.rg ? { rg: 1 } : {}) }); dongHop(); S.tvm = m ? m.k : id.slice(3); nhoXem(); bao('Đã lưu ' + n); if (!RIENG && mcp) tvTim(tvLay(S.tvm), 1); ve(); }), m && m.rg && nut('Xóa môn', 'hai', () => { const c = lay(m.id); dongHop(); ghi(m.id, null); bao('Đã xóa ' + m.n, 'Hoàn tác', () => ghi(m.id, c)); }), nut('Thôi', '', dongHop)], () => ['tvm', m ? m.k : null, { n: $('#tv-n') ? $('#tv-n').value : '', k: $('#tv-k').value }]);
};
const tenLink = u => { const s = u.split('/')[2].replace(/^www\./, ''); return /youtu/.test(s) ? 'Video YouTube' : /google/.test(s) ? TVK[tyLink(u)] ? TVK[tyLink(u)] + ' Google' : 'Tệp Google Drive' : cat(s + ' ' + decodeURIComponent((/([^/?#]+)\/?(?:[?#].*)?$/.exec(u.replace(/^https:\/\/[^/]+\/?/, '')) || [])[1] || '').replace(/[-_+]+/g, ' '), 90); };
const tvThem = d => {
  const M = tvMon(); if (!M.length) return tvSua(); d = { m: S.tvm, c: '', l: '', ...d }; let F = []; const P = h('p.phu', { id: 'tv-p', 'aria-live': 'polite' }), DS = h('div.teps'), veF = () => DS.replaceChildren(...F.map((f, k) => h('span.tepn', f.name || 'Ảnh', h('button', { type: 'button', 'aria-label': 'Bỏ ' + f.name, onclick: () => { F.splice(k, 1); veF(); } }, ic('x')))));
  const I = h('input', { type: 'file', multiple: true, hidden: true, accept: 'image/*,.pdf,.docx,.xlsx,.txt,.csv,.tsv,.md', onchange: v => { F = [...F, ...v.target.files].slice(0, 5); v.target.value = ''; veF(); } });
  hop('Thêm tài liệu', [h('div.doi', o('Môn', 0, chon('ta-m', M.map(m => [m.k, m.n]), d.m)), o('Loại', 0, chon('ta-l', [['', 'Tự nhận ra'], ...TVCHON], d.l))), o('Đường dẫn, mỗi dòng một cái. Dòng không có đường dẫn được lưu là sách giấy.', 0, h('textarea', { id: 'ta-c', rows: 4, value: d.c, placeholder: 'Bài giảng tuần 3 https://drive.google.com/…' })), h('div', nut('Chọn tệp', '', () => I.click()), I), DS, h('p.phu', 'Với tệp, trang giữ phần chữ để đọc và tổng hợp, không giữ tệp gốc. Muốn mở lại tệp gốc thì để nó trên Google Drive rồi dán đường dẫn.'), P],
    [nut('Lưu', 'chinh', async v => {
      const m = tvLay($('#ta-m').value), lo = $('#ta-l').value, D = $('#ta-c').value.split('\n').map(s => s.trim()).filter(Boolean), X = [], sai = [], giay = [], b = v.target; if (!D.length && !F.length) { $('#ta-c').focus(); return bao('Dán đường dẫn hoặc chọn tệp trước.'); }
      for (const l of D) { const q = /https:\/\/[^\s<>"']+/.exec(l); if (!q) { if (/https?:|www\./i.test(l)) sai.push(cat(l, 40)); else giay.push(cat(l, 120)); continue; } X.push({ u: q[0], n: cat(l.replace(q[0], ' ').replace(/[\s:：|,–-]+$/, '').replace(/^[\s:：|,–-]+/, ''), 160) }); } if (sai.length) return bao('Đường dẫn phải bắt đầu bằng https://. Xem lại dòng: ' + sai[0]);
      b.disabled = true; b.textContent = 'Đang lưu…'; const cuTv = lay(m.id), mu = tvS(m), cuS = lay(maSach(mu)), G = [], loi = [], moi = []; try {
        for (const x of X) { const i = maDrive(x.u); let ty = tyLink(x.u); if (i && !x.n && !RIENG && mcp) for (const n of [NGUON[2], NGUON[1]]) try { const r = await goiMcp(n.sv, 'get_file_metadata', { fileId: i, excludeContentSnippets: true }), f = r.file || r; if (f.title) { x.n = cat(f.title, 160); ty = tvTy(f.mimeType || '') || ty; break; } } catch (e) { } moi.push({ i: i || 'l' + bam(x.u), n: x.n || tenLink(x.u), ty, mt: Date.now(), o: 'tay', u: x.u, tay: 1, ...(lo ? { lo } : {}) }); }
        if (giay.length) { const c = layS(mu); ghi(maSach(mu), { ...c, x: [...c.x, ...giay.map(n => ({ i: idMoi(), n, g: 'Sách giấy', u: '' }))] }); }
        if (moi.length) tvGop(m, moi, moi.some(x => x.ty === 'tm') ? { td: { ...((cuTv || {}).td || {}), ...Object.fromEntries(moi.filter(x => x.ty === 'tm').map(x => [x.i, x.n])) } } : null);
        for (const f of F) try { P.textContent = 'Đang đọc ' + (f.name || 'ảnh') + '…'; const r = await docTep(f); let s = r.chu; if (!s.trim() && r.anh.length) { if (!coAi()) { loi.push((f.name || 'Ảnh') + ': cần Claude để đọc ảnh'); continue; } const R = await hoiJson(LUAT + 'Chép lại toàn bộ chữ và công thức trong ảnh, giữ thứ tự, công thức viết bằng ký tự Unicode. Trả về DUY NHẤT JSON {"s":"nội dung"}.', { images: r.anh.slice(0, 6) }); s = String((R && R.s) || ''); } s = locKin(s).trim(); if (s.length < 5) { loi.push((f.name || 'Ảnh') + ': không có chữ'); continue; } const id = 'ghi-' + idMoi(); ghi(id, { t: 'ghi', n: (f.name || 'Ảnh ' + dm(nayY())).replace(/\.\w{2,5}$/, '') + '\n' + s.slice(0, 20000), gm: 0, luc: Date.now(), mh: m.k, tep: 1 }); G.push(id); } catch (e) { loi.push((f.name || 'Ảnh') + ': ' + (LOITEP[e && e.code] || (e && e.code ? loiAi(e) : 'không đọc được'))); }
      } finally { b.disabled = false; b.textContent = 'Lưu'; }
      const n = moi.length + G.length + giay.length; if (loi.length) { P.textContent = loi.join('. '); F = []; veF(); $('#ta-c').value = ''; if (n) bao('Đã lưu ' + n + ' tài liệu vào ' + m.n); return; } dongHop(); if (S.tvm !== m.k) tvMo(m.k); bao('Đã lưu ' + n + ' tài liệu vào ' + m.n, 'Hoàn tác', () => { if (giay.length) ghi(maSach(mu), cuS); if (moi.length) ghi(m.id, cuTv); for (const i of G) ghi(i, null); }); if (!RIENG && mcp && moi.some(x => x.ty === 'tm')) tvTim(tvLay(m.k), 1);
    }), nut('Thôi', '', dongHop)], () => ['tl', null, { m: $('#ta-m').value, l: $('#ta-l').value, c: $('#ta-c').value }]);
};
