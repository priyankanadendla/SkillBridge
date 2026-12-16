require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');
const db = require('./db');
const { securityHeaders, getAllowedOrigins, createRateLimiter } = require('./middleware/security');
const { parsePagination, paginate } = require('./utils/pagination');

const app = express();
const PORT = process.env.PORT || 4100;
if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET must be configured before starting SkillBridge in production.');
}
const SECRET = process.env.JWT_SECRET || 'local-only-change-this-secret-before-deployment';
const allowedOrigins = getAllowedOrigins();
const authLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 10 });
app.disable('x-powered-by');
app.use(securityHeaders);
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(null, false);
  },
  credentials: true
}));
app.use(express.json({ limit: '100kb' }));
app.use(express.static(path.join(__dirname, '..', 'public')));

function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  try {
    if (!token) throw new Error('Missing token');
    req.user = jwt.verify(token, SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Please log in to continue.' });
  }
}
function adminOnly(req, res, next) {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin access required.' });
  next();
}
function cleanOpportunity(body) {
  const fields = ['title','company','type','location','mode','description','skills','stipend','deadline'];
  const out = {};
  for (const key of fields) out[key] = String(body[key] ?? '').trim();
  if (!out.title || !out.company || !out.location || !out.description || !out.deadline) {
    throw new Error('Please fill all required opportunity fields.');
  }
  if (!['Job','Internship'].includes(out.type)) throw new Error('Type must be Job or Internship.');
  if (!['On-site','Hybrid','Remote'].includes(out.mode)) throw new Error('Choose a valid work mode.');
  return out;
}

function seed() {
  const count = db.prepare('SELECT COUNT(*) AS n FROM users').get().n;
  if (count === 0) {
    const hash = bcrypt.hashSync('Admin@123', 10);
    db.prepare(`INSERT INTO users(name,email,password_hash,role,department,graduation_year,skills)
      VALUES(?,?,?,?,?,?,?)`).run('SkillBridge Admin','admin@skillbridge.local',hash,'admin','Administration',2027,'Management');
  }
  const oppCount = db.prepare('SELECT COUNT(*) AS n FROM opportunities').get().n;
  if (oppCount === 0) {
    const admin = db.prepare("SELECT id FROM users WHERE role='admin' LIMIT 1").get();
    const insert = db.prepare(`INSERT INTO opportunities
      (title,company,type,location,mode,description,skills,stipend,deadline,created_by)
      VALUES (@title,@company,@type,@location,@mode,@description,@skills,@stipend,@deadline,@created_by)`);
    const samples = [
      {title:'Junior Java Developer',company:'NexaSoft',type:'Job',location:'Bengaluru, India',mode:'Hybrid',description:'Work with the engineering team to build and maintain Java services. Good fundamentals and willingness to learn are important.',skills:'Java, OOP, SQL, Git',stipend:'4.5–6 LPA',deadline:'2027-03-31',created_by:admin.id},
      {title:'Frontend Developer Intern',company:'PixelWorks',type:'Internship',location:'Remote',mode:'Remote',description:'Build accessible responsive interfaces, integrate REST APIs, and collaborate with designers and developers.',skills:'HTML, CSS, JavaScript, React',stipend:'₹15,000 / month',deadline:'2027-02-28',created_by:admin.id},
      {title:'Data Analytics Intern',company:'InsightLoop',type:'Internship',location:'Hyderabad, India',mode:'Hybrid',description:'Assist with data cleaning, dashboards, and business reporting using practical analytics tools.',skills:'Python, SQL, Power BI',stipend:'₹12,000 / month',deadline:'2027-03-15',created_by:admin.id}
    ];
    const tx = db.transaction(rows => rows.forEach(row => insert.run(row)));
    tx(samples);
  }
}
seed();

app.get('/api/health', (req,res) => res.json({status:'ok', database:'connected', app:'SkillBridge'}));

