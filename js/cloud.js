'use strict';
/* الناصر في اللغة العربية — الحسابات، بوابة المعلم، امتحانات المعلم (Firebase) */
const FB_CFG={apiKey:"AIzaSyBZmYR24Z1iDg39Y-4HxdXpl0NKHsl2BvA",authDomain:"alnasserarabic.firebaseapp.com",projectId:"alnasserarabic",storageBucket:"alnasserarabic.firebasestorage.app",messagingSenderId:"841073663251",appId:"1:841073663251:web:18e7b22ea4be5976a64ee6"};
const TEACHER='mohammedalnasser900@gmail.com', TEACHER_UID='p4aFwEiHoMYZrOG6FWaX3Xn2EtA2', TDOM='@alnasser-teacher.app', TUSER='mohammedalnasser', DOM='@alnasser-students.app', PWP='alnasser-';
const FB_OK=typeof firebase!=='undefined';
if(FB_OK)firebase.initializeApp(FB_CFG);
const auth=FB_OK?firebase.auth():null, db=FB_OK?firebase.firestore():null;
const TS=()=>firebase.firestore.FieldValue.serverTimestamp();
let USER=null; // {kind:'teacher'|'student'|'anon', uid, num, name}
const fmtT=t=>{if(!t)return '—';const d=t.toDate?t.toDate():new Date(t);return d.toLocaleString('ar-JO',{timeZone:'Asia/Amman',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})};
const toMs=t=>t?(t.toMillis?t.toMillis():+new Date(t)):0;
const temail=u=>u.trim().toLowerCase()+TDOM;
// دخول المعلم باسم المستخدم: نجرّب البريد الداخلي ثم بريد المعلم
function teacherSignIn(u,pw){u=u.trim().toLowerCase().replace(/\s+/g,'');return auth.signInWithEmailAndPassword(u+TDOM,pw).catch(e=>{if(u===TUSER&&e.code!=='auth/too-many-requests'&&e.code!=='auth/network-request-failed')return auth.signInWithEmailAndPassword(TEACHER,pw).catch(()=>{throw e});throw e})}
function tErr(e){const c=(e&&e.code)||'';
  if(c==='auth/too-many-requests')return 'محاولات كثيرة خاطئة، فأُوقف الدخول مؤقتًا. انتظر 15 دقيقة تقريبًا، أو ادخل الآن بحساب جوجل.';
  if(c==='auth/network-request-failed')return 'لا يوجد اتصال بالإنترنت، تأكّد من الشبكة وحاول مرة أخرى.';
  if(c==='auth/user-disabled')return 'هذا الحساب موقوف.';
  return 'اسم المستخدم أو كلمة المرور غير صحيحة. انتبه لحالة الأحرف في كلمة المرور، أو ادخل بحساب جوجل ثم غيّرها من لوحة المعلم.'}
