(() => {
  'use strict';
  const API='/api';
  const $=s=>document.querySelector(s);
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const token=()=>localStorage.getItem('sb_token')||'';
  async function api(path,options={}) {
    const response=await fetch(API+path,{...options,headers:{'Content-Type':'application/json',Authorization:'Bearer '+token(),...(options.headers||{})}});
    const data=await response.json().catch(()=>({}));
    if(!response.ok) throw new Error(data.error||'Request failed. Please try again.');
    return data;
  }
  function toast(message){const node=$('#toast');if(node){node.textContent=message;node.classList.add('show');setTimeout(()=>node.classList.remove('show'),2600)}}
  function setActive(){document.querySelectorAll('#mainNav a').forEach(a=>a.classList.toggle('active',a.dataset.view==='portfolio'))}
  function installNav(){
    const nav=$('#mainNav');if(!nav||nav.querySelector('[data-view="portfolio"]'))return;
    const link=document.createElement('a');link.href='#';link.dataset.view='portfolio';link.textContent='Portfolio Studio';
    link.addEventListener('click',e=>{e.preventDefault();window.showView('portfolio')});
    const profile=nav.querySelector('[data-view="profile"]');nav.insertBefore(link,profile||null);
  }
  const observer=new MutationObserver(installNav);
  function scoreResume(p){
    const fields=[p.summary,p.education,p.experience,(p.skills||[]).join(' '),(p.links||[]).join(' ')];
    const checks=[
      ['Professional summary',!!String(p.summary||'').trim()],
      ['Education details',!!String(p.education||'').trim()],
      ['Experience or project evidence',!!String(p.experience||'').trim()],
      ['At least 5 skills',(p.skills||[]).length>=5],
      ['Portfolio or professional link',(p.links||[]).length>0],
      ['Role keywords',/java|python|sql|react|javascript|communication|problem.solving|testing|api|cloud/i.test(fields.join(' '))]
    ];
    return {score:Math.round(checks.filter(x=>x[1]).length/checks.length*100),checks};
  }
  function downloadResume(p,user){
    const text=['RESUME PROFILE',user?.name||'',user?.email||'','', 'PROFESSIONAL SUMMARY',p.summary||'','', 'EDUCATION',p.education||'','', 'EXPERIENCE & PROJECTS',p.experience||'','', 'SKILLS',(p.skills||[]).join(', '),'','LINKS',(p.links||[]).join('\n')].join('\n');
    const blob=new Blob([text],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download='skillbridge-resume-profile.txt';a.click();URL.revokeObjectURL(url);
  }
  async function render(){
    const app=$('#app');if(!app)return;
    app.innerHTML='<section class="studio-page"><div class="studio-head"><div><span class="eyebrow">YOUR CAREER COMMAND CENTER</span><h1>Portfolio Studio</h1><p>Turn your learning, projects and experience into a placement-ready profile.</p></div><button class="btn btn-primary" id="downloadResume">Export resume profile</button></div><div class="studio-loading">Loading your private workspace...</div></section>';
    try{
      const [projects,resume,user]=await Promise.all([
        api('/student/portfolio'),api('/student/resume-profile'),api('/profile')
      ]);
      const [healthResult,progressResult]=await Promise.allSettled([
        api('/student/portfolio/health'),api('/student/progress-report')
      ]);
      const health=healthResult.status==='fulfilled'?healthResult.value:{};
      const progress=progressResult.status==='fulfilled'?progressResult.value:{};
      const readiness=scoreResume(resume);
      const projectScore=Number(health.averageScore??health.score??health.completeness??0);
      const applications=progress.applications||progress.applicationSummary||{};
      const completedTasks=progress.learning?.completed??progress.learningSummary?.completed??progress.completedTasks??0;
      const totalTasks=progress.learning?.total??progress.learningSummary?.total??progress.totalTasks??0;
      app.innerHTML='<section class="studio-page">'+
        '<div class="studio-head"><div><span class="eyebrow">YOUR CAREER COMMAND CENTER</span><h1>Portfolio Studio</h1><p>Turn your learning, projects and experience into a placement-ready profile.</p></div><button class="btn btn-primary" id="downloadResume">Export resume profile</button></div>'+
        '<div class="studio-metrics"><article><span>Resume checklist</span><strong>'+readiness.score+'%</strong><small>Profile completeness estimate</small><div class="studio-track"><i style="width:'+readiness.score+'%"></i></div></article><article><span>Portfolio projects</span><strong>'+projects.length+'</strong><small>Projects saved to your profile</small></article><article><span>Project health</span><strong>'+esc(projectScore)+'%</strong><small>Completeness assessment</small></article><article><span>Learning progress</span><strong>'+esc(completedTasks)+' / '+esc(totalTasks)+'</strong><small>Tasks completed</small></article></div>'+
        '<div class="studio-columns"><section class="studio-card"><div class="studio-card-title"><div><span class="eyebrow">PROFILE BUILDER</span><h2>Resume profile</h2></div><span class="studio-chip">Private workspace</span></div>'+
        '<form id="resumeStudioForm"><label>Professional summary<textarea name="summary" maxlength="1200" rows="4" placeholder="Write a concise 2-4 line summary about your strengths and career direction...">'+esc(resume.summary)+'</textarea></label><label>Education<textarea name="education" maxlength="1500" rows="3" placeholder="Degree, college, graduation year, CGPA...">'+esc(resume.education)+'</textarea></label><label>Experience and projects<textarea name="experience" maxlength="2500" rows="5" placeholder="Internships, responsibilities, measurable outcomes and project highlights...">'+esc(resume.experience)+'</textarea></label><label>Skills <small>Separate each skill with a comma</small><input name="skills" value="'+esc((resume.skills||[]).join(', '))+'" placeholder="Java, SQL, React, Git"></label><label>Professional links <small>Separate URLs with a comma (GitHub, LinkedIn, portfolio)</small><input name="links" value="'+esc((resume.links||[]).join(', '))+'" placeholder="https://github.com/... , https://linkedin.com/in/..."></label><button class="btn btn-primary">Save resume profile</button></form></section>'+
        '<aside class="studio-card"><span class="eyebrow">SMART CHECKLIST</span><h2>Resume readiness</h2><p class="studio-muted">A transparent checklist to help you strengthen your profile. This is not an ATS guarantee.</p><div class="studio-checks">'+readiness.checks.map(c=>'<div><span class="'+(c[1]?'is-done':'')+'">'+(c[1]?'✓':'•')+'</span>'+esc(c[0])+'</div>').join('')+'</div><div class="studio-note"><b>Next best step</b><p>'+(readiness.score<100?'Complete the missing checklist items, then export an updated profile.':'Your core profile sections are present. Keep your evidence and links current.')+'</p></div><div class="studio-divider"></div><h3>Placement snapshot</h3><p class="studio-muted">Applications submitted: <b>'+esc(applications.total??progress.totalApplications??0)+'</b></p><p class="studio-muted">Your saved work is private to your student account.</p></aside></div>'+
        '<section class="studio-card studio-projects"><div class="studio-card-title"><div><span class="eyebrow">PROOF OF WORK</span><h2>Projects showcase</h2><p class="studio-muted">Add real projects with repository and live demo links.</p></div><button class="btn btn-primary" id="addProject">+ Add project</button></div><div class="studio-project-grid">'+(projects.length?projects.map(p=>'<article class="studio-project"><div class="studio-project-top"><span class="studio-project-icon">⌘</span><button class="studio-delete" data-delete-project="'+p.id+'" aria-label="Delete '+esc(p.title)+'">Remove</button></div><h3>'+esc(p.title)+'</h3><p>'+esc(p.description)+'</p><div class="studio-tags">'+(p.technologies||[]).map(t=>'<span>'+esc(t)+'</span>').join('')+'</div><div class="studio-project-links">'+(p.repository_url?'<a href="'+esc(p.repository_url)+'" target="_blank" rel="noopener noreferrer">Source code ↗</a>':'')+(p.demo_url?'<a href="'+esc(p.demo_url)+'" target="_blank" rel="noopener noreferrer">Live demo ↗</a>':'')+'</div></article>').join(''):'<div class="studio-empty">No projects yet. Add your strongest academic, internship or personal project.</div>')+'</div></section>'+
        '<p class="studio-footnote">Your resume profile and projects are stored in the SkillBridge database and are scoped to your signed-in student account.</p></section>';
      $('#downloadResume').onclick=()=>downloadResume(resume,user);
      $('#resumeStudioForm').onsubmit=async e=>{
        e.preventDefault();const f=Object.fromEntries(new FormData(e.target).entries());
        const body={summary:f.summary,education:f.education,experience:f.experience,skills:f.skills.split(',').map(x=>x.trim()).filter(Boolean),links:f.links.split(',').map(x=>x.trim()).filter(Boolean)};
        try{await api('/student/resume-profile',{method:'PUT',body:JSON.stringify(body)});toast('Resume profile saved successfully.');render()}catch(err){toast(err.message)}
      };
      $('#addProject').onclick=()=>projectDialog();
      document.querySelectorAll('[data-delete-project]').forEach(b=>b.onclick=async()=>{
        if(!confirm('Remove this project from your portfolio?'))return;
        try{await api('/student/portfolio/projects/'+b.dataset.deleteProject,{method:'DELETE'});toast('Project removed.');render()}catch(err){toast(err.message)}
      });
    }catch(error){
      const needsAccount=/log in|student account|token|unauthorized/i.test(error.message);
      app.innerHTML='<section class="studio-page"><div class="studio-head"><div><span class="eyebrow">YOUR CAREER COMMAND CENTER</span><h1>Portfolio Studio</h1></div></div><div class="studio-error">'+esc(error.message)+'<p>'+(needsAccount?'Your session may have expired, or this account is not a student account. Log in with a student account to continue.':'The portfolio workspace could not load. Your saved data has not been deleted; refresh after checking the server.')+'</p><button class="btn btn-primary" id="studioLogin">'+(needsAccount?'Switch account / log in':'Return to Explore')+'</button></div></section>';
      $('#studioLogin')?.addEventListener('click',()=>{
        const login=document.querySelector('#loginOpen');
        if(login){login.click();return;}
        const logout=document.querySelector('#logoutBtn');
        if(logout){logout.click();setTimeout(()=>document.querySelector('#loginOpen')?.click(),0);return;}
        window.showView?.('home');
      });
    }
  }
  function projectDialog(){
    const root=$('#modalRoot');if(!root)return;
    root.innerHTML='<div class="modal-backdrop"><div class="modal studio-project-modal"><button class="modal-close" id="studioClose">×</button><span class="eyebrow">PORTFOLIO BUILDER</span><h2>Add a project</h2><p>Use a clear title, explain the problem you solved and link your work.</p><form id="studioProjectForm"><div class="field"><label>Project title</label><input name="title" maxlength="120" required placeholder="Smart Travel and Safety Companion"></div><div class="field"><label>Description</label><textarea name="description" maxlength="1200" required placeholder="What problem does it solve? What did you build?"></textarea></div><div class="field"><label>Technologies</label><input name="technologies" required placeholder="JavaScript, Node.js, SQLite"></div><div class="field"><label>Repository URL</label><input name="repositoryUrl" type="url" placeholder="https://github.com/username/project"></div><div class="field"><label>Live demo URL</label><input name="demoUrl" type="url" placeholder="https://your-demo.example"></div><div class="form-row"><div class="field"><label>Start date</label><input name="startDate" type="date"></div><div class="field"><label>End date</label><input name="endDate" type="date"></div></div><button class="btn btn-primary wide">Save project</button></form></div></div>';
    $('#studioClose').onclick=()=>root.innerHTML='';
    $('.modal-backdrop').addEventListener('click',e=>{if(e.target.classList.contains('modal-backdrop'))root.innerHTML=''});
    $('#studioProjectForm').onsubmit=async e=>{
      e.preventDefault();const f=Object.fromEntries(new FormData(e.target).entries());
      const body={title:f.title,description:f.description,technologies:f.technologies.split(',').map(x=>x.trim()).filter(Boolean),repositoryUrl:f.repositoryUrl,demoUrl:f.demoUrl,startDate:f.startDate,endDate:f.endDate};
      try{await api('/student/portfolio/projects',{method:'POST',body:JSON.stringify(body)});root.innerHTML='';toast('Project added to your portfolio.');render()}catch(err){toast(err.message)}
    };
  }
  const original=window.showView;
  if(typeof original==='function'){
    window.showView=function(view){if(view==='portfolio'){setActive();render();return}return original(view)};
  }
  installNav();
  observer.observe($('#mainNav')||document.body,{childList:true});
  window.addEventListener('storage',installNav);
})();