app.post('/api/auth/register', authLimiter, (req,res) => {
  try {
    const {name,email,password,department='',graduationYear=2027,skills=''} = req.body;
    if (!name || !email || !password) return res.status(400).json({error:'Name, email and password are required.'});
    if (String(password).length < 8) return res.status(400).json({error:'Password must be at least 8 characters.'});
    const normalizedEmail = String(email).trim().toLowerCase();
    const hash = bcrypt.hashSync(String(password),10);
    const info = db.prepare(`INSERT INTO users(name,email,password_hash,department,graduation_year,skills)
      VALUES(?,?,?,?,?,?)`).run(String(name).trim(),normalizedEmail,hash,String(department),Number(graduationYear)||2027,String(skills));
    const user = db.prepare('SELECT id,name,email,role,department,graduation_year,skills FROM users WHERE id=?').get(info.lastInsertRowid);
    const token = jwt.sign({id:user.id,name:user.name,email:user.email,role:user.role},SECRET,{expiresIn:'7d'});
    res.status(201).json({token,user});
  } catch (e) {
    res.status(e.code === 'SQLITE_CONSTRAINT_UNIQUE' ? 409 : 400).json({error:e.code === 'SQLITE_CONSTRAINT_UNIQUE' ? 'An account with this email already exists.' : e.message});
  }
});

app.post('/api/auth/login', authLimiter, (req,res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const user = db.prepare('SELECT * FROM users WHERE email=?').get(email);
  if (!user || !bcrypt.compareSync(String(req.body.password || ''),user.password_hash)) return res.status(401).json({error:'Invalid email or password.'});
  const safeUser = {id:user.id,name:user.name,email:user.email,role:user.role,department:user.department,graduation_year:user.graduation_year,skills:user.skills};
  const token = jwt.sign({id:user.id,name:user.name,email:user.email,role:user.role},SECRET,{expiresIn:'7d'});
  res.json({token,user:safeUser});
});

app.get('/api/opportunities', (req,res) => {
  const q = `%${String(req.query.q || '').trim()}%`;
  const type = String(req.query.type || '');
  const filters = `WHERE (o.title LIKE ? OR o.company LIKE ? OR o.skills LIKE ?)${['Job','Internship'].includes(type) ? ' AND o.type = ?' : ''}`;
  const params = ['%' + String(req.query.q || '').trim() + '%', '%' + String(req.query.q || '').trim() + '%', '%' + String(req.query.q || '').trim() + '%'];
  if (['Job','Internship'].includes(type)) params.push(type);
  const hasPagination = req.query.page !== undefined || req.query.limit !== undefined;
  if (!hasPagination) {
    const rows = db.prepare(`SELECT o.*, u.name AS posted_by FROM opportunities o LEFT JOIN users u ON u.id=o.created_by ${filters} ORDER BY o.created_at DESC`).all(...params);
    return res.json(rows);
  }
  const { page, limit, offset } = parsePagination(req.query);
  const total = db.prepare(`SELECT COUNT(*) AS total FROM opportunities o ${filters}`).get(...params).total;
  const items = db.prepare(`SELECT o.*, u.name AS posted_by FROM opportunities o LEFT JOIN users u ON u.id=o.created_by ${filters} ORDER BY o.created_at DESC LIMIT ? OFFSET ?`).all(...params, limit, offset);
  res.json(paginate(items, total, page, limit));
});
app.get('/api/opportunities/:id', (req,res) => {
  const row = db.prepare(`SELECT o.*,u.name AS posted_by FROM opportunities o LEFT JOIN users u ON u.id=o.created_by WHERE o.id=?`).get(Number(req.params.id));
  if (!row) return res.status(404).json({error:'Opportunity not found.'});
  res.json(row);
});
app.post('/api/opportunities', auth, adminOnly, (req,res) => {
  try {
    const o = cleanOpportunity(req.body);
    const info = db.prepare(`INSERT INTO opportunities(title,company,type,location,mode,description,skills,stipend,deadline,created_by)
      VALUES(@title,@company,@type,@location,@mode,@description,@skills,@stipend,@deadline,@created_by)`).run({...o,created_by:req.user.id});
    res.status(201).json(db.prepare('SELECT * FROM opportunities WHERE id=?').get(info.lastInsertRowid));
  } catch(e) { res.status(400).json({error:e.message}); }
});
app.put('/api/opportunities/:id', auth, adminOnly, (req,res) => {
  try {
    const o = cleanOpportunity(req.body);
    const info = db.prepare(`UPDATE opportunities SET title=@title,company=@company,type=@type,location=@location,mode=@mode,
      description=@description,skills=@skills,stipend=@stipend,deadline=@deadline WHERE id=@id`).run({...o,id:Number(req.params.id)});
    if (!info.changes) return res.status(404).json({error:'Opportunity not found.'});
    res.json(db.prepare('SELECT * FROM opportunities WHERE id=?').get(Number(req.params.id)));
  } catch(e) { res.status(400).json({error:e.message}); }
});
app.delete('/api/opportunities/:id', auth, adminOnly, (req,res) => {
  const info = db.prepare('DELETE FROM opportunities WHERE id=?').run(Number(req.params.id));
  if (!info.changes) return res.status(404).json({error:'Opportunity not found.'});
  res.json({message:'Opportunity deleted.'});
});