const digits=s=>String(s||'').trim().replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
async function sha(s){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
const pq=d=>d&&d.qj?JSON.parse(d.qj):((d&&d.qs)||[]); // Firestore لا يقبل المصفوفات المتداخلة، فنحفظ الأسئلة نصًا
const paperKey=async(examId,pw)=>examId+'_'+(await sha(examId+':'+String(pw).trim()));
function pct(o,d){return d?Math.round(o/d*100)+'%':'—'}

/* ===== حفظ تقدّم الحساب ===== */
const saveT={};
function totals(){let d=0,o=0;DATA.forEach((L,i)=>{const s=lessonStats(i,PROG.p['l'+i]||{});if(s.ext)return;d+=s.d;o+=s.o});return {d,o}}
function cloudProgSave(i){const u=USER&&USER.num;if(!u)return;clearTimeout(saveT[i]);saveT[i]=setTimeout(()=>{
  const s=lessonStats(i,PROG.p['l'+i]||{});
  db.collection('progress').doc(u).update({['p.l'+i]:PROG.p['l'+i]||{},w:PROG.w,lastSeen:TS()}).catch(console.error);
  db.collection('students').doc(u).update({['stats.l'+i]:{d:s.d,o:s.o},total:totals(),lastSeen:TS()}).catch(console.error);
},800)}

function statsAll(){const o={};DATA.forEach((L,i)=>{const s=lessonStats(i,PROG.p['l'+i]||{});if(s.d)o['l'+i]={d:s.d,o:s.o}});return o}
function guestProgSave(i){store.set('nasser-local-p',PROG.p);store.set('nasser-local-w',PROG.w);const uid=USER&&USER.kind==='anon'&&USER.uid;if(!uid)return;clearTimeout(saveT[i]);saveT[i]=setTimeout(()=>{
  const s=lessonStats(i,PROG.p['l'+i]||{});
  db.collection('guests').doc(uid).update({['p.l'+i]:PROG.p['l'+i]||{},w:PROG.w,['stats.l'+i]:{d:s.d,o:s.o},total:totals(),lastSeen:TS()}).catch(console.error);
},800)}
function cloudSelfSave(){const self=(PROG.self||[]).slice(0,30);
  if(USER&&USER.kind==='student')db.collection('progress').doc(USER.num).update({self,lastSeen:TS()}).catch(console.error);
  else if(USER&&USER.kind==='anon')db.collection('guests').doc(USER.uid).update({self,lastSeen:TS()}).catch(console.error)}

/* ===== شريط وضع المعلم ===== */
function drawTbar(){const t=$('tbar');if(!t)return;
  if(!(USER&&USER.kind==='teacher')){t.hidden=true;t.innerHTML='';return}
  const h=location.hash||'#/',n=basket().length,on=re=>re.test(h)?'on':'';
  t.hidden=false;t.innerHTML=`<b>وضع المعلم</b><a class="${on(/^#\/teacher\/edit\/new/)}" href="#/teacher/edit/new">إنشاء امتحان</a><a class="${on(/^#\/teacher\/?$|^#\/teacher\/(results|print|report)/)}" href="#/teacher">الامتحانات والنتائج</a><a class="${on(/^#\/teacher\/(students|s\/)/)}" href="#/teacher/students">الطلاب</a><a class="${on(/^#\/teacher\/(guests|g\/)/)}" href="#/teacher/guests">الضيوف</a><a class="${on(/^#\/teacher\/missed/)}" href="#/teacher/missed">أكثر الأسئلة خطأً</a><span class="sp"></span><a href="#/teacher/edit/new">سلة الامتحان (${n})</a>`}
addEventListener('hashchange',()=>drawTbar());

/* ===== إحصاء الأسئلة للمعلم ===== */
let QSTATS=null,QSTATS_AT=0;
async function loadQStats(force){
  if(QSTATS&&!force&&Date.now()-QSTATS_AT<120000)return QSTATS;
  const [p,g]=await Promise.all([db.collection('progress').get(),db.collection('guests').get()]);
  const S={};const add=doc=>{const P=doc.p||{};for(const [lk,m] of Object.entries(P)){const i=+lk.slice(1);for(const [n,v] of Object.entries(m||{})){const k=i+'_'+n;const st=S[k]||(S[k]={n:0,ok:0,shown:0,opt:[0,0,0,0,0,0]});
    const q=bankQ(k);if(!q)continue;st.n++;if(v===true){st.ok++;st.opt[q.a]++}else if(typeof v==='number'&&v>=0){st.opt[v]++}else if(v==='shown')st.shown++}}};
  p.docs.forEach(d=>add(d.data()));g.docs.forEach(d=>add(d.data()));
  QSTATS=S;QSTATS_AT=Date.now();return S}
async function fillQStats(i,q,force){
  const box=$('tstats');if(!box)return;
  try{const S=await loadQStats(force);if(!$('tstats'))return;const st=S[qid(i,q.n)];
    if(!st||!st.n){box.innerHTML=`<h3>إحصاء السؤال</h3><p class="small muted" style="margin:0">لم يُجب أحد عن هذا السؤال بعد.</p>`;return}
    const wrong=st.n-st.ok-st.shown,max=Math.max(1,...st.opt);
    box.innerHTML=`<div class="row" style="margin-bottom:6px"><h3 class="sp" style="margin:0">إحصاء السؤال</h3><button class="btn sm ghost" onclick="fillQStats(${i},DATA[${i}].q[PR.k],true)">تحديث</button></div>
    <p style="margin:0 0 10px;font-weight:800">أجاب عنه ${st.n} · صحيح ${st.ok} (${Math.round(st.ok/st.n*100)}%) · خطأ ${wrong}${st.shown?` · عرض الحل ${st.shown}`:''}</p>
    <div class="bars">${q.o.map((o,j)=>`<div class="bar ${j===q.a?'k':''}"><span>(${LET[j]})</span><span class="t"><i style="width:${Math.round(st.opt[j]/max*100)}%"></i></span><span>${st.opt[j]} ${j===q.a?'✓':''}</span></div>`).join('')}</div>
    <p class="small muted" style="margin:8px 0 0">من تدريب الطلاب والضيوف. أوّل اختيار لكل طالب فقط.</p>`;
  }catch(x){console.error(x);box.innerHTML='<h3>إحصاء السؤال</h3><p class="small muted" style="margin:0">تعذّر تحميل الإحصاء.</p>'}
}

/* ===== الرأس ===== */
function drawWho(){
  const w=$('who');
  document.documentElement.dataset.role=USER&&USER.kind==='teacher'?'teacher':'';drawTbar();
  if(USER&&USER.kind==='teacher')w.innerHTML=`<b>المعلم</b><a href="#/teacher">بوابة المعلم</a><button onclick="logout()">خروج</button>`;
  else if(USER&&USER.kind==='student')w.innerHTML=`<b>${esc(USER.name?USER.name+' · ':'')}${USER.num}</b><button onclick="logout()">خروج</button>`;
  else if((USER&&USER.kind==='anon')||store.get('nasser-guest',false))w.innerHTML=`<b>ضيف · ${esc((USER&&USER.name)||store.get('nasser-guest-name',''))}</b><a href="#/login">تسجيل الدخول</a>`;
  else w.innerHTML='';
}
function logout(){store.del('nasser-guest');auth.signOut().then(()=>{if(location.hash==='#/')render();else location.hash='#/'})}

/* ===== الإقلاع ===== */
let firstAuth=true;
function cloudBoot(done){
  onProgSave=null;
  if(!FB_OK){drawWho();done();return}
  auth.onAuthStateChanged(async user=>{
    const prev=USER&&USER.kind;USER=null;onProgSave=null;onSelfSave=null;
    PROG={p:store.get('nasser-local-p',{}),w:store.get('nasser-local-w',{})};
    if(user){
      const em=user.email||'';
      if(em===TEACHER||user.uid===TEACHER_UID)USER={kind:'teacher',uid:user.uid};
      else if(em.endsWith(DOM)){
        const u=em.slice(1,-DOM.length);
        try{const st=await db.collection('students').doc(u).get();
          if(!st.exists||!st.data().active){await auth.signOut();loginMsg='هذا الحساب موقوف. راجع المعلم.';return}
          const pr=await db.collection('progress').doc(u).get();const d=pr.exists?pr.data():{};
          PROG={p:d.p||{},w:d.w||{},self:d.self||[]};USER={kind:'student',uid:user.uid,num:u,name:st.data().name||''};onProgSave=cloudProgSave;onSelfSave=cloudSelfSave;
          db.collection('students').doc(u).update({lastSeen:TS()}).catch(()=>{});
        }catch(e){console.error(e);await auth.signOut();loginMsg='تعذّر تحميل حسابك، حاول مرة أخرى.';return}
      }else if(user.isAnonymous){
        USER={kind:'anon',uid:user.uid,name:store.get('nasser-guest-name','')};
        try{const ref=db.collection('guests').doc(user.uid);const g=await ref.get();
          if(g.exists){const d=g.data();PROG={p:d.p||{},w:d.w||{},self:d.self||[]};const nm=d.name||USER.name;USER.name=nm;ref.update(d.name?{lastSeen:TS()}:{lastSeen:TS(),name:nm}).catch(()=>{})}
          else{PROG.self=store.get('nasser-self-hist',[]);await ref.set({name:USER.name,created:TS(),lastSeen:TS(),p:PROG.p,w:PROG.w,self:PROG.self,stats:statsAll(),total:totals()})}
          onProgSave=guestProgSave;onSelfSave=cloudSelfSave;
        }catch(e){console.error(e)}
      }
      else{await auth.signOut();loginMsg='هذا الحساب غير مسموح.';return}
    }
    if(!user&&store.get('nasser-guest',false)){auth.signInAnonymously().catch(console.error)}
    drawWho();
    const k=USER&&USER.kind;
    if(firstAuth){firstAuth=false;done();return}
    if(k!==prev){
      if(k==='student'&&/^#\/login/.test(location.hash))location.hash='#/';
      else if(k==='student'&&gateNext!=='#/'&&location.hash!==gateNext){const n=gateNext;gateNext='#/';location.hash=n}
      else if(k==='teacher'&&/^#\/(login|teacher)/.test(location.hash)){location.hash='#/teacher';render()}
      else render();
    }
  });
}


/* ===== بوابة الدخول: تسجيل الدخول أو الدخول كضيف ===== */
function needGate(h){
  if(USER&&(USER.kind==='student'||USER.kind==='teacher'))return false;
  if(/^#\/(teacher|login)/.test(h))return false;
  // الضيف يجب أن يكتب اسمه
  if(USER&&USER.kind==='anon')return !USER.name;
  if(store.get('nasser-guest',false))return !store.get('nasser-guest-name','');
  return !/^#\/(teacher|login)/.test(h);
}
let gateNext='#/';
function welcome(form){
  const n=DATA.reduce((a,L)=>a+L.q.length,0);
  return `<section class="welcome"><aside class="w-teacher"><span class="w-pat" aria-hidden="true"></span>
  <div class="w-photo"><span class="w-arch"></span><img src="teacher.webp" alt="الأستاذ ${esc(CFG.teacher)}"></div>
  <div class="w-info"><div class="w-kicker">الناصر في اللغة العربية</div><h1>الأستاذ ${esc(CFG.teacher)}</h1>
  <div class="w-pills"><span class="on">بنك الأسئلة</span><span>الفصل الأول</span><span>توجيهي 2010</span></div>
  <ul class="w-feat"><li><b>${n}</b> سؤالًا في النصوص والقواعد مع توضيح الحلّ</li><li>امتحانات بوقت محدد وأوراق تدريب للطباعة</li><li>تقدّمك محفوظ، وتكمل من حيث توقّفت</li></ul>
  <div class="w-contact"><a href="tel:${esc(CFG.phone)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.6a1 1 0 0 1-.25 1z"/></svg><span dir="ltr">${esc(CFG.phone)}</span></a>
  <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>${esc(CFG.address)}</span></div></div>
  </aside>${form}</section>`}
function gateView(h){
  gateNext=h&&h!=='#/'&&h!=='#'?h:'#/';
  if((USER&&USER.kind==='anon')||store.get('nasser-guest',false)){guestNameView();return}
  app().innerHTML=welcome(`<section class="card gate"><div class="modal-head"><h2>أهلًا بك</h2><p>ادخل بحسابك، أو تابع كضيف.</p></div>
  <form class="form" onsubmit="doLogin(event)"><div class="field"><label>اسم المستخدم</label><input type="text" id="lu" inputmode="numeric" autocomplete="username" required dir="ltr" style="text-align:center"></div>
  <div class="field"><label>كلمة المرور</label><input type="password" id="lp" inputmode="numeric" autocomplete="current-password" required dir="ltr" style="text-align:center"></div>
  <button class="btn primary">تسجيل الدخول</button><div class="err" id="le">${esc(loginMsg)}</div></form>
  <div class="gate-or"><span>أو</span></div>
  <button class="btn" style="width:100%" onclick="guestNameView()">الدخول كضيف</button>
  <p class="small muted" style="margin:10px 0 0;text-align:center">يُحفظ تقدّم الضيف ونتائجه، ويكمل من نفس الجهاز والمتصفح.</p>
  <p class="small muted" style="margin:14px 0 0;text-align:center">أنت المعلم؟ <a href="#/teacher">بوابة المعلم</a></p></section>`);
  loginMsg='';scrollTo(0,0);setTimeout(()=>{const u=$('lu');if(u&&innerWidth>700)u.focus()},50);
}
function guestNameView(){
  const back=!((USER&&USER.kind==='anon')||store.get('nasser-guest',false));
  app().innerHTML=welcome(`<section class="card gate"><div class="modal-head"><h2>الدخول كضيف</h2><p>اكتب اسمك ليعرفك المعلم ويُحفظ تقدّمك باسمك.</p></div>
  <form class="form" onsubmit="event.preventDefault();enterGuest()"><div class="field"><label>اسمك الكامل</label><input type="text" id="gname" autocomplete="name" placeholder="الاسم واسم العائلة" value="${esc((USER&&USER.name)||store.get('nasser-guest-name',''))}"></div>
  <button class="btn primary" style="width:100%" id="gbtn">متابعة</button><div class="err" id="gerr"></div></form>
  <p class="small muted" style="margin:4px 0 0;text-align:center">يُحفظ تقدّمك ونتائجك، وتكمل من نفس الجهاز والمتصفح.</p>
  ${back?`<p class="small" style="margin:14px 0 0;text-align:center"><a href="#" onclick="event.preventDefault();gateView(gateNext)">→ رجوع إلى تسجيل الدخول</a></p>`:''}</section>`);
  scrollTo(0,0);setTimeout(()=>{const g=$('gname');if(g)g.focus()},50);
}
async function enterGuest(){const nm=(($('gname')&&$('gname').value)||'').trim().replace(/\s+/g,' ');
  if(nm.split(' ').length<2||nm.length<5){$('gerr').textContent='اكتب اسمك الكامل: الاسم واسم العائلة على الأقل.';$('gname').focus();return}
  store.set('nasser-guest-name',nm);store.set('nasser-guest',true);
  const b=$('gbtn');if(b){b.disabled=true;b.textContent='جارٍ الدخول…'}
  const n=gateNext;gateNext='#/';
  try{if(FB_OK&&!auth.currentUser)await auth.signInAnonymously();else if(FB_OK&&auth.currentUser&&auth.currentUser.isAnonymous){await db.collection('guests').doc(auth.currentUser.uid).set({name:nm},{merge:true});if(USER)USER.name=nm}}catch(e){console.error(e)}
  drawWho();if(location.hash===n)render();else location.hash=n}

/* ===== دخول الطلاب ===== */
let loginMsg='';
route(/^#\/login/,()=>{
  if(USER&&USER.kind==='student'){location.hash='#/';return}
  app().innerHTML=`<section class="hero"><h1 class="teacher-heading">دخول الطلاب</h1><div class="eyebrow">حسابك يحفظ تقدّمك على أي جهاز</div><p>الدخول اختياري: يمكنك التدريب بلا حساب ويُحفظ تقدّمك على هذا الجهاز فقط.</p></section>
  <section class="card login-card"><div class="modal-head"><h2>تسجيل الدخول</h2><p>اسم المستخدم وكلمة السرّ من المعلم.</p></div>
  <form class="form" onsubmit="doLogin(event)"><div class="field"><label>اسم المستخدم</label><input type="text" id="lu" inputmode="numeric" autocomplete="username" required dir="ltr" style="text-align:center"></div>
  <div class="field"><label>كلمة السرّ</label><input type="password" id="lp" inputmode="numeric" autocomplete="current-password" required dir="ltr" style="text-align:center"></div>
  <button class="btn primary">دخول</button><div class="err" id="le">${esc(loginMsg)}</div></form>
  <p class="small muted" style="margin:6px 0 0">أنت المعلم؟ <a href="#/teacher">ادخل إلى بوابة المعلم</a></p></section>`;
  loginMsg='';
});
function doLogin(e){e.preventDefault();const raw=$('lu').value.trim();
  if(raw&&!/^[0-9٠-٩]+$/.test(raw)){$('le').textContent='جارٍ الدخول…';teacherSignIn(raw,$('lp').value).catch(e=>{$('le').innerHTML=esc(tErr(e))+' <a href="#" onclick="event.preventDefault();teacherLogin()">الدخول بحساب جوجل</a>'});return} // المعلم
  const u=digits($('lu').value),p=digits($('lp').value);$('le').textContent='جارٍ الدخول…';
  auth.signInWithEmailAndPassword('s'+u+DOM,PWP+p).catch(()=>{$('le').textContent='اسم المستخدم أو كلمة السرّ غير صحيحة.'})}
function teacherLogin(){const g=new firebase.auth.GoogleAuthProvider();g.setCustomParameters({prompt:'select_account'});
  auth.signInWithPopup(g).catch(e=>{if(e.code==='auth/popup-blocked'||e.code==='auth/operation-not-supported-in-this-environment'){auth.signInWithRedirect(g)}else if(e.code!=='auth/popup-closed-by-user'&&e.code!=='auth/cancelled-popup-request'){const el=$('te');if(el)el.textContent='تعذّر دخول المعلم، حاول مرة أخرى.'}})}

/* ======================================================================
   امتحانات المعلم — جهة الطالب
   ====================================================================== */
const ATT_KEY='nasser-attempts';
async function loadHomeExams(force){
  const box=$('examList');if(!box)return;
  if(!FB_OK){box.innerHTML='<p class="notice">تعذّر الاتصال بخدمة الامتحانات. تحقق من الإنترنت ثم أعد تحميل الصفحة.</p>';return}
  if(force)box.innerHTML='<p class="muted">جارٍ التحديث…</p>';
  try{
    const s=await db.collection('exams').where('status','==','published').get();
    const ex=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(a.sec||'').localeCompare(b.sec||'','ar')||(a.ord||0)-(b.ord||0)||toMs(b.createdAt)-toMs(a.createdAt));
    if(!$('examList'))return;
    box.innerHTML=ex.length?ex.map(e=>`<div class="exam-item"><div class="sp"><b>${esc(e.title)}</b><div class="small muted">${e.sec?esc(e.sec)+' · ':''}${qCount(e.count||0)} · ${e.dur/60|0} دقيقة</div></div><a class="btn primary" href="#/exam/${e.id}">ادخل الامتحان</a></div>`).join(''):'<p class="muted">لا توجد امتحانات متاحة الآن.</p>';
  }catch(e){console.error(e);box.innerHTML='<p class="notice">تعذّر تحميل الامتحانات. تحقق من الاتصال ثم اضغط «تحديث الامتحانات».</p>'}
  const sv=store.get(ATT_KEY,[]).filter(a=>!a.done);
  const sa=$('savedAttempts');if(sa)sa.innerHTML=sv.length?`<div class="group-h" style="margin-top:16px">محاولاتك المحفوظة على هذا الجهاز</div><div class="exam-list">${sv.map(a=>`<div class="exam-item"><div class="sp"><b>${esc(a.title)}</b><div class="small muted">${esc(a.name)} · بدأت ${fmtT(a.at)}</div></div><a class="btn" href="#/attempt/${a.id}">استكمال</a></div>`).join('')}</div>`:'';
}
function rememberAttempt(o){const l=store.get(ATT_KEY,[]).filter(a=>a.id!==o.id);l.unshift(o);store.set(ATT_KEY,l.slice(0,20))}
function markAttemptDone(id){const l=store.get(ATT_KEY,[]);l.forEach(a=>{if(a.id===id)a.done=true});store.set(ATT_KEY,l)}

route(/^#\/exam\/([\w-]+)/,async id=>{
  app().innerHTML='<p style="text-align:center;padding:40px">جارٍ تحميل الامتحان…</p>';
  let e;try{const d=await db.collection('exams').doc(id).get();if(!d.exists)throw 0;e={id,...d.data()}}catch(x){app().innerHTML=`<section class="card"><h2>الامتحان غير متاح</h2><p class="muted">قد يكون المعلم أخفاه أو أنهى إتاحته.</p><a class="btn" href="#/">الرئيسية</a></section>`;return}
  if(e.status!=='published'){app().innerHTML=`<section class="card"><h2>الامتحان غير متاح الآن</h2><a class="btn" href="#/">الرئيسية</a></section>`;return}
  const own=store.get(ATT_KEY,[]).find(a=>a.examId===id&&!a.done);
  app().innerHTML=`<section class="hero"><h1 class="teacher-heading">${esc(e.title)}</h1><div class="eyebrow">${e.sec?esc(e.sec)+' · ':''}${qCount(e.count||0)} · ${e.dur/60|0} دقيقة</div>
  <p>يبدأ الوقت عند الضغط على «ابدأ الامتحان»، ويستمر حتى لو أغلقت الصفحة. تُحفظ إجاباتك تلقائيًا.${e.nav==='forward'?' في هذا الامتحان لا يمكنك الرجوع إلى سؤال سابق.':''}</p></section>
  ${own?`<p class="notice">لديك محاولة محفوظة في هذا الامتحان. <a href="#/attempt/${own.id}">استكملها من هنا</a>.</p>`:''}
  <section class="card login-card" style="max-width:560px"><div class="modal-head"><h2>بيانات الدخول</h2><p>اكتب اسمك الرباعي بالعربية كما في سجل المدرسة.</p></div>
  <form class="form" onsubmit="enterExam(event,'${id}')">
  <div class="field"><label>الاسم الرباعي</label><input type="text" id="ename" required value="${esc(USER&&USER.kind==='student'&&USER.name||'')}" autocomplete="name"></div>
  ${(e.fields||[]).map((f,j)=>`<div class="field"><label>${esc(f.label)}${f.req?'':' <small>(اختياري)</small>'}</label><input type="text" id="ef${j}" ${f.req?'required':''}></div>`).join('')}
  <div class="field"><label>كلمة سرّ الامتحان</label><input type="password" id="epw" required autocomplete="off"></div>
  <button class="btn primary" id="ego">ابدأ الامتحان</button><div class="err" id="eerr"></div></form></section>`;
  window._exam=e;scrollTo(0,0);
});
async function enterExam(ev,id){
  ev.preventDefault();const e=window._exam,err=$('eerr');err.textContent='';
  const name=$('ename').value.trim().replace(/\s+/g,' ');
  const words=name.split(' ').filter(w=>/^[\u0600-\u06FF]+$/.test(w));
  if(words.length<4||words.length!==name.split(' ').length){err.textContent='اكتب اسمك الرباعي بالحروف العربية (أربعة مقاطع على الأقل).';return}
  const fields={};for(let j=0;j<(e.fields||[]).length;j++){const v=$('ef'+j).value.trim();if(e.fields[j].req&&!v){err.textContent='أكمل '+e.fields[j].label+'.';return}fields[e.fields[j].label]=v}
  const pw=$('epw').value;$('ego').disabled=true;err.textContent='جارٍ التحقق…';
  try{
    if(!auth.currentUser)await auth.signInAnonymously();
    const pk=await paperKey(id,pw);
    const pd=await db.collection('examPapers').doc(pk).get();
    if(!pd.exists){err.textContent='كلمة السرّ غير صحيحة.';$('ego').disabled=false;return}
    const paper={qs:pq(pd.data())};let qs=paper.qs.map(q=>q.id);
    if(e.shuffleQ)qs=shuffle(qs);
    const om={};if(e.shuffleO)paper.qs.forEach(q=>{if(q.o.length===4)om[q.id]=shuffle([0,1,2,3])});
    const key={};paper.qs.forEach(q=>key[q.id]=q.a);
    const ref=db.collection('attempts').doc();
    await ref.set({examId:id,paperKey:pk,uid:auth.currentUser.uid,acct:USER&&USER.kind==='student'?USER.num:null,name,fields,title:e.title,
      startedAt:TS(),durationSec:e.dur,status:'active',qs,om,key,answers:{},flags:{},pos:0,total:qs.length,nav:e.nav||'free',showScore:e.showScore!==false,showReview:e.showReview!==false});
    rememberAttempt({id:ref.id,examId:id,title:e.title,name,at:Date.now(),pk});
    location.hash='#/attempt/'+ref.id;
  }catch(x){console.error(x);err.textContent=String(x.code||'').includes('permission')?'الامتحان غير متاح الآن، أو انتهت إتاحته.':'تعذّر بدء الامتحان. تحقق من الاتصال وحاول مرة أخرى.';$('ego').disabled=false}
}

route(/^#\/attempt\/([\w-]+)/,async aid=>{
  app().innerHTML='<p style="text-align:center;padding:40px">جارٍ تحميل محاولتك…</p>';
  try{
    if(!auth.currentUser){app().innerHTML=`<section class="card"><h2>لا يمكن فتح هذه المحاولة</h2><p class="muted">افتحها من نفس المتصفح الذي بدأت منه الامتحان.</p><a class="btn" href="#/">الرئيسية</a></section>`;return}
    const ad=await db.collection('attempts').doc(aid).get();if(!ad.exists)throw {code:'nf'};
    const A={id:aid,...ad.data()};
    const pd=await db.collection('examPapers').doc(A.paperKey).get();
    const paper={qs:pd.exists?pq(pd.data()):[]};
    const byId={};paper.qs.forEach(q=>byId[q.id]=q);
    const qsx=A.qs.map(id=>({id,...(byId[id]||{p:[['t','(حُذف هذا السؤال من الامتحان)']],o:['—','—','—','—'],a:A.key[id]})}));
    let pol={nav:A.nav||'free',showScore:A.showScore!==false,showReview:A.showReview!==false};try{const ed=await db.collection('exams').doc(A.examId).get();if(ed.exists){const E=ed.data();pol={nav:A.nav||E.nav||'free',showScore:E.showScore!==false,showReview:E.showReview!==false}}}catch(x){}
    if(A.status!=='active'){markAttemptDone(aid);attemptResult(A,qsx,pol);return}
    // مزامنة مع النسخة المحلية الأحدث
    const loc=store.get('nasser-att-'+aid,null);if(loc&&loc.v>(A.v||0)){A.answers=loc.answers;A.flags=loc.flags}
    const deadline=toMs(A.startedAt)+A.durationSec*1000;
    let pend=null,ver=(A.v||0);
    const push=(final)=>{const c=Runner.cur;if(!c)return Promise.resolve();ver++;store.set('nasser-att-'+aid,{v:ver,answers:c.ans,flags:c.flags});
      const data={answers:c.ans,flags:c.flags,pos:c.k,v:ver,savedAt:TS()};
      if(final){const g=gradeList(qsx,c.ans,q=>A.key[q.id]);data.status='submitted';data.submittedAt=TS();data.score=g.ok}
      setSave('جارٍ الحفظ…');
      return db.collection('attempts').doc(aid).update(data).then(()=>setSave('حُفظت إجاباتك ✓')).catch(x=>{console.error(x);setSave('لم يصل الحفظ — تحقق من الاتصال',true);throw x})};
    Runner.start({hash:'#/attempt/'+aid,title:A.title,qs:qsx,om:A.om||{},ans:A.answers||{},flags:A.flags||{},k:Math.min(A.pos||0,qsx.length-1),deadline,nav:pol.nav||'free',saveText:'',
      onSave(){clearTimeout(pend);pend=setTimeout(()=>push(false).catch(()=>{}),900)},
      onSubmit(auto){clearTimeout(pend);const cur=Runner.cur;
        push(true).then(()=>{Runner.stop();markAttemptDone(aid);A.answers=cur.ans;A.status='submitted';attemptResult(A,qsx,pol)})
          .catch(()=>{if(auto||Date.now()>deadline){Runner.stop();markAttemptDone(aid);app().innerHTML=`<section class="card"><div class="modal-head"><h2>انتهى الوقت</h2><p>${esc(A.title)}</p></div><p>حُفظت إجاباتك حتى آخر حفظ وصل إلى الخادم، وسيراجعها المعلم ويعتمدها.</p><a class="btn" href="#/">الرئيسية</a></section>`}
            else{cur.ending=false;toast('تعذّر التسليم. تحقق من الاتصال ثم اضغط «تسليم» مرة أخرى.')}})}});
    scrollTo(0,0);
  }catch(x){console.error(x);app().innerHTML=`<section class="card"><h2>تعذّر فتح المحاولة</h2><p class="muted">افتحها من نفس المتصفح الذي بدأت منه، وتحقق من الاتصال.</p><a class="btn" href="#/">الرئيسية</a></section>`}
});
function setSave(t,bad){const el=$('saveState');if(Runner.cur)Runner.cur.saveText=t;if(el){el.textContent=t;el.classList.toggle('bad',!!bad)}}
function attemptResult(A,qsx,pol){
  const g=gradeList(qsx,A.answers||{},q=>A.key[q.id]);
  let h=`<section class="hero"><h1 class="teacher-heading">${esc(A.title)}</h1><div class="eyebrow">سُلِّمت إجاباتك</div><p>${esc(A.name)}</p></section>`;
  if(pol.showScore!==false)h+=`<div class="score-card"><div class="big">${g.ok} / ${g.total}</div><p>${Math.round(g.ok/g.total*100)}%</p></div>`;
  else h+=`<section class="card"><h2>تم التسليم</h2><p class="muted">سيعلن المعلم النتيجة لاحقًا. يمكنك فتح هذه الصفحة من نفس المتصفح لرؤيتها عند إتاحتها.</p></section>`;
  if(pol.showReview!==false&&pol.showScore!==false)h+=`<h2 style="font-size:22px">${g.ok===g.total?'ممتاز! كل إجاباتك صحيحة.':'مراجعة الأخطاء'}</h2>${reviewHtml(g,false)}`;
  h+=`<div class="row no-print" style="margin-top:20px"><a class="btn" href="#/">الرئيسية</a>${pol.showScore!==false?'<button class="btn ghost" onclick="print()">طباعة النتيجة</button>':''}</div>`;
  app().innerHTML=h;scrollTo(0,0);
}

