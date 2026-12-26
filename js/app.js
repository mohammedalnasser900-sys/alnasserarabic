'use strict';
/* الناصر في اللغة العربية — الواجهة: التدريب، الامتحان الذاتي، أوراق التدريب */
const CFG={
  teacher:'محمد الناصر الخصاونة',
  phone:'0786270305', address:'إيدون - حي الراهبات',
  creds:['خبرة 6 سنوات في تدريس التوجيهي','بكالوريوس بتقدير امتياز — جامعة اليرموك','الأول في الدبلوم العالي / أساليب تدريس اللغة العربية — جامعة اليرموك','يدرس الماجستير في الأدب والنقد العربي — جامعة اليرموك','دبلوم عالٍ في التعليم الدامج والتربية الخاصة — جامعة اليرموك'],
  shops:['الحبار — إشارة النسيم'],
  instagram:'',            // مثال: 'tchr.alkhasawneh' — يظهر الرابط في الرأس عند تعبئته
  dossierUrl:'', lessonsUrl:'', socialUrl:''
};
const LET=['أ','ب','ج','د','هـ','و'];
const UNITS=[
  {s:'النصوص',num:'الوحدة الأولى',title:'النصوص الأدبية',icon:'<svg viewBox="0 0 48 48" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8 10h14a4 4 0 0 1 4 4v24a3 3 0 0 0-3-3H8z" stroke="#0f1c3f"/><path d="M40 10H30a4 4 0 0 0-4 4v24a3 3 0 0 1 3-3h11z" stroke="#0f1c3f"/><path class="unit-curve" d="M12 18h8M12 24h8M31 18h6M31 24h6" style="stroke:var(--orange)"/><circle cx="36" cy="31" r="2.6" fill="#2a6df0" stroke="none"/></svg>'},
  {s:'القواعد',num:'الوحدة الثانية',title:'القواعد النحوية',icon:'<svg viewBox="0 0 48 48" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 34c4-12 8-18 14-18s10 6 14 18" style="stroke:var(--orange)"/><path d="M6 38h36" stroke="#0f1c3f"/><path d="M14 12h20" stroke="#0f1c3f"/><circle cx="24" cy="16" r="2.8" fill="#2a6df0" stroke="none"/></svg>'}
];
let DATA=[], QIDX={};
const $=id=>document.getElementById(id);
const app=()=>$('app');
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rich=s=>esc(s).replace(/﴿([^﴾]*)﴾/g,'<span class="q">﴿$1﴾</span>').replace(/__(.+?)__/g,'<u>$1</u>');
const strip=s=>String(s||'').replace(/[\u064B-\u0652\u0670\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه');
function parts(ps){return (ps||[]).map(p=>p[0]==='v'?`<div class="verse"><span>${rich(p[1])}</span><span>${rich(p[2]||'')}</span></div>`:p[0]==='p'?`<div class="pm">${p[1].map(rich).join('<br>')}</div>`:`<p>${rich(p[1])}</p>`).join('')}
function plain(q){return (q.p||[]).map(p=>p[0]==='p'?p[1].join(' '):p.slice(1).join(' ')).join(' ').replace(/__|﴿|﴾/g,'')}
function xline(l){const m=String(l).match(/^([^:：]{1,32}):\s*(.*)$/);return m?`<p><b>${rich(m[1])}:</b> ${rich(m[2])}</p>`:`<p>${rich(l)}</p>`}
function optText(o){return String(o).split('||').map(rich).join(' &nbsp;/&nbsp; ')}
const isLong=o=>o.some(x=>String(x).length>34);
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const ar=n=>String(n);
function plural(n,one,two,few,many){return n===1?one:n===2?two:(n>=3&&n<=10)?`${n} ${few}`:`${n} ${many}`}
const qCount=n=>plural(n,'سؤال واحد','سؤالان','أسئلة','سؤالًا');
const attCount=n=>n===0?'لا محاولات':plural(n,'محاولة واحدة','محاولتان','محاولات','محاولة');
const stuCount=n=>n===0?'لا طلاب':plural(n,'طالب واحد','طالبان','طلاب','طالبًا');
const lessonCount=n=>plural(n,'درس واحد','درسان','دروس','درسًا');
function toast(msg){let t=$('toast');if(!t){t=document.createElement('div');t.id='toast';t.style.cssText='position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:50;background:#0f1c3f;color:#fff;border:2px solid var(--orange);box-shadow:4px 4px 0 var(--orange);padding:10px 18px;font-weight:800;max-width:90vw';document.body.appendChild(t)}t.textContent=msg;t.hidden=false;clearTimeout(t._h);t._h=setTimeout(()=>t.hidden=true,2600)}
function download(name,text,type){const b=new Blob([text],{type:type||'text/plain;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}

/* ===== الوضع الداكن ===== */
function applyTheme(){const d=document.documentElement.dataset.theme==='dark';$('themeToggle').textContent=d?'الوضع الفاتح':'الوضع الداكن';$('themeToggle').setAttribute('aria-pressed',String(d))}
$('themeToggle').onclick=()=>{const r=document.documentElement;r.dataset.theme=r.dataset.theme==='dark'?'light':'dark';store.set('nasser-theme',r.dataset.theme);try{localStorage.setItem('nasser-theme',r.dataset.theme)}catch(e){}applyTheme()};
applyTheme();
if(CFG.instagram){const a=$('socialLink');a.hidden=false;a.href='https://www.instagram.com/'+CFG.instagram+'/';a.textContent='Instagram · @'+CFG.instagram}

/* ===== التقدّم (محلي، أو في الحساب عند الدخول) ===== */
let PROG={p:store.get('nasser-local-p',{}),w:store.get('nasser-local-w',{})};
let onProgSave=null; // يضبطه cloud.js للحسابات والضيوف
let onSelfSave=null;
function prog(i){return PROG.p['l'+i]||{}}
function saveProg(i){if(onProgSave){onProgSave(i)}else{store.set('nasser-local-p',PROG.p);store.set('nasser-local-w',PROG.w)}}
function lessonStats(i,p){const d=DATA[i];let dn=0,o=0;d.q.forEach(q=>{const v=p[q.n];if(v===undefined)return;dn++;if(v===true||v==='ok')o++});return {d:dn,o,ext:d.q.every(q=>q.k==='ext')}}
const qid=(i,n)=>i+'_'+n;
function bankQ(id){return QIDX[id]}
function mcqOf(i){return DATA[i].q.filter(q=>q.k!=='ext')}

/* ===== التوجيه ===== */
const ROUTES=[];
function route(re,fn){ROUTES.push([re,fn])}
function go(h){if(location.hash===h)render();else location.hash=h}
function render(){
  const h=location.hash||'#/';
  if(typeof Runner!=='undefined'&&Runner.cur&&!h.startsWith(Runner.cur.hash))Runner.stop();
  if(typeof needGate==='function'&&needGate(h)){gateView(h);return}
  for(const [re,fn] of ROUTES){const m=h.match(re);if(m){fn(...m.slice(1));return}}
  portal();
}
function qs(name){const m=(location.hash.split('?')[1]||'').match(new RegExp('(?:^|&)'+name+'=([^&]*)'));return m?decodeURIComponent(m[1]):null}


/* ===== بطاقة المعلم: الصورة والمعلومات ===== */
function teacherCard(){return `<section class="tcard"><div class="tphoto"><span class="tarch"></span><img src="teacher.webp" alt="الأستاذ ${esc(CFG.teacher)}"></div>
  <div class="tinfo"><div class="kicker">إعداد</div><h2>الأستاذ ${esc(CFG.teacher)}</h2>
  <div class="row" style="gap:10px;margin:10px 0 14px"><span class="unit-number">بنك الأسئلة</span><span class="chip">الفصل الأول</span><span class="chip">توجيهي 2010</span></div>
  <ul class="tcreds">${CFG.creds.map(c=>`<li>${esc(c)}</li>`).join('')}</ul>
  <div class="tshop"><b>الدوسيات وبنك الأسئلة تُطلب من مكتبة:</b> ${CFG.shops.map((x,i)=>`<span><i>${i+1}</i>${esc(x)}</span>`).join('')}</div>
  <p><b>الهاتف:</b> <a href="tel:${esc(CFG.phone)}" dir="ltr">${esc(CFG.phone)}</a> &nbsp;·&nbsp; <b>العنوان:</b> ${esc(CFG.address)}</p></div></section>`}

/* ===== البوابة الأولية ===== */
const PICONS={
 bank:'<path d="M8 8h20a6 6 0 0 1 6 6v26H14a6 6 0 0 1-6-6z"/><path d="M8 34a6 6 0 0 1 6-6h20"/><path d="M15 15h11M15 21h7"/><circle cx="38" cy="9" r="4" style="fill:var(--orange);stroke:none"/>',
 doss:'<path d="M11 5h18l9 9v29H11z"/><path d="M29 5v9h9"/><path d="M17 23h15M17 29h15M17 35h9" style="stroke:var(--orange)"/>',
 expl:'<rect x="5" y="9" width="38" height="25"/><path d="M20 16v11l10-5.5z" style="fill:var(--orange);stroke:none"/><path d="M16 42h16M24 34v8"/>',
 soc:'<circle cx="12" cy="24" r="5.5"/><circle cx="36" cy="11" r="5.5"/><circle cx="36" cy="37" r="5.5"/><path d="M17 21.5l14-7.5M17 26.5l14 7.5" style="stroke:var(--orange)"/>'};
function ptile(k,t,d,href,ext){const ic=`<span class="p-ic"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PICONS[k]}</svg></span>`;
  return href?`<a class="ptile" href="${esc(href)}" ${ext?'target="_blank" rel="noopener"':''}>${ic}<b>${t}</b><small>${d}</small><span class="p-go">ادخل ←</span></a>`
   :`<a class="ptile off" aria-disabled="true">${ic}<b>${t}</b><small>${d}</small><em>قريبًا</em></a>`}
function portal(){
  document.title='الناصر في اللغة العربية — إعداد المعلم '+CFG.teacher;
  const n=DATA.reduce((a,L)=>a+L.q.length,0);
  const social=CFG.socialUrl||(CFG.instagram?'https://www.instagram.com/'+CFG.instagram+'/':'');
  app().innerHTML=`<section class="hero"><h1 class="teacher-heading">موقع تعليمي تفاعلي · إعداد المعلم ${esc(CFG.teacher)}</h1>
  <div class="eyebrow">اختر وجهتك</div><p>بنك الأسئلة، والدوسية، والشروحات، وحسابات المعلم في مكان واحد.</p></section>
  ${teacherCard()}
  <nav class="portal" aria-label="أقسام الموقع">
   ${ptile('bank','بنك الأسئلة',n+' سؤالًا مع توضيح الحلّ، وامتحانات وأوراق تدريب','#/bank')}
   ${ptile('doss','الدوسية','دوسية الناصر في اللغة العربية',CFG.dossierUrl,true)}
   ${ptile('expl','الشروحات','شروحات الدروس بالفيديو',CFG.lessonsUrl,true)}
   ${ptile('soc','السوشل ميديا','تابع المعلم على مواقع التواصل',social,true)}
  </nav>`;
  scrollTo(0,0);
}
route(/^#\/bank\/?$/,()=>home());

/* ===== الرئيسية: بنك الأسئلة ===== */
function home(){
  document.title='الناصر في اللغة العربية — إعداد المعلم '+CFG.teacher;
  let h=`<section class="hero"><h1 class="teacher-heading">موقع تعليمي تفاعلي · إعداد المعلم ${esc(CFG.teacher)}</h1>
  <div class="eyebrow">اختر وحدتك وابدأ التدريب</div>
  <p>اختر الوحدة، ثم الدرس والسؤال. أسئلة البنك مع توضيح الحلّ، أوراق تدريب للطباعة، وامتحانات بوقت محدد.</p></section>
  <a class="btn ghost" href="#/" style="margin-bottom:24px">→ البوابة</a>
  <section class="unit-home" aria-label="اختر الوحدة">`;
  UNITS.forEach((u,ui)=>{
    const ls=DATA.map((d,i)=>[d,i]).filter(([d])=>d.s===u.s);
    const n=ls.reduce((a,[d])=>a+d.q.length,0), done=ls.reduce((a,[d,i])=>a+Object.keys(prog(i)).length,0);
    const names=ls.map(([d])=>rich(d.l));
    const half=Math.ceil(names.length/2);
    h+=`<a class="unit-card" href="#/u/${ui}"><div class="unit-top"><span class="unit-number">${u.num}</span><span class="unit-icon">${u.icon}</span></div>
      <h2>${u.title}</h2><p>${names.slice(0,half).join(' · ')}</p><p>${names.slice(half).join(' · ')}</p>
      ${done?`<div class="unit-bar"><i style="width:${Math.round(done/n*100)}%"></i></div>`:''}
      <div class="unit-card-bottom"><span>${lessonCount(ls.length)} · ${qCount(n)}${done?` · أجبت عن ${done}`:''}</span><strong>${done?'أكمل التدريب':'ابدأ التدريب'}</strong></div></a>`;
  });
  h+=`</section>
  <section class="card" id="hostedHome"><div class="row" style="align-items:flex-start"><div class="sp"><div class="kicker">امتحانات المعلم</div><h2>اختبر ما تعلّمته</h2>
  <p class="muted" style="margin:6px 0 0">اختر امتحانك، ثم أدخل اسمك الرباعي وكلمة السر التي يزوّدك بها المعلم.</p></div>
  <a class="btn" href="#/teacher">بوابة المعلم</a></div>
  <div id="examList" class="exam-list"><p class="muted">جارٍ تحميل الامتحانات…</p></div>
  <div id="savedAttempts"></div>
  <div class="row" style="margin-top:14px"><button class="btn" onclick="loadHomeExams(true)">تحديث الامتحانات</button></div></section>
  <section class="card"><div class="row" style="align-items:flex-start"><div class="sp"><div class="kicker">تدريب ذاتي</div><h2>امتحن نفسك أو اطبع ورقة</h2>
  <p class="muted" style="margin:6px 0 0">اختر الدروس وعدد الأسئلة؛ امتحان بوقت تختاره مع مراجعة الأخطاء، أو ورقة تدريب جاهزة للطباعة مع مفتاح الإجابة.</p></div></div>
  <div class="row" style="margin-top:16px"><a class="btn" href="#/self">إنشاء امتحان</a><a class="btn primary" href="#/sheet">إنشاء ورقة تدريب</a></div></section>
  <div class="features"><span>أسئلة البنك مع توضيح الحلّ</span><span>امتحان من 1 إلى 100 سؤال</span><span>أوراق تدريب وتقارير PDF</span></div>`;
  app().innerHTML=h;scrollTo(0,0);
  if(typeof loadHomeExams==='function')loadHomeExams();
}
function moreTile(t,d,url,svg){const ic=`<svg viewBox="0 0 48 48" fill="none" stroke="#0f1c3f" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${svg}</svg>`;
  return url?`<a href="${esc(url)}" target="_blank" rel="noopener">${ic}<span><b>${t}</b><small>${d}</small></span></a>`:`<a class="off" aria-disabled="true">${ic}<span><b>${t}</b><small>${d}</small></span><em>قريبًا</em></a>`}

/* ===== التدريب ===== */
let PR={};
function unitLessons(ui){return DATA.map((d,i)=>[d,i]).filter(([d])=>d.s===UNITS[ui].s).map(([,i])=>i)}
function firstOpen(i){const p=prog(i),k=DATA[i].q.findIndex(q=>p[q.n]===undefined);return k<0?0:k}
route(/^#\/u\/(\d+)(?:\/(\d+))?(?:\/(\d+))?/,(u,i,k)=>{
  u=+u;const L=unitLessons(u);if(!L.length){home();return}
  i=i===undefined?L[0]:+i;if(!L.includes(i))i=L[0];
  const d=DATA[i];k=k===undefined?firstOpen(i):Math.max(0,Math.min(+k-1,d.q.length-1));
  if(PR.i!==i){PR={i,only:null,filter:''}}
  PR.u=u;PR.k=k;PR.p=prog(i);
  drawPractice(true);
});
function drawPractice(full){
  const {u,i,k,p}=PR, d=DATA[i], q=d.q[k], isExt=q.k==='ext';
  const T=typeof USER!=='undefined'&&USER&&USER.kind==='teacher';
  const ans=T?(isExt?'ok':'teacher'):p[q.n];
  document.title=d.l+' — الناصر في اللغة العربية';
  const st=lessonStats(i,p), bad=Object.values(p).filter(v=>typeof v==='number'||v==='shown').length;
  let h=`<section class="hero"><h1 class="teacher-heading">موقع تعليمي تفاعلي · إعداد المعلم ${esc(CFG.teacher)}</h1><div class="eyebrow">${rich(d.l)}</div>
  <p>اختر سؤالًا وأجب عنه؛ إن أخطأت يظهر لك الحلّ الصحيح وتوضيحه. يُحفَظ تقدّمك${typeof USER!=='undefined'&&USER&&USER.kind==='student'?' في حسابك':' على هذا الجهاز'}، فتكمل من حيث توقّفت.</p></section>
  <a class="btn" href="#/bank">العودة إلى اختيار الوحدة</a>
  <nav class="chapter-tabs" aria-label="اختر الدرس">${unitLessons(u).map(j=>`<a class="${j===i?'on':''}" href="#/u/${u}/${j}/${firstOpen(j)+1}">${rich(DATA[j].l)}</a>`).join('')}</nav>
  <div class="layout"><aside class="side"><div class="lbl">اختر من ${qCount(d.q.length)}</div>
  <input class="search" id="qsearch" type="search" placeholder="ابحث عن كلمة أو رقم سؤال…" value="${esc(PR.filter)}">
  <div class="qgrid" id="qgrid"></div></aside>
  <section class="practice"><div class="practice-head"><h2>${rich(d.l)}</h2><span class="badge">السؤال ${q.n} من ${d.q.length}</span></div>
  <div class="problem"><div class="problem-top"><span>${isExt?'نصّ للاستخراج':'سؤال '+q.n}</span>${PR.only?'<span class="chip warn">مراجعة الأخطاء</span>':''}${T?'<span class="teacher-note">نسخة المعلم</span>':''}</div>
  <div class="q-text">${isExt?`<p class="q">${rich(q.t)}</p>`:''}${parts(q.p)}</div>`;
  if(isExt){
    if(q.tk&&q.tk.length)h+=`<p style="margin:12px 0 0;font-weight:900;color:var(--accent)">استخرجْ من النصِّ:</p><ul class="tk">${q.tk.map((t,j)=>`<li><b>${['أ','ب','ج','د','هـ','و','ز','ح','ط','ي'][j]})</b>${rich(t)}</li>`).join('')}</ul>`;
    h+=ans?`<div class="explain"><h3>الإجابة وتوضيح الحلّ</h3>${(q.x||[]).map(xline).join('')||'<p>لا توجد إجابة في المصدر.</p>'}</div>`:'';
  }else{
    h+=`<div class="choices ${isLong(q.o)?'long':''}">${q.o.map((o,j)=>{let c='';if(ans!==undefined){if(j===q.a)c='correct';else if(ans===j)c='wrong'}return `<button class="choice ${c}" ${ans!==undefined?'disabled':''} onclick="pick(${j})"><span class="letter">${LET[j]}</span><span>${optText(o)}</span></button>`}).join('')}</div>`;
    if(ans===true)h+=`<div class="feedback good">إجابة صحيحة، أحسنت!</div>`;
    else if(typeof ans==='number'){h+=`<div class="feedback bad">إجابة خاطئة. الإجابة الصحيحة: (${LET[q.a]}) ${optText(q.o[q.a])}</div>`;if(q.x&&q.x.length)h+=`<div class="explain"><h3>توضيح الحلّ</h3>${q.x.map(xline).join('')}</div>`}
    else if(ans==='shown'||ans==='teacher'){h+=`<div class="explain"><h3>${ans==='teacher'?'الإجابة وتوضيح الحلّ':'الحلّ'}</h3><p>الإجابة الصحيحة: (${LET[q.a]}) ${optText(q.o[q.a])}</p>${(q.x||[]).map(xline).join('')}</div>`}
    if(T)h+=`<div class="tstats" id="tstats"><h3>إحصاء السؤال</h3><p class="small muted" style="margin:0">جارٍ التحميل…</p></div>`;
  }
  h+=`</div><div class="practice-actions"><span class="info">${T?'نسخة المعلم: الإجابة والتوضيح ظاهران ولا يُسجَّل تقدّم.':`أجبت عن <b>${st.d}</b> من ${qCount(d.q.length)} في هذا الدرس`}</span>
   ${isExt&&!ans&&!T?`<button class="btn primary" onclick="reveal()">اعرض الإجابة</button>`:''}
   ${!isExt&&ans===undefined?`<button class="btn" onclick="showSol()">اعرض الحل</button>`:''}
   ${T&&!isExt?`<button class="btn ${inBasket(qid(i,q.n))?'ghost':'primary'}" onclick="toggleBasket('${qid(i,q.n)}')">${inBasket(qid(i,q.n))?'✓ في سلة الامتحان (إزالة)':'أضف إلى امتحان'}</button>`:''}
   <button class="btn" onclick="step(-1)">→ السابق</button><button class="btn primary" onclick="step(1)">التالي ←</button></div>
  ${T?'':`<div class="mini-row"><div class="mini"><small>نتيجتك في هذا الدرس</small>${st.ext?`<strong>${st.d} / ${d.q.length}</strong> نماذج راجعتها`:`<strong>${st.o} / ${st.d}</strong> إجابات صحيحة`}</div>
  <div class="mini row" style="gap:8px"><span class="sp small muted">${PR.only?'تعرض الآن أسئلتك الخاطئة فقط.':'راجع أخطاءك أو ابدأ الدرس من جديد.'}</span>
  ${bad||PR.only?`<button class="btn sm" onclick="wrongOnly()">${PR.only?'كل الأسئلة':'أخطائي فقط ('+bad+')'}</button>`:''}<button class="btn sm ghost" id="resetBtn" onclick="resetLesson()">إعادة الدرس</button></div></div>`}
  ${st.ext?'':`<div class="practice-actions"><span class="info">تريد التدريب أو اختبار نفسك؟</span><a class="btn" href="#/sheet?l=${i}">إنشاء ورقة تدريب</a><a class="btn primary" href="#/self?l=${i}">إنشاء امتحان</a></div>`}
  </section></div>`;
  app().innerHTML=h;
  drawGrid();
  if(T&&!isExt&&typeof fillQStats==='function')fillQStats(i,q);
  $('qsearch').oninput=e=>{PR.filter=e.target.value;drawGrid()};
  if(full)scrollTo(0,0);
}
function listIdx(){const d=DATA[PR.i];return PR.only||d.q.map((_,j)=>j)}
function drawGrid(){
  const d=DATA[PR.i],p=PR.p,f=strip(PR.filter.trim());
  let ls=listIdx();
  if(f){ls=ls.filter(j=>String(d.q[j].n)===f||strip(plain(d.q[j])+' '+(d.q[j].t||'')+' '+(d.q[j].o||[]).join(' ')).includes(f))}
  $('qgrid').innerHTML=ls.map(j=>{const v=p[d.q[j].n];const c=v===true||v==='ok'?'ok':(typeof v==='number'||v==='shown')?'bad':'';return `<a class="${c} ${j===PR.k?'cur':''}" href="#/u/${PR.u}/${PR.i}/${j+1}">${d.q[j].n}</a>`}).join('')||'<span class="small muted">لا نتائج.</span>';
}
function pick(j){const q=DATA[PR.i].q[PR.k];if(PR.p[q.n]!==undefined)return;PR.p[q.n]=(j===q.a)?true:j;if(j!==q.a){const k=qid(PR.i,q.n);PROG.w[k]=(PROG.w[k]||0)+1}PROG.p['l'+PR.i]=PR.p;saveProg(PR.i);drawPractice(false)}
function reveal(){const q=DATA[PR.i].q[PR.k];PR.p[q.n]='ok';PROG.p['l'+PR.i]=PR.p;saveProg(PR.i);drawPractice(false)}
function showSol(){const q=DATA[PR.i].q[PR.k];PR.p[q.n]='shown';PROG.p['l'+PR.i]=PR.p;saveProg(PR.i);drawPractice(false)}
function step(s){const ls=listIdx(),pos=ls.indexOf(PR.k);let n=ls[pos+s];if(n===undefined)n=s>0?ls[0]:ls[ls.length-1];if(n===undefined)return;location.hash=`#/u/${PR.u}/${PR.i}/${n+1}`}
function resetLesson(){const b=$('resetBtn');if(!b.dataset.c){b.dataset.c=1;b.textContent='اضغط مرة أخرى للتأكيد';setTimeout(()=>{if(b.isConnected){delete b.dataset.c;b.textContent='إعادة الدرس'}},2500);return}
  PR.p={};PR.only=null;PROG.p['l'+PR.i]={};saveProg(PR.i);location.hash=`#/u/${PR.u}/${PR.i}/1`}
function wrongOnly(){const d=DATA[PR.i];if(PR.only){PR.only=null}else{PR.only=d.q.map((q,j)=>typeof PR.p[q.n]==='number'||PR.p[q.n]==='shown'?j:-1).filter(j=>j>=0);if(!PR.only.length){PR.only=null;return}
  PR.only.forEach(j=>delete PR.p[d.q[j].n]);PROG.p['l'+PR.i]=PR.p;saveProg(PR.i);PR.k=PR.only[0];location.hash=`#/u/${PR.u}/${PR.i}/${PR.k+1}`;return}drawPractice(false)}

/* ===== سلة أسئلة الامتحان (للمعلم) ===== */
const basket=()=>store.get('nasser-basket',[]);
const inBasket=id=>basket().includes(id);
function toggleBasket(id){let b=basket();b=b.includes(id)?b.filter(x=>x!==id):b.concat(id);if(b.length>50){toast('الحد الأقصى 50 سؤالًا في الامتحان');return}store.set('nasser-basket',b);toast(b.includes(id)?'أُضيف السؤال إلى سلة الامتحان ('+b.length+')':'أُزيل السؤال من السلة');if(typeof drawTbar==='function')drawTbar();drawPractice(false)}

/* ===== اختيار الدروس (مشترك) ===== */
function lessonPicker(name,sel,onlyMcq){
  return UNITS.map((u,ui)=>{const L=unitLessons(ui).filter(i=>!onlyMcq||mcqOf(i).length);if(!L.length)return '';
    return `<div class="group-h"><span>${u.num}: ${u.title}</span><button type="button" class="btn sm ghost" onclick="this.closest('.group-wrap').querySelectorAll('input').forEach(c=>c.checked=!this.dataset.on);this.dataset.on=this.dataset.on?'':'1'">تحديد الكل</button></div>
    <div class="checks">${L.map(i=>{const n=onlyMcq?mcqOf(i).length:DATA[i].q.length;return `<label><input type="checkbox" name="${name}" value="${i}" ${sel.includes(i)?'checked':''}> ${rich(DATA[i].l)} <span class="small muted">(${n})</span></label>`}).join('')}</div>`}).map(x=>x?`<div class="group-wrap">${x}</div>`:'').join('');
}
function checkedLessons(name){return [...document.querySelectorAll(`input[name=${name}]:checked`)].map(c=>+c.value)}

/* ===== المشغّل العام للامتحانات (ذاتي ومعلّم) ===== */
const Runner={cur:null,timer:null,
  start(cfg){this.stop();this.cur=cfg;cfg.k=cfg.k||0;this.draw();this.timer=setInterval(()=>this.tick(),500)},
  stop(){clearInterval(this.timer);this.timer=null;this.cur=null},
  left(){const c=this.cur;return c&&c.deadline?Math.max(0,c.deadline-Date.now()):null},
  tick(){const c=this.cur;if(!c)return;const l=this.left();const el=$('rtimer');if(el&&l!==null){const s=Math.ceil(l/1000);el.textContent=`${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;el.parentElement.classList.toggle('warning',s<=60)}
    if(l===0&&!c.ending){c.ending=true;toast('انتهى الوقت، يجري تسليم إجاباتك…');c.onSubmit(true)}},
  draw(){
    const c=this.cur, N=c.qs.length, q=c.qs[c.k], perm=(c.om&&c.om[q.id])||q.o.map((_,j)=>j), a=c.ans[q.id];
    const answered=Object.keys(c.ans).filter(k=>c.ans[k]!==undefined&&c.ans[k]!==null).length;
    let h=`<div class="exam-bar"><div class="exam-timer" ${c.deadline?'':'hidden'}><span id="rtimer">--:--</span></div>
      <div class="exam-progress" title="أجبت عن ${answered} من ${N}"><i style="width:${Math.round(answered/N*100)}%"></i></div>
      <span class="small"><b>${answered}</b> / ${N}</span><span class="save-state" id="saveState">${c.saveText||''}</span></div>
    <section class="practice"><div class="practice-head"><h2>${esc(c.title)}</h2><span class="badge">السؤال ${c.k+1} من ${N}</span></div>
    <div class="problem"><div class="problem-top"><span>سؤال ${c.k+1}</span>${c.flags[q.id]?'<span class="chip warn">للمراجعة</span>':''}</div>
    <div class="q-text">${parts(q.p)}</div>
    <div class="choices ${isLong(q.o)?'long':''}">${perm.map((oi,j)=>`<button class="choice ${a===oi?'selected':''}" onclick="Runner.answer(${oi})"><span class="letter">${LET[j]}</span><span>${optText(q.o[oi])}</span></button>`).join('')}</div></div>
    <div class="practice-actions">${c.nav==='forward'?'':`<button class="btn" ${c.k<=0?'disabled':''} onclick="Runner.move(-1)">→ السابق</button>`}
      ${c.k<N-1?`<button class="btn primary" onclick="Runner.move(1)">التالي ←</button>`:''}
      ${c.nav==='forward'?'':`<button class="btn ghost" onclick="Runner.flag()">${c.flags[q.id]?'إلغاء علامة المراجعة':'علّم للمراجعة'}</button>`}
      ${a!==undefined&&a!==null?`<button class="btn ghost" onclick="Runner.answer(null)">مسح الإجابة</button>`:''}
      <span class="sp"></span><button class="btn" onclick="Runner.confirm()">إنهاء وتسليم</button></div>
    ${c.nav==='forward'?'':`<div class="qmap">${c.qs.map((x,j)=>`<button class="${c.ans[x.id]!=null?'ans':''} ${c.flags[x.id]?'flag':''} ${j===c.k?'cur':''}" onclick="Runner.jump(${j})">${j+1}</button>`).join('')}</div>`}
    </section><div id="confirmBox"></div>`;
    app().innerHTML=h;this.tick();
  },
  answer(oi){const c=this.cur,q=c.qs[c.k];if(oi===null)delete c.ans[q.id];else c.ans[q.id]=oi;c.onSave&&c.onSave();this.draw()},
  flag(){const c=this.cur,q=c.qs[c.k];if(c.flags[q.id])delete c.flags[q.id];else c.flags[q.id]=1;c.onSave&&c.onSave();this.draw()},
  move(s){const c=this.cur;const n=c.k+s;if(n<0||n>=c.qs.length)return;if(c.nav==='forward'&&s<0)return;c.k=n;c.onSave&&c.onSave(true);this.draw();scrollTo(0,0)},
  jump(j){if(this.cur.nav==='forward')return;this.cur.k=j;this.draw();scrollTo(0,0)},
  confirm(){const c=this.cur;const un=c.qs.map((q,j)=>c.ans[q.id]==null?j+1:0).filter(Boolean);const fl=c.qs.map((q,j)=>c.flags[q.id]?j+1:0).filter(Boolean);
    $('confirmBox').innerHTML=`<section class="card" style="margin-top:24px"><div class="modal-head"><h2>مراجعة قبل التسليم</h2><p>بعد التسليم لا يمكن تغيير الإجابات.</p></div>
    <p>أجبت عن <b>${c.qs.length-un.length}</b> من ${c.qs.length}.</p>
    ${un.length?`<p class="notice">أسئلة بلا إجابة: ${un.join('، ')}</p>`:''}${fl.length?`<p class="muted">معلّمة للمراجعة: ${fl.join('، ')}</p>`:''}
    <div class="row"><button class="btn primary" onclick="Runner.cur.onSubmit(false)">تسليم الإجابات</button><button class="btn ghost" onclick="$('confirmBox').innerHTML=''">رجوع إلى الامتحان</button></div></section>`;
    $('confirmBox').scrollIntoView({behavior:'smooth'})}
};
function gradeList(qs,ans,keyOf){let ok=0;const rows=qs.map((q,j)=>{const a=ans[q.id],k=keyOf(q);const good=a!==undefined&&a!==null&&a===k;if(good)ok++;return {q,j,a,k,good}});return {ok,rows,total:qs.length}}
function reviewHtml(g,showAll){
  return g.rows.filter(r=>showAll||!r.good).map(r=>`<div class="review-item ${r.good?'okk':''}"><h4>السؤال ${r.j+1}: ${r.good?'إجابة صحيحة':r.a==null?'لم تُجب':'إجابة خاطئة'}</h4>
    <div class="q-text" style="font-size:16px">${parts(r.q.p)}</div>
    ${r.a!=null&&!r.good?`<p style="margin:6px 0 0;color:var(--bad-ink);font-weight:800">إجابتك: ${optText(r.q.o[r.a])}</p>`:''}
    <p style="margin:4px 0 0;color:var(--ok-ink);font-weight:800">الإجابة الصحيحة: ${optText(r.q.o[r.k])}</p>
    ${r.q.x&&r.q.x.length&&!r.good?`<div class="explain"><h3>توضيح الحلّ</h3>${r.q.x.map(xline).join('')}</div>`:''}</div>`).join('');
}

/* ===== الامتحان الذاتي ===== */
route(/^#\/self(?:\?.*)?$/,()=>{
  const saved=store.get('nasser-self',null);
  if(saved&&!saved.done&&saved.deadline>Date.now()){runSelf(saved);return}
  const pre=qs('l')!=null?[+qs('l')]:[];
  app().innerHTML=`<section class="hero"><h1 class="teacher-heading">امتحن نفسك</h1><div class="eyebrow">امتحان ذاتي بوقت محدد</div><p>اختر الدروس وعدد الأسئلة والمدة. تُخلط الأسئلة من البنك، وبعد التسليم ترى علامتك وتوضيح كل خطأ.</p></section>
  <section class="card"><div class="modal-head"><h2>إعداد الامتحان</h2><p>حتى 100 سؤال من الدروس التي تختارها.</p></div>
  <div class="form">${lessonPicker('sl',pre,true)}
  <div class="grid3"><div class="field"><label>عدد الأسئلة</label><input type="number" id="scount" min="1" max="100" value="20"></div>
  <div class="field"><label>المدة بالدقائق</label><input type="number" id="sdur" min="1" max="360" value="20"><small>تقريبًا دقيقة لكل سؤال.</small></div>
  <div class="field"><label>خيارات</label><label style="font-weight:600"><input type="checkbox" id="sshuf"> خلط البدائل</label></div></div>
  <div class="err" id="serr"></div><div class="row"><button class="btn primary" onclick="startSelf()">ابدأ الامتحان</button><a class="btn ghost" href="#/bank">رجوع</a></div></div></section>
  ${selfHistory()}`;
  $('scount').oninput=()=>{$('sdur').value=Math.max(1,Math.min(360,+$('scount').value||1))};
  scrollTo(0,0);
});
function selfHistory(){const hs=PROG.self||store.get('nasser-self-hist',[]);if(!hs.length)return '';
  return `<section class="card"><h2 style="font-size:22px">امتحاناتك السابقة</h2><div class="tbl-wrap" style="margin-top:10px"><table class="tbl"><tr><th>التاريخ</th><th>الدروس</th><th>العلامة</th></tr>${hs.slice(0,15).map(x=>`<tr><td>${new Date(x.at).toLocaleString('ar-JO',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</td><td class="r">${esc(x.lessons)}</td><td><b>${x.ok} / ${x.total}</b></td></tr>`).join('')}</table></div></section>`}
function startSelf(fromIds){
  let ids;
  if(fromIds){ids=fromIds}else{
    const L=checkedLessons('sl');const n=Math.max(1,Math.min(100,+$('scount').value||0));
    if(!L.length){$('serr').textContent='اختر درسًا واحدًا على الأقل.';return}
    const pool=[];L.forEach(i=>mcqOf(i).forEach(q=>pool.push(qid(i,q.n))));
    ids=shuffle(pool).slice(0,n);
  }
  const dur=fromIds?Math.max(1,ids.length):Math.max(1,Math.min(360,+$('sdur').value||ids.length));
  const sh=fromIds?false:$('sshuf').checked;
  const om={};if(sh)ids.forEach(id=>{const q=bankQ(id);om[id]=shuffle(q.o.map((_,j)=>j))});
  const s={ids,om,ans:{},flags:{},k:0,start:Date.now(),deadline:Date.now()+dur*60000,done:false,lessons:[...new Set(ids.map(id=>DATA[+id.split('_')[0]].l))].join('، ')};
  store.set('nasser-self',s);runSelf(s);
}
function runSelf(s){
  const qsx=s.ids.map(id=>({id,...bankQ(id)}));
  Runner.start({hash:'#/self',title:'امتحان ذاتي',qs:qsx,om:s.om,ans:s.ans,flags:s.flags,k:s.k||0,deadline:s.deadline,nav:'free',
    onSave(){s.k=Runner.cur.k;store.set('nasser-self',s)},
    onSubmit(){s.done=true;store.set('nasser-self',s);Runner.stop();selfResult(s)}});
  scrollTo(0,0);
}
function selfResult(s){
  const qsx=s.ids.map(id=>({id,...bankQ(id)}));const g=gradeList(qsx,s.ans,q=>q.a);
  const rec={at:Date.now(),ok:g.ok,total:g.total,lessons:s.lessons};
  const hs=store.get('nasser-self-hist',[]);hs.unshift(rec);store.set('nasser-self-hist',hs.slice(0,30));
  if(PROG.self){PROG.self.unshift(rec);PROG.self=PROG.self.slice(0,30)}if(onSelfSave)onSelfSave();
  store.del('nasser-self');
  const wrong=g.rows.filter(r=>!r.good).map(r=>r.q.id);
  app().innerHTML=`<div class="score-card"><div class="big">${g.ok} / ${g.total}</div><p>${Math.round(g.ok/g.total*100)}% · ${esc(s.lessons)}</p></div>
  <div class="row no-print" style="margin-bottom:20px"><a class="btn primary" href="#/self">امتحان جديد</a>${wrong.length?`<button class="btn" onclick='startSelf(${JSON.stringify(wrong)})'>أعد الأسئلة الخاطئة (${wrong.length})</button>`:''}<button class="btn ghost" onclick="print()">طباعة النتيجة</button><a class="btn ghost" href="#/bank">بنك الأسئلة</a></div>
  <h2 style="font-size:22px">${wrong.length?'مراجعة الأخطاء':'ممتاز! كل إجاباتك صحيحة.'}</h2>${reviewHtml(g,false)}`;
  scrollTo(0,0);
}

/* ===== أوراق التدريب ===== */
let SHEET=null;
route(/^#\/sheet(?:\?.*)?$/,()=>{
  const pre=qs('l')!=null?[+qs('l')]:[];
  app().innerHTML=`<section class="hero no-print"><h1 class="teacher-heading">ورقة تدريب</h1><div class="eyebrow">أوراق عمل جاهزة للطباعة</div><p>اختر الدروس وعدد الأسئلة، ثم اطبع الورقة أو احفظها PDF من نافذة الطباعة.</p></section>
  <section class="card no-print"><div class="modal-head"><h2>إعداد الورقة</h2><p>يمكنك طباعة نسخة للطالب، ونسخة للمعلم فيها الإجابات.</p></div><div class="form">
  <div class="field"><label>عنوان الورقة</label><input type="text" id="wtitle" value="ورقة تدريب"></div>
  ${lessonPicker('wl',pre,false)}
  <div class="grid3"><div class="field"><label>عدد الأسئلة</label><input type="number" id="wcount" min="1" max="200" value="20"><small>اتركه كبيرًا لطباعة كل أسئلة الدرس.</small></div>
  <div class="field"><label>الترتيب</label><select id="word"><option value="r">عشوائي</option><option value="o">بترتيب البنك</option></select></div>
  <div class="field"><label>الإجابات</label><select id="wkey"><option value="key">مفتاح الإجابة في آخر الورقة</option><option value="none">بلا إجابات</option><option value="inline">نسخة المعلم: الإجابة تحت كل سؤال</option><option value="explain">نسخة المعلم مع التوضيح</option></select></div></div>
  <div class="err" id="werr"></div><div class="row"><button class="btn primary" onclick="makeSheet()">إنشاء الورقة</button><a class="btn ghost" href="#/bank">رجوع</a></div></div></section>
  <div id="sheetOut"></div>`;
  scrollTo(0,0);
});
function makeSheet(){
  const L=checkedLessons('wl');if(!L.length){$('werr').textContent='اختر درسًا واحدًا على الأقل.';return}$('werr').textContent='';
  let pool=[];L.forEach(i=>DATA[i].q.forEach(q=>pool.push(qid(i,q.n))));
  if($('word').value==='r')pool=shuffle(pool);
  const n=Math.max(1,+$('wcount').value||20);pool=pool.slice(0,n);
  SHEET={title:$('wtitle').value.trim()||'ورقة تدريب',ids:pool,mode:$('wkey').value,lessons:L.map(i=>DATA[i].l)};
  $('sheetOut').innerHTML=`<div class="row no-print" style="margin-bottom:16px"><button class="btn primary" onclick="print()">طباعة / حفظ PDF</button><button class="btn" onclick="makeSheet()">ورقة أخرى</button></div>`+sheetHtml(SHEET.title,SHEET.lessons.join('، '),SHEET.ids.map(id=>({id,...bankQ(id)})),SHEET.mode);
  $('sheetOut').scrollIntoView({behavior:'smooth'});
}
function sheetHtml(title,sub,qsx,mode,extra){
  const inline=mode==='inline'||mode==='explain';
  let h=`<article class="sheet"><div class="sheet-head"><span class="an-bands" aria-hidden="true"><i></i><i></i><i></i><i></i></span><div class="t"><b>${esc(title)}</b><span>${esc(sub)}</span></div><div class="m">الناصر في اللغة العربية<br>المعلم ${esc(CFG.teacher)}</div></div>
  <div class="sheet-meta"><span>اسم الطالب:</span><span>الشعبة:</span><span>العلامة: &nbsp;&nbsp;&nbsp; / ${qsx.filter(q=>q.k!=='ext').length}</span></div>${extra||''}<div class="sheet-body">`;
  qsx.forEach((q,j)=>{
    if(q.k==='ext'){h+=`<div class="sheet-item"><div class="st"><span class="n">${j+1}</span><div style="flex:1"><div class="q">${rich(q.t)}</div>${parts(q.p)}${q.tk&&q.tk.length?`<p style="margin:4px 0 0">استخرجْ من النصِّ: ${q.tk.map((t,k)=>`(${LET[k]||k+1}) ${rich(t)}`).join(' — ')}</p>`:''}</div></div>${inline?`<div class="sheet-x">${(q.x||[]).map(xline).join('')}</div>`:''}</div>`;return}
    h+=`<div class="sheet-item"><div class="st"><span class="n">${j+1}</span><div style="flex:1">${parts(q.p)}</div></div>
    <div class="sheet-opts ${isLong(q.o)?'long':''}">${q.o.map((o,k)=>`<span class="${inline&&k===q.a?'ok':''}">(${LET[k]}) ${optText(o)}</span>`).join('')}</div>
    ${mode==='explain'&&q.x&&q.x.length?`<div class="sheet-x">${q.x.map(xline).join('')}</div>`:''}</div>`});
  h+=`</div>`;
  if(mode==='key'){h+=`<div class="sheet-body page-break"><div class="key-h">مفتاح الإجابة — ${esc(title)}</div><div class="key-grid">${qsx.map((q,j)=>q.k==='ext'?'':`<span>${j+1}: ${LET[q.a]}</span>`).join('')}</div>
    ${qsx.some(q=>q.k==='ext')?qsx.map((q,j)=>q.k==='ext'?`<div class="sheet-x" style="margin:10px 0"><b>${j+1})</b> ${(q.x||[]).map(xline).join('')}</div>`:'').join(''):''}</div>`}
  h+=`<div class="sheet-foot"><span>الناصر في اللغة العربية · ${esc(CFG.teacher)}</span><span>${new Date().toLocaleDateString('ar-JO')}</span></div></article>`;
  return h;
}

/* ===== التشغيل ===== */
const domReady=new Promise(r=>document.readyState==='loading'?addEventListener('DOMContentLoaded',()=>r(),{once:true}):r());
// ننتظر تحميل كل السكربتات (ومنها cloud.js) قبل الإقلاع حتى لا تُتخطّى واجهة الدخول
Promise.all([fetch('data.json').then(r=>r.json()),domReady]).then(([d])=>{DATA=d;DATA.forEach((L,i)=>L.q.forEach(q=>{QIDX[qid(i,q.n)]={...q,lesson:i}}));
  addEventListener('hashchange',render);
  if(typeof cloudBoot==='function')cloudBoot(render);else render();
}).catch(e=>{console.error(e);app().innerHTML='<p style="text-align:center;padding:40px">تعذّر تحميل الأسئلة. أعد تحميل الصفحة.</p>'});