function requireStudent(req,res,next) {
  if (req.user.role !== 'student') return res.status(403).json({error:'Student account required.'});
  next();
}
app.get('/api/saved-opportunities', auth, requireStudent, (req,res) => {
  const rows = db.prepare(`SELECT o.*,s.saved_at
    FROM saved_opportunities s
    JOIN opportunities o ON o.id=s.opportunity_id
    WHERE s.user_id=?
    ORDER BY s.saved_at DESC,s.id DESC`).all(req.user.id);
  res.json(rows);
});
app.post('/api/saved-opportunities/:opportunityId', auth, requireStudent, (req,res) => {
  const { normalizeOpportunityId } = require('./services/savedOpportunityRules');
  const opportunityId = normalizeOpportunityId(req.params.opportunityId);
  if (!opportunityId) return res.status(400).json({error:'A valid opportunity ID is required.'});
  if (!db.prepare('SELECT id FROM opportunities WHERE id=?').get(opportunityId)) {
    return res.status(404).json({error:'Opportunity not found.'});
  }
  try {
    db.prepare('INSERT INTO saved_opportunities(user_id,opportunity_id) VALUES(?,?)')
      .run(req.user.id,opportunityId);
    res.status(201).json({saved:true,opportunityId});
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({error:'Opportunity is already saved.'});
    }
    res.status(400).json({error:'Could not save this opportunity.'});
  }
});
app.delete('/api/saved-opportunities/:opportunityId', auth, requireStudent, (req,res) => {
  const { normalizeOpportunityId } = require('./services/savedOpportunityRules');
  const opportunityId = normalizeOpportunityId(req.params.opportunityId);
  if (!opportunityId) return res.status(400).json({error:'A valid opportunity ID is required.'});
  const result = db.prepare('DELETE FROM saved_opportunities WHERE user_id=? AND opportunity_id=?')
    .run(req.user.id,opportunityId);
  res.json({saved:false,removed:result.changes > 0,opportunityId});
});

app.post('/api/applications', auth, (req,res) => {
  const opportunityId = Number(req.body.opportunityId);
  if (req.user.role !== 'student') return res.status(403).json({error:'Only student accounts can apply.'});
  if (!db.prepare('SELECT id FROM opportunities WHERE id=?').get(opportunityId)) return res.status(404).json({error:'Opportunity not found.'});
  try {
    const createApplication = db.transaction(() => {
      const info = db.prepare('INSERT INTO applications(user_id,opportunity_id,cover_note) VALUES(?,?,?)')
        .run(req.user.id,opportunityId,String(req.body.coverNote || '').trim());
      const { createInitialHistoryEntry } = require('./services/applicationStatusHistory');
      const event = createInitialHistoryEntry(info.lastInsertRowid,req.user.id);
      db.prepare(`INSERT INTO application_status_history
        (application_id,previous_status,new_status,changed_by_id,note)
        VALUES(@applicationId,@previousStatus,@newStatus,@changedById,@note)`).run(event);
      return info.lastInsertRowid;
    });
    const applicationId = createApplication();
    res.status(201).json(db.prepare(`SELECT a.*,o.title,o.company FROM applications a JOIN opportunities o ON o.id=a.opportunity_id WHERE a.id=?`).get(applicationId));
  } catch(e) {
    if (e.code === 'SQLITE_CONSTRAINT_UNIQUE') return res.status(409).json({error:'You have already applied for this opportunity.'});
    res.status(400).json({error:'Could not submit application.'});
  }
});
app.get('/api/applications/mine', auth, (req,res) => {
  const rows = db.prepare(`SELECT a.*,o.title,o.company,o.type,o.location,o.deadline FROM applications a
    JOIN opportunities o ON o.id=a.opportunity_id WHERE a.user_id=? ORDER BY a.applied_at DESC`).all(req.user.id);
  res.json(rows);
});