/* ======================================================================
   بوابة المعلم
   ====================================================================== */
function teacherGate(){
  if(USER&&USER.kind==='teacher')return true;
  app().innerHTML=`<section class="card gate"><div class="modal-head"><h2>دخول المعلم</h2><p>بوابة الامتحانات والطلاب والنتائج.</p></div>
  <form class="form" onsubmit="teacherPwLogin(event)"><div class="field"><label>اسم المستخدم</label><input type="text" id="tu" autocomplete="username" required dir="ltr" style="text-align:center"></div>
  <div class="field"><label>كلمة المرور</label><input type="password" id="tp" autocomplete="current-password" required dir="ltr" style="text-align:center"></div>
  <button class="btn primary">دخول</button><div class="err" id="te"></div></form>
  <p class="small muted" style="margin:6px 0 0;text-align:center"><a href="#" onclick="event.preventDefault();teacherReset()">نسيت كلمة المرور؟</a> · <a href="#" onclick="event.preventDefault();teacherLogin()">الدخول بحساب جوجل</a></p></section>`;
  return false;
}
function teacherReset(){$('te').textContent='لتعيين كلمة مرور جديدة: ادخل بحساب جوجل، ثم من لوحة المعلم غيّر كلمة المرور في بطاقة «دخول المعلم باسم مستخدم».'}
function teacherPwLogin(e){e.preventDefault();const u=$('tu').value.trim().toLowerCase(),pw=$('tp').value;$('te').textContent='جارٍ الدخول…';
  teacherSignIn(u,pw).catch(e=>{$('te').textContent=tErr(e)})}
