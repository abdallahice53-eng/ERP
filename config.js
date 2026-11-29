/* ===== صفحة الربط: كل الصفحات تعتمد على هذا الملف ===== */
const SB = {
  url: 'https://pejdacztupiaaagjjyzr.supabase.co',
  key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBlamRhY3p0dXBpYWFhZ2pqeXpyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4NDIxMjIsImV4cCI6MjExMTQxODEyMn0.OGpk_a8N74-3phBnaBdJd2H_UAzyj5L4zAqrpFwCnlA'
};
const PERMS = [['wh.view','عرض المخازن'],['wh.add','إضافة بالمخازن'],['wh.edit','تعديل بالمخازن'],['wh.del','حذف بالمخازن'],['pu.view','عرض المشتريات'],['pu.add','إنشاء مشتريات وموردين'],['pu.edit','تعديل الموردين'],['pu.del','حذف مشتريات وموردين'],['sa.view','عرض المبيعات'],['sa.add','إنشاء فواتير وعملاء'],['sa.del','حذف مبيعات وعملاء'],['ac.view','عرض الحسابات'],['ac.exp','صرف وإيداع وتحويل'],['ac.approve','اعتماد التوريد والمصروفات'],['rp.view','عرض موردي المبيعات ومعاملاتهم'],['rp.issue','صرف أصناف لموردي المبيعات'],['rp.approve','اعتماد طلبات الأصناف والإرجاع'],['rp.self','شاشة مورد المبيعات (خاصة)'],['hr.view','سجلات العاملين'],['hr.edit','تعديل الورديات'],['st.view','دخول الإعدادات'],['st.edit','تعديل الإعدادات والمستخدمين']];
const MODS = [['index.html','الرئيسية',''],['approvals.html','الاعتمادات','ap.any'],['warehouses.html','المخازن','wh.view'],['purchases.html','المشتريات','pu.view'],['sales.html','المبيعات','sa.view'],['reps.html','موردو المبيعات','rp.any'],['accounts.html','الحسابات','ac.view'],['hr.html','شؤون العاملين',''],['settings.html','الإعدادات','st.view']];
const ROLES = [['admin','مدير (كل الصلاحيات)'],['manager','مشرف'],['rep','مورد مبيعات'],['cash','خزينة']];
const PAL = ['#2f5d62','#3b4a6b','#5b4b3a','#2f6b4f','#6b3b52','#444b52'];

/* --- الاتصال بقاعدة البيانات --- */
async function api(m, t, { q = '', body } = {}) {
  const h = { apikey: SB.key, 'Content-Type': 'application/json', Prefer: 'return=representation' };
  if (SB.key.startsWith('eyJ')) h.Authorization = 'Bearer ' + SB.key;
  const r = await fetch(`${SB.url}/rest/v1/${t}${q}`, { method: m, headers: h, body: body ? JSON.stringify(body) : undefined });
  if (r.status === 401) throw Error('Supabase رفض المفتاح (401): ' + (await r.text()) + ' — جرّب المفتاح sb_publishable من Project Settings ← API Keys');
  if (!r.ok) throw Error(await r.text());
  return r.status === 204 ? null : r.json();
}
const db = {
  list: (t, q = '?select=*&order=id.desc') => api('GET', t, { q }),
  add: (t, b) => api('POST', t, { body: b }),
  upd: (t, id, b) => api('PATCH', t, { q: '?id=eq.' + id, body: b }),
  del: (t, id) => api('DELETE', t, { q: '?id=eq.' + id }),
  updw: (t, q, b) => api('PATCH', t, { q, body: b }),
  delw: (t, q) => api('DELETE', t, { q })
};