// Student Career Center APIs; all student-owned records are filtered by req.user.id.
app.get('/api/student/career-center',auth,requireStudent,(req,res)=>{
 const {buildCareerCenter}=require('./services/careerCenter');
 const profile=db.prepare('SELECT id,name,email,department,graduation_year,skills FROM users WHERE id=?').get(req.user.id);
 const opportunities=db.prepare("SELECT id,title,company,type,location,mode,description,skills,deadline FROM opportunities WHERE deadline>=date('now') ORDER BY created_at DESC").all();
 const goals=db.prepare('SELECT * FROM career_goals WHERE user_id=? ORDER BY target_date ASC').all(req.user.id);
 const tasks=db.prepare('SELECT * FROM learning_tasks WHERE user_id=? ORDER BY due_date IS NULL,due_date ASC,id DESC').all(req.user.id);
 const sessions=db.prepare('SELECT id,role,topic,duration_minutes,score,practiced_at FROM interview_practice_sessions WHERE user_id=? ORDER BY practiced_at DESC LIMIT 20').all(req.user.id);
 const applicationCount=db.prepare('SELECT COUNT(*) AS total FROM applications WHERE user_id=?').get(req.user.id).total;
 const projects=db.prepare('SELECT * FROM student_projects WHERE user_id=?').all(req.user.id);
 const resumeRow=db.prepare('SELECT * FROM student_resume_profiles WHERE user_id=?').get(req.user.id);
 const resume=resumeRow?{summary:resumeRow.summary,education:resumeRow.education,experience:resumeRow.experience,skills:JSON.parse(resumeRow.skills||'[]'),links:JSON.parse(resumeRow.links||'[]')} : {};
 res.json(buildCareerCenter({profile,opportunities,goals,tasks,sessions,resume,projects,activity:{applicationCount,projectCount:projects.length,resumeComplete:Boolean(resume.summary&&resume.education&&resume.skills.length)}}));
});
app.get('/api/student/career-goals',auth,requireStudent,(req,res)=>res.json(db.prepare('SELECT * FROM career_goals WHERE user_id=? ORDER BY target_date ASC,id DESC').all(req.user.id)));
app.post('/api/student/career-goals',auth,requireStudent,(req,res)=>{
 try{const {validateGoal}=require('./services/careerCenter'),goal=validateGoal(req.body),result=db.prepare('INSERT INTO career_goals(user_id,title,target_role,target_date,status) VALUES(?,?,?,?,?)').run(req.user.id,goal.title,goal.target_role,goal.target_date,goal.status);res.status(201).json(db.prepare('SELECT * FROM career_goals WHERE id=? AND user_id=?').get(result.lastInsertRowid,req.user.id));}
 catch(error){res.status(400).json({error:error.message});}
});
app.patch('/api/student/career-goals/:id',auth,requireStudent,(req,res)=>{
 const id=Number(req.params.id);if(!Number.isSafeInteger(id)||id<1)return res.status(400).json({error:'A valid goal ID is required.'});
 const current=db.prepare('SELECT * FROM career_goals WHERE id=? AND user_id=?').get(id,req.user.id);if(!current)return res.status(404).json({error:'Career goal not found.'});
 try{const {validateGoal}=require('./services/careerCenter'),goal=validateGoal({...current,...req.body,targetRole:req.body.targetRole??req.body.target_role??current.target_role,targetDate:req.body.targetDate??req.body.target_date??current.target_date});db.prepare('UPDATE career_goals SET title=?,target_role=?,target_date=?,status=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND user_id=?').run(goal.title,goal.target_role,goal.target_date,goal.status,id,req.user.id);res.json(db.prepare('SELECT * FROM career_goals WHERE id=? AND user_id=?').get(id,req.user.id));}
 catch(error){res.status(400).json({error:error.message});}
});
app.delete('/api/student/career-goals/:id',auth,requireStudent,(req,res)=>{const id=Number(req.params.id);if(!Number.isSafeInteger(id)||id<1)return res.status(400).json({error:'A valid goal ID is required.'});const result=db.prepare('DELETE FROM career_goals WHERE id=? AND user_id=?').run(id,req.user.id);if(!result.changes)return res.status(404).json({error:'Career goal not found.'});res.json({deleted:true,id});});
app.get('/api/student/learning-tasks',auth,requireStudent,(req,res)=>res.json(db.prepare('SELECT * FROM learning_tasks WHERE user_id=? ORDER BY due_date IS NULL,due_date ASC,id DESC').all(req.user.id)));
app.post('/api/student/learning-tasks',auth,requireStudent,(req,res)=>{
 const title=String(req.body.title||'').trim(),category=String(req.body.category||'practice').toLowerCase(),hours=Number(req.body.estimatedHours||0),goalId=req.body.goalId?Number(req.body.goalId):null,dueDate=req.body.dueDate?String(req.body.dueDate):null;
 if(!title||title.length>160)return res.status(400).json({error:'Task title is required and must be 160 characters or fewer.'});
 if(!['foundation','practice','project','application','interview'].includes(category))return res.status(400).json({error:'Choose a valid task category.'});
 if(!Number.isFinite(hours)||hours<0||hours>500)return res.status(400).json({error:'Estimated hours must be between 0 and 500.'});
 if(dueDate&&!/^\d{4}-\d{2}-\d{2}$/.test(dueDate))return res.status(400).json({error:'Due date must use YYYY-MM-DD format.'});
 if(goalId!==null&&(!Number.isSafeInteger(goalId)||!db.prepare('SELECT id FROM career_goals WHERE id=? AND user_id=?').get(goalId,req.user.id)))return res.status(404).json({error:'Career goal not found.'});
 const result=db.prepare('INSERT INTO learning_tasks(user_id,goal_id,title,category,estimated_hours,due_date) VALUES(?,?,?,?,?,?)').run(req.user.id,goalId,title,category,hours,dueDate);res.status(201).json(db.prepare('SELECT * FROM learning_tasks WHERE id=? AND user_id=?').get(result.lastInsertRowid,req.user.id));
});
app.patch('/api/student/learning-tasks/:id',auth,requireStudent,(req,res)=>{
 const id=Number(req.params.id);if(!Number.isSafeInteger(id)||id<1)return res.status(400).json({error:'A valid task ID is required.'});const task=db.prepare('SELECT * FROM learning_tasks WHERE id=? AND user_id=?').get(id,req.user.id);if(!task)return res.status(404).json({error:'Learning task not found.'});const status=String(req.body.status||task.status);if(!['not_started','in_progress','completed'].includes(status))return res.status(400).json({error:'Choose a valid task status.'});db.prepare('UPDATE learning_tasks SET status=?,completed_at=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND user_id=?').run(status,status==='completed'?(task.completed_at||new Date().toISOString()):null,id,req.user.id);res.json(db.prepare('SELECT * FROM learning_tasks WHERE id=? AND user_id=?').get(id,req.user.id));
});
app.post('/api/student/interview-practice',auth,requireStudent,(req,res)=>{
 try{const {scorePractice}=require('./services/careerCenter'),scored=scorePractice(req.body),role=String(req.body.role||'General interview').trim(),topic=String(req.body.topic||'general').toLowerCase(),duration=Number(req.body.durationMinutes||30);if(!role||role.length>120)throw new Error('Role is required and must be 120 characters or fewer.');if(!['general','technical','behavioral'].includes(topic))throw new Error('Choose a valid interview topic.');if(!Number.isInteger(duration)||duration<1||duration>240)throw new Error('Duration must be between 1 and 240 minutes.');const result=db.prepare('INSERT INTO interview_practice_sessions(user_id,role,topic,duration_minutes,clarity,relevance,structure,confidence,score,notes) VALUES(?,?,?,?,?,?,?,?,?,?)').run(req.user.id,role,topic,duration,scored.scores.clarity,scored.scores.relevance,scored.scores.structure,scored.scores.confidence,scored.average,String(req.body.notes||'').trim().slice(0,1000));res.status(201).json({id:result.lastInsertRowid,...scored,role,topic,durationMinutes:duration});}
 catch(error){res.status(400).json({error:error.message});}
});
app.get('/api/student/interview-practice',auth,requireStudent,(req,res)=>res.json(db.prepare('SELECT id,role,topic,duration_minutes,clarity,relevance,structure,confidence,score,notes,practiced_at FROM interview_practice_sessions WHERE user_id=? ORDER BY practiced_at DESC LIMIT 50').all(req.user.id)));