/* بيانات دخول المعلم باسم مستخدم: تُربط بحساب المعلم نفسه فيبقى صاحب الصلاحيات */
function teacherCredCard(){
  const u=auth.currentUser;if(!u)return '';
  const pwp=u.providerData.find(p=>p.providerId==='password');
  const uname=pwp?((pwp.email||'')===TEACHER?TUSER:(pwp.email||'').replace(TDOM,'')):'';
  return `<section class="card"><div class="modal-head"><h2>دخول المعلم باسم مستخدم وكلمة مرور</h2><p>${pwp?'مفعّل باسم المستخدم: <b dir="ltr">'+esc(uname)+'</b>':'غير مفعّل بعد. اكتب اسم المستخدم وكلمة المرور لتفعيله.'}</p></div>
  <form class="form" onsubmit="saveTeacherCred(event,${pwp?1:0})">${pwp?'':`<div class="field"><label>اسم المستخدم</label><input type="text" id="cu" required dir="ltr" pattern="[A-Za-z0-9._-]{3,40}" value="mohammedalnasser" style="max-width:320px"><small>حروف إنجليزية وأرقام فقط.</small></div>`}
  <div class="grid2"><div class="field"><label>${pwp?'كلمة المرور الجديدة':'كلمة المرور'}</label><input type="password" id="cp1" required minlength="8" autocomplete="new-password"></div>
  <div class="field"><label>أعد كتابة كلمة المرور</label><input type="password" id="cp2" required minlength="8" autocomplete="new-password"></div></div>
  <div class="row"><button class="btn primary">${pwp?'تغيير كلمة المرور':'تفعيل الدخول باسم المستخدم'}</button><span class="err" id="cerr"></span></div></form></section>`}
async function saveTeacherCred(e,has){e.preventDefault();const er=$('cerr');const p1=$('cp1').value,p2=$('cp2').value;
  if(p1!==p2){er.textContent='كلمتا المرور غير متطابقتين.';return}
  if(p1.length<8){er.textContent='كلمة المرور 8 أحرف على الأقل.';return}
  er.textContent='جارٍ الحفظ…';
  try{const u=auth.currentUser;
    if(has)await u.updatePassword(p1);
    else{const name=$('cu').value.trim().toLowerCase();await u.linkWithCredential(firebase.auth.EmailAuthProvider.credential(temail(name),p1))}
    toast(has?'تغيّرت كلمة المرور':'تفعّل دخول المعلم باسم المستخدم');render()}
  catch(x){console.error(x);er.textContent=x.code==='auth/requires-recent-login'?'لأسباب أمنية: اخرج وادخل من جديد ثم أعد المحاولة.':x.code==='auth/email-already-in-use'||x.code==='auth/credential-already-in-use'?'اسم المستخدم مستخدم من قبل؛ اختر اسمًا آخر.':'تعذّر الحفظ: '+(x.message||x)}}
