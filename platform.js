/* Coding Street — platform.js (loads AFTER script.js) */
const LINKS={YouTube:'https://www.youtube.com/channel/UCWlosbAe3qPHesPX3BIVWnA',Phone:'tel:+201096881612',WhatsApp:'https://chat.whatsapp.com/KZvKL7Nrd1fH83uwuiscvf',Facebook:'https://web.facebook.com/profile.php?id=61572976721667'};
const FIELDS=[
['AI & Data Analysis','الذكاء الاصطناعي وتحليل البيانات','🤖','Machine learning, Python and data analysis.',200],
['Cybersecurity','الأمن السيبراني','🛡️','Protect systems, networks and data.',280],
['Web Development','تطوير الويب','🌐','HTML, CSS, JavaScript and modern websites.',185],
['Embedded Systems','الأنظمة المدمجة','🔌','Microcontrollers, sensors and electronics.',30],
['Digital Art','الفن الرقمي','🎨','Digital drawing, UI design and creative tools.',320]];

const SEED=[
['c-cs','Computer Science','Programming Basics','Beginner','How computers work, binary, algorithms and the big ideas behind programming.','💻',200,'How computers work,Binary and data,Algorithms,Programs and languages,The internet and the web'],
['c-html','HTML Course','Web Development','Beginner','Build the structure of web pages: text, links, images, forms and tables.','🌐',185,'Intro to HTML,Headings and text,Links and images,Lists and tables,Forms'],
['c-css','CSS Course','Web Development','Beginner','Style and lay out pages with colors, Flexbox, Grid and responsive design.','🎨',170,'Intro to CSS,Colors and fonts,Box model,Flexbox,Grid and responsive design'],
['c-js','JavaScript Course','Web Development','Intermediate','Make websites interactive: variables, functions, the DOM and events.','⚡',48,'Variables and types,Conditions and loops,Functions,The DOM,Events and projects'],
['c-py','Python Course','AI & Data Analysis','Beginner','Learn Python from zero: syntax, data structures, files and small projects.','🐍',210,'Hello Python,Variables and input,Conditions and loops,Lists and dictionaries,Functions and files'],
['c-sql','SQL Course','AI & Data Analysis','Beginner','Query and manage databases with SELECT, JOIN, GROUP BY and more.','🗄️',230,'What is a database,SELECT and WHERE,JOIN,GROUP BY,Create and update data'],
['c-ps','Problem Solving','Programming Basics','Intermediate','Think like a programmer: break problems down and practice step by step.','🧩',150,'Understanding a problem,Breaking it down,Patterns and loops,Debugging,Practice problems'],
['c-dsa','Data Structures & Algorithms','Programming Basics','Advanced','Arrays, stacks, queues, trees, searching, sorting and complexity.','🌳',120,'Big-O basics,Arrays and strings,Stacks and queues,Trees,Sorting and searching'],
['c-git','Git & GitHub','Programming Basics','Beginner','Track your code and collaborate with commits, branches and pull requests.','🔀',15,'What is Git,Commits,Branches and merging,GitHub,Pull requests']];