// Student portfolio project management and resume profile persistence.
app.get('/api/student/portfolio',auth,requireStudent,(req,res)=>{
 const rows=db.prepare('SELECT * FROM student_projects WHERE user_id=? ORDER BY created_at DESC,id DESC').all(req.user.id);
 res.json(rows.map(row=>({...row,technologies:JSON.parse(row.technologies||'[]')})));
});
app.post('/api/student/portfolio/projects',auth,requireStudent,(req,res)=>{
 try{
  const {normalizeProject}=require('./services/portfolioProfile');
  const project=normalizeProject(req.body);
  const result=db.prepare('INSERT INTO student_projects(user_id,title,description,technologies,repository_url,demo_url,start_date,end_date) VALUES(?,?,?,?,?,?,?,?)')
   .run(req.user.id,project.title,project.description,JSON.stringify(project.technologies),project.repositoryUrl,project.demoUrl,project.startDate,project.endDate);
  const row=db.prepare('SELECT * FROM student_projects WHERE id=? AND user_id=?').get(result.lastInsertRowid,req.user.id);
  res.status(201).json({...row,technologies:JSON.parse(row.technologies)});
 }catch(error){res.status(400).json({error:error.message});}
});
app.put('/api/student/portfolio/projects/:id',auth,requireStudent,(req,res)=>{
 const id=Number(req.params.id);
 if(!Number.isSafeInteger(id)||id<1)return res.status(400).json({error:'A valid project ID is required.'});
 if(!db.prepare('SELECT id FROM student_projects WHERE id=? AND user_id=?').get(id,req.user.id))return res.status(404).json({error:'Project not found.'});
 try{
  const {normalizeProject}=require('./services/portfolioProfile');
  const project=normalizeProject(req.body);
  db.prepare('UPDATE student_projects SET title=?,description=?,technologies=?,repository_url=?,demo_url=?,start_date=?,end_date=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND user_id=?')
   .run(project.title,project.description,JSON.stringify(project.technologies),project.repositoryUrl,project.demoUrl,project.startDate,project.endDate,id,req.user.id);
  const row=db.prepare('SELECT * FROM student_projects WHERE id=? AND user_id=?').get(id,req.user.id);
  res.json({...row,technologies:JSON.parse(row.technologies)});
 }catch(error){res.status(400).json({error:error.message});}
});
app.delete('/api/student/portfolio/projects/:id',auth,requireStudent,(req,res)=>{
 const id=Number(req.params.id);
 if(!Number.isSafeInteger(id)||id<1)return res.status(400).json({error:'A valid project ID is required.'});
 const result=db.prepare('DELETE FROM student_projects WHERE id=? AND user_id=?').run(id,req.user.id);
 if(!result.changes)return res.status(404).json({error:'Project not found.'});
 res.json({deleted:true,id});
});
app.get('/api/student/resume-profile',auth,requireStudent,(req,res)=>{
 const row=db.prepare('SELECT * FROM student_resume_profiles WHERE user_id=?').get(req.user.id);
 res.json(row?{...row,skills:JSON.parse(row.skills||'[]'),links:JSON.parse(row.links||'[]')}:{summary:'',education:'',experience:'',skills:[],links:[]});
});
app.put('/api/student/resume-profile',auth,requireStudent,(req,res)=>{
 try{
  const {normalizeResumeProfile}=require('./services/portfolioProfile');
  const profile=normalizeResumeProfile(req.body);
  db.prepare('INSERT INTO student_resume_profiles(user_id,summary,education,experience,skills,links) VALUES(?,?,?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET summary=excluded.summary,education=excluded.education,experience=excluded.experience,skills=excluded.skills,links=excluded.links,updated_at=CURRENT_TIMESTAMP')
   .run(req.user.id,profile.summary,profile.education,profile.experience,JSON.stringify(profile.skills),JSON.stringify(profile.links));
  res.json(profile);
 }catch(error){res.status(400).json({error:error.message});}
});

