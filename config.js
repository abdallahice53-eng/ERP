/* ===== صفحة الربط: كل الصفحات تعتمد على هذا الملف ===== */
const SB = {
  url: 'https://pejdacztupiaaagjjyzr.supabase.co',
  key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBlamRhY3p0dXBpYWFhZ2pqeXpyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4NDIxMjIsImV4cCI6MjExMTQxODEyMn0.OGpk_a8N74-3phBnaBdJd2H_UAzyj5L4zAqrpFwCnlA'
};
const PERMS = [['wh.view','عرض المخازن'],['wh.add','إضافة بالمخازن'],['wh.edit','تعديل بالمخازن'],['wh.del','حذف بالمخازن'],['pu.view','عرض المشتريات'],['pu.add','إنشاء مشتريات وموردين'],['pu.edit','تعديل الموردين'],['pu.del','حذف مشتريات وموردين'],['sa.view','عرض المبيعات'],['sa.add','إنشاء فواتير وعملاء'],['sa.del','حذف مبيعات وعملاء'],['ac.view','عرض الحسابات'],['ac.exp','صرف وإيداع وتحويل'],['ac.approve','اعتماد التوريد والمصروفات'],['rp.view','عرض موردي المبيعات ومعاملاتهم'],['rp.issue','صرف أصناف لموردي المبيعات'],['rp.approve','اعتماد طلبات الأصناف والإرجاع'],['rp.direct','بيع مورد المبيعات مباشرة من المخزن الرئيسي (يُصرف له تلقائياً)'],['sa.whole','موردو المبيعات: البيع بسعر الجملة'],['sa.unit','موردو المبيعات: البيع بالفردي'],['sa.allcus','موردو المبيعات: رؤية والبيع لكل عملاء النظام'],['rp.self','شاشة مورد المبيعات (خاصة)'],['hr.view','سجلات العاملين'],['hr.edit','تعديل الورديات'],['st.view','دخول الإعدادات'],['st.edit','تعديل الإعدادات والمستخدمين']];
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
  printHTML(`<h4>${esc(v.code)}</h4><h2>${esc(CO.company || '')}</h2><p>${label}: ${esc(party)}<br>المنفذ: ${esc(v.emp_name)}<br>${dt(v.created_at)}</p><table><tr><th>الصنف</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th></tr>${v.lines.map(l => `<tr><td>${esc(l.name)}</td><td>${l.q} ${esc(l.unit)}</td><td>${l.p}</td><td>${+(l.q * l.p).toFixed(2)}</td></tr>`).join('')}</table>${v.discount ? `<p>الخصم: ${v.discount}</p>` : ''}<h3>الإجمالي: ${money(v.total)}</h3>${v.paid != null && v.paid < v.total ? `<p>المدفوع: ${money(v.paid)}<br><b>المتبقي: ${money(v.total - v.paid)}</b></p>` : ''}${v.pay_method ? `<p>الدفع: ${esc(v.pay_method)}</p>` : ''}<p style="text-align:center;font-size:12px;color:#555;margin-top:16px"><b>تطوير: M.H.D</b><br>01004335462</p>`);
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
  async loginH(c, h) {
    const q = `&code=eq.${encodeURIComponent(c)}&pass_hash=eq.${encodeURIComponent(h)}&active=eq.true`; let r; try { r = await db.list('employees', '?select=id,code,name,role,perms,denied' + q); } catch (e) { r = await db.list('employees', '?select=id,code,name,role,perms' + q); }
    if (!r.length) throw Error('بيانات الدخول غير صحيحة'); sessionStorage.u = JSON.stringify(r[0]); return r[0];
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
.fb{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:6px;margin-bottom:8px}.fb label{margin:0 0 2px}
.cards.tl{grid-template-columns:repeat(3,1fr);gap:12px}
.tile{position:relative;background:#fff;border:1.5px solid var(--line);border-radius:22px;padding:18px 6px 14px;display:flex;flex-direction:column;align-items:center;gap:10px;font:inherit;color:var(--ink);cursor:pointer;box-shadow:0 1px 2px #0000000a;transition:.15s}
.tile:hover,.tile:active{border-color:var(--main);box-shadow:0 6px 16px #0000001a;transform:translateY(-2px)}
.tile .ib{width:62px;height:62px;border-radius:19px;background:color-mix(in srgb,var(--main) 11%,#fff);display:grid;place-items:center;color:var(--main)}
.tile .ib svg{width:30px;height:30px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.tile b{font-size:15px;line-height:1.3;text-align:center}
.tile small{display:none;color:#778;font-size:12px;text-align:center}
.tb{position:absolute;top:8px;inset-inline-start:8px;background:#d62d2d;color:#fff;border-radius:11px;min-width:22px;padding:0 6px;font:700 12px/22px Tajawal,sans-serif;text-align:center;font-style:normal}
.sec{border-inline-start:5px solid var(--main);padding-inline-start:10px;margin:22px 0 12px}
.st.ck{cursor:pointer;transition:.15s}.st.ck:hover{border-color:var(--main);box-shadow:0 4px 12px #0000001a}.st.pd b,.pd{color:#1a7f4b}.st.db b,.db{color:#c0392b}.pd,.db{font-weight:700}.st.pd{background:#f0faf4;border-color:#bfe3cc}.st.db{background:#fdf2f1;border-color:#f0c4c0}
@media(min-width:720px){.cards.tl{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}.tile small{display:block}}`;
function skin() {
  if (localStorage.th) document.documentElement.style.setProperty('--main', localStorage.th);
  document.head.insertAdjacentHTML('beforeend', `<meta name=viewport content="width=device-width,initial-scale=1"><link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;700&display=swap" rel=stylesheet><style>${CSS}</style>`);
}
const setTh = c => { localStorage.th = c; document.documentElement.style.setProperty('--main', c); };
const themeUI = () => ui.show('ألوان الموقع', PAL.map(c => `<span class=sw style="background:${c}" onclick="setTh('${c}')"></span>`).join('') + '<label>لون مخصص</label><input type=color onchange="setTh(this.value)">');

/* --- مكونات الواجهة: بطاقات، جداول، نوافذ ونماذج --- */
let CB = [], CO = {};
let STB = [];
const ui = {
  stats: a => { STB = a.map(x => x[2]); return `<div class=stats>${a.map(([l, v, f, c], i) => `<div class="st${f ? ' ck' : ''}${c ? ' ' + c : ''}"${f ? ` onclick="STB[${i}]()"` : ''}><b>${v}</b><span>${l}</span></div>`).join('')}</div>`; },
  cards(a, add) { a = a.filter(c => !c.p || Auth.can(c.p)); const o = add ? CB.length : (CB = [], 0); a.forEach(c => CB.push(c.f)); const tl = a.some(c => c.i);
    return `<div class="cards${tl ? ' tl' : ''}">${a.map((c, i) => tl ? `<button class=tile onclick="CB[${o + i}]()"><span class=ib>${ico(c.i)}</span><b>${c.t}</b><small>${c.d || ''}</small>${c.b ? `<i class=tb>${c.b}</i>` : ''}</button>` : `<button class=cd onclick="CB[${o + i}]()"><b>${c.t}</b><small>${c.d || ''}</small></button>`).join('')}</div>`; },
  table: (h, rows) => `<div class=tw><table><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${c && c.h !== undefined ? c.h : esc(c)}</td>`).join('')}</tr>`).join('') || `<tr><td colspan=${h.length}>لا توجد بيانات</td></tr>`}</table></div>`,
  show(t, html) { $('md').innerHTML = `<div class=box><h3>${t}</h3>${html}<p><button class="btn g" onclick="ui.close()">إغلاق</button></p></div>`; $('md').classList.add('on'); },
  close() { $('md').classList.remove('on'); },
  find: id => `<input style="margin-bottom:8px" placeholder="بحث..." oninput="fl(this,'${id}')">`,
  form(t, fs, fn, ok = 'حفظ') {
    const fh = f => { const id = 'f_' + f.k, v = f.v ?? '';
      if (f.t == 'select') return `<label>${f.l}</label><select id=${id} ${f.x ? `onchange="${f.x}"` : ''}>${(f.o || []).map(([a, b]) => `<option value="${esc(a)}"${a == v ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select>`;
      if (f.t == 'combo') return `<label>${f.l}</label><input id=${id} list=${id}_l autocomplete=off placeholder="اكتب للبحث أو اختر من القائمة" value="${esc(f.v ?? '')}"><datalist id=${id}_l>${(f.o || []).map(([a, b]) => `<option value="${esc(b)}">`).join('')}</datalist>`;
      if (f.t == 'checks') return `<label>${f.l}</label>` + f.o.map(([a, b]) => `<label class=chk><input type=checkbox name=${id} value="${a}"${(v || []).includes(a) ? ' checked' : ''}>${b}</label>`).join('');
      return `<label>${f.l}</label><input id=${id} type=${f.t || 'text'} value="${esc(v)}">`; };
    const cmv = f => { const t = $('f_' + f.k).value.trim().toLowerCase(), o = f.o || []; if (!t) return ''; let m = o.filter(([a, b]) => String(b).toLowerCase() == t); if (m.length == 1) return String(m[0][0]); m = o.filter(([a, b]) => String(b).toLowerCase().includes(t)); return m.length == 1 ? String(m[0][0]) : ''; };
    const val = f => f.t == 'combo' ? cmv(f) : f.t == 'checks' ? [...document.getElementsByName('f_' + f.k)].filter(c => c.checked).map(c => c.value) : $('f_' + f.k).value.trim();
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
  rep: ['sa.view','sa.add','rp.self','sa.allcus'],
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


/* --- الأيقونات (SVG) --- */
const ICO = {
  inv: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  box: '<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.4a2 2 0 002 1.6h8.1a2 2 0 002-1.5L21.5 8H6"/>',
  tick: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 12l2 2 4-4"/>',
  truck: '<path d="M2 6h11v10H2zM13 9h4l4 3v4h-8"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
  wallet: '<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10h18M16 15h2"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.5 3-6 6.5-6s6.5 2.5 6.5 6M16 4.5a3.5 3.5 0 010 7M18 14c2.2.6 3.5 2.6 3.5 6"/>',
  cog: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  debt: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M12 7v10M9.5 9.5h4a1.8 1.8 0 010 3.6h-3a1.8 1.8 0 000 3.6h4"/>',
  cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.8"/><path d="M6 12h.01M18 12h.01"/>',
  userplus: '<circle cx="10" cy="8" r="4"/><path d="M2.5 21c0-4 3.5-6 7.5-6M18 9v6M15 12h6"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  ret: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/>',
  dep: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 21h16"/>',
  req: '<path d="M12 15V3M7 8l5-5 5 5"/><path d="M4 21h16"/>',
  stmt: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h7"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'
};
const ico = k => `<svg viewBox="0 0 24 24">${ICO[k] || ICO.list}</svg>`;
const swh = i => i.sell_whole || spk(i);

/* --- حسابات العملاء: الدفع الجزئي والمتبقي وكشف العميل (مشتركة بين المبيعات وموردي المبيعات) --- */
const LG = {
  d: { inv: [], pay: [], cus: [], tr: [], ret: [] },
  more: false,
  tog(f) { LG.more = !LG.more; return LG.debts(f); },
  isRep: () => Auth.user().role == 'rep',
  async load() {
    const u = Auth.user();
    let [inv, pay, cus, tr, ret] = await Promise.all([db.list('invoices', '?select=*&order=id.desc'), db.list('payments', '?select=*&order=id').catch(() => []), db.list('customers', '?select=*&order=id'), T.all(), db.list('sales_returns', '?select=*&order=id.desc').catch(() => [])]);
    if (LG.isRep()) inv = inv.filter(v => v.emp_id == u.id);
    const ids = new Set(inv.map(v => v.id)); pay = pay.filter(p => ids.has(p.invoice_id)); ret = ret.filter(r => ids.has(r.invoice_id));
    LG.d = { inv, pay, cus, tr, ret };
  },
  paid: v => (v.paid == null ? +v.total : +v.paid) + LG.d.pay.filter(p => p.invoice_id == v.id).reduce((a, p) => a + +p.amount, 0),
  rem: v => Math.max(0, +(v.total - LG.paid(v)).toFixed(2)),
  st: v => v.status == 'cancelled' ? 'ملغاة' : (LG.rem(v) <= 0 ? 'مسددة' : LG.paid(v) > 0 ? 'جزئي' : 'غير مسددة') + (v.status == 'partial' ? ' (مرتجع جزئي)' : '') + (v.status == 'edited' ? ' (معدّلة)' : '') + (v.status == 'due' ? ' (مستحق)' : ''),
  sum(cid) { const a = LG.d.inv.filter(v => v.customer_id == cid); return { n: a.length, t: a.reduce((s, v) => s + +v.total, 0), p: a.reduce((s, v) => s + LG.paid(v), 0), r: a.reduce((s, v) => s + LG.rem(v), 0) }; },
  cn: id => LG.d.cus.find(c => c.id == id)?.name || '—',
  async debts(f) {
    SCR = () => LG.debts(f); await LG.load();
    const rows = LG.d.cus.map(c => ({ c, ...LG.sum(c.id) })).filter(x => f ? x.r > 0 : (LG.isRep() && !Auth.can('sa.allcus') ? (x.n || x.c.emp_id == Auth.user().id) : true));
    LG.last = rows; const sm = k => money(rows.reduce((a, x) => a + x[k], 0));
    screen(f ? 'العملاء المتبقي عليهم' : 'كل العملاء والمتبقي عليهم',
      `<p>${bt('المتبقي عليهم فقط', 'LG.debts(1)', f ? '' : 'g')}${bt('كل العملاء', 'LG.debts(0)', f ? 'g' : '')}${bt(LG.more ? 'إخفاء التفاصيل' : 'إظهار التفاصيل', `LG.tog(${f})`)}${bt('تصدير Excel', 'LG.xl()', 'g')}</p>`
      + ui.stats([['عدد العملاء', rows.length], ['إجمالي المشتريات', sm('t')], ['إجمالي المدفوع', sm('p'), null, 'pd'], ['إجمالي المتبقي', sm('r'), null, 'db']])
      + ui.find('lgt') + '<div id=lgt>' + ui.table(['العميل', ...(LG.more ? ['الهاتف', 'الفواتير', 'إجمالي المشتريات', 'المدفوع'] : []), 'المتبقي', ''],
        rows.map(x => [x.c.name + ' (' + x.c.code + ')', ...(LG.more ? [x.c.phone, x.n, money(x.t), hp(x.p)] : []), hd(x.r), { h: bt('السجل', `LG.cust(${x.c.id})`, 'g') + (x.r > 0 && Auth.can('sa.add') ? bt('تحصيل', `LG.pay(${x.c.id})`) : '') + (Auth.can('sa.add') ? bt('مستحق', `LG.due(${x.c.id})`, 'g') : '') + (x.r > 0 ? bt('واتساب', `LG.waDebt(${x.c.id})`, 'g') : '') }])) + '</div>');
  },
  xl() { exportCSV('customers-balances', [['الكود', 'الاسم', 'الهاتف', 'الفواتير', 'إجمالي المشتريات', 'المدفوع', 'المتبقي'], ...(LG.last || []).map(x => [x.c.code, x.c.name, x.c.phone, x.n, x.t, x.p, x.r])]); },
  async cust(id) {
    SCR = () => LG.cust(id); await LG.load();
    const c = LG.d.cus.find(x => x.id == id); if (!c) { SCR = null; return draw(); }
    const s = LG.sum(id), a = LG.d.inv.filter(v => v.customer_id == id), code = i => LG.d.inv.find(v => v.id == i)?.code || '';
    const ps = [...a.filter(v => v.paid == null || +v.paid > 0).map(v => ({ t: v.created_at, c: v.code, a: v.paid == null ? v.total : v.paid, m: v.pay_method, w: v.emp_name, k: 'عند البيع' })),
      ...LG.d.pay.filter(p => p.customer_id == id).map(p => ({ id: p.id, t: p.created_at, c: code(p.invoice_id), a: p.amount, m: p.method, w: p.emp_name, k: p.amount < 0 ? 'رد مرتجع' : 'تحصيل لاحق' }))].sort((x, y) => x.t < y.t ? 1 : -1);
    screen('سجل العميل: ' + esc(c.name) + ' (' + esc(c.code) + ')',
      ui.stats([['إجمالي الفواتير', money(s.t)], ['إجمالي ما دفعه', money(s.p), null, 'pd'], ['المتبقي عليه', money(s.r), null, 'db'], ['عدد الفواتير', s.n]])
      + `<p>${Auth.can('sa.add') && s.r > 0 ? bt('تحصيل دفعة', `LG.pay(${id})`) : ''}${Auth.can('sa.add') ? bt('إضافة مبلغ مستحق', `LG.due(${id})`) : ''}${s.r > 0 ? bt('إرسال المتبقي واتساب', `LG.waDebt(${id})`, 'g') : ''}${bt('كل العملاء', 'LG.debts(0)', 'g')}</p><small>${esc(c.phone || '')} ${esc(c.location || '')}</small>`
      + '<h3>الفواتير (والمتبقي منها)</h3>' + ui.table(['الكود', 'التاريخ', 'الأصناف / البيان', 'المنفذ (مورد المبيعات)', 'الإجمالي', 'المدفوع', 'المتبقي', 'الحالة', ''],
        a.map(v => [v.code, dt(v.created_at), itx(v), v.emp_name, money(v.total), hp(LG.paid(v)), hd(LG.rem(v)), LG.st(v), { h: (LG.rem(v) > 0 && Auth.can('sa.add') ? bt('تحصيل', `LG.pay(${id},${v.id})`) : '') + (EDT.can(v) ? bt('تعديل', `EDT.form(${v.id})`, 'g') : '') + (Auth.can('sa.add') && v.status != 'cancelled' && v.status != 'due' ? bt('مرتجع', `RET.form(${v.id})`, 'g') : '') + bt('طباعة', `LG.pr(${v.id})`, 'g') + (LG.admin() && v.status == 'due' ? bt('حذف', `LG.ddue(${v.id})`, 'd') : '') }]))
      + '<h3>ما دفعه العميل</h3>' + ui.table(['التاريخ', 'الفاتورة', 'المبلغ', 'الطريقة', 'استلمها', 'النوع', ...(LG.admin() ? [''] : [])], ps.map(p => [dt(p.t), p.c, hp(p.a), p.m, p.w, p.k, ...(LG.admin() ? [{ h: p.id ? bt('حذف', `LG.dpay(${p.id})`, 'd') : '' }] : [])]))
      + (LG.d.ret.filter(r => r.customer_id == id).length ? '<h3>المرتجعات والإلغاء</h3>' + ui.table(['التاريخ', 'الفاتورة', 'النوع', 'قيمة المرتجع', 'رُدّ نقداً', 'المنفذ'], LG.d.ret.filter(r => r.customer_id == id).map(r => [dt(r.created_at), r.invoice_code, r.kind == 'cancel' ? 'إلغاء فاتورة' : 'مرتجع', money(r.amount), money(r.refund), r.emp_name])) : ''));
  },
  admin: () => Auth.user().role == 'admin',
  async dpay(id) {
    try {
      if (!LG.admin()) throw Error('للمدير فقط'); const p = LG.d.pay.find(x => x.id == id), v = LG.d.inv.find(x => x.id == p.invoice_id);
      if (!confirm('حذف هذه الدفعة وحركة الخزينة المرتبطة بها؟')) return;
      const tx = await db.list('treasury', '?select=id&doc=eq.' + encodeURIComponent(v.code) + '&ref=eq.' + (p.amount < 0 ? 'return' : 'collect') + '&amount=eq.' + Math.abs(p.amount) + '&treasury_id=eq.' + p.treasury_id + '&order=id.desc&limit=1');
      if (tx.length) await db.del('treasury', tx[0].id); await db.del('payments', id); toast('تم الحذف'); load();
    } catch (e) { toast(e.message, 1); }
  },
  pr(id) { const v = LG.d.inv.find(x => x.id == id), c = LG.d.cus.find(x => x.id == v.customer_id); PRN.menu({ ...v, paid: LG.paid(v), lines: v.status == 'due' ? [{ name: v.note || 'مبلغ مستحق', unit: '', q: 1, p: v.total }] : v.lines }, 'العميل', c ? c.name : '', c); },
  due(cid) {
    const c = LG.d.cus.find(x => x.id == cid); if (!c) return;
    ui.form('إضافة مبلغ مستحق على ' + esc(c.name), [{ k: 'a', l: 'المبلغ المستحق', t: 'number' }, { k: 'n', l: 'البيان (سبب الاستحقاق)' }], async o => {
      need('sa.add'); const a = +o.a, u = Auth.user(); if (!(a > 0)) throw Error('أدخل مبلغاً صحيحاً'); if (!o.n) throw Error('اكتب البيان');
      await db.add('invoices', { code: 'DUE-' + Date.now().toString().slice(-7), customer_id: cid, total: a, discount: 0, paid: 0, pay_method: 'مستحق', lines: [], emp_name: u.name, emp_id: u.id, status: 'due', note: o.n });
    }, 'إضافة');
  },
  async ddue(id) {
    try { if (!LG.admin()) throw Error('للمدير فقط'); const v = LG.d.inv.find(x => x.id == id); if (!confirm('حذف المبلغ المستحق ' + v.code + ' وكل دفعاته؟')) return;
      await db.delw('treasury', '?doc=eq.' + encodeURIComponent(v.code)); await db.del('invoices', id); toast('تم الحذف'); load(); } catch (e) { toast(e.message, 1); }
  },
  async waDebt(cid) {
    try {
      await LG.load(); const c = LG.d.cus.find(x => x.id == cid), a = LG.d.inv.filter(v => v.customer_id == cid && LG.rem(v) > 0).sort((x, y) => x.id - y.id);
      if (!a.length) return toast('لا توجد فواتير متبقية على هذا العميل', 1);
      const ph = await PRN.phone(c); if (!ph) return; try { await document.fonts.load('bold 16px Tajawal'); } catch (e) {}
      const tot = a.reduce((s, v) => s + LG.rem(v), 0);
      const cv = PRN.draw({ title: 'كشف الفواتير المتبقية', sub: ['العميل: ' + c.name, 'التاريخ: ' + dt(new Date().toISOString())], cols: [['الفاتورة', .27], ['التاريخ', .23], ['الإجمالي', .16], ['المدفوع', .16], ['المتبقي', .18]],
        rows: a.map(v => [v.status == 'due' ? (v.note || v.code) : v.code, ld(v.created_at), money(v.total), money(LG.paid(v)), money(LG.rem(v))]), foot: [['إجمالي المتبقي', money(tot), 1]] });
      await PRN.send(cv, ph, 'السلام عليكم، المتبقي عليكم ' + money(tot) + ' - ' + (CO.company || ''), 'statement-' + (c.code || cid));
    } catch (e) { toast(e.message, 1); }
  },
  async pay(cid, iid) {
    await LG.load(); const c = LG.d.cus.find(x => x.id == cid), u = Auth.user();
    const open = LG.d.inv.filter(v => v.customer_id == cid && LG.rem(v) > 0).sort((a, b) => a.id - b.id);
    if (!open.length) return toast('لا توجد فواتير متبقية على هذا العميل', 1);
    const tr = LG.isRep() ? [await T.mine()] : LG.d.tr, all = open.reduce((a, v) => a + LG.rem(v), 0), one = iid && open.find(v => v.id == iid);
    ui.form('تحصيل من ' + c.name + ' (المتبقي ' + money(all) + ')', [
      { k: 'i', l: 'تسديد على', t: 'select', o: [['0', 'الأقدم أولاً (تلقائي)'], ...open.map(v => [v.id, v.code + ' — متبقي ' + money(LG.rem(v))])], v: one ? iid : 0 },
      { k: 'a', l: 'المبلغ المدفوع الآن', t: 'number', v: one ? LG.rem(one) : all },
      { k: 'm', l: 'طريقة الدفع', t: 'select', o: ['كاش', 'فوري', 'إنستا', 'محفظة', 'تحويل بنكي'].map(x => [x, x]) },
      { k: 't', l: 'تُسجل في خزينة', t: 'select', o: tr.map(t => [t.id, t.name]), v: (tr.find(t => t.kind == 'main') || tr[0]).id }
    ], async o => {
      need('sa.add'); await LG.load(); const a = +o.a, tid = LG.isRep() ? (await T.mine()).id : +o.t;
      const tg = LG.d.inv.filter(v => v.customer_id == cid && LG.rem(v) > 0 && (+o.i == 0 || v.id == +o.i)).sort((x, y) => x.id - y.id), mx = tg.reduce((s, v) => s + LG.rem(v), 0);
      if (!(a > 0)) throw Error('أدخل مبلغاً صحيحاً'); if (a > mx + 0.001) throw Error('المبلغ أكبر من المتبقي (' + money(mx) + ')');
      let left = a;
      for (const v of tg) { const x = +Math.min(left, LG.rem(v)).toFixed(2); if (x <= 0) break;
        await db.add('payments', { invoice_id: v.id, customer_id: cid, amount: x, method: o.m, treasury_id: tid, emp_id: u.id, emp_name: u.name });
        await T.tx(tid, 'in', x, 'تحصيل ' + v.code + ' - ' + o.m, 'collect', v.code); left = +(left - x).toFixed(2); }
    }, 'تسجيل الدفعة');
  }
};


/* --- مرتجع المبيعات وإلغاء الفاتورة --- */
const RET = {
  async form(id) {
    const v = (await db.list('invoices', '?select=*&id=eq.' + id))[0];
    if (!v) return toast('الفاتورة غير موجودة', 1);
    if (v.status == 'cancelled' || !(v.lines || []).length) return toast('هذه الفاتورة ملغاة أو كلها مرتجعة', 1);
    const rep = Auth.user().role == 'rep', tr = rep ? [await T.mine()] : await T.all();
    const dep = (await db.list('rep_moves', '?select=id,dep_req&kind=eq.sale&ref=eq.' + v.code)).some(m => m.dep_req);
    RET.v = v;
    ui.show('مرتجع / إلغاء الفاتورة ' + esc(v.code),
      '<small>اكتب الكمية المرتجعة لكل بند بنفس وحدة البيع، أو اضغط «إلغاء الفاتورة بالكامل». ترجع الأصناف لمخزنها، وما دفعه العميل زيادة عن المتبقي من فاتورته يُسحب من الخزينة.</small>'
      + ui.table(['الصنف', 'الوحدة', 'المباع', 'السعر', 'المرتجع'], v.lines.map((l, k) => [l.name, l.unit, l.q, l.p, { h: `<input type=number min=0 max=${l.q} value=0 id=rt_${k} style="width:90px">` }]))
      + (dep ? '<small>تنبيه: مبيعات هذه الفاتورة سبق توريدها' + (rep ? '، اطلب من المدير عمل المرتجع.' : '، اختر الخزينة التي يُسحب منها المبلغ.') + '</small>' : '')
      + '<label>يُسحب المبلغ المردود من خزينة</label><select id=rt_t ' + (rep ? 'disabled' : '') + '>' + op(tr.map(t => [t.id, t.name])) + '</select>'
      + '<p><button class=btn onclick="RET.go(0)">تنفيذ المرتجع</button> <button class="btn d" onclick="RET.go(1)">إلغاء الفاتورة بالكامل</button></p>');
    $('rt_t').value = ((dep && !rep ? tr.find(t => t.kind == 'main') : tr.find(t => t.id == v.treasury_id)) || tr[0]).id;
  },
  async go(all) {
    try {
      need('sa.add'); const u = Auth.user(), rep = u.role == 'rep';
      const v = (await db.list('invoices', '?select=*&id=eq.' + RET.v.id))[0];
      const rs = v.lines.map((l, k) => all ? +l.q : Math.min(+l.q, Math.max(0, +($('rt_' + k)?.value) || 0)));
      if (!rs.some(x => x > 0)) throw Error('اكتب كمية مرتجعة');
      if (!confirm(all ? 'إلغاء الفاتورة بالكامل؟' : 'تأكيد المرتجع؟')) return;
      const mv = await db.list('rep_moves', '?select=*&kind=eq.sale&ref=eq.' + v.code);
      if (rep && mv.some(m => m.dep_req)) throw Error('تم توريد مبيعات هذه الفاتورة. اطلب من المدير عمل المرتجع');
      const sub0 = v.lines.reduce((a, l) => a + l.q * l.p, 0), rl = [], keep = [];
      v.lines.forEach((l, k) => { const r = rs[k];
        if (r > 0) { const rb = r >= l.q ? +l.base : Math.round(l.base * r / l.q), rc = l.c != null ? +(l.c * r / l.q).toFixed(4) : null;
          rl.push({ id: l.id, name: l.name, unit: l.unit, q: r, p: l.p, base: rb, c: rc });
          if (r < l.q) keep.push({ ...l, q: +(l.q - r).toFixed(4), base: l.base - rb, c: l.c != null ? +(l.c - rc).toFixed(4) : l.c }); }
        else keep.push(l); });
      const sub1 = keep.reduce((a, l) => a + l.q * l.p, 0), d1 = sub0 > 0 ? +((+v.discount || 0) * sub1 / sub0).toFixed(2) : 0, tot1 = keep.length ? +(sub1 - d1).toFixed(2) : 0, amt = +(v.total - tot1).toFixed(2);
      const pays = await db.list('payments', '?select=amount&invoice_id=eq.' + v.id), P = (v.paid == null ? +v.total : +v.paid) + pays.reduce((a, p) => a + +p.amount, 0);
      const refund = Math.max(0, +(P - tot1).toFixed(2)), tid = rep ? (await T.mine()).id : +$('rt_t').value;
      if (refund > 0) { const b = await T.bal(tid); if (b < refund) throw Error('رصيد الخزينة لا يكفي لرد ' + money(refund) + ' (رصيدها ' + money(b) + ')، ربما تم توريد المبلغ. اختر خزينة أخرى'); }
      // المخزون
      if (mv.length) { const rs2 = await db.list('rep_stock', '?select=*&emp_id=eq.' + mv[0].emp_id);
        for (const l of rl) { const r = rs2.find(x => x.item_id == l.id); r ? await db.upd('rep_stock', r.id, { qty_base: +r.qty_base + l.base }) : await db.add('rep_stock', { emp_id: mv[0].emp_id, item_id: l.id, qty_base: l.base }); }
        for (const l of rl) { let left = l.base;
          for (const m of mv.filter(m => m.item_id == l.id)) { if (left <= 0) break; const t = Math.min(+m.qty_base, left); if (t <= 0) continue; const k = t / m.qty_base; left -= t;
            if (t >= m.qty_base) { await db.del('rep_moves', m.id); m.qty_base = 0; }
            else { m.qty_base -= t; m.val_buy = +(m.val_buy * (1 - k)).toFixed(2); m.val_sell = +(m.val_sell * (1 - k)).toFixed(2); await db.upd('rep_moves', m.id, { qty_base: m.qty_base, val_buy: m.val_buy, val_sell: m.val_sell }); } } } }
      else { const its = await db.list('items', '?select=id,stock_base'); for (const l of rl) { const i = its.find(x => x.id == l.id); if (i) await db.upd('items', i.id, { stock_base: +i.stock_base + l.base }); } }
      await db.upd('invoices', v.id, { lines: keep, total: tot1, discount: d1, paid: v.paid == null ? v.total : v.paid, orig_total: v.orig_total != null ? v.orig_total : v.total, status: keep.length ? 'partial' : 'cancelled' });
      if (refund > 0) { await db.add('payments', { invoice_id: v.id, customer_id: v.customer_id, amount: -refund, method: 'مرتجع', treasury_id: tid, emp_id: u.id, emp_name: u.name }); await T.tx(tid, 'out', refund, 'مرتجع ' + v.code + (all ? ' (إلغاء)' : ''), 'return', v.code); }
      await db.add('sales_returns', { code: 'RET-' + Date.now().toString().slice(-7), invoice_id: v.id, invoice_code: v.code, customer_id: v.customer_id, kind: all ? 'cancel' : 'return', lines: rl, amount: amt, refund, treasury_id: refund > 0 ? tid : null, emp_id: u.id, emp_name: u.name });
      ui.close(); toast(all ? 'تم إلغاء الفاتورة' : 'تم تسجيل المرتجع'); load();
    } catch (e) { toast(e.message, 1); }
  }
};


/* --- الطباعة ومشاركة الفاتورة كصورة على واتساب --- */
const PRN = {
  menu(v, label, party, cus) {
    PRN.c = { v, label, party, cus };
    ui.show('فاتورة ' + esc(v.code), '<p><button class=btn onclick="PRN.print()">طباعة عادية</button></p><p><button class=btn style="background:#25a244" onclick="PRN.wa()">واتساب: فتح محادثة العميل وإرفاق الصورة</button></p><p><button class="btn g" onclick="PRN.wa(1)">مشاركة الصورة من قائمة الهاتف</button></p>');
  },
  print() { ui.close(); printDoc(PRN.c.v, PRN.c.label, PRN.c.party); },
  norm(t) { let p = String(t || '').replace(/\D/g, ''); if (p.startsWith('00')) p = p.slice(2); else if (p.startsWith('0')) p = '20' + p.slice(1); else if (p.length == 10 && p[0] == '1') p = '20' + p; return p.length >= 10 ? p : ''; },
  async phone(cus) {
    let p = PRN.norm(cus && cus.phone); if (p) return p;
    const x = prompt('أدخل رقم واتساب العميل (مثال 01012345678)'); p = PRN.norm(x); if (!p) { toast('الرقم غير صحيح أو لم يُدخل', 1); return ''; }
    if (cus && cus.id) { try { await db.upd('customers', cus.id, { phone: String(x).trim() }); cus.phone = String(x).trim(); } catch (e) {} }
    return p;
  },
  async wa(share) {
    try {
      const { v, party, cus } = PRN.c; const ph = await PRN.phone(cus); if (!ph) return; try { await document.fonts.load('bold 16px Tajawal'); } catch (e) {}
      const paid = v.paid != null && v.paid < v.total;
      const cv = PRN.draw({ title: 'فاتورة', sub: ['رقم الفاتورة: ' + v.code, 'العميل: ' + party, 'المنفذ: ' + v.emp_name, 'التاريخ: ' + dt(v.created_at)],
        cols: [['الصنف', .4], ['الكمية', .2], ['السعر', .16], ['الإجمالي', .24]], rows: (v.lines || []).map(l => [l.name, l.q + ' ' + (l.unit || ''), l.p, +(l.q * l.p).toFixed(2)]),
        foot: [...(v.discount ? [['الخصم', money(v.discount)]] : []), ['الإجمالي', money(v.total), 1], ...(paid ? [['المدفوع', money(v.paid)], ['المتبقي', money(v.total - v.paid), 1]] : []), ...(v.pay_method ? [['طريقة الدفع', v.pay_method]] : [])] });
      ui.close(); await PRN.send(cv, ph, 'فاتورة ' + v.code + ' - ' + (CO.company || ''), v.code, share);
    } catch (e) { toast(e.message, 1); }
  },
  draw(o) {
    const W = 640, P = 24, RH = 34, H = o.H || (130 + o.sub.length * 26 + (o.rows.length + 1) * RH + o.foot.length * 38 + 90), cv = document.createElement('canvas');
    cv.width = W * 2; cv.height = H * 2; const c = cv.getContext('2d'); c.scale(2, 2); c.direction = 'rtl';
    const F = (b, s) => { c.font = (b ? 'bold ' : '') + s + 'px Tajawal, Arial, sans-serif'; }, fit = (t, w) => { t = String(t ?? ''); while (t.length > 1 && c.measureText(t).width > w) t = t.slice(0, -2) + '…'; return t; };
    c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); let y = 44;
    c.textAlign = 'center'; c.fillStyle = '#17324d'; F(1, 26); c.fillText(fit(CO.company || '', W - 60), W / 2, y); y += 30;
    c.fillStyle = '#667'; F(0, 17); c.fillText(o.title, W / 2, y); y += 10;
    c.textAlign = 'right'; c.fillStyle = '#222'; F(0, 15); o.sub.forEach(t => { y += 26; c.fillText(fit(t, W - 2 * P), W - P, y); }); y += 18;
    const tw = W - 2 * P; let xr = W - P; const xs = o.cols.map(([l, f]) => { const w = tw * f, r = xr; xr -= w; return [r, w]; });
    c.fillStyle = '#e8eef3'; c.fillRect(P, y, tw, RH); c.fillStyle = '#17324d'; F(1, 15);
    o.cols.forEach(([l], k) => c.fillText(fit(l, xs[k][1] - 12), xs[k][0] - 8, y + 23)); y += RH; F(0, 15);
    o.rows.forEach((r, i) => { if (i % 2) { c.fillStyle = '#f7f9fb'; c.fillRect(P, y, tw, RH); } c.fillStyle = '#222'; r.forEach((t, k) => c.fillText(fit(t, xs[k][1] - 12), xs[k][0] - 8, y + 23)); c.strokeStyle = '#e3e8ee'; c.beginPath(); c.moveTo(P, y + RH); c.lineTo(W - P, y + RH); c.stroke(); y += RH; });
    y += 12; (o.noFoot ? [] : o.foot).forEach(([l, v, b]) => { F(b, b ? 19 : 16); c.fillStyle = b ? '#17324d' : '#333'; c.textAlign = 'right'; c.fillText(l, W - P, y + 24); c.textAlign = 'left'; c.fillText(String(v), P, y + 24); y += 38; });
    c.textAlign = 'center'; c.fillStyle = '#6b7780'; F(1, 14); c.fillText('تطوير: M.H.D', W / 2, H - 34); F(0, 14); c.fillText('01004335462', W / 2, H - 14);
    return cv;
  },
  invSpec(v, party) {
    const paid = v.paid != null && v.paid < v.total;
    return { title: 'فاتورة', sub: ['رقم الفاتورة: ' + v.code, 'العميل: ' + party, 'المنفذ: ' + v.emp_name, 'التاريخ: ' + dt(v.created_at)], cols: [['الصنف', .4], ['الكمية', .2], ['السعر', .16], ['الإجمالي', .24]],
      rows: (v.lines || []).map(l => [l.name, l.q + ' ' + (l.unit || ''), l.p, +(l.q * l.p).toFixed(2)]),
      foot: [...(v.discount ? [['الخصم', money(v.discount)]] : []), ['الإجمالي', money(v.total), 1], ...(paid ? [['المدفوع', money(v.paid)], ['المتبقي', money(v.total - v.paid), 1]] : []), ...(v.pay_method ? [['طريقة الدفع', v.pay_method]] : [])] };
  },
  debtSpec(c, a) {
    return { title: 'كشف الفواتير المتبقية', sub: ['العميل: ' + c.name, 'التاريخ: ' + dt(new Date().toISOString())], cols: [['الفاتورة', .27], ['التاريخ', .23], ['الإجمالي', .16], ['المدفوع', .16], ['المتبقي', .18]],
      rows: a.map(v => [v.status == 'due' ? (v.note || v.code) : v.code, ld(v.created_at), money(v.total), money(LG.paid(v)), money(LG.rem(v))]), foot: [['إجمالي المتبقي', money(a.reduce((s, v) => s + LG.rem(v), 0)), 1]] };
  },
  pages(o) {
    const RH = 34, PH = 905, hh = 130 + o.sub.length * 26 + RH, fh = o.foot.length * 38 + 90, per = Math.max(4, Math.floor((PH - hh - fh) / RH)), ch = [];
    for (let i = 0; i < Math.max(1, o.rows.length); i += per) ch.push(o.rows.slice(i, i + per));
    return ch.map((rows, k) => PRN.draw({ ...o, rows, H: PH, noFoot: k < ch.length - 1, title: o.title + (ch.length > 1 ? ' (' + (k + 1) + '/' + ch.length + ')' : '') }));
  },
  toPdf(cvs) {
    const enc = new TextEncoder(), parts = [], offs = []; let len = 0; const N = cvs.length;
    const push = x => { const b = typeof x == 'string' ? enc.encode(x) : x; parts.push(b); len += b.length; };
    push('%PDF-1.4\n'); offs[1] = len; push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
    offs[2] = len; push('2 0 obj\n<< /Type /Pages /Count ' + N + ' /Kids [' + cvs.map((_, k) => (3 + 3 * k) + ' 0 R').join(' ') + '] >>\nendobj\n');
    cvs.forEach((cv, k) => {
      const p = 3 + 3 * k, bin = atob(cv.toDataURL('image/jpeg', 0.92).split(',')[1]), img = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) img[i] = bin.charCodeAt(i);
      const cs = 'q 595 0 0 842 0 0 cm /Im0 Do Q';
      offs[p] = len; push(p + ' 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 ' + (p + 2) + ' 0 R >> >> /Contents ' + (p + 1) + ' 0 R >>\nendobj\n');
      offs[p + 1] = len; push((p + 1) + ' 0 obj\n<< /Length ' + cs.length + ' >>\nstream\n' + cs + '\nendstream\nendobj\n');
      offs[p + 2] = len; push((p + 2) + ' 0 obj\n<< /Type /XObject /Subtype /Image /Width ' + cv.width + ' /Height ' + cv.height + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + img.length + ' >>\nstream\n'); push(img); push('\nendstream\nendobj\n');
    });
    const total = 3 + 3 * N, xo = len; let x = 'xref\n0 ' + total + '\n0000000000 65535 f \n';
    for (let i = 1; i < total; i++) x += String(offs[i]).padStart(10, '0') + ' 00000 n \n';
    push(x + 'trailer\n<< /Size ' + total + ' /Root 1 0 R >>\nstartxref\n' + xo + '\n%%EOF');
    return new Blob(parts, { type: 'application/pdf' });
  },
  async send(cv, ph, text, name, share) { return PRN.sendBlob(await new Promise(r => cv.toBlob(r, 'image/png')), ph, text, name, share); },
  async sendBlob(blob, ph, text, name, share) {
    const pdf = blob.type == 'application/pdf', file = new File([blob], name + (pdf ? '.pdf' : '.png'), { type: blob.type });
    if (share && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], text }); return toast('اختر واتساب ثم محادثة العميل'); } catch (e) { if (e.name == 'AbortError') return; } }
    let ok = false; if (!pdf) { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]); ok = true; } catch (e) {} }
    const mob = /Android|iPhone|iPad/i.test(navigator.userAgent);
    if (!ok || mob) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); }
    const url = 'https://wa.me/' + ph + '?text=' + encodeURIComponent(text);
    if (!window.open(url, '_blank')) location.href = url;
    toast(pdf ? 'نُزّل ملف PDF: في محادثة العميل اضغط أيقونة المرفقات ثم مستند واختر الملف' : mob ? 'نُزّلت الصورة. في محادثة العميل اضغط أيقونة المرفقات واختر الصورة من المعرض أو التنزيلات' : ok ? 'تم نسخ الصورة: الصقها (Ctrl+V) في محادثة العميل ثم أرسل' : 'نُزّلت الصورة: أرفقها في محادثة العميل');
  }
};

/* --- صرف تلقائي من المخزن الرئيسي لمورد مبيعات (كأن المدير صرفها له) --- */
const AI = {
  async issue(eid, en, sh, ref) {
    const its = await db.list('items', '?select=*'), rs = await db.list('rep_stock', '?select=*&emp_id=eq.' + eid);
    for (const [id, n] of Object.entries(sh)) { const i = its.find(x => x.id == id); if (!i || i.stock_base < n) throw Error('رصيد المخزن الرئيسي غير كافٍ: ' + (i ? i.name : id)); }
    for (const [id, n] of Object.entries(sh)) {
      const i = its.find(x => x.id == id), r = rs.find(x => x.item_id == id), u = i.units_per_pack || 1;
      await db.upd('items', i.id, { stock_base: i.stock_base - n });
      r ? await db.upd('rep_stock', r.id, { qty_base: +r.qty_base + n }) : await db.add('rep_stock', { emp_id: eid, item_id: i.id, qty_base: n });
      await db.add('rep_moves', { emp_id: eid, emp_name: en, kind: 'issue', item_id: i.id, item_name: i.name, unit: i.unit, qty_base: n, val_buy: +(n / u * i.buy_price).toFixed(2), val_sell: +(Math.floor(n / u) * spk(i) + (n % u) * (i.sell_unit || spk(i) / u)).toFixed(2), ref });
    }
  }
};

/* --- تعديل الفاتورة (للمدير دائماً، وللمورد خلال 12 ساعة من إنشائها) --- */
const EDT = {
  can(v) { const u = Auth.user(); if (!v || v.status == 'cancelled' || v.status == 'due' || !(v.lines || []).length) return false; if (u.role == 'admin') return true; return u.role == 'rep' && v.emp_id == u.id && Date.now() - new Date(v.created_at).getTime() < 12 * 36e5; },
  pr: (i, m) => m == 'whole' ? swh(i) : m == 'pack' ? spk(i) : (i.sell_unit || spk(i) / (i.units_per_pack || 1)),
  cur() { const k = $('ed_i').value.trim().toLowerCase(); return EDT.its.find(i => i.code.toLowerCase() == k || i.name.toLowerCase() == k); },
  av(i) { return EDT.src == 'rep' ? (+(EDT.rs.find(r => r.item_id == i.id)?.qty_base || 0) + (EDT.dir ? i.stock_base : 0)) : i.stock_base; },
  pick() { const i = EDT.cur(); $('ed_np').value = i ? EDT.pr(i, $('ed_m').value) : ''; $('ed_inf').innerHTML = i ? `<small>${esc(i.name)} — المتاح ${stk({ ...i, stock_base: EDT.av(i) })}</small>` : ''; },
  addL() {
    const i = EDT.cur(), q = +$('ed_nq').value, m = $('ed_m').value, p = +$('ed_np').value;
    if (!i || !(q > 0)) return toast('اختر الصنف والكمية', 1); if (!modeOk(m)) return toast('هذا النوع من البيع غير متاح لك', 1); if (!(p > 0)) return toast('لا يوجد سعر لهذا الصنف', 1);
    const un = m == 'unit' ? 'فردي' : m == 'whole' ? i.unit + ' (جملة)' : i.unit, base = Math.round(q * (m == 'unit' ? 1 : (i.units_per_pack || 1)));
    const k = EDT.v.lines.findIndex(l => l.id == i.id && l.unit == un && +l.p == p);
    if (k >= 0) $('ed_q' + k).value = (+$('ed_q' + k).value || 0) + q;
    else { const ex = EDT.news.find(l => l.id == i.id && l.unit == un && l.p == p); ex ? (ex.q += q) : EDT.news.push({ id: i.id, name: i.name, unit: un, q, p, m }); }
    $('ed_i').value = ''; $('ed_np').value = ''; $('ed_inf').innerHTML = ''; EDT.rn();
  },
  rn() { $('ed_new').innerHTML = EDT.news.length ? '<h4>أصناف مضافة للفاتورة</h4>' + ui.table(['الصنف', 'الوحدة', 'الكمية', 'السعر', ''], EDT.news.map((l, k) => [l.name, l.unit, l.q, l.p, { h: bt('×', `EDT.news.splice(${k},1);EDT.rn()`, 'd') }])) : ''; },
  async form(id) {
    const v = (await db.list('invoices', '?select=*&id=eq.' + id))[0];
    if (!v || !EDT.can(v)) return toast('لا يمكن تعديل هذه الفاتورة (للمدير دائماً، وللمورد خلال 12 ساعة من إنشائها)', 1);
    const adm = Auth.user().role == 'admin', tr = adm ? await T.all() : [await T.mine()], mv = await db.list('rep_moves', '?select=*&kind=eq.sale&ref=eq.' + v.code);
    if (!adm && mv.some(m => m.dep_req)) return toast('تم توريد مبيعات هذه الفاتورة، اطلب من المدير تعديلها', 1);
    EDT.its = await db.list('items', '?select=*'); EDT.rs = mv.length ? await db.list('rep_stock', '?select=*&emp_id=eq.' + mv[0].emp_id) : [];
    EDT.v = v; EDT.src = mv.length ? 'rep' : 'main'; EDT.dir = adm || Auth.can('rp.direct'); EDT.news = [];
    ui.show('تعديل الفاتورة ' + esc(v.code), '<small>غيّر الكمية أو اكتب 0 لحذف البند، وأضف أصنافاً جديدة. يتعدّل المخزون والمبالغ تلقائياً: ما زاد من الإجمالي يظهر متبقياً على العميل، وما نقص عن المدفوع يُسحب من الخزينة.</small>'
      + ui.table(['الصنف', 'الوحدة', 'الكمية', 'السعر'], v.lines.map((l, k) => [l.name, l.unit, { h: `<input type=number min=0 step=any id=ed_q${k} value=${l.q} style="width:90px">` }, { h: adm ? `<input type=number min=0 step=any id=ed_p${k} value=${l.p} style="width:90px">` : String(l.p) }]))
      + `<hr><h4>إضافة صنف للفاتورة</h4><input id=ed_i list=ed_dl autocomplete=off placeholder="كود أو اسم الصنف" oninput="EDT.pick()"><datalist id=ed_dl>${EDT.its.filter(i => EDT.av(i) > 0).map(i => `<option value="${esc(i.code)}">${esc(i.name)}</option>`).join('')}</datalist><div id=ed_inf></div>`
      + `<label>نوع البيع</label><select id=ed_m onchange="EDT.pick()">${modeOk('whole') ? '<option value=whole>جملة (الوحدة الإجمالية)</option>' : ''}<option value=pack>بيع (الوحدة الإجمالية)</option>${modeOk('unit') ? '<option value=unit>فردي</option>' : ''}</select><label>الكمية</label><input id=ed_nq type=number value=1><label>السعر</label><input id=ed_np type=number ${adm ? '' : 'readonly'}><p>${bt('إضافة للفاتورة', 'EDT.addL()', 'g')}</p><div id=ed_new></div>`
      + '<label>يُسحب الفرق المردود (إن وجد) من خزينة</label><select id=ed_t ' + (adm ? '' : 'disabled') + '>' + op(tr.map(t => [t.id, t.name])) + '</select><p><button class=btn onclick="EDT.go()">حفظ التعديل</button></p>');
    $('ed_t').value = (tr.find(t => t.id == v.treasury_id) || tr[0]).id;
  },
  async go() {
    try {
      const u = Auth.user(), adm = u.role == 'admin', v = (await db.list('invoices', '?select=*&id=eq.' + EDT.v.id))[0];
      if (!EDT.can(v)) throw Error('لا يمكن تعديل هذه الفاتورة الآن');
      const mv = await db.list('rep_moves', '?select=*&kind=eq.sale&ref=eq.' + v.code), its = await db.list('items', '?select=*');
      if (!adm && mv.some(m => m.dep_req)) throw Error('تم توريد مبيعات هذه الفاتورة');
      const nl = v.lines.map((l, k) => ({ l, q: Math.max(0, +($('ed_q' + k).value) || 0), p: adm ? Math.max(0, +($('ed_p' + k).value) || 0) : +l.p }));
      const add = EDT.news.map(n => { const it = its.find(x => x.id == n.id), uu = it.units_per_pack || 1, base = Math.round(n.q * (n.m == 'unit' ? 1 : uu)); return { id: n.id, name: n.name, unit: n.unit, q: n.q, p: n.p, base, c: +(base / uu * it.buy_price).toFixed(4) }; });
      if (!add.length && !nl.some(x => x.q != x.l.q || x.p != x.l.p)) throw Error('لم يتغير شيء');
      if (nl.some(x => x.q > 0 && !(x.p > 0))) throw Error('السعر يجب أن يكون أكبر من صفر');
      const sub0 = v.lines.reduce((a, l) => a + l.q * l.p, 0), d0 = +v.discount || 0, f0 = sub0 > 0 ? (sub0 - d0) / sub0 : 1;
      const keep = [...nl.filter(x => x.q > 0).map(x => ({ ...x.l, q: x.q, p: x.p, base: Math.round(x.q * x.l.base / x.l.q), c: x.l.c != null ? +(x.l.c * x.q / x.l.q).toFixed(4) : x.l.c })), ...add];
      const sub1 = keep.reduce((a, l) => a + l.q * l.p, 0), d1 = sub0 > 0 ? +(d0 * sub1 / sub0).toFixed(2) : 0, tot1 = keep.length ? +(sub1 - d1).toFixed(2) : 0, f1 = sub1 > 0 ? (sub1 - d1) / sub1 : 1;
      const dl = [...nl.map(x => ({ id: x.l.id, db: (x.q > 0 ? Math.round(x.q * x.l.base / x.l.q) : 0) - x.l.base, dBuy: x.l.c != null ? (x.q > 0 ? x.l.c * x.q / x.l.q : 0) - x.l.c : 0, dSell: x.q * x.p * f1 - x.l.q * x.l.p * f0 })),
        ...add.map(l => ({ id: l.id, db: l.base, dBuy: l.c, dSell: l.q * l.p * f1, unit: l.unit }))];
      const agg = {}; dl.forEach(d => agg[d.id] = (agg[d.id] || 0) + d.db);
      const pays = await db.list('payments', '?select=amount&invoice_id=eq.' + v.id), P = (v.paid == null ? +v.total : +v.paid) + pays.reduce((a, p) => a + +p.amount, 0);
      const refund = Math.max(0, +(P - tot1).toFixed(2)), tid = adm ? +$('ed_t').value : (await T.mine()).id;
      if (refund > 0) { const b = await T.bal(tid); if (b < refund) throw Error('رصيد الخزينة لا يكفي لرد ' + money(refund) + ' (رصيدها ' + money(b) + ')'); }
      if (mv.length) {
        let rs = await db.list('rep_stock', '?select=*&emp_id=eq.' + mv[0].emp_id); const sh = {};
        for (const [i, d] of Object.entries(agg)) { if (d > 0) { const own = +(rs.find(x => x.item_id == i)?.qty_base || 0); if (own < d) { if (!(adm || Auth.can('rp.direct'))) throw Error('رصيد غير كافٍ في مخزون المورد لزيادة الكمية'); sh[i] = d - own; } } }
        if (Object.keys(sh).length) { await AI.issue(mv[0].emp_id, mv[0].emp_name, sh, 'صرف تلقائي من المخزن الرئيسي (تعديل فاتورة ' + v.code + ')'); rs = await db.list('rep_stock', '?select=*&emp_id=eq.' + mv[0].emp_id); }
        for (const [i, d] of Object.entries(agg)) { if (!d) continue; const r = rs.find(x => x.item_id == i); r ? await db.upd('rep_stock', r.id, { qty_base: +r.qty_base - d }) : await db.add('rep_stock', { emp_id: mv[0].emp_id, item_id: +i, qty_base: -d }); }
        for (const d of dl) {
          const m = mv.find(x => x.item_id == d.id);
          if (!m) { if (d.db > 0) { const it = its.find(x => x.id == d.id); mv.push((await db.add('rep_moves', { emp_id: mv[0] ? mv[0].emp_id : u.id, emp_name: mv[0] ? mv[0].emp_name : u.name, kind: 'sale', item_id: d.id, item_name: it ? it.name : '', unit: d.unit || (it ? it.unit : ''), qty_base: d.db, val_buy: +d.dBuy.toFixed(2), val_sell: +d.dSell.toFixed(2), ref: v.code }))[0]); } continue; }
          if (!d.db && !d.dSell && !d.dBuy) continue; const q2 = +m.qty_base + d.db;
          if (q2 <= 0) { await db.del('rep_moves', m.id); mv.splice(mv.indexOf(m), 1); }
          else { m.qty_base = q2; m.val_buy = Math.max(0, +(+m.val_buy + d.dBuy).toFixed(2)); m.val_sell = Math.max(0, +(+m.val_sell + d.dSell).toFixed(2)); await db.upd('rep_moves', m.id, { qty_base: m.qty_base, val_buy: m.val_buy, val_sell: m.val_sell }); }
        }
      } else {
        for (const [i, d] of Object.entries(agg)) { const it = its.find(x => x.id == i); if (d > 0 && (!it || it.stock_base < d)) throw Error('رصيد المخزن غير كافٍ لزيادة الكمية: ' + (it ? it.name : i)); }
        for (const [i, d] of Object.entries(agg)) { const it = its.find(x => x.id == i); if (d && it) await db.upd('items', it.id, { stock_base: +it.stock_base - d }); }
      }
      await db.upd('invoices', v.id, { lines: keep, total: tot1, discount: d1, paid: v.paid == null ? v.total : v.paid, orig_total: v.orig_total != null ? v.orig_total : v.total, status: keep.length ? (v.status == 'partial' ? 'partial' : 'edited') : 'cancelled' });
      if (refund > 0) { await db.add('payments', { invoice_id: v.id, customer_id: v.customer_id, amount: -refund, method: 'تعديل فاتورة', treasury_id: tid, emp_id: u.id, emp_name: u.name }); await T.tx(tid, 'out', refund, 'تعديل فاتورة ' + v.code, 'return', v.code); }
      ui.close(); toast('تم تعديل الفاتورة'); load();
    } catch (e) { toast(e.message, 1); }
  }
};


/* --- ألوان المدفوع والمديونية + مساعدات --- */
const hp = n => ({ h: `<span class=pd>${money(n)}</span>` }), hd = n => ({ h: `<span class=${n > 0 ? 'db' : 'pd'}>${money(n)}</span>` });
const itx = v => ({ h: v.status == 'due' ? esc(v.note || 'مبلغ مستحق') : (v.lines || []).map(l => esc(l.name) + ' × <b>' + l.q + '</b> ' + esc(l.unit || '')).join('<br>') });
const modeOk = m => Auth.user().role != 'rep' || m == 'pack' || Auth.can(m == 'whole' ? 'sa.whole' : 'sa.unit');

/* --- شاشة معاملات العملاء (اليوم / الشهر / فترة) + طباعة وPDF وواتساب --- */
const CT = {
  f: '', t: '', more: false,
  tog() { CT.more = !CT.more; return CT.open(); },
  today() { CT.f = CT.t = tod(); return CT.open(); },
  set(cid, k) { if (k == 0) CT.f = CT.t = tod(); else if (k == 1) { CT.f = tod().slice(0, 8) + '01'; CT.t = tod(); } else CT.f = CT.t = ''; return cid ? CT.cust(cid) : CT.open(); },
  apply(cid) { CT.f = $('ct_f').value; CT.t = $('ct_t').value; return cid ? CT.cust(cid) : CT.open(); },
  inP(v) { const d = ld(v.created_at); return v.status != 'due' && (!CT.f || d >= CT.f) && (!CT.t || d <= CT.t); },
  lbl() { return !CT.f && !CT.t ? 'كل الفترات' : CT.f == CT.t ? CT.f : (CT.f || '...') + ' إلى ' + (CT.t || '...'); },
  bar(cid) { return `<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:end;margin-bottom:10px"><div><label>من تاريخ</label><input type=date id=ct_f value="${CT.f}" style="width:auto"></div><div><label>إلى تاريخ</label><input type=date id=ct_t value="${CT.t}" style="width:auto"></div>${bt('عرض', `CT.apply(${cid || 0})`)}${bt('اليوم', `CT.set(${cid || 0},0)`, 'g')}${bt('هذا الشهر', `CT.set(${cid || 0},1)`, 'g')}${bt('كل الفترات', `CT.set(${cid || 0},2)`, 'g')}</div>`; },
  async open() {
    SCR = () => CT.open(); await LG.load();
    const inv = LG.d.inv.filter(CT.inP), by = {}; inv.forEach(v => (by[v.customer_id] = by[v.customer_id] || []).push(v));
    const rows = Object.entries(by).map(([id, a]) => ({ c: LG.d.cus.find(x => x.id == id) || { id, name: '—', code: '' }, n: a.length, t: a.reduce((s, v) => s + +v.total, 0), p: a.reduce((s, v) => s + LG.paid(v), 0), r: a.reduce((s, v) => s + LG.rem(v), 0), all: LG.sum(id).r })).sort((x, y) => y.t - x.t);
    const S_ = k => rows.reduce((a, x) => a + x[k], 0);
    screen('معاملات العملاء — ' + CT.lbl(), CT.bar(0)
      + ui.stats([['عدد الفواتير', inv.length], ['عدد العملاء', rows.length], ['إجمالي المبيعات', money(S_('t'))], ['المدفوع', money(S_('p')), null, 'pd'], ['المتبقي من فواتير الفترة', money(S_('r')), () => LG.debts(1), 'db'], ['إجمالي مديونيات هؤلاء العملاء', money(S_('all')), null, 'db']])
      + `<p>${bt(CT.more ? 'إخفاء التفاصيل' : 'إظهار التفاصيل', 'CT.tog()')}${bt('تحميل كل فواتير الفترة PDF', 'CT.allPdf()', 'g')}</p>` + ui.find('ctt') + '<div id=ctt>'
      + ui.table(['العميل', ...(CT.more ? ['الفواتير', 'اشترى بـ', 'المدفوع'] : []), 'المتبقي (الفترة)', ...(CT.more ? ['إجمالي مديونيته'] : []), ''], rows.map(x => [x.c.name + ' (' + x.c.code + ')', ...(CT.more ? [x.n, money(x.t), hp(x.p)] : []), hd(x.r), ...(CT.more ? [hd(x.all)] : []), { h: bt('فواتيره', `CT.cust(${x.c.id})`) + bt('السجل', `LG.cust(${x.c.id})`, 'g') }])) + '</div>');
  },
  async cust(cid) {
    SCR = () => CT.cust(cid); await LG.load();
    const c = LG.d.cus.find(x => x.id == cid); if (!c) { SCR = null; return draw(); }
    const a = LG.d.inv.filter(v => v.customer_id == cid && CT.inP(v)).sort((x, y) => y.id - x.id), S_ = f => a.reduce((s, v) => s + f(v), 0);
    screen('فواتير ' + esc(c.name) + ' — ' + CT.lbl(), CT.bar(cid)
      + ui.stats([['عدد الفواتير', a.length], ['اشترى بـ', money(S_(v => +v.total))], ['المدفوع', money(S_(LG.paid)), null, 'pd'], ['المتبقي (الفترة)', money(S_(LG.rem)), null, 'db'], ['إجمالي مديونيته', money(LG.sum(cid).r), () => LG.cust(cid), 'db']])
      + `<p>${bt('طباعة / PDF / واتساب', `CT.out(${cid})`)}${bt('سجل العميل', `LG.cust(${cid})`, 'g')}${bt('كل العملاء', 'CT.open()', 'g')}</p>`
      + ui.table(['الفاتورة', 'الوقت', 'الأصناف المشتراة', 'المنفذ', 'الإجمالي', 'المدفوع', 'المتبقي', 'الحالة', ''], a.map(v => [v.code, dt(v.created_at), itx(v), v.emp_name, money(v.total), hp(LG.paid(v)), hd(LG.rem(v)), LG.st(v), { h: bt('طباعة / واتساب', `LG.pr(${v.id})`, 'g') }])));
  },
  out(cid) {
    CT.cid = cid;
    ui.show('إخراج كشف العميل', '<small>الفترة: ' + CT.lbl() + '</small><label>المحتوى</label><select id=co_w><option value=inv>فواتير الفترة (كل فاتورة بصفحة)</option><option value=debt>المديونية (الفواتير المتبقية عليه)</option><option value=both>الاثنان معاً</option></select><p>' + bt('طباعة', "CT.go('print')") + bt('تحميل PDF', "CT.go('pdf')", 'g') + bt('واتساب', "CT.go('wa')") + '</p>');
  },
  async build(c, what) {
    try { await document.fonts.load('bold 16px Tajawal'); } catch (e) {}
    const cvs = [];
    if (what != 'debt') LG.d.inv.filter(v => v.customer_id == c.id && CT.inP(v) && v.status != 'cancelled').sort((x, y) => x.id - y.id).forEach(v => cvs.push(...PRN.pages(PRN.invSpec({ ...v, paid: LG.paid(v) }, c.name))));
    if (what != 'inv') { const a = LG.d.inv.filter(v => v.customer_id == c.id && LG.rem(v) > 0).sort((x, y) => x.id - y.id); if (a.length) cvs.push(...PRN.pages(PRN.debtSpec(c, a))); }
    return cvs;
  },
  async go(kind) {
    try {
      const cid = CT.cid, what = $('co_w').value; await LG.load(); const c = LG.d.cus.find(x => x.id == cid), cvs = await CT.build(c, what);
      if (!cvs.length) return toast('لا توجد بيانات للفترة المحددة', 1);
      const name = 'customer-' + (c.code || cid);
      if (kind == 'wa') { const ph = await PRN.phone(c); if (!ph) return; ui.close(); return PRN.sendBlob(cvs.length == 1 ? await new Promise(r => cvs[0].toBlob(r, 'image/png')) : PRN.toPdf(cvs), ph, (CO.company || '') + ' - ' + c.name, name); }
      const url = URL.createObjectURL(PRN.toPdf(cvs));
      if (kind == 'print') window.open(url, '_blank'); else { const a = document.createElement('a'); a.href = url; a.download = name + '.pdf'; document.body.appendChild(a); a.click(); a.remove(); }
      ui.close();
    } catch (e) { toast(e.message, 1); }
  },
  async allPdf() {
    try {
      await LG.load(); try { await document.fonts.load('bold 16px Tajawal'); } catch (e) {}
      const cvs = []; LG.d.inv.filter(v => CT.inP(v) && v.status != 'cancelled').sort((x, y) => x.id - y.id).forEach(v => cvs.push(...PRN.pages(PRN.invSpec({ ...v, paid: LG.paid(v) }, LG.cn(v.customer_id)))));
      if (!cvs.length) return toast('لا توجد فواتير في الفترة', 1);
      const a = document.createElement('a'); a.href = URL.createObjectURL(PRN.toPdf(cvs)); a.download = 'invoices-' + (CT.f || 'all') + '_' + (CT.t || 'all') + '.pdf'; document.body.appendChild(a); a.click(); a.remove();
    } catch (e) { toast(e.message, 1); }
  }
};

/* --- الفوتر --- */
const FOOT = `<footer><span>برمجة وتطوير: <b>M.H.D</b></span><a href="https://wa.me/201004335462" target=_blank rel=noopener title="تواصل عبر واتساب"><svg viewBox="0 0 24 24" fill="#25D366"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg><span dir=ltr>01004335462</span></a></footer>`;