const art=(ic,h)=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 225"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h},70%,16%)"/><stop offset="1" stop-color="hsl(${h},80%,36%)"/></linearGradient></defs><rect width="400" height="225" fill="url(#g)"/><g fill="none" stroke="#1ef5e6" stroke-opacity=".3"><circle cx="340" cy="40" r="60"/><circle cx="60" cy="190" r="40"/></g><text x="200" y="135" font-size="80" text-anchor="middle">${ic}</text></svg>`);
const cimg=c=>c.img||art(c.ic||'📘',c.h||200);
const fn=f=>lang=='ar'?f[1]:f[0];
const FL=()=>lang=='ar'?'المجالات':'Fields';
const ytid=u=>{const m=String(u).match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/);return m&&m[1]};
const small=f=>new Promise(res=>{const r=new FileReader();r.onload=()=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=480;c.height=270;const x=c.getContext('2d'),s=Math.max(480/i.width,270/i.height),w=i.width*s,h=i.height*s;x.drawImage(i,(480-w)/2,(270-h)/2,w,h);res(c.toDataURL('image/jpeg',.75))};i.onerror=()=>res('');i.src=r.result};r.readAsDataURL(f)});

document.head.appendChild(Object.assign(document.createElement('style'),{textContent:'.cv img,.cimg{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:12px;margin-bottom:10px}.cimg{max-height:320px}iframe.yt{height:auto;aspect-ratio:16/9}'}));

function seedC(){db.gone=db.gone||[];SEED.forEach(([id,t,cat,lv,d,ic,h,ls])=>{if(!db.gone.includes(id)&&!db.courses.some(c=>c.id==id))db.courses.push({id,t,cat,lv,d,ic,h,ls:ls.split(','),v:[],f:[]})});sv()}

const fg=()=>`<div class="grid">${FIELDS.map((f,i)=>`<div class="card cv"><img src="${art(f[2],f[4])}" alt=""><h3>${fn(f)}</h3><p class="mu">${f[3]}</p><div class="row"><a class="btn" href="#" onclick="go('field/${i}');return false">${t('courses')}</a></div></div>`).join('')}</div>`;

cc=function(c){const u=me(),en=u&&(db.enr[u.email]||[]).includes(c.id),p=pct(c);
 return `<div class="card cv"><img src="${cimg(c)}" alt=""><span class="tag">${esc(c.cat)}</span><span class="tag">${esc(c.lv)}</span><h3>${esc(c.t)}</h3><p class="mu">${esc(c.d)}</p>${en?`<div class="bar"><i style="width:${p}%"></i></div><span class="mu">${p}%</span>`:''}<div class="row"><a class="btn" href="#" onclick="go('course/${c.id}');return false">${en?t('cont'):t('enroll')}</a></div></div>`};

const _n=nav;
nav=function(){_n();const n=hd.querySelector('nav');if(n)n.children[0].insertAdjacentHTML('afterend',`<a href="#" onclick="go('fields');return false" class="${route.split('/')[0].startsWith('field')?'on':''}">${FL()}</a>`)};

const vh=v=>`<div class="card" style="margin-bottom:10px"><b>${esc(v.t)}</b>${v.yt?`<iframe class="yt" src="https://www.youtube-nocookie.com/embed/${v.yt}?rel=0&modestbranding=1" title="${esc(v.t)}" allow="encrypted-media;picture-in-picture" allowfullscreen></iframe>`:v.url?`<video controls controlsList="nodownload" style="width:100%;margin-top:8px;border-radius:10px" src="${v.url}"></video>`:`<p class="mu">Re-upload to play (this session only).</p>`}</div>`;

const adm=()=>{const o=db.courses.map(c=>`<option value="${c.id}">${esc(c.t)}</option>`).join('');
 return `<h2>${t('admin')}</h2>