app.get('/api/admin/analytics/funnel',auth,adminOnly,(req,res)=>{
 const {buildPlacementFunnel}=require('./services/placementFunnel');
 const rows=db.prepare('SELECT status FROM applications').all();
 res.json(buildPlacementFunnel(rows));
});

// Student progress report and monthly placement trend analytics.
app.get('/api/student/progress-report',auth,requireStudent,(req,res)=>{
 const {buildStudentProgressReport}=require('./services/studentProgressReport');
 const profile=db.prepare('SELECT id,name,email,department,graduation_year,skills FROM users WHERE id=?').get(req.user.id);
 const applications=db.prepare('SELECT status,created_at FROM applications WHERE user_id=?').all(req.user.id);
 const goals=db.prepare('SELECT id,status FROM career_goals WHERE user_id=?').all(req.user.id);
 const tasks=db.prepare('SELECT goal_id,status,estimated_hours FROM learning_tasks WHERE user_id=?').all(req.user.id);
 const sessions=db.prepare('SELECT score FROM interview_practice_sessions WHERE user_id=? ORDER BY practiced_at DESC LIMIT 50').all(req.user.id);
 res.json(buildStudentProgressReport({profile,applications,goals,tasks,sessions}));
});
app.get('/api/admin/analytics/monthly-trend',auth,adminOnly,(req,res)=>{
 const {buildMonthlyApplicationTrend,summarizeTrend}=require('./services/applicationTrend');
 const rows=db.prepare('SELECT status,applied_at,created_at FROM applications ORDER BY COALESCE(applied_at,created_at) ASC').all();
 const trend=buildMonthlyApplicationTrend(rows);
 res.json({trend,summary:summarizeTrend(trend)});
});


