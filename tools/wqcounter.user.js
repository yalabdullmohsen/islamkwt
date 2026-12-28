// ==UserScript==
// @name         علمني الإسلام: العدّاد وإرسال المختار للجنة
// @namespace    wq-counter
// @version      15
// @updateURL    https://islamkwt.com/tools/wqcounter.user.js
// @downloadURL  https://islamkwt.com/tools/wqcounter.user.js
// @match        https://eservices-cp.awqaf.gov.kw/RequestedServices/ReceivedForms*
// @grant        none
// @run-at       document-idle
// ==/UserScript==
(()=>{
const EP='https://nybuospfwbbtejvjivhd.supabase.co/functions/v1/counter-ingest',TK='injaz_sahl_token',EXCL=[2,220];
// ربط الجهاز: مفتاح واحد دائم يولد هنا ولا يُحذف أبدًا مهما كان الخطأ، فيبقى الاعتماد صالحًا. المعروض بصمته وحدها (لا يُستخرج منها المفتاح)
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(''),L=localStorage;
const token=()=>{let t=L.getItem(TK)||L.getItem(TK+'_new');if(!t)t='inz_'+hex(crypto.getRandomValues(new Uint8Array(32)));if(L.getItem(TK)!==t)L.setItem(TK,t);L.removeItem(TK+'_new');return t};
const linkCode=async()=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token())));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const ld=u=>new Promise((res,rej)=>{if(document.querySelector('script[src="'+u+'"]'))return res();const s=document.createElement('script');s.src=u;s.onload=res;s.onerror=rej;document.head.appendChild(s)});
const rel=t=>{t=(t||'').toLowerCase();if(/غير\s*مسلم|كاف[ر]/.test(t))return'أخرى/غير محدد';const h=[];if(/مسيح|مسح|نصران|christ|catholic|كاثول|كرست/.test(t))h.push('مسيحية');if(/مسلم|اسلم|إسلام|اسلام|islam|muslim/.test(t))h.push('إسلام');if(/هندو|هنود|hindu|اندو/.test(t))h.push('هندوسية');if(/بوذ|buddh/.test(t))h.push('بوذية');return h.length===1?h[0]:'أخرى/غير محدد'};
const nat=t=>{t=t||'';if(/فل[يى]بين|فلبين|phil/i.test(t))return'الفلبين';if(/نيبال|nepal/i.test(t))return'النيبال';if(/سيلان|سريلانك|sri/i.test(t))return'سريلانكا';if(/بنج?لاديش|بنغلاديش|bangla/i.test(t))return'بنجلاديش';if(/[إأا]ثيوب|ethiop/i.test(t))return'إثيوبيا';if(/[إأا]ر[يت]+ر|eritr/i.test(t))return'إريتريا';if(/أوكران|اوكران|ukrain/i.test(t))return'أوكرانيا';if(/بنين|benin/i.test(t))return'بنين';if(/هند|india/i.test(t))return'الهند';return t||'غير محدد'};
const L1={hindi:'الهندية',tagalog:'التاغالوغ',filipino:'التاغالوغ',tamil:'التاميلية',nepali:'النيبالية',sinhala:'السنهالية',sinhalese:'السنهالية',english:'الإنجليزية',urdu:'الأردية',bengali:'البنغالية',bangla:'البنغالية',amharic:'الأمهرية',arabic:'العربية',russian:'الروسية',malayalam:'المالايالامية',oromo:'الأورومية',french:'الفرنسية',telugu:'التيلوغوية'};
const L2=[[/روس/,'الروسية'],[/عرب/,'العربية'],[/مل[يا]+لم/,'المالايالامية'],[/[أا]مار|[أا]مهر/,'الأمهرية'],[/فرنس/,'الفرنسية'],[/telugu|تيلوغ|تلغ/i,'التيلوغوية'],[/نيبال/,'النيبالية'],[/سيلان|سبلان|سنهال|سيريلانك|سريلانك/,'السنهالية'],[/أمهر|امهر/,'الأمهرية'],[/ارومو|أورومو|اورومو/,'الأورومية'],[/هند/,'الهندية'],[/تامل|تميل/,'التاميلية'],[/اردو|أردو/,'الأردية'],[/بنغال|بنجال/,'البنغالية'],[/تاغالوغ|تاجالوج|فلبين|فليبين/,'التاغالوغ']];
const lang=(a,b)=>{const k=(a||'').trim().toLowerCase();if(k&&k!=='other')return L1[k]||a;for(const[r,v]of L2)if(r.test(b||''))return v;return'غير محددة'};
const lib=async()=>{await ld('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'};
const pdfItems=async n=>{await lib();const f=await fetch('/RequestedServices/GetFile?serviceId=54&requestServiceId='+n);if(!f.ok)throw new Error('pdf');const doc=await pdfjsLib.getDocument({data:new Uint8Array(await f.arrayBuffer())}).promise;const it=[];for(let p=1;p<=doc.numPages;p++){const t=await doc.getPage(p).then(x=>x.getTextContent());it.push(...t.items.map(i=>i.str.normalize('NFKC').trim()).filter(Boolean))}return it};
const parse=async n=>{const it=await pdfItems(n);const a=it.indexOf('اللغة المفضلة الثانية'),b=it.findIndex(x=>x.startsWith('رقم هاتف آخر'));const m=(a>=0&&b>a)?it.slice(a+1,b):[];return{religion:rel(m[1]),gender:it.find(x=>x==='ذكر'||x==='أنثى')||null,nationality:nat(m[0]),lang:lang(m[2],m[3])}};
// قراءة جدول الصفحة وحده، بلا أي اتصال بخادم إنجاز
const gridRows=async g=>{const size=Math.max(300,(g.dataSource.total()||0)+50);g.dataSource.pageSize(size);await wait(2500);for(let i=0;i<20&&!g.dataSource.data().length;i++)await wait(1000); // يعيد القراءة كل مرة، فتُرفع الحالة الجديدة بعد الحفظ
return g.dataSource.data().toJSON().filter(x=>!EXCL.includes(x.requestServiceId))};
// أعداد العدّاد العام: مع زر «تحديث الآن» وحده، بلا أسماء ولا هواتف
const counter=async g=>{const rows=await gridRows(g);if(!rows.length)return{rows};
let cache={};try{cache=JSON.parse(localStorage.getItem('wq_cache')||'{}')}catch(e){}
let fresh=0;for(const r of rows){const n=r.requestServiceId;if(!cache[n]){try{cache[n]=await parse(n);fresh++;localStorage.setItem('wq_cache',JSON.stringify(cache))}catch(e){}}}
const docs=rows.filter(r=>cache[r.requestServiceId]).map(r=>({id:r.requestServiceId,status:r.statusId,day:String(r.createdDate).slice(0,10),...cache[r.requestServiceId]}));
P.rows=rows;draw(); // القائمة تظهر قبل أي اتصال بالخادم
let res={status:0};try{res=await fetch(EP,{method:'POST',headers:{'content-type':'application/json','x-token':token()},body:JSON.stringify({docs,exclude:EXCL}),signal:AbortSignal.timeout(3e4)})}catch(e){}
return{rows,out:'sent '+docs.length+' fresh '+fresh+' '+res.status}};

// لجنة التعريف بالإسلام (ipcsystem): لا يُرسل أي طلب تلقائيًا. الموظف يختار من القائمة أعلى الصفحة ويؤكد. المفتاح السري على الخادم وحده.
const IPC='https://nybuospfwbbtejvjivhd.supabase.co/functions/v1/ipc-forward';
const ph=x=>{const d=String(x||'').replace(/[^\d+]/g,'');if(!d)return undefined;if(/^\d{8}$/.test(d))return'+965'+d;return d};
const dg=x=>String(x||'').replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/[۰-۹]/g,c=>c.charCodeAt(0)-1776);
const isTel=x=>/^\+?\d{7,11}$/.test(String(x||'').replace(/\s/g,''));
const seeker=async n=>{const it=(await pdfItems(n)).map(dg);
 const k=it.indexOf('مكفول مقدم الطلب');if(k<0)return null;const top=it.slice(0,k),S=it.slice(k);
 const b=S.findIndex(x=>x.startsWith('رقم هاتف آخر')),a=S.indexOf('اللغة المفضلة الثانية');const m=(a>=0&&b>a)?S.slice(a+1,b):[];
 const tels=(b>0?S.slice(0,b):S).filter(isTel),alt=b>=0?S.slice(b+1).find(isTel):undefined;
 const l1=(m[2]||'').trim(),l2=(m[3]||'').trim();
 const tel=ph(tels[0]||alt),wa=ph(alt);
 return{id:n,name:S[S.indexOf('الاسم')+1],tel,whatsapp:wa&&wa!==tel?wa:undefined,gender:S.find(x=>x==='ذكر'||x==='أنثى'),country:m[0],religion:m[1],language:(l1&&l1.toLowerCase()!=='other')?l1:(l2||undefined),language2:(l1&&l1.toLowerCase()!=='other')?(l2||undefined):undefined,sponsor_name:top[top.indexOf('الاسم')+1],sponsor_tel:ph(top.filter(isTel).find(x=>!/^\d{1,6}$/.test(x))),sponsor_civil_id:top.find(x=>/^\d{12}$/.test(x))}};
