// Cổng dữ liệu của bản web riêng. Không có mã ứng dụng Google (NS_MA trống) thì trang chạy độc lập: lịch cũng lưu trên máy.
// Có mã: Trang gọi thẳng Google từ trình duyệt, không qua máy chủ nào khác.
// Sự kiện: Google Calendar. Phần còn lại: lưu trên máy (khóa nk:<id>) và gộp với tệp nhip-song.json
// trong thư mục ẩn dành cho ứng dụng trên Google Drive của người dùng. Mỗi mục mang giờ sửa l, bản mới hơn thắng; v null là đã xóa.
const RIENG = (() => {
  const MA = String(window.NS_MA || (k => { try { return JSON.parse(localStorage.getItem(k)) || ''; } catch (e) { return ''; } })('ng-ma')).trim(), API = 'https://www.googleapis.com/', EVS = API + 'calendar/v3/calendars/primary/events', TEP = API + 'drive/v3/files', DAY = API + 'upload/drive/v3/files/', TEN = 'nhip-song.json';
  const PHEP = ['https://www.googleapis.com/auth/calendar.events', 'https://www.googleapis.com/auth/drive.appdata'], K0 = 'nk:', MUI = 'Asia/Ho_Chi_Minh';
  const doc = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, cat = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const VE = location.origin + location.pathname.replace(/index\.html$/, '');
  const R = { ma: MA, tai: !MA, loi: '', loiKho: '', luc: doc('ng-luc', 0), ranh: () => true, khiDoi: () => { }, doiLich: () => { } };

  // ----- Đăng nhập: chuyển sang trang của Google rồi quay về, thẻ vào cửa nằm sau dấu # -----
  let vi = doc('ng-vi', null);
  const tra = new URLSearchParams(location.hash.slice(1));
  if (tra.has('state') && (tra.has('access_token') || tra.has('error'))) {
    const c = doc('ng-cho', null); cat('ng-cho', null); history.replaceState(null, '', location.pathname + '#' + ((c && c.v) || 'tong-quan'));
    if (!c || c.s !== tra.get('state') || Date.now() - c.luc > 9e5) R.loi = 'Lần đăng nhập đó không khớp với trang này. Hãy đăng nhập lại.';
    else if (tra.has('error')) { cat('ng-ok', null); if (!c.im) R.loi = tra.get('error') === 'access_denied' ? 'Bạn chưa cho phép trang dùng tài khoản Google.' : 'Google báo lỗi ' + tra.get('error').slice(0, 60) + '.'; }
    else {
      vi = { t: tra.get('access_token'), het: Date.now() + Math.max(60, (+tra.get('expires_in') || 3600) - 60) * 1000, p: (tra.get('scope') || '').split(/[ +]/) }; cat('ng-vi', vi); cat('ng-ok', 1);
      const t = PHEP.filter(p => !vi.p.includes(p)); if (t.length) R.loi = 'Bạn chưa tích ô ' + (t.length > 1 ? 'Google Calendar và Google Drive' : t[0].includes('drive') ? 'Google Drive' : 'Google Calendar') + ' lúc đăng nhập. Đăng nhập lại và tích đủ ô.';
    }
  }
  R.con = () => !!vi && vi.het > Date.now();
  R.vao = im => {
    if (!MA) return false; const s = [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join(''), m = doc('ng-mail', '');
    cat('ng-cho', { s, im: !!im, v: location.hash.slice(1), luc: Date.now() });
    location.assign('https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: MA, redirect_uri: VE, response_type: 'token', scope: PHEP.join(' '), include_granted_scopes: 'true', state: s, ...(im ? { prompt: 'none' } : m ? {} : { prompt: 'select_account' }), ...(m ? { login_hint: m } : {}) })); return true;
  };
  // Thẻ của Google hết hạn sau khoảng 1 giờ. Đã đăng nhập trót lọt một lần trên máy này thì trang tự xin lại, không hỏi.
  R.tuVao = async () => {
    if (!MA || R.con() || !doc('ng-ok', 0) || !doc('ng-mail', '') || navigator.onLine === false || !R.ranh()) return false;
    try { const d = new AbortController(), t = setTimeout(() => d.abort(), 4000); await fetch(API + 'discovery/v1/apis?name=calendar&fields=kind', { signal: d.signal }); clearTimeout(t); } catch (e) { return false; }
    return !R.con() && R.ranh() && !document.hidden && R.vao(true);
  };

  const xin = async (url, o = {}) => {
    if (!R.con()) throw { code: 'needs_reauth' }; let r, b; const d = new AbortController(), t = setTimeout(() => d.abort(), 25000);
    try { r = await fetch(url, { method: o.method || 'GET', body: o.body && JSON.stringify(o.body), signal: d.signal, cache: 'no-store', headers: { Authorization: 'Bearer ' + vi.t, ...(o.body ? { 'Content-Type': 'application/json' } : {}) } }); b = await r.text(); } catch (e) { throw { code: 'unavailable', message: 'mạng' }; } finally { clearTimeout(t); }
    let j = {}; try { j = b ? JSON.parse(b) : {}; } catch (e) { if (r.ok) throw { code: 'hong', message: 'Tệp lưu trên Drive không đọc được' }; }
    if (r.ok) return j;
    const e = j.error || {}, ly = [...(e.errors || []), ...(e.details || [])].map(x => x.reason || '').join(' ') + ' ' + (e.status || '');
    if (r.status === 401) { vi = null; cat('ng-vi', null); throw { code: 'needs_reauth' }; }
    if (r.status === 403 && /accessNotConfigured|SERVICE_DISABLED/.test(ly)) throw { code: 'chua_bat' };
    if (r.status === 403 && /insufficient|SCOPE/i.test(ly)) throw { code: 'not_granted' };
    if (r.status === 429 || r.status >= 500 || r.status === 403 && /rate|quota|limit/i.test(ly)) throw { code: 'unavailable' };
    throw { code: 'tool_error', so: r.status, message: r.status + ' ' + (e.message || '') };
  };

  // ----- Lịch: nhận đúng các lệnh mà trang vẫn dùng -----
  const luc = s => /Z$|[+-]\d\d:\d\d$/.test(s) ? s : s + '+07:00', doiEv = e => ({ ...e, overrideReminders: (e.reminders && e.reminders.overrides) || [], ...(e.transparency === 'transparent' ? { availability: 'AVAILABILITY_FREE' } : {}) });
  const than = (i, moi) => {
    const b = {}; for (const k of ['summary', 'location', 'description']) if (i[k] != null) b[k] = i[k];
    if (i.startTime) for (const [k, g] of [['start', i.startTime], ['end', i.endTime]]) b[k] = i.allDay ? { date: g.slice(0, 10), ...(moi ? {} : { dateTime: null, timeZone: null }) } : { dateTime: luc(g), timeZone: MUI, ...(moi ? {} : { date: null }) };
    if (i.overrideReminders) b.reminders = { useDefault: false, overrides: i.overrideReminders }; else if (i.useDefaultReminders === false) b.reminders = { useDefault: false, overrides: [] };
    if (i.recurrenceData) b.recurrence = i.recurrenceData; return b;
  };
  const LENH = {
    list_events: async i => {
      const r = await xin(EVS + '?' + new URLSearchParams({ timeMin: luc(i.startTime), timeMax: luc(i.endTime), timeZone: MUI, singleEvents: 'true', orderBy: 'startTime', maxResults: '250', fields: 'nextPageToken,timeZone,accessRole,summary,items(id,status,summary,description,location,start,end,recurringEventId,reminders,transparency)', ...(i.pageToken ? { pageToken: i.pageToken } : {}) }));
      if (/^\S+@\S+$/.test(r.summary || '')) cat('ng-mail', r.summary); return { events: (r.items || []).map(doiEv), timeZone: r.timeZone || MUI, accessRole: r.accessRole, nextPageToken: r.nextPageToken };
    },
    // Mã sự kiện do trang đặt sẵn, nên gửi lại sau khi rớt mạng cũng không sinh ra hai việc giống nhau
    create_event: async i => { const id = i.ma && 'ns' + [...i.ma].map(c => c.charCodeAt(0).toString(16).padStart(2, '0')).join(''); try { return doiEv(await xin(EVS, { method: 'POST', body: { ...than(i, 1), ...(id ? { id } : {}) } })); } catch (e) { if (e.so === 409 && id) return doiEv(await xin(EVS + '/' + id)); throw e; } },
    update_event: async i => doiEv(await xin(EVS + '/' + encodeURIComponent(i.eventId), { method: 'PATCH', body: than(i) })),
    delete_event: i => xin(EVS + '/' + encodeURIComponent(i.eventId), { method: 'DELETE' })
  };

  // ----- Lịch trên máy: một khóa ng-lich giữ mọi sự kiện, cùng dạng với Google. huy là một buổi đã xóa trong chuỗi lặp -----
  let SK = doc('ng-lich', {}); const NG = 864e5, catSK = () => nhet('ng-lich', JSON.stringify(SK));
  const moc = d => Date.parse(d.date ? d.date + 'T00:00:00+07:00' : d.dateTime), lech = (d, ms) => d.date ? { date: new Date(moc(d) + ms + 252e5).toISOString().slice(0, 10) } : { ...d, dateTime: new Date(moc(d) + ms).toISOString().slice(0, 19) + 'Z' };
  const hetLap = e => { const m = /UNTIL=(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)Z)?/.exec(e.recurrence[0]); return m ? Date.parse(m[1] + '-' + m[2] + '-' + m[3] + (m[4] ? 'T' + m[4] + ':' + m[5] + ':' + m[6] + 'Z' : 'T23:59:59+07:00')) : Infinity; };
  const buoi = (e, k) => { const ms = k * (/DAILY/.test(e.recurrence[0]) ? NG : 7 * NG), { recurrence, ...c } = e; return { ...c, start: lech(e.start, ms), end: lech(e.end, ms), recurringEventId: e.id, id: e.id + '_' + new Date(moc(e.start) + ms + 252e5).toISOString().slice(0, 10).replace(/-/g, '') }; };
  const timBuoi = id => { const m = /^(.+)_(\d{4})(\d\d)(\d\d)$/.exec(id), e = m && SK[m[1]]; if (!e || !e.recurrence) return null; const k = Math.round((Date.parse(m[2] + '-' + m[3] + '-' + m[4] + 'T00:00:00Z') - Date.parse(new Date(moc(e.start) + 252e5).toISOString().slice(0, 10) + 'T00:00:00Z')) / (/DAILY/.test(e.recurrence[0]) ? NG : 7 * NG)); return buoi(e, k); };
  const TAI = {
    list_events: i => {
      const a = Date.parse(luc(i.startTime)), z = Date.parse(luc(i.endTime)), L = [];
      for (const e of Object.values(SK)) {
        if (e.huy) continue; const s = moc(e.start), d = moc(e.end) - s; if (!e.recurrence) { if (s < z && s + d > a) L.push(e); continue; }
        const b = /DAILY/.test(e.recurrence[0]) ? NG : 7 * NG, het = hetLap(e); for (let k = Math.max(0, Math.floor((a - d - s) / b)); s + k * b < z && s + k * b <= het; k++) { const x = buoi(e, k); if (s + k * b + d > a && !SK[x.id]) L.push(x); }
      }
      return { events: L.sort((x, y) => moc(x.start) - moc(y.start)).map(doiEv), timeZone: MUI, accessRole: 'owner' };
    },
    create_event: i => { const id = 'm' + (i.ma || Date.now().toString(36)).replace(/[^\w]/g, ''); SK[id] = { id, status: 'confirmed', ...than(i, 1) }; catSK(); return doiEv(SK[id]); },
    update_event: i => { const e = SK[i.eventId] && !SK[i.eventId].huy ? SK[i.eventId] : timBuoi(i.eventId); if (!e) throw { code: 'tool_error', so: 404, message: '404 Not Found' }; SK[e.id] = { ...e, ...than(i, 1), sua: 1 }; catSK(); return doiEv(SK[e.id]); },
    delete_event: i => { const e = SK[i.eventId] || timBuoi(i.eventId); if (e) { if (e.recurringEventId && SK[e.recurringEventId]) SK[e.id] = { id: e.id, huy: 1 }; else delete SK[e.id]; catSK(); } return {}; }
  };
  const mcp = { callTool: async (sv, t, i) => ({ payload: await (MA ? LENH : TAI)[t](i) }) };
  // Dạng gọn của trang (xem đầu 1-nen.js) sang dạng của Google
  const tuGon = e => ({ id: e.i, status: 'confirmed', summary: e.n || '', ...(e.r ? { recurringEventId: e.r } : {}), ...(e.l ? { location: e.l } : {}), ...(e.m ? { description: e.m } : {}), ...(e.f ? { transparency: 'transparent' } : {}), ...(e.al >= 0 ? { reminders: { useDefault: false, overrides: [{ method: 'popup', minutes: e.al }] } } : {}), start: e.a == null ? { date: e.y } : { dateTime: iso(e.y, e.a) + '+07:00' }, end: e.a == null ? { date: e.q || cong(e.y, 1) } : { dateTime: iso(e.y, e.z) + '+07:00' } });

  // ----- Chỗ lưu trên máy -----
  const K = new Map, nghe = new Set, tai = id => /^(op|luu)-/.test(id); // tai: chỉ giữ trên máy này
  const dung = o => o && typeof o.l === 'number' && (o.v === null || o.v && typeof o.v === 'object' && typeof o.v.t === 'string');
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(K0)) { const o = doc(k, null); if (dung(o)) K.set(k.slice(K0.length), o); } }
  let ban = doc('ng-ban', 0), dang = null, hen = 0;
  const anh = () => { const docs = [...K].filter(([, o]) => o.v).map(([id, o]) => ({ id, exists: true, data: () => o.v })); return { docs, size: docs.length, metadata: { fromCache: false } }; }, baoKho = () => { for (const f of nghe) f(anh()); };
  const nhet = (k, s) => { try { localStorage.setItem(k, s); } catch (e) { for (const id of [...K.keys()].filter(i => i.startsWith('luu-')).sort()) { localStorage.removeItem(K0 + id); K.delete(id); } localStorage.setItem(k, s); } };
  const cat1 = (id, v, l) => { const o = { l, v }; if (v === null && tai(id)) { localStorage.removeItem(K0 + id); K.delete(id); return; } nhet(K0 + id, JSON.stringify(o)); K.set(id, o); };
  const dat1 = async (id, v) => { cat1(id, v === null ? null : JSON.parse(JSON.stringify(v)), Math.max(Date.now(), ((K.get(id) || {}).l || 0) + 1)); if (!tai(id)) { cat('ng-ban', ++ban); henDongBo(2500); } setTimeout(baoKho, 0); };
  const db = { collection: () => ({ doc: id => ({ id, set: v => dat1(id, v), delete: () => dat1(id, null) }), onSnapshot: f => { nghe.add(f); setTimeout(() => nghe.has(f) && f(anh()), 0); return () => nghe.delete(f); } }) };
  addEventListener('storage', e => { if (!e.key) return; if (e.key === 'ng-vi') vi = doc('ng-vi', null); else if (e.key === 'ng-lich') { SK = doc('ng-lich', {}); R.doiLich(); } else if (e.key === 'ng-ban') ban = doc('ng-ban', 0); else if (e.key.startsWith(K0)) { const id = e.key.slice(K0.length), o = doc(e.key, null); dung(o) ? K.set(id, o) : K.delete(id); baoKho(); } });

  // ----- Gộp với tệp trên Drive -----
  const gop = d => { let n = 0; for (const [id, o] of Object.entries(d || {})) if (/^[\w\-.]{1,200}$/.test(id) && !tai(id) && dung(o) && o.l > ((K.get(id) || {}).l || 0)) { cat1(id, o.v, o.l); n++; } return n; };
  const lam = async lai => {
    const b0 = ban; let id = doc('ng-tep', ''), L = [];
    if (!id) { L = (await xin(TEP + '?' + new URLSearchParams({ spaces: 'appDataFolder', q: "name = '" + TEN + "' and trashed = false", fields: 'files(id)', orderBy: 'createdTime', pageSize: '20' }))).files || []; id = L.length ? L[0].id : ''; }
    let xa = {}, so = '', moi = 0;
    if (id) {
      try { so = (await xin(TEP + '/' + id + '?fields=version')).version; if (so === doc('ng-so', '') && !b0 && L.length < 2) return; xa = (await xin(TEP + '/' + id + '?alt=media')).d || {}; }
      catch (e) { if (e.so === 404 && !lai) { cat('ng-tep', null); cat('ng-so', null); return lam(1); } throw e; }
      moi = gop(xa); for (const f of L.slice(1)) { moi += gop((await xin(TEP + '/' + f.id + '?alt=media')).d); }
    } else id = (await xin(TEP, { method: 'POST', body: { name: TEN, parents: ['appDataFolder'] } })).id;
    cat('ng-tep', id); const cu = Date.now() - 180 * 864e5; for (const [k, o] of [...K]) if (o.v === null && o.l < cu) { localStorage.removeItem(K0 + k); K.delete(k); }
    const gui = [...K].filter(([k]) => !tai(k)); if (gui.some(([k, o]) => !(xa[k] && xa[k].l >= o.l))) so = (await xin(DAY + id + '?uploadType=media&fields=version', { method: 'PATCH', body: { v: 1, d: Object.fromEntries(gui) } })).version;
    for (const f of L.slice(1)) await xin(TEP + '/' + f.id, { method: 'DELETE' }); // hai máy cùng tạo tệp lần đầu: đã gộp xong mới bỏ tệp thừa
    cat('ng-so', so); ban = Math.max(0, ban - b0); cat('ng-ban', ban || null); if (moi) baoKho();
  };
  const dongBo = () => dang || (dang = (async () => {
    if (!MA || !R.con() || navigator.onLine === false) return false;
    try { await lam(); R.loiKho = ''; R.luc = Date.now(); cat('ng-luc', R.luc); return true; }
    catch (e) { R.loiKho = { needs_reauth: '', chua_bat: 'Chưa bật Google Drive API cho ứng dụng.', not_granted: 'Chưa được phép lưu vào Google Drive.', hong: 'Tệp lưu trên Google Drive không đọc được, trang không ghi đè lên nó.' }[e && e.code] ?? 'Chưa đồng bộ được, trang sẽ tự thử lại.'; return false; }
    finally { dang = null; R.khiDoi(); if (ban && R.con()) henDongBo(R.loiKho ? 30000 : 2500); }
  })());
  const henDongBo = ms => { clearTimeout(hen); hen = setTimeout(dongBo, ms); };
  R.dongBo = dongBo; R.cho = () => ban;
  R.batDau = () => { if (navigator.serviceWorker) navigator.serviceWorker.register('sw.js').catch(() => { }); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { }); R.tuVao().then(d => { if (!d) dongBo(); }); setInterval(() => { if (!document.hidden) dongBo(); }, 12e4); addEventListener('online', () => henDongBo(500)); document.addEventListener('visibilitychange', () => { if (document.hidden) { if (ban) dongBo(); } else R.con() ? dongBo() : R.tuVao(); }); };

  // ----- Xuất, nhập, đăng xuất -----
  // Nhận tệp đã xuất, chuỗi NS1:... hoặc cả đường dẫn chuyển dữ liệu. ng-goc nhớ bản đã nhận lần trước: mục chưa ai sửa ở đây thì thay bằng bản mới, mục đã sửa hoặc đã xóa ở đây thì giữ nguyên.
  const dau = v => { const s = JSON.stringify(Object.entries(v).sort((a, b) => a[0] < b[0] ? -1 : 1)); let a = 5381; for (let i = 0; i < s.length; i++) a = (a * 33 ^ s.charCodeAt(i)) >>> 0; return a.toString(36) + s.length.toString(36); };
  R.doc = async chu => { const m = /(?:^NS1:|[#&]nhap=)([\w-]+)/.exec(chu.trim()), j = JSON.parse(m ? await giaiNen(m[1]) : chu); if (!j || typeof j !== 'object') throw 0; const d = j.d || (j.l ? {} : j); return { d: Object.entries(d).filter(([id, v]) => /^[\w\-.]{1,200}$/.test(id) && !tai(id) && v && typeof v === 'object' && typeof v.t === 'string'), l: (Array.isArray(j.l) ? j.l : []).filter(e => e && typeof e.i === 'string' && /^\d{4}-\d\d-\d\d$/.test(e.y) && (e.a == null || Number.isFinite(e.a) && e.z > e.a)), s: Object.values(j.s && typeof j.s === 'object' ? j.s : {}).filter(e => e && typeof e.id === 'string' && (e.huy || e.start && e.end && moc(e.end) >= moc(e.start) && (!e.recurrence || /^RRULE:FREQ=(DAILY|WEEKLY)/.test(e.recurrence[0])))), th: (Array.isArray(j.th) ? j.th : []).filter(m => /^\d{4}-\d\d$/.test(m)) }; };
  R.nhap = async o => {
    let them = 0, giu = 0; const G = doc('ng-goc', {}); for (const [id, v] of o.d) { const c = K.get(id), m = dau(v); if (c && c.v && dau(c.v) === m) { G[id] = m; continue; }
      if (v.t === 'tv' && c && c.v && Array.isArray(c.v.x) && Array.isArray(v.x)) { const co = new Set([...c.v.x.map(x => x.i), ...(c.v.an || [])]), X = v.x.filter(x => x && x.i && !co.has(x.i)); G[id] = m; if (X.length) { await dat1(id, { ...c.v, kw: [...new Set([...(c.v.kw || []), ...(v.kw || [])])], x: [...c.v.x, ...X].slice(0, 200) }); them++; } continue; } // tài liệu của môn: thêm cái mới, giữ dấu đã đặt ở đây
      if (c && (c.v ? G[id] !== dau(c.v) : G[id])) { giu++; continue; } await dat1(id, v); G[id] = m; them++; } cat('ng-goc', G);
    let ev = 0; if (R.tai && o.l.length + o.s.length) { const co = new Set(o.l.map(e => e.i)), T = new Set(o.th); if (T.size) for (const e of Object.values(SK)) if (!e.huy && !e.sua && !e.recurrence && !e.id.startsWith('mtam') && !co.has(e.id) && T.has(new Date(moc(e.start) + 252e5).toISOString().slice(0, 7))) delete SK[e.id]; // bên kia đã xóa hoặc dời đi
      for (const e of [...o.l.map(tuGon), ...o.s]) if (!(SK[e.id] && (SK[e.id].sua || SK[e.id].huy))) { if (!e.huy && JSON.stringify(SK[e.id]) !== JSON.stringify(e)) ev++; SK[e.id] = e; } catSK(); R.doiLich(); } return { them, giu, ev };
  };
  R.lich = () => SK;
  // Vừa nối Google sau một thời gian chạy độc lập: trả về một lần các việc tạo riêng trên máy này để đưa lên Google Calendar
  R.donLich = () => { if (doc('ng-don', 0)) return []; const L = Object.values(SK).filter(e => !e.huy && e.id.startsWith('mtam') && (moc(e.end) > Date.now() || e.recurrence)).map(e => { const t = d => new Date(moc(d) + 252e5).toISOString(), y = t(e.start).slice(0, 10), p = s => +s.slice(11, 13) * 60 + +s.slice(14, 16), a = e.start.date ? null : p(t(e.start)), r = ((e.reminders || {}).overrides || [])[0]; return { n: e.summary || '', y, ...(a == null ? { a: null, z: null, q: e.end.date } : { a, z: a + Math.round((moc(e.end) - moc(e.start)) / 6e4) }), ...(e.location ? { l: e.location } : {}), ...(e.description ? { m: e.description } : {}), al: r ? r.minutes : -1, ...(e.recurrence ? { rr: e.recurrence[0].slice(6) } : {}) }; }); if (L.length) cat('ng-don', 1); return L; };
  R.trong = () => ![...K].some(([k, o]) => o.v && !tai(k) && k !== 'cd') && !Object.keys(SK).length;
  R.gui = /[#&]nhap=[\w-]+/.test(location.hash) ? location.hash : ''; if (R.gui) history.replaceState(null, '', location.pathname + '#tong-quan');
  R.ra = xoa => { for (const k of Object.keys(localStorage)) if (/^ng-/.test(k) && (xoa || k !== 'ng-ban' && k !== 'ng-ma' && k !== 'ng-lich' && k !== 'ng-don' && k !== 'ng-goc') || xoa && /^(nk:|ns-)/.test(k)) localStorage.removeItem(k); location.reload(); };
  window.claude = { use: async n => ({ db, user: { id: async () => 'rieng' }, mcp })[n] || null };
  return R;
})();