// Explainable career-planning endpoints.
app.post('/api/student/career-roadmap',auth,requireStudent,(req,res)=>{
 try{
  const {buildCareerRoadmap}=require('./services/careerRoadmapPlanner');
  res.json(buildCareerRoadmap(req.body.items||[],{hoursPerWeek:req.body.hoursPerWeek||6,startDate:req.body.startDate||new Date()}));
 }catch(error){res.status(400).json({error:error.message});}
});
app.post('/api/student/interview-scorecard',auth,requireStudent,(req,res)=>{
 try{
  const {scoreInterviewScorecard}=require('./services/interviewScorecard');
  res.json(scoreInterviewScorecard(req.body.scores||{},req.body.weights));
 }catch(error){res.status(400).json({error:error.message});}
});
app.get('/api/student/portfolio/health',auth,requireStudent,(req,res)=>{
 const {assessPortfolioHealth}=require('./services/portfolioHealth');
 const projects=db.prepare('SELECT * FROM student_projects WHERE user_id=? ORDER BY created_at DESC').all(req.user.id);
 res.json(assessPortfolioHealth(projects));
});


// Placement scorecard and admin capacity planning endpoints.
app.post('/api/student/placement-scorecard',auth,requireStudent,(req,res)=>{
 try{
  const {evaluatePlacementProfile}=require('./services/placementScorecard');
  res.json(evaluatePlacementProfile(req.body.scores||{},req.body.criteria));
 }catch(error){res.status(400).json({error:error.message});}
});
app.post('/api/admin/drive-capacity-plan',auth,adminOnly,(req,res)=>{
 try{
  const {allocateCandidates}=require('./services/driveCapacityPlanner');
  res.json(allocateCandidates(req.body.candidates||[],req.body.capacity));
 }catch(error){res.status(400).json({error:error.message});}
});
app.post('/api/admin/mentor-allocation',auth,adminOnly,(req,res)=>{
 try{
  const {allocateStudents}=require('./services/mentorAllocation');
  res.json(allocateStudents(req.body.students||[],req.body.mentors||[]));
 }catch(error){res.status(400).json({error:error.message});}
});


// Additional student and administrator decision-support endpoints.
app.post('/api/student/offer-decision',auth,requireStudent,(req,res)=>{
 try{
  const {evaluateOfferDecision,validateDecision}=require('./services/offerAcceptance');
  const evaluation=evaluateOfferDecision(req.body.offer||{},req.body.preferences||{});
  const selected=req.body.decision?validateDecision(req.body.decision):evaluation.suggestedDecision;
  res.json({...evaluation,selectedDecision:selected});
 }catch(error){res.status(400).json({error:error.message});}
});
app.get('/api/admin/analytics/company-performance',auth,adminOnly,(req,res)=>{
 const {summarizeCompanyApplications}=require('./services/companyMetrics');
 const rows=db.prepare('SELECT o.company,a.status FROM applications a LEFT JOIN opportunities o ON o.id=a.opportunity_id').all();
 res.json(summarizeCompanyApplications(rows));
});
app.get('/api/admin/analytics/cohort-summary',auth,adminOnly,(req,res)=>{
 const {summarizeCohort}=require('./services/cohortAnalytics');
 const rows=db.prepare('SELECT id,department,graduation_year,cgpa,skills,resume_url FROM users WHERE role=?').all('student');
 res.json(summarizeCohort(rows));
});

app.get('/api/admin/analytics', auth, adminOnly, (req, res) => {
  const { calculatePlacementStatistics } = require('./services/placementStatistics');
  const records = db.prepare(`SELECT a.id, a.user_id, a.opportunity_id, a.status, a.applied_at,
    o.title, o.company, o.type
    FROM applications a
    JOIN opportunities o ON o.id = a.opportunity_id
    ORDER BY a.applied_at ASC`).all();
  const opportunities = db.prepare('SELECT id FROM opportunities').all();
  res.json(calculatePlacementStatistics(records, opportunities));
});