const ipcCall=async body=>{const r=await fetch(IPC,{method:'POST',headers:{'content-type':'application/json','x-token':token()},body:JSON.stringify(body),signal:AbortSignal.timeout(12e4)});if(r.status===401){P.auth='no';throw new Error('token')}const o=await r.json().catch(()=>({}));if(!r.ok||!o.ok)throw new Error(o.error||String(r.status));P.auth='ok';return o};

const AR={new:'وصل للجنة',assigned:'أُسند لداعية',in_progress:'قيد المتابعة',contacted:'تم التواصل',converted:'تم الإشهار'},SAHL={0:'جديد',80:'جاري الدراسة',81:'تم الإنجاز'};
const ERR={missing_name_or_tel:'ينقصه الاسم أو الهاتف',no_pdf:'تعذّرت قراءة ملفه',log:'أُرسل ولم يُسجَّل، حدّث القائمة قبل إعادته',already_sent:'مُرسل من قبل'};
const P={rows:[],sent:new Map(),from:0,tab:'todo',busy:false,ask:false,msg:'',bad:false,pick:new Set()};
try{P.pick=new Set(JSON.parse(sessionStorage.getItem('wq_ipc_pick')||'[]'))}catch(e){}
const keep=()=>{try{sessionStorage.setItem('wq_ipc_pick',JSON.stringify([...P.pick]))}catch(e){}};
const E=(t,a,...c)=>{const e=document.createElement(t);for(const k in a||{}){const v=a[k];if(k.startsWith('on'))e[k]=v;else if(k in e&&k!=='style')e[k]=v;else e.setAttribute(k,v)}e.append(...c.filter(x=>x!=null&&x!==false));return e};
const CSS=`#wqipc{direction:rtl;font:14px/1.6 inherit;background:#fff;border:1px solid #cfd8d6;border-radius:8px;margin:12px 0;padding:14px 16px;color:#1d2b2a;text-align:right}
#wqipc h3{font-size:17px;margin:0;font-weight:700;color:#0b3b3a}#wqipc .r{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px}#wqipc>.r:first-child{margin-top:0}#wqipc .sp{flex:1}
#wqipc button{font:inherit;padding:6px 14px;border:1px solid #b9c6c4;background:#fff;color:#0b3b3a;border-radius:6px;cursor:pointer}#wqipc button[aria-pressed=true]{background:#e4efed;border-color:#0b3b3a;font-weight:700}#wqipc button.go{background:#0b3b3a;border-color:#0b3b3a;color:#fff;font-weight:700}#wqipc button:disabled{opacity:.45;cursor:default}#wqipc button:focus-visible,#wqipc input:focus-visible{outline:2px solid #c08a1e;outline-offset:2px}
#wqipc .l{max-height:340px;overflow:auto;margin-top:10px;border:1px solid #dfe6e5;border-radius:6px}#wqipc table{width:100%;border-collapse:collapse;margin:0}#wqipc th,#wqipc td{padding:7px 10px;text-align:right;border-bottom:1px solid #eaf0ef;white-space:nowrap}#wqipc th{position:sticky;top:0;background:#f3f7f6;font-weight:700;z-index:1}#wqipc tr.on td{background:#eef6f4}#wqipc input[type=checkbox]{width:18px;height:18px;margin:0;vertical-align:middle;position:static;opacity:1;appearance:auto}
#wqipc .m{margin-top:10px;padding:8px 12px;border-radius:6px;background:#e9f5ee;color:#14532d;white-space:pre-line}#wqipc .m.bad{background:#fdeeee;color:#8a1c1c}#wqipc .q{margin-top:10px;padding:10px 12px;border-radius:6px;background:#fff6e0;color:#5c4100}#wqipc .e{padding:18px;text-align:center;color:#5a6b69}#wqipc code{font:13px/1.6 monospace;color:#1d2b2a;background:#f3f7f6;padding:6px 10px;border-radius:6px;word-break:break-all;user-select:all}`;
const inTab=(id,t)=>t==='sent'?P.sent.has(id):!P.sent.has(id)&&(t==='old'?id<P.from:id>=P.from);
const LAST='wq_ipc_last';
const load=o=>{try{L.setItem(LAST,JSON.stringify({from:o.from,deliveries:o.deliveries,at:P.at=Date.now()}))}catch(e){}show(o)};
const show=o=>{P.shown=true;if(o.at)P.at=o.at;P.from=o.from||0;P.sent=new Map((o.deliveries||[]).filter(d=>d.http===202||d.http===409).map(d=>[d.id,d]));for(const id of [...P.pick])if(P.sent.has(id))P.pick.delete(id);keep()};
const refresh=async(click,n=0)=>{if(P.busy)return draw();P.busy=true;if(click){P.msg='';P.bad=false}draw();try{const o=await ipcCall({refresh:true});load(o);P.ready=true;if(P.net){P.msg='';P.bad=P.net=false}if(o.sync&&o.sync!=='ok'&&!P.msg){P.bad=true;P.msg='تعذّر سحب آخر الحالات من اللجنة، والمعروض آخر ما سُحب.'}}catch(e){P.ready=P.ask=false;if(P.auth==='no')P.msg='';else if(!P.msg||P.net){P.net=P.bad=true;P.msg='الخادم مشغول، وتُعاد المحاولة تلقائيًا. القائمة المعروضة من آخر تحديث ناجح، والإرسال يعود بعد نجاح الاتصال.'}if(P.auth!=='no'&&n<8)setTimeout(()=>{if(!P.ready)refresh(false,n+1)},[5e3,15e3,3e4][n]||6e4)}P.busy=false;draw()};
const send=async()=>{if(P.busy||!P.ready)return;const ids=[...P.pick].filter(id=>!P.sent.has(id)&&P.rows.some(r=>r.requestServiceId===id)).sort((a,b)=>a-b);if(!ids.length)return;
 P.busy=true;P.ask=false;P.bad=false;const ok=[],no=[];let stop='';
 for(let i=0;i<ids.length&&!stop;i+=10){P.msg=`جارٍ الإرسال: ${Math.min(i+10,ids.length)} من ${ids.length}`;draw();
  const part=ids.slice(i,i+10),S=[];for(const n of part){let s=null;try{s=await seeker(n)}catch(e){}if(s&&s.name&&s.tel)S.push(s);else no.push([n,s?'missing_name_or_tel':'no_pdf'])}
  if(!S.length)continue;
  try{const o=await ipcCall({manual:true,seekers:S});load(o);
   for(const s of S){const x=(o.results||[]).find(v=>v.id===s.id);if(x&&(x.http===202||x.http===409)&&x.error!=='log')ok.push(s.id);else if(x)no.push([s.id,x.error||'رمز '+x.http]);if(x&&(x.http===429||x.error==='log'))stop=x.http===429?'بلغنا حد الإرسال في الدقيقة. أعد إرسال الباقي بعد دقيقة.':'توقف الإرسال احتياطًا.'}}
  catch(e){P.ready=false;stop=e.message==='token'?'توقف ربط هذا الجهاز، ولم يُرسل الباقي.':'انقطع الاتصال. اضغط «تحديث الآن» لمعرفة ما وصل قبل إعادة الإرسال.'}}
 P.busy=false;P.bad=!!(no.length||stop);P.msg=[ok.length?`وصل للجنة ${ok.length}: ${ok.join('، ')}`:'',...no.map(([n,e])=>`لم يُرسل ${n}: ${ERR[e]||e}`),stop].filter(Boolean).join('\n');draw()};