function tTabs(on){return `<div class="page-h"><h1>بوابة المعلم</h1></div><nav class="tabs"><a class="${on==='ex'?'on':''}" href="#/teacher">الامتحانات</a><a class="${on==='st'?'on':''}" href="#/teacher/students">الطلاب</a><a class="${on==='gu'?'on':''}" href="#/teacher/guests">الضيوف</a><a class="${on==='mi'?'on':''}" href="#/teacher/missed">أكثر الأسئلة خطأً</a></nav>`}
let EXAMS=[];
route(/^#\/teacher\/?$/,async()=>{
  if(!teacherGate())return;
  app().innerHTML=tTabs('ex')+'<p class="muted">جارٍ تحميل الامتحانات…</p>';
  try{
    const [s,a]=await Promise.all([db.collection('exams').get(),db.collection('attempts').get()]);
    EXAMS=s.docs.map(d=>({id:d.id,...d.data()}));
    const cnt={};a.docs.forEach(d=>{const x=d.data();cnt[x.examId]=(cnt[x.examId]||0)+1});
    const secs={};EXAMS.filter(e=>e.status!=='archived').forEach(e=>(secs[e.sec||'بلا قسم']=secs[e.sec||'بلا قسم']||[]).push(e));
    const arch=EXAMS.filter(e=>e.status==='archived');
    const stl={published:['منشور','on'],draft:['مسودة','off'],hidden:['مخفي','warn'],archived:['مؤرشف','off']};
    const item=e=>`<div class="exam-item"><div class="sp"><b>${esc(e.title)}</b> <span class="chip ${stl[e.status][1]}">${stl[e.status][0]}</span>
      <div class="small muted">${qCount(e.count||0)} · ${e.dur/60|0} دقيقة · ${attCount(cnt[e.id]||0)} · ${e.nav==='forward'?'للأمام فقط':'تنقّل حر'}</div></div>
      <a class="btn sm" href="#/teacher/results/${e.id}">النتائج (${cnt[e.id]||0})</a>
      <a class="btn sm ghost" href="#/teacher/edit/${e.id}">تعديل</a>
      ${e.status==='published'?`<button class="btn sm ghost" onclick="setExamStatus('${e.id}','hidden')">إخفاء</button><button class="btn sm ghost" onclick="copyLink('${e.id}')">نسخ الرابط</button>`:e.status==='archived'?`<button class="btn sm ghost" onclick="setExamStatus('${e.id}','hidden')">استعادة</button>`:`<button class="btn sm" onclick="setExamStatus('${e.id}','published')">نشر</button>`}
      <a class="btn sm ghost" href="#/teacher/print/${e.id}">طباعة</a>
      ${e.status!=='archived'?`<button class="btn sm ghost" onclick="setExamStatus('${e.id}','archived')">أرشفة</button>`:''}
      <button class="btn sm danger" onclick="delExam('${e.id}',this)">حذف</button></div>`;
    let h=tTabs('ex')+`<div class="row" style="margin-bottom:18px"><a class="btn primary" href="#/teacher/edit/new">إنشاء امتحان</a></div>`;
    const keys=Object.keys(secs).sort((a,b)=>a.localeCompare(b,'ar'));
    h+=keys.length?keys.map(k=>`<section class="card"><h2 style="font-size:22px">${esc(k)}</h2><div class="exam-list">${secs[k].sort((a,b)=>toMs(b.createdAt)-toMs(a.createdAt)).map(item).join('')}</div></section>`).join(''):`<section class="card"><p class="muted">لم تنشئ أي امتحان بعد. اضغط «إنشاء امتحان».</p></section>`;
    if(arch.length)h+=`<details class="card"><summary style="font-weight:900;cursor:pointer">الأرشيف (${arch.length})</summary><div class="exam-list">${arch.map(item).join('')}</div></details>`;
    h+=teacherCredCard();
    app().innerHTML=h;
  }catch(x){console.error(x);app().innerHTML=tTabs('ex')+`<p class="notice">تعذّر تحميل الامتحانات: ${esc(x.message||x)}</p>`}
});
function copyLink(id){const u=location.origin+location.pathname+'#/exam/'+id;(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>toast('نُسخ رابط الامتحان. شارك كلمة السر بشكل منفصل.')).catch(()=>prompt('انسخ الرابط:',u))}
async function setExamStatus(id,st){await db.collection('exams').doc(id).update({status:st,updatedAt:TS()});toast(st==='published'?'نُشر الامتحان':st==='hidden'?'أُخفي الامتحان':'أُرشف الامتحان');render()}
async function delExam(id,b){const e=EXAMS.find(x=>x.id===id);
  if(!b.dataset.c){b.dataset.c=1;b.textContent='اضغط مرة أخرى للحذف النهائي';setTimeout(()=>{if(b.isConnected){delete b.dataset.c;b.textContent='حذف'}},3000);return}
  b.disabled=true;
  try{const sec=await db.collection('examSecrets').doc(id).get();
    const batch=db.batch();
    if(sec.exists&&sec.data().pk)batch.delete(db.collection('examPapers').doc(sec.data().pk));
    batch.delete(db.collection('examSecrets').doc(id));batch.delete(db.collection('exams').doc(id));
    const at=await db.collection('attempts').where('examId','==',id).get();at.docs.forEach(d=>batch.delete(d.ref));
    await batch.commit();toast('حُذف الامتحان «'+(e?e.title:'')+'» ومحاولاته');render();
  }catch(x){console.error(x);toast('تعذّر الحذف');b.disabled=false}}

/* ----- إنشاء وتعديل امتحان ----- */
let ED=null;
route(/^#\/teacher\/edit\/([\w-]+)/,async id=>{
  if(!teacherGate())return;
  app().innerHTML='<p class="muted">جارٍ التحميل…</p>';
  if(id==='new'){ED={id:null,title:'',sec:'',pw:'',dur:30,nav:'free',shuffleQ:true,shuffleO:false,showScore:true,showReview:true,fields:[{label:'الشعبة',req:true}],qs:[],status:'draft'}}
  else{const [e,s]=await Promise.all([db.collection('exams').doc(id).get(),db.collection('examSecrets').doc(id).get()]);
    if(!e.exists){location.hash='#/teacher';return}const E=e.data(),S=s.exists?s.data():{};
    ED={id,title:E.title,sec:E.sec||'',pw:S.pw||'',oldPk:S.pk||null,dur:E.dur/60,nav:E.nav||'free',shuffleQ:!!E.shuffleQ,shuffleO:!!E.shuffleO,showScore:E.showScore!==false,showReview:E.showReview!==false,fields:E.fields||[],qs:pq(S),status:E.status}}
  drawEditor();
});
function drawEditor(){
  const e=ED;
  let h=`<div class="page-h"><h1>${e.id?'تعديل امتحان':'إنشاء امتحان'}</h1><a class="btn ghost" href="#/teacher">→ رجوع</a></div>
  <section class="card"><div class="modal-head"><h2>بيانات الامتحان</h2><p>الاسم والقسم وكلمة السر والمدة.</p></div><div class="form">
  <div class="grid2"><div class="field"><label>اسم الامتحان</label><input type="text" id="xt" value="${esc(e.title)}"></div>
  <div class="field"><label>القسم</label><input type="text" id="xs" value="${esc(e.sec)}" placeholder="مثال: الشعبة أ — الأسبوع الثالث"><small>لتنظيم الامتحانات في البوابة فقط.</small></div></div>
  <div class="grid2"><div class="field"><label>كلمة سرّ الامتحان</label><input type="text" id="xp" value="${esc(e.pw)}" dir="ltr" style="text-align:center"><small>من 4 إلى 100 محرف. شاركها مع الطلاب بشكل منفصل عن الرابط.</small></div>
  <div class="field"><label>المدة بالدقائق</label><input type="number" id="xd" min="1" max="360" value="${e.dur}"><small>من 1 إلى 360 دقيقة للامتحان كله.</small></div></div>
  <div class="grid3"><div class="field"><label>التنقل</label><select id="xn"><option value="free" ${e.nav==='free'?'selected':''}>حر مع خريطة الأسئلة</option><option value="forward" ${e.nav==='forward'?'selected':''}>للأمام فقط</option></select></div>
  <div class="field"><label>الترتيب</label><label style="font-weight:600"><input type="checkbox" id="xq" ${e.shuffleQ?'checked':''}> ترتيب عشوائي للأسئلة لكل طالب</label><label style="font-weight:600"><input type="checkbox" id="xo" ${e.shuffleO?'checked':''}> خلط البدائل</label></div>
  <div class="field"><label>بعد التسليم</label><label style="font-weight:600"><input type="checkbox" id="xr1" ${e.showScore?'checked':''}> إظهار العلامة للطالب</label><label style="font-weight:600"><input type="checkbox" id="xr2" ${e.showReview?'checked':''}> إظهار مراجعة الأخطاء</label></div></div>
  <div class="field"><label>بيانات دخول الطلاب</label><small>الاسم الرباعي مطلوب دائمًا. أضف حقولًا أخرى (حتى 6).</small>
  <div id="xf">${e.fields.map((f,j)=>`<div class="row" style="margin-top:6px"><input type="text" value="${esc(f.label)}" style="max-width:260px" oninput="ED.fields[${j}].label=this.value"><label style="font-weight:600"><input type="checkbox" ${f.req?'checked':''} onchange="ED.fields[${j}].req=this.checked"> إلزامي</label><button type="button" class="btn sm ghost" onclick="syncEd();ED.fields.splice(${j},1);drawEditor()">إزالة</button></div>`).join('')}</div>
  ${e.fields.length<6?`<div class="row" style="margin-top:8px"><button type="button" class="btn sm ghost" onclick="syncEd();ED.fields.push({label:'الصف',req:true});drawEditor()">+ الصف</button><button type="button" class="btn sm ghost" onclick="syncEd();ED.fields.push({label:'الشعبة',req:true});drawEditor()">+ الشعبة</button><button type="button" class="btn sm ghost" onclick="syncEd();ED.fields.push({label:'حقل جديد',req:false});drawEditor()">+ حقل آخر</button></div>`:''}</div>
  </div></section>
  <section class="card"><div class="modal-head"><h2>الأسئلة (${e.qs.length})</h2><p>من 1 إلى 50 سؤالًا: اختر عشوائيًا من الدروس، أو أضف سؤالًا بعينه، أو اكتب سؤالك.</p></div>
  <div class="form">${basket().length?`<div class="notice row" style="margin:0"><span class="sp">في سلة الامتحان ${qCount(basket().length)} اخترتها من صفحات التدريب.</span><button type="button" class="btn sm" onclick="addBasket()">أضفها إلى الامتحان</button><button type="button" class="btn sm ghost" onclick="store.set('nasser-basket',[]);drawTbar();syncEd();drawEditor()">تفريغ السلة</button></div>`:''}<div class="group-h">إضافة أسئلة عشوائية من البنك</div>${lessonPicker('xl',[],true)}
  <div class="row"><input type="number" id="xc" min="1" max="50" value="10" style="width:110px"><button type="button" class="btn" onclick="addRandom()">أضف أسئلة عشوائية</button></div>
  <div class="group-h">إضافة سؤال محدد من البنك</div>
  <div class="row"><select id="xbl" style="max-width:360px">${DATA.map((d,i)=>mcqOf(i).length?`<option value="${i}">${esc(d.l)}</option>`:'').join('')}</select><input type="number" id="xbn" min="1" placeholder="رقم السؤال" style="width:130px"><button type="button" class="btn" onclick="addOne()">أضف</button></div>
  <details><summary class="group-h" style="cursor:pointer">كتابة سؤال جديد</summary><div class="form" style="margin-top:8px">
  <div class="field"><label>نص السؤال</label><textarea id="mq"></textarea></div>
  <div class="grid2">${[0,1,2,3].map(j=>`<div class="field"><label>البديل (${LET[j]})</label><input type="text" id="mo${j}"></div>`).join('')}</div>
  <div class="grid2"><div class="field"><label>الإجابة الصحيحة</label><select id="ma">${[0,1,2,3].map(j=>`<option value="${j}">(${LET[j]})</option>`).join('')}</select></div><div class="field"><label>توضيح الحل (اختياري)</label><input type="text" id="mx"></div></div>
  <div class="row"><button type="button" class="btn" onclick="addManual()">أضف السؤال</button></div></div></details>
  <div class="err" id="xerr"></div>
  <div class="qlist">${e.qs.map((q,j)=>`<div class="qitem"><span class="no">${j+1}</span><div class="body"><div class="src">${q.src?esc(q.src):'سؤال كتبه المعلم'}</div>${parts(q.p)}<div class="opts">${q.o.map((o,k)=>`<span class="${k===q.a?'k':''}">(${LET[k]}) ${optText(o)}</span>`).join('')}</div></div>
    <div style="display:grid;gap:4px"><button class="btn sm ghost" onclick="mvQ(${j},-1)" ${j?'':'disabled'}>▲</button><button class="btn sm ghost" onclick="mvQ(${j},1)" ${j<e.qs.length-1?'':'disabled'}>▼</button><button class="btn sm danger" onclick="rmQ(${j})">✕</button></div></div>`).join('')||'<p class="muted">لم تُضف أسئلة بعد.</p>'}</div>
  ${e.qs.length?`<div class="row"><button type="button" class="btn sm ghost" onclick="syncEd();ED.qs=[];drawEditor()">إزالة كل الأسئلة</button></div>`:''}</div></section>
  <section class="card"><div class="row"><button class="btn" onclick="saveExam('draft')">حفظ مسودة</button><button class="btn primary" onclick="saveExam('published')">حفظ ونشر</button>${e.id&&e.status==='published'?'<span class="small muted">الامتحان منشور؛ التعديل يسري على المحاولات الجديدة فقط.</span>':''}<span class="err" id="xsave"></span></div></section>`;
  app().innerHTML=h;
}
function syncEd(){if(!$('xt'))return;Object.assign(ED,{title:$('xt').value.trim(),sec:$('xs').value.trim(),pw:$('xp').value.trim(),dur:+$('xd').value||30,nav:$('xn').value,shuffleQ:$('xq').checked,shuffleO:$('xo').checked,showScore:$('xr1').checked,showReview:$('xr2').checked})}
function bankToQ(id){const q=bankQ(id);return {id:'b'+id,src:`${DATA[q.lesson].l} · سؤال ${q.n}`,p:q.p,o:q.o,a:q.a,x:q.x||[]}}
function addBasket(){syncEd();const have=new Set(ED.qs.map(q=>q.id));let added=0;for(const id of basket()){if(ED.qs.length>=50)break;if(have.has('b'+id)||!bankQ(id))continue;ED.qs.push(bankToQ(id));added++}store.set('nasser-basket',[]);drawTbar();toast('أُضيف '+qCount(added));drawEditor()}
function addRandom(){syncEd();const L=checkedLessons('xl');const n=Math.max(1,Math.min(50,+$('xc').value||10));if(!L.length){$('xerr').textContent='اختر درسًا.';return}
  const have=new Set(ED.qs.map(q=>q.id));const pool=[];L.forEach(i=>mcqOf(i).forEach(q=>{if(!have.has('b'+qid(i,q.n)))pool.push(qid(i,q.n))}));
  const room=50-ED.qs.length;if(room<=0){$('xerr').textContent='الحد الأقصى 50 سؤالًا.';return}
  shuffle(pool).slice(0,Math.min(n,room)).forEach(id=>ED.qs.push(bankToQ(id)));drawEditor()}
