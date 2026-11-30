/* PLANORA study planner enhancements */
(()=>{
 const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
 const days=[['sat','شنبه'],['sun','یکشنبه'],['mon','دوشنبه'],['tue','سه‌شنبه'],['wed','چهارشنبه'],['thu','پنجشنبه'],['fri','جمعه']];
 const dayName=k=>(days.find(x=>x[0]===k)||[])[1]||k;
 const baseRender=window.render;
 if(typeof baseRender==='function'){
   window.render=function(){baseRender();enhance()};
 }
 function getData(){return window.data||(()=>{try{return JSON.parse(localStorage.getItem('planora_personal_v2'))||{}}catch{return {}}})();}
 function save(d){localStorage.setItem('planora_personal_v2',JSON.stringify(d));}
 function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
 function todayKey(){let d=new Date().getDay();return ['sun','mon','tue','wed','thu','fri','sat'][d]}
 function enhance(){
   const d=getData(); d.schedule ||= []; d.studyLogs ||= []; d.schedule.forEach(x=>{if(x.done===undefined)x.done=false}); save(d);
   const currentPage=document.querySelector('.nav.active')?.dataset.page;
   if(currentPage==='home'){
     const w=$('.welcome'); if(w&&!$('#weeklyHero')) w.insertAdjacentHTML('afterend',`<div class="weekly-hero" id="weeklyHero"><img src="planora-weekly-study.png" alt="برنامه هفتگی PLANORA"></div>`);
     const root=$('#view'); if(root&&!$('#todaySchedule')){const today=d.schedule.filter(x=>x.day===todayKey()&&!x.done).sort((a,b)=>a.start.localeCompare(b.start));root.insertAdjacentHTML('beforeend',`<div class="card day-card" id="todaySchedule"><div class="section-head"><h3>برنامه مطالعه امروز · ${dayName(todayKey())}</h3><button class="link" data-open-study>مدیریت برنامه درسی ←</button></div>${today.length?today.map(scheduleRow).join(''):'<div class="empty">برای امروز برنامه‌ای ثبت نشده است.</div>'}</div>`)}
   }
   if(currentPage==='study'){
     const card=$('#view .card'); if(card&&!$('#schedulePanel')){
       card.insertAdjacentHTML('beforeend',`<div class="schedule-panel" id="schedulePanel"><div class="section-head"><h3>برنامه هفتگی مطالعه</h3><span class="hint">برنامه‌ها به تفکیک روز و ساعت</span></div><form id="scheduleForm" class="schedule-form">
       <label>عنوان درس یا فعالیت<input name="title" required placeholder="مثلاً فیزیک - حرکت‌شناسی"></label>
       <div class="two"><label>روز مطالعه<select name="day">${days.map(x=>`<option value="${x[0]}">${x[1]}</option>`).join('')}</select></label><label>مبحث<input name="topic" placeholder="مبحث یا فصل (اختیاری)"></label></div>
       <div class="two"><label>ساعت شروع<input type="time" name="start" required></label><label>ساعت پایان<input type="time" name="end" required></label></div>
       <label>توضیحات<textarea name="desc" rows="2" placeholder="توضیحات این جلسه..."></textarea></label><button class="primary">＋ افزودن به برنامه هفتگی</button></form>
       <div class="week-grid">${days.map(([k,n])=>{let items=d.schedule.filter(x=>x.day===k).sort((a,b)=>a.start.localeCompare(b.start));return `<section class="week-day ${k===todayKey()?'is-today':''}"><h4>${n}${k===todayKey()?' · امروز':''}</h4>${items.length?items.map(scheduleRow).join(''):'<p class="hint">بدون برنامه</p>'}</section>`}).join('')}</div></div>`);
     }
   }
   if((currentPage==='tasks'||currentPage==='calendar')&&$('#taskList')&&!$('#taskGroups')){
     const items=d.tasks.filter(t=>!t.done).slice().sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999')||(a.time||'99:99').localeCompare(b.time||'99:99'));
     const groups=new Map();items.forEach(t=>{let k=t.date||'بدون تاریخ';if(!groups.has(k))groups.set(k,[]);groups.get(k).push(t)});
     $('#taskList').outerHTML=`<div id="taskGroups">${[...groups].map(([k,arr])=>`<section class="week-day"><h4>${k==='بدون تاریخ'?k:(k===todayISO()?'امروز · ':'')+new Intl.DateTimeFormat('fa-IR',{dateStyle:'full'}).format(new Date(k+'T12:00:00'))}</h4>${arr.map(t=>`<div class="task clickable" data-task-detail="${t.id}"><button class="tick ${t.done?'checked':''}" data-toggle="${t.id}">${t.done?'✓':''}</button><div class="tasktext"><b>${esc(t.title)}</b><small>${t.time||'بدون ساعت'} · ${esc(t.category||'عمومی')}</small></div><span class="tag ${t.priority}">${({low:'کم',medium:'متوسط',high:'زیاد',urgent:'فوری'})[t.priority]||''}</span><button class="link" data-del-task="${t.id}">حذف</button></div>`).join('')}</section>`).join('')||'<div class="empty">هنوز برنامه‌ای ثبت نشده است.</div>'}</div>`;
   }
   const taskSearch=$('#taskSearch');if(taskSearch&&!taskSearch.dataset.bound){taskSearch.dataset.bound='1';taskSearch.addEventListener('input',()=>{const q=taskSearch.value.toLowerCase();const list=$('#taskGroups');if(list){const filtered=d.tasks.filter(t=>!t.done&&t.title.toLowerCase().includes(q)).sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999'));const groups=new Map();filtered.forEach(t=>{let k=t.date||'بدون تاریخ';if(!groups.has(k))groups.set(k,[]);groups.get(k).push(t)});list.innerHTML=[...groups].map(([k,arr])=>`<section class="week-day"><h4>${k==='بدون تاریخ'?k:k===todayISO()?'امروز · '+k:k}</h4>${arr.map(t=>`<div class="task"><button class="tick" data-toggle="${t.id}"></button><div class="tasktext"><b>${esc(t.title)}</b><small>${t.time||'بدون ساعت'} · ${esc(t.category||'عمومی')}</small></div><span class="tag ${t.priority}">${({low:'کم',medium:'متوسط',high:'زیاد',urgent:'فوری'})[t.priority]||''}</span><button class="link" data-del-task="${t.id}">حذف</button></div>`).join('')}</section>`).join('')||'<div class="empty">موردی پیدا نشد.</div>'}})}
   if(!$('#detailOverlay'))document.body.insertAdjacentHTML('beforeend',`<div class="overlay" id="detailOverlay"><div class="dialog"><div class="dialog-head"><h2 id="detailTitle">جزئیات</h2><button class="x" id="detailClose">×</button></div><div id="detailBody"></div></div></div>`);
 }
 function scheduleRow(x){return `<article class="schedule-item clickable ${x.done?'is-done':''}" data-schedule-detail="${x.id}"><button class="tick ${x.done?'checked':''}" data-schedule-toggle="${x.id}">${x.done?'✓':''}</button><div class="schedule-time">${esc(x.start)} تا ${esc(x.end)}</div><div class="schedule-info"><b>${esc(x.title)}</b><small>${esc(x.topic||'بدون مبحث')}</small></div><div class="schedule-actions">${x.done?'<span class="pill">انجام‌شده</span>':`<button class="small" data-study-start="${x.id}">شروع</button><button class="small" data-study-end="${x.id}">پایان</button>`}<button class="link" data-schedule-delete="${x.id}">×</button></div></article>`}
 function openDetail(title,body){$('#detailTitle').textContent=title;$('#detailBody').innerHTML=body;$('#detailOverlay').classList.add('show')}
 document.addEventListener('click',e=>{
   const d=getData();d.schedule ||= [];d.studyLogs ||= [];
   if(e.target.closest('[data-open-study]')){document.querySelector('[data-page="study"]')?.click();return}
   if(e.target.id==='detailClose'||e.target.id==='detailOverlay'){$('#detailOverlay').classList.remove('show');return}
   const taskToggle=e.target.closest('[data-toggle]');if(taskToggle&&document.querySelector('.nav.active')?.dataset.page==='tasks'){let t=d.tasks.find(a=>a.id==taskToggle.dataset.toggle);if(t){t.done=!t.done;t.completedAt=t.done?new Date().toISOString():null;d.xp=Math.max(0,(d.xp||0)+(t.done?10:-10));save(d);window.render?.()}return}
   const taskDelete=e.target.closest('[data-del-task]');if(taskDelete&&document.querySelector('.nav.active')?.dataset.page==='tasks'){if(confirm('این وظیفه برای همیشه حذف شود؟')){d.tasks=d.tasks.filter(a=>a.id!=taskDelete.dataset.delTask);save(d);window.render?.()}return}
   const scheduleToggle=e.target.closest('[data-schedule-toggle]');if(scheduleToggle){let x=d.schedule.find(a=>a.id==scheduleToggle.dataset.scheduleToggle);if(x){x.done=!x.done;x.completedAt=x.done?new Date().toISOString():null;d.xp=Math.max(0,(d.xp||0)+(x.done?10:-10));save(d);window.render?.()}return}
   const start=e.target.closest('[data-study-start]');if(start){let x=d.schedule.find(a=>a.id==start.dataset.studyStart);if(!x)return;if(d.activeStudy){alert('ابتدا جلسه فعال فعلی را پایان بده.');return}d.activeStudy={id:x.id,title:x.title,startedAt:new Date().toISOString()};save(d);alert('زمان مطالعه شروع شد.');return}
   const end=e.target.closest('[data-study-end]');if(end){if(!d.activeStudy||d.activeStudy.id!=end.dataset.studyEnd){alert('برای این برنامه جلسه فعالی شروع نشده است.');return}let mins=Math.max(1,Math.round((Date.now()-new Date(d.activeStudy.startedAt).getTime())/60000));d.studyLogs.push({...d.activeStudy,endedAt:new Date().toISOString(),minutes:mins,date:new Date().toISOString().slice(0,10)});d.activeStudy=null;save(d);alert(`جلسه ثبت شد: ${mins} دقیقه مطالعه`);if(typeof window.render==='function')window.render();return}
   const del=e.target.closest('[data-schedule-delete]');if(del){if(confirm('این برنامه از برنامه هفتگی حذف شود؟')){d.schedule=d.schedule.filter(x=>x.id!=del.dataset.scheduleDelete);save(d);window.render?.()}return}
   const sr=e.target.closest('[data-schedule-detail]');if(sr&&!e.target.closest('button')){let x=d.schedule.find(a=>a.id==sr.dataset.scheduleDetail);if(x)openDetail(x.title,`<p><b>روز:</b> ${dayName(x.day)}</p><p><b>زمان:</b> ${esc(x.start)} تا ${esc(x.end)}</p><p><b>مبحث:</b> ${esc(x.topic||'—')}</p><p><b>توضیحات:</b><br>${esc(x.desc||'توضیحی ثبت نشده است.').replace(/\n/g,'<br>')}</p>`);return}
   const td=e.target.closest('[data-task-detail]');if(td&&!e.target.closest('button')){let x=d.tasks.find(a=>a.id==td.dataset.taskDetail);if(x)openDetail(x.title,`<p><b>تاریخ:</b> ${esc(x.date||'ثبت نشده')}</p><p><b>ساعت:</b> ${esc(x.time||'ثبت نشده')}</p><p><b>دسته‌بندی:</b> ${esc(x.category||'عمومی')}</p><p><b>توضیحات:</b><br>${esc(x.desc||'توضیحی ثبت نشده است.').replace(/\n/g,'<br>')}</p>`)}
 });
 document.addEventListener('submit',e=>{if(e.target.id!=='scheduleForm')return;e.preventDefault();let f=new FormData(e.target),start=f.get('start'),end=f.get('end');if(end<=start){alert('ساعت پایان باید بعد از ساعت شروع باشد.');return}let d=getData();d.schedule ||= [];d.schedule.push({id:'s'+Date.now(),title:f.get('title'),day:f.get('day'),topic:f.get('topic'),start,end,desc:f.get('desc')});save(d);window.render?.();});
 // Details for notes and other cards, using their visible text as content.
 document.addEventListener('click',e=>{const note=e.target.closest('.note');if(note&&!e.target.closest('button'))openDetail(note.querySelector('b')?.textContent||'یادداشت',`<p>${(note.querySelector('p')?.textContent||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/\n/g,'<br>')}</p>`)});
 if(typeof baseRender==='function'){window.render();}
})();