app.get('/api/admin/analytics/export', auth, adminOnly, (req, res) => {
  const { toCsv } = require('./services/csvSafety');
  const rows = db.prepare(`SELECT o.company, o.title AS opportunity, o.type,
    COUNT(a.id) AS applications,
    COALESCE(SUM(CASE WHEN LOWER(a.status) = 'selected' THEN 1 ELSE 0 END), 0) AS selected,
    COALESCE(SUM(CASE WHEN LOWER(a.status) = 'rejected' THEN 1 ELSE 0 END), 0) AS rejected
    FROM opportunities o LEFT JOIN applications a ON a.opportunity_id = o.id
    GROUP BY o.id, o.company, o.title, o.type
    ORDER BY applications DESC, o.company ASC`).all();
  const columns = [
    { label: 'Company', key: 'company' },
    { label: 'Opportunity', key: 'opportunity' },
    { label: 'Type', key: 'type' },
    { label: 'Applications', key: 'applications' },
    { label: 'Selected', key: 'selected' },
    { label: 'Rejected', key: 'rejected' }
  ];
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="skillbridge-placement-summary.csv"');
  res.send(toCsv(rows, columns));
});

app.get('/api/admin/applications', auth, adminOnly, (req,res) => {
  res.json(db.prepare(`SELECT a.*,u.name AS student_name,u.email,o.title,o.company FROM applications a
    JOIN users u ON u.id=a.user_id JOIN opportunities o ON o.id=a.opportunity_id ORDER BY a.applied_at DESC`).all());
});
app.patch('/api/admin/applications/:id', auth, adminOnly, (req,res) => {
  const { validateStatusTransition } = require('./services/applicationStatusHistory');
  const applicationId = Number(req.params.id);
  const existing = db.prepare('SELECT id,status FROM applications WHERE id=?').get(applicationId);
  if (!existing) return res.status(404).json({error:'Application not found.'});
  const transition = validateStatusTransition(existing.status,req.body.status);
  if (!transition.valid) return res.status(400).json({error:transition.error});
  if (!transition.changed) return res.json({message:'Application status is unchanged.',changed:false});
  const updateStatus = db.transaction(() => {
    db.prepare('UPDATE applications SET status=? WHERE id=?').run(transition.nextStatus,applicationId);
    db.prepare(`INSERT INTO application_status_history
      (application_id,previous_status,new_status,changed_by_id,note)
      VALUES(?,?,?,?,?)`).run(applicationId,transition.previousStatus,transition.nextStatus,req.user.id,String(req.body.note || '').trim());
  });
  updateStatus();
  res.json({message:'Application status updated.',changed:true});
});
app.get('/api/applications/:id/history', auth, (req,res) => {
  const applicationId = Number(req.params.id);
  const application = db.prepare('SELECT id,user_id FROM applications WHERE id=?').get(applicationId);
  if (!application || (req.user.role !== 'admin' && application.user_id !== req.user.id)) {
    return res.status(404).json({error:'Application not found.'});
  }
  const history = db.prepare(`SELECT h.id,h.previous_status,h.new_status,h.note,h.changed_at,
    u.name AS changed_by_name
    FROM application_status_history h
    LEFT JOIN users u ON u.id=h.changed_by_id
    WHERE h.application_id=? ORDER BY h.changed_at ASC,h.id ASC`).all(applicationId);
  res.json(history);
});
app.get('/api/profile', auth, (req,res) => {
  const user = db.prepare('SELECT id,name,email,role,department,graduation_year,skills,created_at FROM users WHERE id=?').get(req.user.id);
  res.json(user);
});
app.put('/api/profile', auth, (req,res) => {
  const {name,department,graduationYear,skills} = req.body;
  if (!String(name || '').trim()) return res.status(400).json({error:'Name is required.'});
  db.prepare('UPDATE users SET name=?,department=?,graduation_year=?,skills=? WHERE id=?')
    .run(String(name).trim(),String(department || ''),Number(graduationYear)||2027,String(skills || ''),req.user.id);
  res.json(db.prepare('SELECT id,name,email,role,department,graduation_year,skills FROM users WHERE id=?').get(req.user.id));
});

app.use('/api', (req, res) => res.status(404).json({ error: 'API endpoint not found.' }));
app.get('*', (req,res) => res.sendFile(path.join(__dirname,'..','public','index.html')));
app.listen(PORT, () => console.log(`SkillBridge running at http://localhost:${PORT}`));