function addOne(){syncEd();const i=+$('xbl').value,n=+digits($('xbn').value);const q=DATA[i].q.find(x=>x.n===n&&x.k!=='ext');if(!q){$('xerr').textContent='لا يوجد سؤال بهذا الرقم في الدرس.';return}
  if(ED.qs.length>=50){$('xerr').textContent='الحد الأقصى 50 سؤالًا.';return}if(ED.qs.some(x=>x.id==='b'+qid(i,n))){$('xerr').textContent='السؤال مضاف من قبل.';return}ED.qs.push(bankToQ(qid(i,n)));drawEditor()}
function addManual(){syncEd();const t=$('mq').value.trim(),o=[0,1,2,3].map(j=>$('mo'+j).value.trim());if(!t||o.some(x=>!x)){$('xerr').textContent='اكتب نص السؤال والبدائل الأربعة.';return}
  if(ED.qs.length>=50){$('xerr').textContent='الحد الأقصى 50 سؤالًا.';return}
  ED.qs.push({id:'m'+Date.now().toString(36),src:'',p:t.split('\n').map(l=>['t',l]),o,a:+$('ma').value,x:$('mx').value.trim()?[$('mx').value.trim()]:[]});drawEditor()}
function mvQ(j,s){syncEd();const q=ED.qs.splice(j,1)[0];ED.qs.splice(j+s,0,q);drawEditor()}
function rmQ(j){syncEd();ED.qs.splice(j,1);drawEditor()}
async function saveExam(status){
  syncEd();const e=ED,er=$('xsave');er.textContent='';
  if(!e.title){er.textContent='اكتب اسم الامتحان.';return}
  if(e.pw.length<4||e.pw.length>100){er.textContent='كلمة السر من 4 إلى 100 محرف.';return}
  if(!(e.dur>=1&&e.dur<=360&&Number.isInteger(e.dur))){er.textContent='المدة عدد صحيح من 1 إلى 360 دقيقة.';return}
  if(!e.qs.length||e.qs.length>50){er.textContent='أضف من 1 إلى 50 سؤالًا.';return}
  if(e.qs.some(q=>q.o.length!==4||q.a==null)){er.textContent='كل سؤال يحتاج أربعة بدائل ومفتاحًا.';return}
  e.fields=e.fields.filter(f=>f.label.trim()).slice(0,6);
  er.textContent='جارٍ الحفظ…';
  try{
    const ref=e.id?db.collection('exams').doc(e.id):db.collection('exams').doc();
    const pk=await paperKey(ref.id,e.pw);
    const paperQs=e.qs.map(q=>({id:q.id,p:q.p,o:q.o,a:q.a,x:q.x||[]}));
    const batch=db.batch();
    const meta={title:e.title,sec:e.sec,dur:e.dur*60,nav:e.nav,shuffleQ:e.shuffleQ,shuffleO:e.shuffleO,showScore:e.showScore,showReview:e.showReview,fields:e.fields,count:e.qs.length,status,updatedAt:TS()};
    if(!e.id)meta.createdAt=TS();
    batch.set(ref,meta,{merge:true});
    batch.set(db.collection('examSecrets').doc(ref.id),{pw:e.pw,pk,qj:JSON.stringify(e.qs)});
    batch.set(db.collection('examPapers').doc(pk),{examId:ref.id,qj:JSON.stringify(paperQs)});
    if(e.oldPk&&e.oldPk!==pk){
      // المحاولات الجارية تحتفظ بورقتها: لا نحذف الورقة القديمة إن وُجدت محاولات تستخدمها
      const used=await db.collection('attempts').where('paperKey','==',e.oldPk).limit(1).get();
      if(used.empty)batch.delete(db.collection('examPapers').doc(e.oldPk));
    }
    await batch.commit();
    toast(status==='published'?'حُفظ الامتحان ونُشر':'حُفظت المسودة');location.hash='#/teacher';
  }catch(x){console.error(x);er.textContent='تعذّر الحفظ: '+(x.message||x)}
}