/* --- أدوات --- */
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const money = n => Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' ج';
const tod = () => ld(new Date());
const dt = s => new Date(s).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' });
const sha = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
function toast(m, bad) { const t = $('toast'); t.textContent = m; t.className = 'on' + (bad ? ' bad' : ''); setTimeout(() => t.className = '', 3200); }
function exportCSV(n, rows) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(v => '"' + String(v ?? '').replace(/"/g, '""') + '"').join(',')).join('\n')], { type: 'text/csv' })); a.download = n + '.csv'; a.click(); }
function printHTML(h, wide) { const w = window.open('', '_blank'), px = wide ? '1000px' : { 58: '210px', 80: '300px', a4: '720px' }[CO.print_size || '80'];
  w.document.write(`<html dir=rtl><meta charset=utf-8><style>body{font:14px Tahoma;max-width:${px};margin:auto;padding:10px}table{width:100%;border-collapse:collapse}td,th{border-bottom:1px dashed #999;padding:4px;text-align:right}h2,h4{text-align:center;margin:4px}</style>${h}</html>`); w.document.close(); w.print(); }

const op = a => a.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join('');
const nextCode = (p, a) => p + (Math.max(0, ...a.map(x => +String(x.code || '').replace(/\D/g, '') || 0)) + 1);
const cpath = (cats, id) => { const r = []; for (let c = cats.find(x => x.id == id); c; c = cats.find(x => x.id == c.parent_id)) r.unshift(c); return r; };
const cname = (cats, id) => cpath(cats, id).map(c => c.name).join(' / ');
function mkCode(whs, cats, its, cid) { const ch = cpath(cats, cid), c = ch[ch.length - 1], w = whs.find(x => x.id == c.warehouse_id);
  const seq = Math.max(0, ...its.filter(i => i.category_id == cid).map(i => i.code_seq || 0)) + 1;
  return { seq, wid: w.id, code: w.code + '-' + ch.map(x => x.code).join('-') + '-' + seq }; }
const stk = i => { const u = i.units_per_pack || 1; return u < 2 ? i.stock_base + ' ' + i.unit : Math.floor(i.stock_base / u) + ' ' + i.unit + ' و' + i.stock_base % u + ' فردي'; };
const cval = i => i.stock_base / (i.units_per_pack || 1) * i.buy_price;
const spk = i => i.sell_pack || (i.sell_unit * (i.units_per_pack || 1));
const cprof = i => i.stock_base / (i.units_per_pack || 1) * (spk(i) - i.buy_price);
const pprof = i => i.sell_unit - i.buy_price / (i.units_per_pack || 1);
const bt = (l, fn, c = '') => `<button class="btn sm ${c}" onclick="${fn}">${l}</button>`;
const fl = (i, id) => [...document.querySelectorAll('#' + id + ' tr+tr')].forEach(r => r.style.display = r.textContent.includes(i.value) ? '' : 'none');
let SCR = null;
const screen = (t, h) => { $('app').innerHTML = `<p><button class="btn g" onclick="SCR=null;draw()">← رجوع</button></p><h3>${t}</h3>${h}`; scrollTo(0, 0); };
function printDoc(v, label, party) {
  printHTML(`<h4>${esc(v.code)}</h4><h2>${esc(CO.company || '')}</h2><p>${label}: ${esc(party)}<br>المنفذ: ${esc(v.emp_name)}<br>${dt(v.created_at)}</p><table><tr><th>الصنف</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th></tr>${v.lines.map(l => `<tr><td>${esc(l.name)}</td><td>${l.q} ${esc(l.unit)}</td><td>${l.p}</td><td>${+(l.q * l.p).toFixed(2)}</td></tr>`).join('')}</table>${v.discount ? `<p>الخصم: ${v.discount}</p>` : ''}<h3>الإجمالي: ${money(v.total)}</h3>${v.pay_method ? `<p>الدفع: ${esc(v.pay_method)}</p>` : ''}`);
}
/* --- الخزائن --- */
const T = {
  all: () => db.list('treasuries', '?select=*&order=id'),
  async bal(id) { return (await db.list('treasury', `?select=kind,amount&treasury_id=eq.${id}`)).reduce((a, t) => a + (t.kind == 'in' ? 1 : -1) * t.amount, 0); },
  tx: (id, kind, amount, note, ref, doc) => db.add('treasury', { treasury_id: id, kind, amount, note, ref, doc }),
  async mine() { const u = Auth.user(); let m = (await db.list('treasuries', `?select=*&owner_emp=eq.${u.id}`))[0];
    if (!m) m = (await db.add('treasuries', { name: 'خزينة ' + u.name, kind: 'sub', owner_emp: u.id }))[0]; return m; }
};

/* --- الدخول والصلاحيات (جدول employees) --- */
const Auth = {
  user() { try { return JSON.parse(sessionStorage.u); } catch { return null; } },
  async login(c, p) {
    const q = `&code=eq.${encodeURIComponent(c)}&pass_hash=eq.${await sha(p)}&active=eq.true`; let r; try { r = await db.list('employees', '?select=id,code,name,role,perms,denied' + q); } catch (e) { r = await db.list('employees', '?select=id,code,name,role,perms' + q); }
    if (!r.length) throw Error('الكود أو كلمة المرور غير صحيحة');
    sessionStorage.u = JSON.stringify(r[0]); return r[0];
  },
  logout() { sessionStorage.removeItem('u'); location = 'login.html'; },
  can(p) { const u = Auth.user(); if (!u) return false; if (u.role == 'admin') return true; const q = effP(u); return p == 'rp.any' ? (q.includes('rp.view') || q.includes('rp.self')) : p == 'ap.any' ? (q.includes('ac.approve') || q.includes('rp.approve')) : q.includes(p); }
};
const need = p => { if (!Auth.can(p)) throw Error('ليس لديك صلاحية لهذا الإجراء'); };

/* --- الشكل والألوان (لون واحد يُشتق منه الباقي) --- */
const CSS = `:root{--main:#2f5d62;--bg:color-mix(in srgb,var(--main) 5%,#fff);--soft:color-mix(in srgb,var(--main) 11%,#fff);--ink:#1f2a2c;--line:#dde2df;--bad:#a63d3d}
*{box-sizing:border-box}body{margin:0;font:15px/1.6 Tajawal,Tahoma,sans-serif;background:var(--bg);color:var(--ink)}
header{background:linear-gradient(135deg,var(--main),color-mix(in srgb,var(--main) 60%,#000));color:#fff;display:flex;gap:12px;align-items:center;justify-content:space-between;padding:12px 18px;flex-wrap:wrap;box-shadow:0 2px 10px #0003}
.br,.us{display:flex;gap:10px;align-items:center}.lg{width:42px;height:42px;border-radius:12px;background:#ffffff2e;border:1px solid #ffffff40;display:grid;place-items:center;font-size:21px;font-weight:700}.bn b{display:block;font-size:18px;line-height:1.25}.bn small,.un small{display:block;font-size:11.5px;opacity:.8}
.av{width:34px;height:34px;border-radius:50%;background:#fff;color:var(--main);display:grid;place-items:center;font-weight:700}.un{line-height:1.3;margin-inline-end:6px}
footer{margin-top:26px;padding:14px;text-align:center;background:var(--soft);border-top:1px solid var(--line);color:#556;font-size:13px;display:flex;gap:16px;justify-content:center;align-items:center;flex-wrap:wrap}footer a{display:inline-flex;align-items:center;gap:6px;color:#128c7e;text-decoration:none;font-weight:700}footer svg{width:24px;height:24px}
.bd{background:#d62d2d;color:#fff;border-radius:10px;padding:0 7px;font-size:12px;margin-inline-start:6px;line-height:18px}main{min-height:60vh}
header a,header button{color:#fff;background:#ffffff26;border:0;padding:6px 12px;border-radius:6px;font:inherit;cursor:pointer;text-decoration:none}
main{max-width:1100px;margin:auto;padding:14px}h3{margin:16px 0 8px}
.stats,.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-bottom:14px}
.st{background:#fff;border:1px solid var(--line);border-radius:10px;padding:12px}.st b{display:block;font-size:21px;color:var(--main)}.st span{color:#667}
.cd{background:var(--soft);border:1px solid var(--line);border-radius:10px;padding:16px;text-align:right;font:inherit;cursor:pointer;color:var(--ink)}.cd:hover{border-color:var(--main)}.cd b{display:block;color:var(--main)}.cd small{color:#667}
.tw{overflow-x:auto;background:#fff;border:1px solid var(--line);border-radius:10px}table{width:100%;border-collapse:collapse;min-width:460px}th,td{padding:8px 10px;border-bottom:1px solid var(--line);text-align:right;white-space:nowrap}th{background:var(--soft)}
input,select{width:100%;padding:8px;border:1px solid var(--line);border-radius:6px;font:inherit;background:#fff}label{display:block;margin:8px 0 3px;font-size:13px;color:#556}
.btn{background:var(--main);color:#fff;border:0;padding:8px 15px;border-radius:6px;font:inherit;cursor:pointer}.btn.g{background:#fff;color:var(--main);border:1px solid var(--main)}.btn.d{background:var(--bad)}
#md{position:fixed;inset:0;background:#0006;display:none;align-items:center;justify-content:center;padding:10px;z-index:5}#md.on{display:flex}
.box{background:#fff;border-radius:12px;padding:16px;width:min(720px,100%);max-height:92vh;overflow:auto}.box h3{margin-top:0}
.chk{display:inline-flex;gap:4px;align-items:center;margin:3px 0 3px 10px}.chk input{width:auto}
.sw{display:inline-block;width:32px;height:32px;border-radius:50%;margin:3px;cursor:pointer;border:2px solid #fff;box-shadow:0 0 0 1px var(--line)}
nav{display:flex;gap:4px;overflow-x:auto;background:var(--soft);padding:6px 10px;position:sticky;top:0;z-index:3;border-bottom:1px solid var(--line)}nav a{padding:7px 14px;border-radius:6px;text-decoration:none;color:var(--ink);white-space:nowrap}nav a.on{background:var(--main);color:#fff}
.wcs{display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:10px}.wc{background:#fff;border:1px solid var(--line);border-radius:10px;padding:12px}.wc h4{margin:0 0 8px;color:var(--main)}.wc .m{display:grid;grid-template-columns:1fr 1fr;gap:4px;font-size:13px;margin-bottom:8px}.wc .m span{background:var(--soft);padding:4px 8px;border-radius:6px}.sm{padding:4px 10px;font-size:13px;margin:1px}
#toast{position:fixed;bottom:16px;left:50%;transform:translate(-50%,90px);background:var(--ink);color:#fff;padding:10px 18px;border-radius:8px;transition:.25s;z-index:9}#toast.on{transform:translate(-50%,0)}#toast.bad{background:var(--bad)}
.fb{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:6px;margin-bottom:8px}.fb label{margin:0 0 2px}`;
function skin() {
  if (localStorage.th) document.documentElement.style.setProperty('--main', localStorage.th);
  document.head.insertAdjacentHTML('beforeend', `<meta name=viewport content="width=device-width,initial-scale=1"><link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;700&display=swap" rel=stylesheet><style>${CSS}</style>`);
}
const setTh = c => { localStorage.th = c; document.documentElement.style.setProperty('--main', c); };
const themeUI = () => ui.show('ألوان الموقع', PAL.map(c => `<span class=sw style="background:${c}" onclick="setTh('${c}')"></span>`).join('') + '<label>لون مخصص</label><input type=color onchange="setTh(this.value)">');

/* --- مكونات الواجهة: بطاقات، جداول، نوافذ ونماذج --- */
let CB = [], CO = {};
const ui = {
  stats: a => `<div class=stats>${a.map(([l, v]) => `<div class=st><b>${v}</b><span>${l}</span></div>`).join('')}</div>`,
  cards(a) { a = a.filter(c => !c.p || Auth.can(c.p)); CB = a.map(c => c.f); return `<div class=cards>${a.map((c, i) => `<button class=cd onclick="CB[${i}]()"><b>${c.t}</b><small>${c.d || ''}</small></button>`).join('')}</div>`; },
  table: (h, rows) => `<div class=tw><table><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${c && c.h !== undefined ? c.h : esc(c)}</td>`).join('')}</tr>`).join('') || `<tr><td colspan=${h.length}>لا توجد بيانات</td></tr>`}</table></div>`,
  show(t, html) { $('md').innerHTML = `<div class=box><h3>${t}</h3>${html}<p><button class="btn g" onclick="ui.close()">إغلاق</button></p></div>`; $('md').classList.add('on'); },
  close() { $('md').classList.remove('on'); },
  find: id => `<input style="margin-bottom:8px" placeholder="بحث..." oninput="fl(this,'${id}')">`,
  form(t, fs, fn, ok = 'حفظ') {
    const fh = f => { const id = 'f_' + f.k, v = f.v ?? '';
      if (f.t == 'select') return `<label>${f.l}</label><select id=${id} ${f.x ? `onchange="${f.x}"` : ''}>${(f.o || []).map(([a, b]) => `<option value="${esc(a)}"${a == v ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select>`;
      if (f.t == 'checks') return `<label>${f.l}</label>` + f.o.map(([a, b]) => `<label class=chk><input type=checkbox name=${id} value="${a}"${(v || []).includes(a) ? ' checked' : ''}>${b}</label>`).join('');
      return `<label>${f.l}</label><input id=${id} type=${f.t || 'text'} value="${esc(v)}">`; };
    const val = f => f.t == 'checks' ? [...document.getElementsByName('f_' + f.k)].filter(c => c.checked).map(c => c.value) : $('f_' + f.k).value.trim();
    window._ff = async () => { try { const o = {}; fs.forEach(f => o[f.k] = val(f)); await fn(o); ui.close(); toast('تم بنجاح'); await load(); } catch (e) { toast(e.message, 1); } };
    ui.show(t, fs.map(fh).join('') + `<p><button class=btn onclick=_ff()>${ok}</button></p>`);
  }
};
async function boot(title, perm) {
  const u = Auth.user(); if (!u) { location = 'login.html'; return false; }
  skin();
  try { const f = (await db.list('employees', `?select=id,code,name,role,perms,denied,active&id=eq.${u.id}`))[0]; if (!f || !f.active) { Auth.logout(); return false; } sessionStorage.u = JSON.stringify(f); } catch (e) {}
  try { CO = (await db.list('settings', '?select=*'))[0] || {}; } catch (e) { CO = {}; }
  document.body.innerHTML = `<header><div class=br><span class=lg>${esc((CO.company || title).trim().charAt(0))}</span><div class=bn><b>${esc(CO.company || title)}</b><small>${esc(title)}</small></div></div><div class=us><span class=av>${esc(u.name.trim().charAt(0))}</span><span class=un>${esc(u.name)}<small>${esc((ROLES.find(r => r[0] == u.role)?.[1] || '').replace(/ \(.*/, ''))}</small></span><button onclick=themeUI()>🎨 الألوان</button><button onclick=Auth.logout()>خروج</button></div></header><nav>${MODS.filter(m => !m[2] || Auth.can(m[2])).map(m => `<a href=${m[0]} class="${location.pathname.endsWith(m[0]) || (m[0] == 'index.html' && location.pathname.endsWith('/')) ? 'on' : ''}">${m[1]}${m[0] == 'approvals.html' ? '<span id=apb class=bd style=display:none></span>' : ''}</a>`).join('')}</nav><main id=app></main>${FOOT}<div id=md></div><div id=toast></div>`;
  if (Auth.can('ap.any')) { badge(); setInterval(badge, 45000); }
  if (perm && !Auth.can(perm)) { const lb = perm == 'rp.any' ? 'شاشة مورد المبيعات أو عرض الموردين' : (PERMS.find(x => x[0] == perm) || [0, perm])[1]; $('app').innerHTML = '<h3>لا تملك صلاحية دخول هذه الصفحة</h3><p>الصلاحية المطلوبة: ' + esc(lb) + '</p><p>اطلب من المدير تفعيلها من تعديل الموظف.</p>'; return false; }
  return true;
}


/* --- الصلاحيات التلقائية حسب الدور + نموذج الموظف (يُستخدم في الإعدادات وشؤون العاملين) --- */
const RPDEF = {
  admin: [],
  manager: ['wh.view','wh.add','wh.edit','pu.view','pu.add','pu.edit','sa.view','sa.add','ac.view','ac.exp','ac.approve','hr.view','hr.edit','rp.view','rp.issue','rp.approve','st.view'],
  rep: ['sa.view','sa.add','rp.self'],
  cash: ['ac.view','ac.exp','sa.view']
};
/* الصلاحية الفعلية = صلاحيات الدور التلقائية + المضافة − المحجوبة */
const effP = u => u.role == 'admin' ? PERMS.map(x => x[0]) : [...new Set([...(RPDEF[u.role] || []), ...(u.perms || [])])].filter(x => !(u.denied || []).includes(x));
function rolePerm() { const r = $('f_r').value; document.getElementsByName('f_m').forEach(c => c.checked = (RPDEF[r] || []).includes(c.value)); }
function empForm(u) {
  const F = [{ k: 'c', l: 'الكود', v: u?.code }, { k: 'n', l: 'الاسم', v: u?.name },
    { k: 'p', l: u ? 'كلمة مرور جديدة (فارغة = بدون تغيير)' : 'كلمة المرور', t: 'password' },
    { k: 'r', l: 'الدور (تُطبّق صلاحياته تلقائياً ثم يمكنك التعديل)', t: 'select', o: ROLES, v: u?.role || 'rep', x: 'rolePerm()' },
    { k: 'v', l: 'السيارة / الدراجة', v: u?.vehicle },
    { k: 'm', l: 'الصلاحيات (ألغِ ما تريد حجبه أو أضف غيره)', t: 'checks', o: PERMS, v: u ? effP(u) : RPDEF.rep }];
  if (u) F.push({ k: 'a', l: 'الحالة', t: 'select', o: [['1', 'نشط'], ['0', 'موقوف']], v: u.active ? 1 : 0 });
  ui.form(u ? 'تعديل ' + u.name : 'إضافة موظف', F, async o => {
    if (!Auth.can('st.edit') && !Auth.can('hr.edit')) throw Error('ليس لديك صلاحية لهذا الإجراء');
    if (o.r == 'admin' && Auth.user().role != 'admin') throw Error('تعيين مدير يكون من المدير فقط');
    if (!o.c || !o.n) throw Error('أدخل الكود والاسم');
    if (!u && o.p.length < 4) throw Error('كلمة المرور 4 أحرف على الأقل');
    let id = u?.id;
    const def = RPDEF[o.r] || [], ex = o.m.filter(x => !def.includes(x)), dn = def.filter(x => !o.m.includes(x));
    if (u) { const b = { name: o.n, vehicle: o.v, role: o.r, perms: ex, denied: dn, active: o.a == '1' }; if (o.p) b.pass_hash = await sha(o.p); await db.upd('employees', id, b); }
    else { try { id = (await db.add('employees', { code: o.c, name: o.n, pass_hash: await sha(o.p), role: o.r, perms: ex, denied: dn, vehicle: o.v }))[0].id; } catch (e) { throw Error(/duplicate|23505/.test(e.message) ? 'الكود مستخدم' : e.message); } }
    if (o.r == 'rep' && !(await db.list('treasuries', '?select=id&owner_emp=eq.' + id)).length) await db.add('treasuries', { name: 'خزينة ' + o.n, kind: 'sub', owner_emp: id });
  });
}

/* --- محرك التقارير: فلترة بأي حقل أو عدة حقول + فترة من/إلى + تجميع + Excel + PDF ---
   العمود: [العنوان, دالة القيمة, نوع]  النوع: 'm' مبلغ يُجمع، 'n' رقم يُجمع، 'd' تاريخ ووقت */
const RP = {
  menu(t, defs) {
    SCR = () => RP.menu(t, defs);
    screen(t, ui.cards(defs.map(d => ({ t: d[0], d: d[1], f: async () => { try { const [c, r, df, o] = await d[2](); RP.open(d[0], c, r, df, () => RP.menu(t, defs), o); } catch (e) { toast(e.message, 1); } } }))));
  },
  open(t, c, r, df, back, o) {
    o = o || {}; RP.s = { t, c, r, df, back, o }; SCR = () => RP.open(t, c, r, df, back, o);
    /* كل حقل نصي له قيم محدودة يصبح قائمة منسدلة (الكل / قيمة محددة) */
    RP.s.dv = c.map(x => { if (x[2]) return null; const s = new Set(); r.forEach(w => s.add(String(RP.cell(x, w) ?? ''))); return s.size <= 60 ? [...s].sort((a, b) => a.localeCompare(b, 'ar')) : null; });
    const fld = (x, i) => x[2] == 'd' ? '' : RP.s.dv[i]
      ? `<div><label>${esc(x[0])}</label><select id=rp_${i}><option value="">الكل</option>${RP.s.dv[i].map(v => `<option value="${esc(v)}">${esc(v || '—')}</option>`).join('')}</select></div>`
      : `<div><label>${esc(x[0])}</label><input id=rp_${i} placeholder="${x[2] ? 'رقم أو >100 أو <50' : 'يحتوي على...'}"></div>`;
    $('app').innerHTML = `<p><button class="btn g" onclick="RP.s.back()">← رجوع</button></p><h3>${esc(t)}</h3>`
      + (df ? `<p>${bt('اليوم', 'RP.rg(0)', 'g')}${bt('هذا الشهر', 'RP.rg(1)', 'g')}${bt('الشهر الماضي', 'RP.rg(2)', 'g')}${bt('هذه السنة', 'RP.rg(3)', 'g')}${bt('كل الفترات', 'RP.rg(4)', 'g')}</p>` : '')
      + `<div class=fb oninput="RP.run()" onchange="RP.run()">`
      + (df ? `<div><label>من تاريخ</label><input type=date id=rp_f></div><div><label>إلى تاريخ</label><input type=date id=rp_t></div>` : '')
      + c.map(fld).join('')
      + `<div><label>تجميع حسب</label><select id=rp_g>${op([['', 'بدون تجميع'], ...c.map((x, i) => [i, x[0]])])}</select></div></div>`
      + `<p>${bt('مسح الفلاتر', 'RP.clr()', 'g')}${bt('تصدير Excel', 'RP.xl()', 'g')}${bt('طباعة / PDF', 'RP.pr()', 'g')}</p><div id=rp_o></div>`;
    if (o.g != null) $('rp_g').value = o.g;
    if (o.k != null && df) RP.rg(o.k); else RP.run();
  },
  rg(k) {
    const n = new Date(), y = n.getFullYear(), m = n.getMonth(); let a, b;
    if (k == 0) a = b = n; else if (k == 1) { a = new Date(y, m, 1); b = new Date(y, m + 1, 0); } else if (k == 2) { a = new Date(y, m - 1, 1); b = new Date(y, m, 0); } else if (k == 3) { a = new Date(y, 0, 1); b = new Date(y, 11, 31); }
    $('rp_f').value = k == 4 ? '' : ld(a); $('rp_t').value = k == 4 ? '' : ld(b); RP.run();
  },
  cell: (x, r) => x[2] == 'd' ? dt(x[1](r)) : x[1](r),
  get() {
    const s = RP.s, f = $('rp_f')?.value, t = $('rp_t')?.value;
    return s.r.filter(r => {
      if (s.df) { const d = r[s.df] ? ld(r[s.df]) : ''; if (f && d < f) return false; if (t && d > t) return false; }
      return s.c.every((x, i) => {
        const e = $('rp_' + i); if (!e || !e.value.trim()) return true;
        if (s.dv[i]) return String(RP.cell(x, r) ?? '') === e.value;
        const q = e.value.trim().toLowerCase(), mt = (x[2] == 'm' || x[2] == 'n') && q.match(/^([<>])=?\s*(-?[\d.]+)$/);
        if (mt) { const v = +x[1](r) || 0; return mt[1] == '>' ? v >= +mt[2] : v <= +mt[2]; }
        return String(RP.cell(x, r) ?? '').toLowerCase().includes(q);
      });
    });
  },
  run() {
    const s = RP.s, a = RP.get(), g = $('rp_g').value, sm = s.c.map((x, i) => x[2] == 'm' || x[2] == 'n' ? i : -1).filter(i => i >= 0);
    const fv = (x, v) => v === '' ? '' : x[2] == 'm' ? money(v) : v; let H, raw, tot, fmt;
    if (g !== '') {
      const gi = +g, M = new Map();
      a.forEach(r => { const k = String(RP.cell(s.c[gi], r) ?? ''); let o = M.get(k); if (!o) M.set(k, o = { k, n: 0, s: sm.map(() => 0) }); o.n++; sm.forEach((i, j) => o.s[j] += +s.c[i][1](r) || 0); });
      H = [s.c[gi][0], 'العدد', ...sm.map(i => s.c[i][0])];
      raw = [...M.values()].map(o => [o.k, o.n, ...o.s.map(x => +x.toFixed(2))]);
      if (s.c[gi][2] == 'd' || /^\d{4}-\d{2}/.test(raw[0]?.[0] || '')) raw.sort((p, q) => p[0] < q[0] ? -1 : 1);
      tot = ['الإجمالي', a.length, ...sm.map((i, j) => +raw.reduce((t, r) => t + r[j + 2], 0).toFixed(2))];
      fmt = r => [r[0], r[1], ...sm.map((i, j) => fv(s.c[i], r[j + 2]))];
    } else {
      H = s.c.map(x => x[0]); raw = a.map(r => s.c.map(x => RP.cell(x, r)));
      tot = s.c.map((x, i) => i == 0 ? 'الإجمالي (' + a.length + ')' : sm.includes(i) ? +a.reduce((t, r) => t + (+x[1](r) || 0), 0).toFixed(2) : '');
      fmt = r => r.map((v, i) => fv(s.c[i], v));
    }
    RP.cur = { H, raw, tot, fmt };
    $('rp_o').innerHTML = `<small>عدد السجلات: ${a.length}</small>` + ui.table(H, [...raw.map(fmt), fmt(tot)]);
  },
  clr() { document.querySelectorAll('.fb input,.fb select').forEach(i => i.value = ''); RP.run(); },
  xl() { const c = RP.cur; exportCSV(RP.s.t, [c.H, ...c.raw, c.tot]); },
  pr() {
    const c = RP.cur, s = RP.s, f = $('rp_f')?.value, t = $('rp_t')?.value, n = c.H.length, fs = n > 10 ? 10 : n > 7 ? 11 : 12.5, col = localStorage.th || '#2f5d62';
    const flt = s.c.map((x, i) => [x[0], $('rp_' + i)?.value.trim() || '']).filter(x => x[1]).map(x => x[0] + ': ' + x[1]).join(' | ');
    const g = $('rp_g').value, row = r => `<tr>${c.fmt(r).map(v => `<td>${esc(v)}</td>`).join('')}</tr>`;
    const w = window.open('', '_blank');
    w.document.write(`<html dir=rtl lang=ar><meta charset=utf-8><title>${esc(s.t)}</title><style>
@page{size:A4 ${n > 6 ? 'landscape' : 'portrait'};margin:10mm}*{box-sizing:border-box}body{font:${fs}px/1.5 Tahoma,Arial,sans-serif;color:#111;margin:0}
.h{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid ${col};padding-bottom:6px;margin-bottom:8px}.h h1{margin:0;font-size:20px;color:${col}}.h h2{margin:2px 0 0;font-size:15px}.h .d{font-size:11px;color:#555;text-align:left;line-height:1.6}
.f{font-size:11px;color:#444;margin-bottom:6px}table{width:100%;border-collapse:collapse}th{background:${col};color:#fff;font-weight:700}th,td{border:1px solid #bbb;padding:4px 6px;text-align:right;word-break:break-word}
tbody tr:nth-child(even) td{background:#f4f7f6}thead{display:table-header-group}tr{page-break-inside:avoid}tr.t td{background:#e3ebe9!important;font-weight:700}
.ft{margin-top:8px;font-size:10px;color:#777;text-align:center}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}</style>
<div class=h><div><h1>${esc(CO.company || '')}</h1><h2>${esc(s.t)}</h2></div><div class=d>${f || t ? 'الفترة: ' + (f || '—') + ' إلى ' + (t || '—') + '<br>' : ''}تاريخ الطباعة: ${dt(new Date())}<br>عدد السجلات: ${c.raw.length}</div></div>
${flt || g !== '' ? `<div class=f>${flt ? 'الفلاتر: ' + esc(flt) : ''}${g !== '' ? ' &nbsp; التجميع حسب: ' + esc(s.c[+g][0]) : ''}</div>` : ''}
<table><thead><tr>${c.H.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${c.raw.map(row).join('')}<tr class=t>${c.fmt(c.tot).map(v => `<td>${esc(v)}</td>`).join('')}</tr></tbody></table>
<div class=ft>${esc(Auth.user()?.name || '')} — ${esc(CO.company || '')}</div></html>`);
    w.document.close(); setTimeout(() => w.print(), 300);
  }
};

/* --- التاريخ المحلي (بدل UTC) --- */
const ld = s => { if (typeof s == 'string' && s.length == 10) return s; const d = new Date(s); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };

/* --- إشعارات الاعتمادات --- */
async function pendCount() { let n = 0; try { if (Auth.can('ac.approve')) n += (await db.list('requests', '?select=id&status=eq.pending')).length; if (Auth.can('rp.approve')) n += (await db.list('stock_requests', '?select=id&status=eq.pending')).length; } catch (e) {} return n; }
async function badge() { const n = await pendCount(), b = $('apb'); if (b) { b.textContent = n; b.style.display = n ? 'inline-block' : 'none'; } const k = +(sessionStorage.apn || 0); if (n > k && $('toast')) toast('لديك ' + n + ' طلب بانتظار الاعتماد'); sessionStorage.apn = n; }

/* --- الفوتر --- */
const FOOT = `<footer><span>برمجة وتطوير: <b>M.H.D</b></span><a href="https://wa.me/201004335462" target=_blank rel=noopener title="تواصل عبر واتساب"><svg viewBox="0 0 24 24" fill="#25D366"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg><span dir=ltr>01004335462</span></a></footer>`;