<div class="card"><h3>New course</h3><div class="row"><input id="nt" placeholder="Course title (English)"><select id="nc">${FIELDS.map(f=>`<option>${f[0]}</option>`).join('')}<option>Programming Basics</option></select><select id="nl"><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></div><input id="nd" placeholder="Description"><div class="row"><input id="ns" placeholder="Lessons, comma separated"></div><div class="row"><input id="ni" type="file" accept="image/*"><button class="btn" onclick="addC()">+ Add</button></div></div>
<div class="card" style="margin-top:14px"><h3>YouTube video</h3><div class="row"><select id="yc">${o}</select><input id="yt" placeholder="Video title"></div><div class="row"><input id="yu" placeholder="https://youtube.com/watch?v=..."><button class="btn" onclick="addY()">Add</button></div></div>
<div class="card" style="margin-top:14px"><h3>Upload file</h3><div class="row"><select id="uc">${o}</select><input id="ut" placeholder="Title"></div><div class="row"><input id="uf" type="file" accept="video/*,.pdf,.zip,.txt,.html,.css,.js,.py"><button class="btn" onclick="upl()">Upload</button></div><p class="mu">Uploads stay in this browser session. A real server is needed to store them permanently.</p></div>
<div class="card" style="margin-top:14px"><h3>${t('courses')}</h3>${db.courses.map(c=>`<div class="lesson"><span style="flex:1">${esc(c.t)}</span><button class="btn ghost" onclick="delC('${c.id}')">Delete</button></div>`).join('')}</div>`};

addC=async function(){if(!nt.value.trim())return;const f=ni.files[0],img=f?await small(f):'',ls=ns.value.split(',').map(s=>s.trim()).filter(Boolean);
 db.courses.push({id:'c'+Date.now(),t:nt.value.trim(),cat:nc.value,lv:nl.value,d:nd.value.trim(),ls:ls.length?ls:['Lesson 1'],v:[],f:[],img,ic:'📘',h:200});sv();toast('Course added');render()};
function addY(){const id=ytid(yu.value);if(!id)return toast('Invalid YouTube link');const c=db.courses.find(x=>x.id==yc.value);if(!c)return;c.v.push({t:yt.value.trim()||'Lesson video',yt:id});sv();toast('Video added');render()}
function delC(id){if(!confirm('Delete this course?'))return;(db.gone=db.gone||[]).push(id);db.courses=db.courses.filter(c=>c.id!=id);sv();render()}

const _r=render;
render=function(){const [r,id]=route.split('/'),u=me();
 if(r=='fields'){nav();app.innerHTML=`<h2>${FL()}</h2>${fg()}`;return}
 if(r=='field'){nav();const f=FIELDS[id];if(!f){app.innerHTML=t('none');return}
  app.innerHTML=`<img class="cimg" src="${art(f[2],f[4])}" alt=""><h2>${fn(f)}</h2><p class="mu">${f[3]}</p><div class="grid">${db.courses.filter(c=>c.cat==f[0]).map(cc).join('')||`<p class="mu">${t('nc')}</p>`}</div>`;return}
 if(r=='course'){nav();const c=db.courses.find(x=>x.id==id);if(!c){app.innerHTML=t('none');return}
  const en=u&&(db.enr[u.email]||[]).includes(c.id),p=u?(db.prog[u.email]||{})[c.id]||[]:[];
  app.innerHTML=`<img class="cimg" src="${cimg(c)}" alt=""><h2>${esc(c.t)}</h2><p class="mu">${esc(c.d)}</p>${en?`<div class="bar"><i style="width:${pct(c)}%"></i></div>`:`<button class="btn" onclick="enroll('${c.id}')">${t('enroll')}</button>`}
  <h2>${t('lessons')}</h2><div class="card">${c.ls.map((l,i)=>`<label class="lesson"><input type="checkbox" ${p.includes(i)?'checked':''} onchange="mark('${c.id}',${i})"> ${esc(l)}</label>`).join('')}</div>
  <h2>${t('vids')}</h2>${c.v.map(vh).join('')||`<p class="mu">${t('none')}</p>`}
  <h2>${t('files')}</h2>${c.f.map(f=>`<div class="card" style="margin-bottom:10px">📄 ${f.url?`<a href="${f.url}" download="${esc(f.t)}" style="color:var(--ac)">${esc(f.t)}</a>`:esc(f.t)}</div>`).join('')||`<p class="mu">${t('none')}</p>`}`;return}
 if(r=='admin'&&u&&u.role=='admin'){nav();app.innerHTML=adm();return}
 _r();
 if(r=='home')app.insertAdjacentHTML('beforeend',`<h2>${FL()}</h2>${fg()}`);
 if(r=='community'){const lk=Object.entries(LINKS).filter(e=>e[1]);if(lk.length)app.insertAdjacentHTML('afterbegin',`<div class="row">${lk.map(([n,h])=>`<a class="btn ghost" target="_blank" rel="noopener" href="${esc(h)}">${n}</a>`).join('')}</div>`)}
};

seedC();render();