/* ----- النتائج ----- */
let RES=null;
route(/^#\/teacher\/results\/([\w-]+)/,async id=>{
  if(!teacherGate())return;
  app().innerHTML='<p class="muted">جارٍ تحميل النتائج…</p>';
  try{
    const [e,s,a]=await Promise.all([db.collection('exams').doc(id).get(),db.collection('examSecrets').doc(id).get(),db.collection('attempts').where('examId','==',id).get()]);
    const E={id,...e.data()},S={qs:s.exists?pq(s.data()):[]};
    const byId={};S.qs.forEach(q=>byId[q.id]=q);
    const order=S.qs.map(q=>q.id); // ترتيب ورقة المعلم
    const rows=a.docs.map(d=>{const x={id:d.id,...d.data()};const ans=x.answers||{};let ok=0;const wrong=[];
      order.forEach((qid2,j)=>{if(!(qid2 in (x.key||{})))return;const good=ans[qid2]!=null&&ans[qid2]===x.key[qid2];if(good)ok++;else wrong.push(j+1)});
      // أسئلة في المحاولة لم تعد في الورقة
      Object.keys(x.key||{}).forEach(k=>{if(!order.includes(k)&&ans[k]!=null&&ans[k]===x.key[k])ok++});
      const end=toMs(x.startedAt)+x.durationSec*1000;
      let st=x.status==='submitted'?'مسلّم':x.status==='approved'?'معتمد من المعلم':Date.now()>end?'انتهى الوقت · لم يُسلَّم':'جارٍ الآن';
      const used=x.submittedAt?Math.round((toMs(x.submittedAt)-toMs(x.startedAt))/60000):null;
      return {...x,ok,wrong,st,used,end,answered:Object.values(ans).filter(v=>v!=null).length}});
    rows.sort((p,q)=>toMs(q.startedAt)-toMs(p.startedAt));
    RES={E,rows};
    const fl=[...new Set(rows.flatMap(r=>Object.keys(r.fields||{})))];
    const done=rows.filter(r=>r.status!=='active');const avg=done.length?(done.reduce((s,r)=>s+r.ok,0)/done.length).toFixed(1):'—';
    let h=`<div class="page-h"><h1>نتائج: ${esc(E.title)}</h1><a class="btn ghost" href="#/teacher">→ رجوع</a></div>
    <div class="row" style="margin-bottom:16px"><span class="chip">${attCount(rows.length)}</span><span class="chip">المسلّمة: ${done.length}</span><span class="chip">المتوسط ${avg} / ${S.qs.length}</span><span class="sp"></span>
    <button class="btn sm" onclick="exportCsv()">تنزيل CSV</button><a class="btn sm ghost" href="#/teacher/report/${id}">تقرير للطباعة</a><button class="btn sm ghost" onclick="render()">تحديث</button></div>
    <div class="tbl-wrap"><table class="tbl"><tr><th>الاسم</th>${fl.map(f=>`<th>${esc(f)}</th>`).join('')}<th>البدء</th><th>المدة</th><th>العلامة</th><th>الحالة</th><th>أرقام الأخطاء</th><th></th></tr>
    ${rows.map(r=>`<tr class="${r.status==='active'&&Date.now()<r.end?'dim':''}"><td class="r"><b>${esc(r.name)}</b>${r.acct?` <span class="chip">${r.acct}</span>`:''}</td>${fl.map(f=>`<td>${esc((r.fields||{})[f]||'')}</td>`).join('')}
      <td>${fmtT(r.startedAt)}</td><td>${r.used!=null?r.used+' د':'—'}</td><td><b>${r.status==='active'&&Date.now()<r.end?'—':r.ok+' / '+(r.total||order.length)}</b></td><td class="small">${r.st}</td>
      <td class="small r">${r.status==='active'&&Date.now()<r.end?'':r.wrong.join('، ')}</td>
      <td style="white-space:nowrap">${r.status==='active'&&Date.now()>r.end?`<button class="btn sm" onclick="approveAtt('${r.id}')">اعتماد الإجابات المحفوظة (${r.answered})</button> `:''}<button class="btn sm danger" onclick="delAtt('${r.id}',this)">حذف</button></td></tr>`).join('')||`<tr><td colspan="${7+fl.length}">لا توجد محاولات بعد.</td></tr>`}
    </table></div><p class="small muted">أرقام الأخطاء بحسب ترتيب ورقة المعلم. المحاولة «انتهى الوقت · لم يُسلَّم» لم تصل لها عملية تسليم؛ راجع عدد إجاباتها المحفوظة قبل اعتمادها.</p>`;
    app().innerHTML=h;
  }catch(x){console.error(x);app().innerHTML=`<p class="notice">تعذّر تحميل النتائج: ${esc(x.message||x)}</p>`}
});
async function approveAtt(id){const r=RES.rows.find(x=>x.id===id);await db.collection('attempts').doc(id).update({status:'approved',score:r.ok,approvedAt:TS()});toast('اعتُمدت الإجابات المحفوظة');render()}
async function delAtt(id,b){if(!b.dataset.c){b.dataset.c=1;b.textContent='تأكيد الحذف';setTimeout(()=>{if(b.isConnected){delete b.dataset.c;b.textContent='حذف'}},3000);return}
  await db.collection('attempts').doc(id).delete();toast('حُذفت المحاولة');render()}
function exportCsv(){
  const {E,rows}=RES;const fl=[...new Set(rows.flatMap(r=>Object.keys(r.fields||{})))];
  const cell=v=>{v=String(v==null?'':v);if(/^[=+\-@]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
  const head=['الاسم',...fl,'رقم الحساب','وقت البدء (عمّان)','المدة المستغرقة بالدقائق','العلامة','من','الحالة','أرقام الأخطاء'];
  const lines=[head.map(cell).join(',')].concat(rows.map(r=>[r.name,...fl.map(f=>(r.fields||{})[f]||''),r.acct||'',fmtT(r.startedAt),r.used==null?'':r.used,r.status==='active'&&Date.now()<r.end?'':r.ok,r.total,r.st,r.wrong.join(' ')].map(cell).join(',')));
  download((E.title||'نتائج')+'.csv','\ufeff'+lines.join('\r\n'),'text/csv;charset=utf-8');
}
route(/^#\/teacher\/report\/([\w-]+)/,async id=>{
  if(!teacherGate())return;
  if(!RES||RES.E.id!==id){location.hash='#/teacher/results/'+id;return}
  const {E,rows}=RES;const done=rows.filter(r=>r.status!=='active'||Date.now()>r.end);
  app().innerHTML=`<div class="row no-print" style="margin-bottom:16px"><button class="btn primary" onclick="print()">طباعة / حفظ PDF</button><a class="btn ghost" href="#/teacher/results/${id}">→ رجوع</a></div>
  <article class="sheet"><div class="sheet-head"><span class="an-bands" aria-hidden="true"><i></i><i></i><i></i><i></i></span><div class="t"><b>تقرير نتائج: ${esc(E.title)}</b><span>${E.sec?esc(E.sec)+' · ':''}${stuCount(done.length)}</span></div><div class="m">الناصر في اللغة العربية<br>المعلم ${esc(CFG.teacher)}</div></div>
  <div class="sheet-body"><table class="tbl" style="background:#fff;color:#16203a"><tr><th>#</th><th>الاسم</th><th>العلامة</th><th>النسبة</th><th>أرقام الأخطاء</th></tr>
  ${done.sort((a,b)=>b.ok-a.ok).map((r,j)=>`<tr><td>${j+1}</td><td class="r">${esc(r.name)}</td><td>${r.ok} / ${r.total}</td><td>${pct(r.ok,r.total)}</td><td class="r small">${r.wrong.join('، ')}</td></tr>`).join('')}</table></div>
  <div class="sheet-foot"><span>الناصر في اللغة العربية · ${esc(CFG.teacher)}</span><span>${new Date().toLocaleDateString('ar-JO')}</span></div></article>`;
});
route(/^#\/teacher\/print\/([\w-]+)/,async id=>{
  if(!teacherGate())return;
  const [e,s]=await Promise.all([db.collection('exams').doc(id).get(),db.collection('examSecrets').doc(id).get()]);
  if(!e.exists){location.hash='#/teacher';return}const E=e.data(),S={qs:s.exists?pq(s.data()):[]};
  const mode=qs('m')||'none';
  app().innerHTML=`<div class="row no-print" style="margin-bottom:16px"><a class="btn ${mode==='none'?'primary':'ghost'}" href="#/teacher/print/${id}?m=none">ورقة الطالب</a><a class="btn ${mode==='key'?'primary':'ghost'}" href="#/teacher/print/${id}?m=key">مع مفتاح الإجابة</a><a class="btn ${mode==='explain'?'primary':'ghost'}" href="#/teacher/print/${id}?m=explain">الورقة المحلولة</a><span class="sp"></span><button class="btn primary" onclick="print()">طباعة / حفظ PDF</button><a class="btn ghost" href="#/teacher">→ رجوع</a></div>`+
  sheetHtml(E.title,(E.sec?E.sec+' · ':'')+'المدة '+(E.dur/60|0)+' دقيقة',S.qs,mode);
});

/* ----- الطلاب ----- */
let ADM={st:[],pr:{}};
async function loadAdm(){const [s,p]=await Promise.all([db.collection('students').get(),db.collection('progress').get()]);
  ADM.st=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>a.id-b.id);ADM.pr={};p.docs.forEach(d=>ADM.pr[d.id]=d.data())}
