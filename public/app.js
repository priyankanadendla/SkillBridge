const API = '/api';
let token = localStorage.getItem('sb_token') || '';
let currentUser = JSON.parse(localStorage.getItem('sb_user') || 'null');
let opportunities = [];
let savedOpportunityIds = new Set();
const $ = s => document.querySelector(s);
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function request(path, options={}) {
  const headers = {'Content-Type':'application/json', ...(options.headers||{})};
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(API+path,{...options,headers});
  const data = await response.json().catch(()=>({}));
  if (!response.ok) throw new Error(data.error || 'Something went wrong.');
  return data;
}
function toast(message) {
  const el=$('#toast'); el.textContent=message; el.classList.add('show');
  clearTimeout(window.toastTimer); window.toastTimer=setTimeout(()=>el.classList.remove('show'),2800);
}
function updateAccount() {
  const area=$('#accountArea');
  if (!currentUser) area.innerHTML='<button class="btn btn-outline" id="loginOpen">Log in</button><button class="btn btn-primary" id="registerOpen">Get started</button>';
  else area.innerHTML=`<span style="align-self:center;font-size:11px;color:#718078">Hi, ${esc(currentUser.name.split(' ')[0])}</span><button class="btn btn-outline" id="logoutBtn">Log out</button>`;
  $('#loginOpen')?.addEventListener('click',()=>authModal('login'));
  $('#registerOpen')?.addEventListener('click',()=>authModal('register'));
  $('#logoutBtn')?.addEventListener('click',logout);
  $('#mainNav').innerHTML = currentUser
    ? `<a href="#" data-view="home" class="active">Explore</a>${currentUser.role==='student'?'<a href="#" data-view="career">Career center</a><a href="#" data-view="saved">Saved</a><a href="#" data-view="applications">My applications</a>':''}<a href="#" data-view="profile">My profile</a>${currentUser.role==='admin'?'<a href="#" data-view="admin">Admin</a>':''}`
    : '<a href="#" data-view="home" class="active">Explore</a>';
  bindNav();
}
function bindNav(){document.querySelectorAll('[data-view]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();showView(a.dataset.view)}))}
function logout(){token='';currentUser=null;savedOpportunityIds=new Set();localStorage.removeItem('sb_token');localStorage.removeItem('sb_user');updateAccount();showView('home');toast('You have logged out.')}
function modal(content, extra=''){ $('#modalRoot').innerHTML=`<div class="modal-backdrop"><div class="modal ${extra}"><button class="modal-close" id="modalClose">×</button>${content}</div></div>`;$('#modalClose').onclick=closeModal;$('.modal-backdrop').addEventListener('click',e=>{if(e.target.classList.contains('modal-backdrop'))closeModal()})}
function closeModal(){$('#modalRoot').innerHTML=''}
function authModal(mode) {
  const register=mode==='register';
  modal(`<h2>${register?'Create your account':'Welcome back'}</h2><p>${register?'Set up your student profile and start exploring.':'Log in to manage your career journey.'}</p>
  <form id="authForm">${register?`<div class="field"><label>Full name</label><input name="name" required placeholder="Your name"></div>`:''}
  <div class="field"><label>Email address</label><input name="email" type="email" required placeholder="you@example.com"></div>
  <div class="field"><label>Password</label><input name="password" type="password" minlength="8" required placeholder="At least 8 characters"></div>
  ${register?`<div class="form-row"><div class="field"><label>Department</label><input name="department" placeholder="Information Technology"></div><div class="field"><label>Graduation year</label><input name="graduationYear" type="number" value="2027"></div></div><div class="field"><label>Skills (comma separated)</label><input name="skills" placeholder="Java, SQL, HTML"></div>`:''}
  <button class="btn btn-primary wide">${register?'Create account':'Log in'}</button></form>
  <div class="switch-copy">${register?'Already have an account?':'New to SkillBridge?'} <button id="switchAuth">${register?'Log in':'Create an account'}</button></div>`);
  $('#switchAuth').onclick=()=>authModal(register?'login':'register');
  $('#authForm').onsubmit=async e=>{e.preventDefault();const body=Object.fromEntries(new FormData(e.target).entries());try{const data=await request(`/auth/${register?'register':'login'}`,{method:'POST',body:JSON.stringify(body)});token=data.token;currentUser=data.user;localStorage.setItem('sb_token',token);localStorage.setItem('sb_user',JSON.stringify(currentUser));if(currentUser.role==='student')await loadSavedOpportunityIds();closeModal();updateAccount();toast(register?'Account created successfully.':'Welcome back!');showView('home')}catch(err){toast(err.message)}};
}
function renderOpportunities(rows) {
  $('#statTotal').textContent=rows.length;
  const grid=$('#opportunityGrid');
  if(!rows.length){grid.innerHTML='<div class="empty">No matching opportunities yet. Try a different search.</div>';return}
  grid.innerHTML=rows.map(o=>`<article class="job-card"><div class="job-top"><span class="company-mark">${esc(o.company.slice(0,1).toUpperCase())}</span><span class="pill">${esc(o.type)}</span></div><h3>${esc(o.title)}</h3><div class="company">${esc(o.company)}</div><div class="job-meta"><span>⌖ ${esc(o.location)}</span><span>◷ ${esc(o.mode)}</span></div><div class="skills">${esc(o.skills||'Skills not specified')}</div><div class="job-footer"><small>Deadline · ${esc(o.deadline)}</small><button class="text-btn" data-detail="${o.id}">View details ↗</button>${currentUser?.role==='student'?`<button class="text-btn" data-save="${o.id}">${savedOpportunityIds.has(Number(o.id))?'Saved ✓':'Save +'}</button>`:''}</div></article>`).join('');
  grid.querySelectorAll('[data-detail]').forEach(b=>b.onclick=()=>showOpportunity(Number(b.dataset.detail)));
  grid.querySelectorAll('[data-save]').forEach(b=>b.onclick=()=>toggleSavedOpportunity(Number(b.dataset.save)));
}
async function loadOpportunities(){try{opportunities=await request('/opportunities');if(currentUser?.role==='student')await loadSavedOpportunityIds();filterOpportunities()}catch(e){$('#opportunityGrid').innerHTML=`<div class="empty">${esc(e.message)}. Please refresh.</div>`}}
async function loadSavedOpportunityIds(){
  if(currentUser?.role!=='student'){savedOpportunityIds=new Set();return}
  const rows=await request('/saved-opportunities');
  savedOpportunityIds=new Set(rows.map(row=>Number(row.id)));
}
async function loadOpportunities(){try{opportunities=await request('/opportunities');if(currentUser?.role==='student')await loadSavedOpportunityIds();filterOpportunities()}catch(e){$('#opportunityGrid').innerHTML=`<div class="empty">${esc(e.message)}. Please refresh.</div>`}}
async function toggleSavedOpportunity(opportunityId){
  if(currentUser?.role!=='student'){toast('Log in with a student account to save opportunities.');return}
  try{
    if(savedOpportunityIds.has(opportunityId)){
      await request(`/saved-opportunities/${opportunityId}`,{method:'DELETE'});
      savedOpportunityIds.delete(opportunityId);
      toast('Opportunity removed from saved list.');
    }else{
      await request(`/saved-opportunities/${opportunityId}`,{method:'POST'});
      savedOpportunityIds.add(opportunityId);
      toast('Opportunity saved.');
    }
    if(document.querySelector('#app .dashboard')&&document.querySelector('#mainNav a.active')?.dataset.view==='saved')showSavedOpportunities();
    else filterOpportunities();
  }catch(error){toast(error.message)}
}
async function showSavedOpportunities(){
  if(currentUser?.role!=='student'){authModal('login');return}
  try{
    const rows=await request('/saved-opportunities');
    dashboard('Saved opportunities','Keep a shortlist of roles you want to revisit.',`<div class="opportunity-grid">${rows.length?rows.map(o=>`<article class="job-card"><div class="job-top"><span class="company-mark">${esc(o.company.slice(0,1).toUpperCase())}</span><span class="pill">${esc(o.type)}</span></div><h3>${esc(o.title)}</h3><div class="company">${esc(o.company)}</div><div class="job-meta"><span>⌖ ${esc(o.location)}</span><span>◷ ${esc(o.mode)}</span></div><div class="skills">${esc(o.skills||'Skills not specified')}</div><div class="job-footer"><small>Deadline · ${esc(o.deadline)}</small><button class="text-btn" data-detail="${o.id}">View details ↗</button><button class="text-btn" data-save="${o.id}">Remove</button></div></article>`).join(''):'<div class="empty">No saved opportunities yet. Explore roles and select Save to build your shortlist.</div>'}</div>`);
    document.querySelectorAll('[data-detail]').forEach(button=>button.onclick=()=>showOpportunity(Number(button.dataset.detail)));
    document.querySelectorAll('[data-save]').forEach(button=>button.onclick=()=>toggleSavedOpportunity(Number(button.dataset.save)));
  }catch(error){toast(error.message)}
}
function filterOpportunities(){const q=($('#searchInput')?.value||'').toLowerCase();const type=$('#typeFilter')?.value||'';renderOpportunities(opportunities.filter(o=>(!type||o.type===type)&&[o.title,o.company,o.skills,o.location].join(' ').toLowerCase().includes(q)))}
async function showOpportunity(id){
  try{const o=await request(`/opportunities/${id}`);modal(`<span class="pill">${esc(o.type)}</span><h2>${esc(o.title)}</h2><p>${esc(o.company)} · ${esc(o.location)} · ${esc(o.mode)}</p><div class="detail-description">${esc(o.description)}</div><div class="panel"><b style="font-size:12px">Skills</b><p class="subtle">${esc(o.skills||'Not specified')}</p><b style="font-size:12px">Compensation</b><p class="subtle">${esc(o.stipend||'Not specified')}</p><b style="font-size:12px">Application deadline</b><p class="subtle">${esc(o.deadline)}</p></div>${currentUser?.role==='student'?`<form id="applyForm"><div class="field"><label>Short note (optional)</label><textarea name="coverNote" placeholder="Tell the team why you're interested…"></textarea></div><button class="btn btn-primary wide">Apply now</button></form>`:!currentUser?'<button class="btn btn-primary wide" id="loginToApply">Log in to apply</button>': '<p class="subtle">Admin accounts cannot apply to opportunities.</p>'}`, 'detail-modal');
    $('#applyForm')?.addEventListener('submit',async e=>{e.preventDefault();try{await request('/applications',{method:'POST',body:JSON.stringify({opportunityId:id,coverNote:new FormData(e.target).get('coverNote')})});closeModal();toast('Application submitted!');showView('applications')}catch(err){toast(err.message)}});
    $('#loginToApply')?.addEventListener('click',()=>authModal('login'));
  }catch(e){toast(e.message)}
}
function dashboard(title,subtitle,body){$('#app').innerHTML=`<section class="dashboard"><span class="eyebrow">SKILLBRIDGE WORKSPACE</span><h1>${title}</h1><p class="subtle">${subtitle}</p>${body}</section>`}
async function showApplications(){
  if(!currentUser){authModal('login');return}
  try{const rows=await request('/applications/mine');dashboard('My applications','Keep track of every opportunity you have applied for.',`<div class="panel table-wrap">${rows.length?`<table><thead><tr><th>Role</th><th>Company</th><th>Type</th><th>Applied on</th><th>Status</th><th>History</th></tr></thead><tbody>${rows.map(r=>`<tr><td><b>${esc(r.title)}</b></td><td>${esc(r.company)}</td><td>${esc(r.type)}</td><td>${esc(r.applied_at)}</td><td><span class="status">${esc(r.status)}</span></td><td><button class="text-btn" data-history="${r.id}">View timeline</button></td></tr>`).join('')}</tbody></table>`:'<div class="empty">No applications yet. Explore opportunities and apply when you find a good fit.</div>'}</div>`);
    document.querySelectorAll('[data-history]').forEach(button=>button.addEventListener('click',()=>showApplicationHistory(Number(button.dataset.history))));
  }catch(e){toast(e.message)}
}
async function showApplicationHistory(applicationId){
  try{
    const history=await request(`/applications/${applicationId}/history`);
    const content=history.length?history.map(event=>`<div class="panel" style="margin:12px 0"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap"><b>${event.previous_status?esc(event.previous_status)+' → ':''}${esc(event.new_status)}</b><small>${esc(event.changed_at)}</small></div><p class="subtle">${esc(event.note||'Status updated')}</p><small>Updated by ${esc(event.changed_by_name||'System')}</small></div>`).join(''):'<div class="empty">No status history is available.</div>';
    modal(`<h2>Application timeline</h2><p>Review each recorded update to this application.</p><div>${content}</div>`,'detail-modal');
  }catch(error){toast(error.message)}
}
async function showProfile(){
  if(!currentUser){authModal('login');return}
  try{const u=await request('/profile');dashboard('My profile','Keep your information and skills up to date.',`<div class="panel" style="max-width:650px"><form id="profileForm"><div class="field"><label>Full name</label><input name="name" required value="${esc(u.name)}"></div><div class="field"><label>Email</label><input value="${esc(u.email)}" disabled></div><div class="form-row"><div class="field"><label>Department</label><input name="department" value="${esc(u.department)}"></div><div class="field"><label>Graduation year</label><input name="graduationYear" type="number" value="${esc(u.graduation_year)}"></div></div><div class="field"><label>Skills (comma separated)</label><textarea name="skills">${esc(u.skills)}</textarea></div><button class="btn btn-primary">Save profile</button></form></div>`);$('#profileForm').onsubmit=async e=>{e.preventDefault();try{const body=Object.fromEntries(new FormData(e.target).entries());const updated=await request('/profile',{method:'PUT',body:JSON.stringify(body)});currentUser={...currentUser,...updated};localStorage.setItem('sb_user',JSON.stringify(currentUser));updateAccount();toast('Profile updated.')}catch(err){toast(err.message)}}}catch(e){toast(e.message)}
}

async function downloadPlacementSummary() {
  try {
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const response = await fetch(API + '/admin/analytics/export', { headers });
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.error || 'Could not export placement summary.');
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'skillbridge-placement-summary.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast('Placement summary downloaded.');
  } catch (error) {
    toast(error.message);
  }
}

async function showAdmin(){
  if(currentUser?.role!=='admin'){authModal('login');return}
  try{const [apps,ops,analytics]=await Promise.all([request('/admin/applications'),request('/opportunities'),request('/admin/analytics')]);dashboard('Admin dashboard','Monitor placement activity, outcomes and student applications.',`

  <div class="stats" style="margin:20px 0"><div><b>${analytics.totalApplications}</b><span>Total applications</span></div><div><b>${analytics.selected}</b><span>Selected students</span></div><div><b>${analytics.selectionRate}%</b><span>Selection rate</span></div><div><b>${analytics.totalOpportunities}</b><span>Opportunities</span></div></div>
  <div class="panel"><h3 style="font:700 16px Manrope">Application status breakdown</h3><div class="table-wrap"><table><thead><tr><th>Status</th><th>Applications</th></tr></thead><tbody>${Object.entries(analytics.statuses).map(([status,count])=>`<tr><td>${esc(status)}</td><td>${count}</td></tr>`).join('')}</tbody></table></div></div>
  <div class="panel"><h3 style="font:700 16px Manrope">Monthly application activity</h3><div class="table-wrap"><table><thead><tr><th>Month</th><th>Applications</th></tr></thead><tbody>${analytics.byMonth.map(row=>`<tr><td>${esc(row.month)}</td><td>${row.applications}</td></tr>`).join('')||'<tr><td colspan="2">No application activity yet.</td></tr>'}</tbody></table></div></div>
  <div class="panel"><h3 style="font:700 16px Manrope">Top opportunities</h3><div class="table-wrap"><table><thead><tr><th>Role</th><th>Company</th><th>Applications</th><th>Selected</th></tr></thead><tbody>${analytics.topOpportunities.map(row=>`<tr><td>${esc(row.title)}</td><td>${esc(row.company)}</td><td>${row.applications}</td><td>${row.selected}</td></tr>`).join('')||'<tr><td colspan="4">No applications yet.</td></tr>'}</tbody></table></div></div>
  <div class="admin-actions"><button class="btn btn-primary" id="addOpportunity">+ Add opportunity</button><button class="btn btn-outline" id="exportAnalytics">Export placement summary CSV</button></div>
  <div class="panel"><h3 style="font:700 16px Manrope">Opportunities (${ops.length})</h3><div class="table-wrap"><table><thead><tr><th>Role</th><th>Company</th><th>Type</th><th>Deadline</th><th>Action</th></tr></thead><tbody>${ops.map(o=>`<tr><td>${esc(o.title)}</td><td>${esc(o.company)}</td><td>${esc(o.type)}</td><td>${esc(o.deadline)}</td><td><button class="text-btn" data-delete="${o.id}">Delete</button></td></tr>`).join('')}</tbody></table></div></div>
  <div class="panel"><h3 style="font:700 16px Manrope">Student applications (${apps.length})</h3><div class="table-wrap">${apps.length?`<table><thead><tr><th>Student</th><th>Opportunity</th><th>Applied</th><th>Status</th></tr></thead><tbody>${apps.map(a=>`<tr><td>${esc(a.student_name)}<br><small>${esc(a.email)}</small></td><td>${esc(a.title)}</td><td>${esc(a.applied_at)}</td><td><select data-status="${a.id}">${['Applied','Under Review','Shortlisted','Rejected','Selected'].map(s=>`<option ${s===a.status?'selected':''}>${s}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table>`:'<div class="empty">No applications received yet.</div>'}</div></div>`);
  $('#addOpportunity').onclick=()=>opportunityForm();
  $('#exportAnalytics').onclick=downloadPlacementSummary;
  document.querySelectorAll('[data-delete]').forEach(b=>b.onclick=async()=>{if(confirm('Delete this opportunity and its applications?'))try{await request(`/opportunities/${b.dataset.delete}`,{method:'DELETE'});toast('Opportunity deleted.');showAdmin()}catch(e){toast(e.message)}});
  document.querySelectorAll('[data-status]').forEach(s=>s.onchange=async()=>{try{await request(`/admin/applications/${s.dataset.status}`,{method:'PATCH',body:JSON.stringify({status:s.value})});toast('Application status updated.')}catch(e){toast(e.message)}});
  }catch(e){toast(e.message)}
}
function opportunityForm(){
  modal(`<h2>Add an opportunity</h2><p>Publish a job or internship for students.</p><form id="opportunityForm">
  <div class="field"><label>Role title</label><input name="title" required></div><div class="field"><label>Company</label><input name="company" required></div>
  <div class="form-row"><div class="field"><label>Type</label><select name="type"><option>Internship</option><option>Job</option></select></div><div class="field"><label>Work mode</label><select name="mode"><option>Hybrid</option><option>Remote</option><option>On-site</option></select></div></div>
  <div class="field"><label>Location</label><input name="location" required></div><div class="field"><label>Description</label><textarea name="description" required></textarea></div>
  <div class="field"><label>Skills</label><input name="skills"></div><div class="form-row"><div class="field"><label>Stipend / salary</label><input name="stipend"></div><div class="field"><label>Deadline</label><input name="deadline" type="date" required></div></div><button class="btn btn-primary wide">Publish opportunity</button></form>`);
  $('#opportunityForm').onsubmit=async e=>{e.preventDefault();try{await request('/opportunities',{method:'POST',body:JSON.stringify(Object.fromEntries(new FormData(e.target).entries()))});closeModal();toast('Opportunity published.');showAdmin()}catch(err){toast(err.message)}};
}

async function showCareerCenter(){
  if(currentUser?.role!=='student'){authModal('login');return}
  try{
    const [data,savedTasks,interviewSessions]=await Promise.all([
      request('/student/career-center'),
      request('/student/learning-tasks'),
      request('/student/interview-practice')
    ]);
    const readiness=data.readiness;
    const actions=readiness.nextActions.map(item=>'<li><b>'+esc(item.label)+'</b><small>'+esc(item.action)+'</small></li>').join('');
    const matches=data.matches.map(item=>'<article class="career-match"><div class="career-match-head"><span class="pill">'+esc(item.recommendation.replaceAll('_',' '))+'</span><b>'+item.score+'%</b></div><h3>'+esc(item.title)+'</h3><p>'+esc(item.company)+'</p><small>Matched: '+item.matchedSkills.map(esc).join(', ')+'</small><small>To learn: '+item.missingSkills.map(esc).join(', ')+'</small></article>').join('');
    const goals=data.goals.map(goal=>'<div class="career-list-row"><div><b>'+esc(goal.title)+'</b><small>'+esc(goal.target_role)+' · '+esc(goal.target_date)+'</small><small>'+goal.taskProgress.completed+'/'+goal.taskProgress.total+' learning tasks completed</small></div><span>'+goal.taskProgress.completionPercent+'%</span></div>').join('');
    const tasks=data.roadmap.tasks.slice(0,8).map(task=>{const added=savedTasks.some(saved=>saved.title===task.title);return '<div class="career-list-row"><div><b>'+esc(task.title)+'</b><small>'+esc(task.skill)+' · '+task.estimatedHours+' hours · '+esc(task.category)+'</small></div>'+(added?'<span class="subtle">Added ✓</span>':'<button class="text-btn" data-add-career-task="'+esc(task.id)+'">Add task</button>')+'</div>'}).join('');
    const savedTaskRows=savedTasks.map(task=>'<div class="career-list-row"><div><b>'+esc(task.title)+'</b><small>'+esc(task.category)+' · '+Number(task.estimated_hours||0)+' hours'+(task.due_date?' · Due '+esc(task.due_date):'')+'</small></div><select data-learning-task-status="'+task.id+'" aria-label="Update task status"><option value="not_started" '+(task.status==='not_started'?'selected':'')+'>Not started</option><option value="in_progress" '+(task.status==='in_progress'?'selected':'')+'>In progress</option><option value="completed" '+(task.status==='completed'?'selected':'')+'>Completed</option></select></div>').join('');
    const review=data.resumeReview;
    const historyRows=interviewSessions.map(session=>{
      const date=new Date(session.practiced_at).toLocaleString();
      const notes=session.notes?'<p class="subtle" style="margin:8px 0 0">Notes: '+esc(session.notes)+'</p>':'';
      return '<article class="career-list-row" style="align-items:flex-start"><div><b>'+esc(session.role)+'</b><small>'+esc(session.topic.charAt(0).toUpperCase()+session.topic.slice(1))+' interview · '+Number(session.duration_minutes)+' min · '+esc(date)+'</small><small>Score: <b>'+Number(session.score).toFixed(1)+'/5</b> · Clarity '+session.clarity+'/5 · Relevance '+session.relevance+'/5 · Structure '+session.structure+'/5 · Confidence '+session.confidence+'/5</small>'+notes+'</div><span class="pill">'+Number(session.score).toFixed(1)+'/5</span></article>';
    }).join('');
    dashboard('Career readiness center','Your next steps for becoming placement-ready.',
      '<div class="career-score-panel"><div><span class="eyebrow">READINESS SCORE</span><strong>'+readiness.score+'%</strong><p>'+esc(readiness.level.replaceAll('_',' '))+'</p></div><div class="career-score-track"><span style="width:'+readiness.score+'%"></span></div></div>'+
      '<div class="career-grid-two"><section class="panel"><h2>Recommended next actions</h2><ul class="career-action-list">'+(actions||'<li>All readiness checks are complete.</li>')+'</ul></section>'+
      '<section class="panel"><h2>Resume checklist</h2><strong>'+review.score+'%</strong><p class="subtle">'+review.recommendations.slice(0,3).map(esc).join(' ')+'</p><small>'+esc(review.disclaimer)+'</small></section></div>'+
      '<section class="panel"><h2>Best-fit opportunities</h2><div class="career-match-grid">'+(matches||'<p class="subtle">No active opportunities available to match.</p>')+'</div></section>'+
      '<section class="panel"><h2>Career goals</h2><form id="careerGoalForm" class="career-form"><input name="title" maxlength="100" required placeholder="Goal title"><input name="targetRole" maxlength="100" required placeholder="Target role"><input name="targetDate" type="date" required><button class="btn btn-primary">Add goal</button></form><div>'+(goals||'<p class="subtle">Add a goal to start tracking your career plan.</p>')+'</div></section>'+
      '<section class="panel"><h2>Suggested learning roadmap</h2><p class="subtle">'+data.roadmap.totalTasks+' tasks · '+data.roadmap.totalEstimatedHours+' hours · about '+data.roadmap.estimatedWeeks+' weeks</p>'+(tasks||'<p class="subtle">No skill gaps were found in the current opportunities.</p>')+'</section>'+
      '<section class="panel"><h2>My learning tasks</h2><p class="subtle">'+savedTasks.length+' saved tasks · update each task as you make progress.</p>'+(savedTaskRows||'<p class="subtle">No tasks added yet. Add one from the suggested roadmap above.</p>')+'</section>'+
      '<section class="panel"><h2>Interview practice</h2><p class="subtle">'+interviewSessions.length+' saved sessions · average '+data.practiceSummary.averageScore+'/5</p><form id="careerPracticeForm" class="career-form"><input name="role" required maxlength="120" placeholder="Role practiced (e.g. Java Developer)"><select name="topic"><option value="general">General</option><option value="technical">Technical</option><option value="behavioral">Behavioral</option></select><input name="durationMinutes" type="number" min="1" max="240" value="30" required aria-label="Duration in minutes"><label>Clarity (1–5)<input name="clarity" type="number" min="1" max="5" value="3" required></label><label>Relevance (1–5)<input name="relevance" type="number" min="1" max="5" value="3" required></label><label>Structure (1–5)<input name="structure" type="number" min="1" max="5" value="3" required></label><label>Confidence (1–5)<input name="confidence" type="number" min="1" max="5" value="3" required></label><textarea name="notes" maxlength="1000" placeholder="Practice notes: questions covered, feedback, strengths and areas to improve (optional)"></textarea><button class="btn btn-primary">Save practice</button></form></section>'+
      '<section class="panel"><h2>Interview history</h2><p class="subtle">Your latest saved interview practice sessions. Only you can see these records.</p>'+(historyRows||'<p class="empty">No interview sessions saved yet. Complete a practice session above and select Save practice to see it here.</p>')+'</section>');
    $('#careerGoalForm').onsubmit=async event=>{
      event.preventDefault();
      try{
        await request('/student/career-goals',{method:'POST',body:JSON.stringify(Object.fromEntries(new FormData(event.target).entries()))});
        toast('Career goal saved.');
        showCareerCenter();
      }catch(error){toast(error.message)}
    };
    $('#careerPracticeForm').onsubmit=async event=>{
      event.preventDefault();
      try{
        const body=Object.fromEntries(new FormData(event.target).entries());
        ['durationMinutes','clarity','relevance','structure','confidence'].forEach(key=>body[key]=Number(body[key]));
        await request('/student/interview-practice',{method:'POST',body:JSON.stringify(body)});
        toast('Interview practice saved to your history.');
        showCareerCenter();
      }catch(error){toast(error.message)}
    };
    document.querySelectorAll('[data-add-career-task]').forEach(button=>{
      button.onclick=async()=>{
        const task=data.roadmap.tasks.find(item=>item.id===button.dataset.addCareerTask);
        if(!task)return;
        try{
          await request('/student/learning-tasks',{method:'POST',body:JSON.stringify({title:task.title,category:task.category,estimatedHours:task.estimatedHours})});
          toast('Learning task added.');
          showCareerCenter();
        }catch(error){toast(error.message)}
      };
    });
    document.querySelectorAll('[data-learning-task-status]').forEach(select=>{
      select.onchange=async()=>{
        try{
          await request('/student/learning-tasks/'+select.dataset.learningTaskStatus,{method:'PATCH',body:JSON.stringify({status:select.value})});
          toast('Learning task status updated.');
          showCareerCenter();
        }catch(error){toast(error.message)}
      };
    });
  }catch(error){toast(error.message)}
}
function showView(view){document.querySelectorAll('#mainNav a').forEach(a=>a.classList.toggle('active',a.dataset.view===view));if(view==='home'){$('#app').innerHTML=document.querySelector('#homeTemplate')?.innerHTML||homeMarkup;$('#searchInput').addEventListener('input',filterOpportunities);$('#typeFilter').addEventListener('change',filterOpportunities);renderOpportunities(opportunities)}else if(view==='career')showCareerCenter();else if(view==='saved')showSavedOpportunities();else if(view==='applications')showApplications();else if(view==='profile')showProfile();else if(view==='admin')showAdmin()}
const homeMarkup = `<section class="hero"><div class="hero-copy"><span class="eyebrow"><span class="dot"></span> YOUR NEXT CHAPTER STARTS HERE</span><h1>Build your future.<br><span>One opportunity</span> at a time.</h1><p>Discover internships and early-career roles, showcase your skills, and keep every application moving forward.</p><a href="#opportunities" class="btn btn-primary hero-btn">Explore opportunities <span>↗</span></a><div class="trust-row"><div class="avatars"><i>P</i><i>A</i><i>R</i><i>+</i></div><span>Made for students ready to grow</span></div></div><div class="hero-art"><div class="orbit orbit-one"></div><div class="orbit orbit-two"></div><div class="float-card card-top"><span class="mini-icon">✦</span><div><b>New opportunity</b><small>Frontend Intern · Remote</small></div><span class="new-tag">NEW</span></div><div class="profile-visual"><div class="profile-head"></div><div class="profile-body"></div><div class="spark spark-one">✦</div><div class="spark spark-two">✧</div></div><div class="float-card card-bottom"><span class="check-icon">✓</span><div><b>Application sent</b><small>Your next step is closer</small></div></div></div></section><section class="stats"><div><b id="statTotal">—</b><span>Open opportunities</span></div><div><b>01</b><span>One place to get started</span></div><div><b>24/7</b><span>Your career dashboard</span></div></section><section class="section" id="opportunities"><div class="section-heading"><div><span class="eyebrow">FIND YOUR FIT</span><h2>Explore opportunities</h2><p>Roles that help turn what you know into what you can do.</p></div><div class="filters"><input id="searchInput" type="search" placeholder="Search role, company, skill…"><select id="typeFilter"><option value="">All opportunities</option><option>Job</option><option>Internship</option></select></div></div><div id="opportunityGrid" class="opportunity-grid"></div></section><footer><a class="brand" href="#"><span class="brand-mark">S</span> skillbridge</a><span>Find your path. Make your move.</span><span>© 2026 SkillBridge</span></footer>`;
async function init(){
  try{const health=await fetch(API+'/health');if(!health.ok)throw new Error();}catch{$('#opportunityGrid').innerHTML='<div class="empty">Backend is not running. Start the server with <b>npm start</b>.</div>';return}
  updateAccount();$('#searchInput').addEventListener('input',filterOpportunities);$('#typeFilter').addEventListener('change',filterOpportunities);await loadOpportunities();
}
bindNav();init();
