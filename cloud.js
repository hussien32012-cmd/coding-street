/* Coding Street — cloud.js (loads AFTER platform.js) — Supabase backend */
(function(){
const SB_URL='https://iuqocroanttqxxqofmtk.supabase.co',SB_KEY='sb_publishable_CjREoab1w0jjZ835cbTY_A_QuC66FdU';
const s=document.createElement('script');
s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.57.4/dist/umd/supabase.min.js';
s.onload=init;document.head.appendChild(s);

async function init(){
 const sb=supabase.createClient(SB_URL,SB_KEY);
  window.csdb=sb;
 const sess=async()=>(await sb.auth.getSession()).data.session;
 const row=c=>({id:c.id,title:c.t,cat:c.cat,lv:c.lv,descr:c.d,ls:c.ls,v:c.v||[],f:(c.f||[]).map(x=>({t:x.t})),img:c.img||null,ic:c.ic||'📘',h:c.h||200});
 const seedRow=([id,t,cat,lv,d,ic,h,ls])=>row({id,t,cat,lv,d,ic,h,ls:ls.split(',')});

 async function loadC(){const {data,error}=await sb.from('courses').select('*').order('created_at');
  if(!error&&data&&data.length)db.courses=data.map(r=>({id:r.id,t:r.title,cat:r.cat,lv:r.lv,d:r.descr,ls:r.ls||[],v:r.v||[],f:r.f||[],img:r.img||'',ic:r.ic,h:r.h}))}
 async function ensureDB(){const {count}=await sb.from('courses').select('id',{count:'exact',head:true});if(!count)await sb.from('courses').upsert(SEED.map(seedRow))}
 async function sync(){const s=await sess();
  if(!s){db.session=null;db.users=[];return}
  const em=s.user.email.toLowerCase();
  const {data:pf}=await sb.from('profiles').select('name,role').eq('id',s.user.id).maybeSingle();
  db.users=[{name:(pf&&pf.name)||em,email:em,pw:'',role:(pf&&pf.role)||'student'}];db.session=em;
  const {data:pr}=await sb.from('progress').select('course_id,lessons').eq('user_id',s.user.id);
  db.enr[em]=(pr||[]).map(x=>x.course_id);db.prog[em]={};(pr||[]).forEach(x=>db.prog[em][x.course_id]=x.lessons||[])}
 async function saveProg(id){const s=await sess();if(!s)return;const em=s.user.email.toLowerCase();
  await sb.from('progress').upsert({user_id:s.user.id,course_id:id,lessons:(db.prog[em]||{})[id]||[]})}

 sub=async function(R){const e=ae.value.trim().toLowerCase(),p=ap.value;
  if(!e||p.length<6){ar.textContent='Valid email and a password of 6+ characters required.';return}
  const r=R?await sb.auth.signUp({email:e,password:p,options:{data:{name:(an.value||'').trim()||e}}}):await sb.auth.signInWithPassword({email:e,password:p});
  if(r.error){ar.textContent=r.error.message;return}
  if(!r.data.session){ar.textContent='Check your email to confirm your account, then log in.';return}
  mo.innerHTML='';await sync();render();toast('Welcome!')};
 out=async function(){await sb.auth.signOut();db.session=null;db.users=[];sv();render()};
 const _mark=mark,_enroll=enroll;
 mark=function(id,i){_mark(id,i);if(me())saveProg(id)};
 enroll=function(id){if(!me())return auth('login');_enroll(id);saveProg(id)};
 upName=async function(){const u=me(),v=pn.value.trim();if(!v)return;const s=await sess();
  const r=await sb.from('profiles').update({name:v}).eq('id',s.user.id);if(r.error)return toast('Error');u.name=v;toast('Saved');render()};
 upPw=async function(){if(p2.value.length<6)return toast('New password: 6+ characters');
  const r=await sb.auth.updateUser({password:p2.value});toast(r.error?r.error.message:'Password updated')};
 delAcc=function(){toast('Contact the owner to delete your account')};

 addC=async function(){if(!nt.value.trim())return;await ensureDB();
  const f=ni.files[0],img=f?await small(f):'',ls=ns.value.split(',').map(x=>x.trim()).filter(Boolean);
  const r=await sb.from('courses').insert(row({id:'c'+Date.now(),t:nt.value.trim(),cat:nc.value,lv:nl.value,d:nd.value.trim(),ls:ls.length?ls:['Lesson 1'],v:[],f:[],img}));
  if(r.error)return toast(r.error.message);await loadC();toast('Course added');render()};
 addY=async function(){const id=ytid(yu.value);if(!id)return toast('Invalid YouTube link');await ensureDB();await loadC();
  const c=db.courses.find(x=>x.id==yc.value);if(!c)return;c.v=[...c.v,{t:yt.value.trim()||'Lesson video',yt:id}];
  const r=await sb.from('courses').upsert(row(c));if(r.error)return toast(r.error.message);toast('Video added');render()};
 delC=async function(id){if(!confirm('Delete this course?'))return;await ensureDB();
  const r=await sb.from('courses').delete().eq('id',id);if(r.error)return toast(r.error.message);await loadC();render()};

 db.session=null;db.users=[];
 await sync();await loadC();render();
}})();