const draw=()=>{let h=document.getElementById('wqipc');if(!h){h=E('section',{id:'wqipc'});h.setAttribute('aria-label','إرسال الطلبات للجنة التعريف بالإسلام');const g=document.querySelector('[data-role=grid]');g.parentNode.insertBefore(h,g);document.head.append(E('style',{textContent:CSS}))}
 const y=h.querySelector('.l')?.scrollTop||0;
 if(P.auth==='no'){const c=E('code',{id:'wqcode',dir:'ltr'},'…');linkCode().then(v=>c.textContent=v);
  h.replaceChildren(...[E('h3',{},'إرسال الطلبات للجنة التعريف بالإسلام'),E('div',{className:'r'},'هذا الجهاز لم يُعتمد بعد. رمز الربط:'),E('div',{className:'r'},c,E('button',{type:'button',onclick:async e=>{const b=e.target;try{await navigator.clipboard.writeText(await linkCode());b.textContent='نُسخ'}catch(x){b.textContent='حدّد الرمز وانسخه'}}},'نسخ الرمز'),E('button',{type:'button',className:'go',onclick:()=>{P.auth='';update()}},'تم الاعتماد، ابدأ'))].filter(Boolean));return}
 const all=P.rows.map(r=>r.requestServiceId),n=t=>all.filter(id=>inTab(id,t)).length,list=P.rows.filter(r=>inTab(r.requestServiceId,P.tab)).sort((a,b)=>b.requestServiceId-a.requestServiceId),can=P.tab!=='sent';
 const pick=[...P.pick].filter(id=>all.includes(id)).sort((a,b)=>a-b),vis=list.map(r=>r.requestServiceId),full=vis.length>0&&vis.every(id=>P.pick.has(id));
 const tab=(t,l)=>E('button',{type:'button','aria-pressed':String(P.tab===t),onclick:()=>{P.tab=t;draw()}},`${l} (${n(t)})`);
 const tog=(id,on)=>{on?P.pick.add(id):P.pick.delete(id);P.ask=false;keep();draw()};
 let cache={};try{cache=JSON.parse(localStorage.getItem('wq_cache')||'{}')}catch(e){}
 const box=(c,f,l)=>E('input',{type:'checkbox',checked:c,disabled:P.busy,onchange:f,'aria-label':l});
 h.replaceChildren(...[
  E('div',{className:'r'},E('h3',{},'إرسال الطلبات للجنة التعريف بالإسلام'),E('span',{className:'sp'}),E('span',{},P.at?'آخر تحديث: '+new Date(P.at).toLocaleString('ar-KW-u-nu-latn',{day:'numeric',month:'numeric',hour:'numeric',minute:'2-digit',hour12:true,timeZone:'Asia/Kuwait'}):'لم يُحدَّث بعد'),E('button',{type:'button',disabled:P.busy||P.upd,onclick:update},P.busy||P.upd?'لحظة…':'تحديث الآن'),E('button',{type:'button',className:'go',disabled:P.busy||!P.ready||!pick.length,onclick:()=>{P.ask=true;draw()}},pick.length?`إرسال المحدد (${pick.length})`:'إرسال المحدد')),
  P.ask&&E('div',{className:'q'},`سيُرسل للجنة ${pick.length} من الطلبات ببيانات أصحابها وكفلائهم: ${pick.join('، ')}. لا يمكن سحبها بعد الإرسال.`,E('div',{className:'r'},E('button',{type:'button',className:'go',onclick:send},'تأكيد الإرسال'),E('button',{type:'button',onclick:()=>{P.ask=false;draw()}},'رجوع'))),
  pick.length>0&&!P.ready&&!P.busy&&!P.upd&&!P.msg&&E('div',{className:'q'},'اضغط «تحديث الآن» قبل الإرسال، حتى لا يُعاد طلب سبق إرساله.'),
  P.msg&&E('div',{className:'m'+(P.bad?' bad':''),role:'status'},P.msg),
  E('div',{className:'r'},tab('todo','لم تُرسل'),tab('sent','أُرسلت'),tab('old','قبل الربط'),E('span',{className:'sp'}),pick.length>0&&!P.busy&&E('button',{type:'button',onclick:()=>{P.pick.clear();P.ask=false;keep();draw()}},'إلغاء التحديد')),
  E('div',{className:'l'},!P.shown?E('div',{className:'e'},P.busy?'جارٍ قراءة ما أُرسل للجنة…':'لم تُقرأ حالات اللجنة بعد. اضغط «تحديث الآن».'):!list.length?E('div',{className:'e'},P.tab==='todo'?'كل الطلبات مُرسلة.':'لا طلبات هنا.'):E('table',{},E('thead',{},E('tr',{},...[can?box(full,e=>{vis.forEach(id=>e.target.checked?P.pick.add(id):P.pick.delete(id));P.ask=false;keep();draw()},'تحديد كل المعروض'):null,'رقم الطلب','التاريخ','الجنسية','اللغة','الجنس','حالة سهل','حالة اللجنة'].filter(x=>x!==null).map(x=>E('th',{},x)))),
   E('tbody',{},...list.map(r=>{const id=r.requestServiceId,c=cache[id]||{},d=P.sent.get(id);return E('tr',{className:P.pick.has(id)?'on':''},can&&E('td',{},box(P.pick.has(id),e=>tog(id,e.target.checked),'تحديد الطلب '+id)),...[String(id),String(r.createdDate).slice(0,10),c.nationality||'',c.lang||'',c.gender||'',SAHL[r.statusId]||'',d?AR[d.ipc_status||'new']||'أُغلق':'لم يُرسل'].map(x=>E('td',{},x)))}))))
 ].filter(Boolean));const l=h.querySelector('.l');if(l)l.scrollTop=y};

