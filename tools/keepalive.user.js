// ==UserScript==
// @name         إبقاء الجلسة — بوابة الأوقاف ووثيقة
// @namespace    islamkwt
// @version      3
// @description  يبقي جلسة بوابة الخدمات الإلكترونية ووثيقة مفتوحة (نبضة كل 3 دقائق) ويضغط «تسجيل الدخول» إن عبّأ المتصفح بياناتك المحفوظة، ويفتح صفحة طلبات «علمني الإسلام» بعد الدخول إن لم تكن مفتوحة. لا يحفظ أي كلمة سر.
// @match        https://eservices-cp.awqaf.gov.kw/*
// @match        https://watheqa.awqaf.gov.kw/*
// @run-at       document-idle
// @grant        none
// @updateURL    https://islamkwt.com/tools/keepalive.user.js
// @downloadURL  https://islamkwt.com/tools/keepalive.user.js
// ==/UserScript==
(function(){
  'use strict';
  const PING_MS = 3*60*1000;      // نبضة كل 3 دقائق
  const RELOAD_MS = 25*60*1000;   // تحديث الصفحة كل 25 دقيقة (يجدد الجلسة والرموز)
  const isLogin = () => !!document.querySelector('input[type=password]');

  // 1) نبضة: طلب خفيف لنفس الصفحة بكوكيز الجلسة + حركة وهمية للفأرة
  const ping = () => {
    if (isLogin()) return;
    fetch(location.pathname + '?ka=' + Date.now(), {credentials:'include', cache:'no-store'}).catch(()=>{});
    document.dispatchEvent(new MouseEvent('mousemove', {bubbles:true, clientX:5+Math.random()*50, clientY:5+Math.random()*50}));
  };
  setInterval(ping, PING_MS);

  // 2) تحديث دوري للصفحة (إلا إذا كان المستخدم يكتب في حقل)
  setInterval(() => {
    const a = document.activeElement;
    const typing = a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.value;
    // صفحة الطلبات لا تُعاد بالرابط (خطأ 405)، وسكربت العدّاد يجدد جدولها بنفسه
    if (!typing && !isLogin() && !/ReceivedForms/i.test(location.pathname)) location.reload();
  }, RELOAD_MS);

  // 3) إن ظهرت صفحة الدخول وكانت الحقول معبّأة من حفظ المتصفح: اضغط دخول (بلا كتابة أي بيانات من السكربت)
  let tries = 0;
  const relogin = setInterval(() => {
    if (!isLogin()) { tries = 0; return; }
    if (++tries > 6) return;
    const pw = document.querySelector('input[type=password]');
    if (pw && pw.value) {
      const btn = [...document.querySelectorAll('button,input[type=submit]')].find(b => /تسجيل الدخول|دخول|login/i.test((b.innerText||b.value||'')));
      if (btn) btn.click();
    }
  }, 5000);

  // 4) لوحة التحكم: صفحة الدخول تنتقل وحدها إن صار الدخول قائمًا من تبويب آخر، والرئيسية تفتح طلبات «علمني الإسلام» إن لم تكن مفتوحة في أي تبويب
  if (location.host !== 'eservices-cp.awqaf.gov.kw') return;
  let touched = Date.now();
  for (const n of ['pointerdown','keydown','wheel']) addEventListener(n, e => { if (e.isTrusted) touched = Date.now(); }, {passive:true, capture:true});
  const openRequests = () => {
    const td = [...document.querySelectorAll('td[role=gridcell]')].find(t => /علمني الإسلام/.test(t.textContent));
    if (!td) return;
    const b = td.getBoundingClientRect(), o = {bubbles:true, cancelable:true, view:window, button:0, clientX:b.x+b.width/2, clientY:b.y+b.height/2};
    for (let i = 1; i < 3; i++) for (const t of ['pointerdown','mousedown','pointerup','mouseup','click']) td.dispatchEvent(new (t[0] === 'p' ? PointerEvent : MouseEvent)(t, {...o, detail:i}));
    td.dispatchEvent(new MouseEvent('dblclick', {...o, detail:2}));
  };
  setInterval(async () => {
    if (Date.now() - touched < 10000) return;
    if (isLogin()) {
      if (document.querySelector('input[type=password]').value) return;
      try { const r = await fetch('/ServiceDetail/Index', {credentials:'include', cache:'no-store'}); if (r.ok && !/type=["']password["']/i.test(await r.text())) location.href = '/ServiceDetail/Index'; } catch (e) {}
    } else if (/^\/ServiceDetail/i.test(location.pathname) && Date.now() - Number(localStorage.getItem('wq_alive') || 0) > 180000) openRequests();
  }, 15000);
})();