route(/^#\/teacher\/students\/?$/,async()=>{
  if(!teacherGate())return;app().innerHTML=tTabs('st')+'<p class="muted">جارٍ تحميل الطلاب…</p>';
  try{await loadAdm();drawStudents()}catch(x){console.error(x);app().innerHTML=tTabs('st')+`<p class="notice">تعذّر التحميل: ${esc(x.message||x)}</p>`}
});
function drawStudents(msg){
  const act=ADM.st.filter(s=>s.active).length;
  let h=tTabs('st')+`<section class="card"><div class="modal-head"><h2>إنشاء حسابات</h2><p>يأخذ كل طالب الرقم التالي (من 101)، وكلمة السرّ هي نفس الرقم.</p></div>
  <div class="form"><div class="field"><label>أسماء الطلاب (اسم في كل سطر)</label><textarea id="names" placeholder="اسم الطالب الأول&#10;اسم الطالب الثاني"></textarea></div>
  <div class="row"><span>أو عدد حسابات بلا أسماء:</span><input id="cnt" type="number" min="1" max="100" style="width:110px"><button class="btn primary" id="mkBtn" onclick="createStudents()">إنشاء</button></div>
  ${msg?`<div class="ok-note">${msg}</div>`:''}</div></section>
  <section class="card"><div class="row" style="margin-bottom:10px"><h2 class="sp" style="font-size:22px">الطلاب</h2><span class="chip">${stuCount(ADM.st.length)} · الفعّال: ${act}</span></div>
  <div class="tbl-wrap"><table class="tbl"><tr><th>المستخدم</th><th>الاسم</th><th>آخر دخول</th><th>أجاب</th><th>صحيح</th><th>النسبة</th><th></th></tr>`;
  for(const s of ADM.st){const t=s.total||{d:0,o:0};
    h+=`<tr class="${s.active?'':'dim'}"><td><b>${s.id}</b></td><td class="r">${esc(s.name||'')}</td><td>${fmtT(s.lastSeen)}</td><td>${t.d}</td><td>${t.o}</td><td>${pct(t.o,t.d)}</td>
    <td style="white-space:nowrap"><a class="btn sm" href="#/teacher/s/${s.id}">التفاصيل</a> <button class="btn sm ghost" onclick="renameSt('${s.id}')">الاسم</button> <button class="btn sm ghost" onclick="toggleSt('${s.id}')">${s.active?'إيقاف':'تفعيل'}</button></td></tr>`}
  if(!ADM.st.length)h+=`<tr><td colspan="7">لا يوجد طلاب بعد.</td></tr>`;
  app().innerHTML=h+'</table></div></section>';
}
async function createStudents(){
  const names=$('names').value.split('\n').map(s=>s.trim()).filter(Boolean);
  let n=names.length||Math.min(100,+$('cnt').value||0);if(!n)return;$('mkBtn').disabled=true;
  const sec=firebase.apps.find(a=>a.name==='sec')||firebase.initializeApp(FB_CFG,'sec');const made=[];
  for(let k=0;k<n;k++){
    const num=await db.runTransaction(async t=>{const r=db.collection('meta').doc('counter');const d=await t.get(r);const v=d.exists?d.data().next:101;t.set(r,{next:v+1});return v});
    try{const c=await sec.auth().createUserWithEmailAndPassword('s'+num+DOM,PWP+num);
      await db.collection('students').doc(String(num)).set({name:names[k]||'',active:true,uid:c.user.uid,created:TS(),lastSeen:null,stats:{},total:{d:0,o:0}});
      await db.collection('progress').doc(String(num)).set({p:{},w:{}});made.push(num);
    }catch(e){if(e.code!=='auth/email-already-in-use'){console.error(e);break}k--}
  }
  await sec.auth().signOut();await loadAdm();
  drawStudents(made.length?`تم إنشاء ${made.length} حساب: ${made[0]}${made.length>1?' إلى '+made[made.length-1]:''} — كلمة السرّ لكل طالب هي رقمه.`:'لم يُنشأ أي حساب.');
}
async function toggleSt(id){const s=ADM.st.find(x=>x.id===id);await db.collection('students').doc(id).update({active:!s.active});s.active=!s.active;drawStudents()}
async function renameSt(id){const s=ADM.st.find(x=>x.id===id);const v=prompt('اسم الطالب '+id,s.name||'');if(v===null)return;await db.collection('students').doc(id).update({name:v.trim()});s.name=v.trim();drawStudents()}
route(/^#\/teacher\/s\/(\d+)/,async id=>{
  if(!teacherGate())return;if(!ADM.st.length)await loadAdm();
  const s=ADM.st.find(x=>x.id===id);if(!s){location.hash='#/teacher/students';return}
  const pr=ADM.pr[id]||{p:{}};
  let at=[];try{at=(await db.collection('attempts').where('acct','==',id).get()).docs.map(d=>d.data())}catch(x){}
  let h=`<div class="page-h"><h1>${esc(s.name||'طالب')} · ${id}</h1><a class="btn ghost" href="#/teacher/students">→ رجوع</a></div>
  <p>آخر دخول: <b>${fmtT(s.lastSeen)}</b> · الحالة: <b>${s.active?'فعّال':'موقوف'}</b></p>
  <section class="card"><h2 style="font-size:22px">التدريب على الدروس</h2><div class="tbl-wrap" style="margin-top:10px"><table class="tbl"><tr><th>الدرس</th><th>عدد الأسئلة</th><th>أجاب</th><th>صحيح</th><th>خطأ</th><th>النسبة</th></tr>`;
  DATA.forEach((L,i)=>{const st=lessonStats(i,(pr.p||{})['l'+i]||{});h+=`<tr><td class="r">${esc(L.l)}</td><td>${L.q.length}</td><td>${st.d}</td><td>${st.ext?'—':st.o}</td><td>${st.ext?'—':st.d-st.o}</td><td>${st.ext?'—':pct(st.o,st.d)}</td></tr>`});
  h+=`</table></div></section>`;
  h+=selfTable(pr.self);
  if(at.length)h+=`<section class="card"><h2 style="font-size:22px">امتحانات المعلم</h2><div class="tbl-wrap" style="margin-top:10px"><table class="tbl"><tr><th>الامتحان</th><th>البدء</th><th>العلامة</th></tr>${at.map(a=>`<tr><td class="r">${esc(a.title)}</td><td>${fmtT(a.startedAt)}</td><td>${a.score!=null?a.score+' / '+a.total:'—'}</td></tr>`).join('')}</table></div></section>`;
  h+=`<div class="row"><button class="btn danger" onclick="resetSt('${id}',this)">تصفير تقدّم الطالب</button></div>`;
  app().innerHTML=h;scrollTo(0,0);
});
async function resetSt(id,b){if(!b.dataset.c){b.dataset.c=1;b.textContent='اضغط مرة أخرى للتأكيد';return}
  await db.collection('progress').doc(id).set({p:{},w:{}});await db.collection('students').doc(id).update({stats:{},total:{d:0,o:0}});ADM.pr[id]={p:{},w:{}};render()}
route(/^#\/teacher\/missed/,async()=>{
  if(!teacherGate())return;app().innerHTML=tTabs('mi')+'<p class="muted">جارٍ التحميل…</p>';
  await loadAdm();let gs=[];try{gs=(await db.collection('guests').get()).docs.map(d=>d.data())}catch(x){}
  const agg={};for(const d of [...Object.values(ADM.pr),...gs]){for(const [k,c] of Object.entries(d.w||{})){const a=agg[k]||(agg[k]={c:0,s:0});a.c+=c;a.s++}}
  const top=Object.entries(agg).sort((a,b)=>b[1].s-a[1].s||b[1].c-a[1].c).slice(0,50);
  let h=tTabs('mi')+`<section class="card"><p class="muted" style="margin-top:0">من تدريب الطلاب والضيوف على أسئلة البنك.</p><div class="tbl-wrap"><table class="tbl"><tr><th>الدرس</th><th>رقم السؤال</th><th>السؤال</th><th>طلاب أخطؤوا</th><th>مرات الخطأ</th></tr>`;
  for(const [k,a] of top){const q=bankQ(k);if(!q)continue;const L=DATA[q.lesson];const t=plain(q);
    const u=UNITS.findIndex(x=>x.s===L.s);h+=`<tr><td class="r">${esc(L.l)}</td><td><a href="#/u/${u}/${q.lesson}/${L.q.indexOf(L.q.find(x=>x.n===q.n))+1}">${q.n}</a></td><td class="r">${esc(t.slice(0,90))}${t.length>90?'…':''}</td><td>${a.s}</td><td>${a.c}</td></tr>`}
  if(!top.length)h+=`<tr><td colspan="5">لا توجد أخطاء مسجّلة بعد.</td></tr>`;
  app().innerHTML=h+'</table></div></section>';
});

/* ----- الضيوف ----- */
function selfTable(self){self=self||[];if(!self.length)return '';
  return `<section class="card"><h2 style="font-size:22px">امتحن نفسك (${self.length})</h2><div class="tbl-wrap" style="margin-top:10px"><table class="tbl"><tr><th>التاريخ</th><th>الدروس</th><th>العلامة</th></tr>${self.map(x=>`<tr><td>${fmtT(x.at)}</td><td class="r">${esc(x.lessons)}</td><td><b>${x.ok} / ${x.total}</b></td></tr>`).join('')}</table></div></section>`}
let GUESTS=[];
route(/^#\/teacher\/guests\/?$/,async()=>{
  if(!teacherGate())return;app().innerHTML=tTabs('gu')+'<p class="muted">جارٍ تحميل الضيوف…</p>';
  try{GUESTS=(await db.collection('guests').get()).docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>toMs(b.lastSeen)-toMs(a.lastSeen));
    const used=GUESTS.filter(g=>(g.total&&g.total.d)||(g.self&&g.self.length));
    let h=tTabs('gu')+`<section class="card"><div class="row" style="margin-bottom:10px"><h2 class="sp" style="font-size:22px">الضيوف</h2><span class="chip">تدرّب منهم: ${used.length}</span></div>
    <p class="muted" style="margin-top:0">كل جهاز يدخل كضيف يظهر هنا باسمه إن كتبه. الضيوف الذين لم يجيبوا عن أي سؤال مخفيّون.</p>
    <div class="tbl-wrap"><table class="tbl"><tr><th>الاسم</th><th>أول دخول</th><th>آخر نشاط</th><th>أجاب</th><th>صحيح</th><th>النسبة</th><th>امتحن نفسه</th><th></th></tr>
    ${used.map(g=>{const t=g.total||{d:0,o:0};return `<tr><td class="r"><b>${esc(g.name||'ضيف بلا اسم')}</b></td><td>${fmtT(g.created)}</td><td>${fmtT(g.lastSeen)}</td><td>${t.d}</td><td>${t.o}</td><td>${pct(t.o,t.d)}</td><td>${(g.self||[]).length}</td><td><a class="btn sm" href="#/teacher/g/${g.id}">التفاصيل</a></td></tr>`}).join('')||'<tr><td colspan="8">لا يوجد ضيوف تدرّبوا بعد.</td></tr>'}</table></div></section>`;
    app().innerHTML=h;
  }catch(x){console.error(x);app().innerHTML=tTabs('gu')+`<p class="notice">تعذّر التحميل: ${esc(x.message||x)}</p>`}
});
route(/^#\/teacher\/g\/([\w-]+)/,async id=>{
  if(!teacherGate())return;
  const d=await db.collection('guests').doc(id).get();if(!d.exists){location.hash='#/teacher/guests';return}const g=d.data();
  let h=`<div class="page-h"><h1>${esc(g.name||'ضيف بلا اسم')}</h1><a class="btn ghost" href="#/teacher/guests">→ رجوع</a></div>
  <p>أول دخول: <b>${fmtT(g.created)}</b> · آخر نشاط: <b>${fmtT(g.lastSeen)}</b></p>
  <section class="card"><h2 style="font-size:22px">التدريب على الدروس</h2><div class="tbl-wrap" style="margin-top:10px"><table class="tbl"><tr><th>الدرس</th><th>عدد الأسئلة</th><th>أجاب</th><th>صحيح</th><th>خطأ</th><th>النسبة</th></tr>`;
  DATA.forEach((L,i)=>{const st=lessonStats(i,(g.p||{})['l'+i]||{});h+=`<tr><td class="r">${esc(L.l)}</td><td>${L.q.length}</td><td>${st.d}</td><td>${st.ext?'—':st.o}</td><td>${st.ext?'—':st.d-st.o}</td><td>${st.ext?'—':pct(st.o,st.d)}</td></tr>`});
  h+=`</table></div></section>`+selfTable(g.self)+`<div class="row"><button class="btn danger" onclick="delGuest('${id}',this)">حذف سجل الضيف</button></div>`;
  app().innerHTML=h;scrollTo(0,0);
});
async function delGuest(id,b){if(!b.dataset.c){b.dataset.c=1;b.textContent='اضغط مرة أخرى للحذف';return}await db.collection('guests').doc(id).delete();toast('حُذف سجل الضيف');location.hash='#/teacher/guests'}