try{const o=JSON.parse(L.getItem(LAST)||'null');if(o)show(o)}catch(e){}
// انتهاء الجلسة: لا تُرفع أرقام قديمة بوقت جديد، ويُفتح الدخول. null = تعذّر الفحص فيُكمل
const signedIn=async()=>{try{const r=await fetch('/ServiceDetail/Index',{credentials:'include',cache:'no-store',signal:AbortSignal.timeout(2e4)});if(!r.ok)return null;return!/type=["']password["']/i.test(await r.text())}catch(e){return null}};
const beat=()=>{try{L.setItem('wq_alive',String(Date.now()))}catch(e){}};beat();setInterval(beat,2e4); // يعرف منه سكربت إبقاء الجلسة أن صفحة الطلبات مفتوحة
const grid=()=>window.jQuery&&jQuery('[data-role=grid]').first().data('kendoGrid');
// عند فتح الصفحة وبعد حفظ حالة: يُقرأ جدول الصفحة وحده. لا يُستدعى خادم إنجاز ولا اللجنة إلا بزر «تحديث الآن» (أمر يوسف 28/12/2026)
let __t,__try=0;const __go=d=>{clearTimeout(__t);__t=setTimeout(()=>__list().catch(()=>{}),d)};
const __list=async()=>{if(P.busy||P.upd)return __go(3000);const g=grid();if(!g){if(__try++<20)__go(3000);return}
 const rows=await gridRows(g);if(!rows.length){if(__try++<20)__go(15000);return}__try=0;P.rows=rows;draw()};
const update=async()=>{const g=grid();if(!g||P.busy||P.upd)return;P.upd=true;P.msg='';P.bad=P.net=false;draw();
 try{if(await signedIn()===false){P.ready=P.ask=false;P.bad=P.net=true;P.msg='انتهى دخولك من لوحة التحكم. سجّل الدخول ثم اضغط «تحديث الآن».'}
  else{const c=await counter(g);if(c.rows.length)P.rows=c.rows;await refresh()}}
 catch(e){P.bad=true;P.msg='تعذّر التحديث. أعد المحاولة.'}P.upd=false;draw()};
__go(4000);
try{jQuery(document).ajaxComplete((e,x,o)=>{if(/SaveStatus/.test(o.url||''))__go(6000)})}catch(e){}
})();
