require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');
const db = require('./db');
const { securityHeaders, getAllowedOrigins, createRateLimiter } = require('./middleware/security');
const { parsePagination, paginate } = require('./utils/pagination');
const { getAdminAnalytics } = require('./services/adminAnalytics');
const { applicationsToCsv } = require('./services/applicationCsv');
const { recommendOpportunities } = require('./services/recommendations');
const { calculateProfileCompletion } = require('./services/profileCompletion');
const { validateBulkStatusRequest } = require('./services/bulkStatus');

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

app.get('/api/recommendations', auth, (req,res) => {
  if (req.user.role !== 'student') return res.status(403).json({error:'Recommendations are available to student accounts.'});
  const profile = db.prepare('SELECT skills FROM users WHERE id=?').get(req.user.id);
  const applied = db.prepare('SELECT opportunity_id FROM applications WHERE user_id=?').all(req.user.id).map(row => row.opportunity_id);
  const opportunities = db.prepare(`SELECT id,title,company,type,location,mode,description,skills,stipend,deadline
    FROM opportunities WHERE deadline >= date('now') ORDER BY created_at DESC`).all()
    .filter(item => !applied.includes(item.id));
  res.json(recommendOpportunities(profile?.skills || '', opportunities, req.query.limit));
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

app.get('/api/saved-opportunities', auth, (req,res) => {
  const rows = db.prepare(`SELECT o.*, s.saved_at FROM saved_opportunities s
    JOIN opportunities o ON o.id=s.opportunity_id
    WHERE s.user_id=? ORDER BY s.saved_at DESC`).all(req.user.id);
  res.json(rows);
});
app.post('/api/saved-opportunities/:id', auth, (req,res) => {
  const opportunityId = Number(req.params.id);
  if (!Number.isSafeInteger(opportunityId) || opportunityId < 1) return res.status(400).json({error:'Invalid opportunity id.'});
  if (!db.prepare('SELECT id FROM opportunities WHERE id=?').get(opportunityId)) return res.status(404).json({error:'Opportunity not found.'});
  db.prepare('INSERT OR IGNORE INTO saved_opportunities(user_id,opportunity_id) VALUES(?,?)').run(req.user.id,opportunityId);
  res.status(200).json({saved:true,opportunityId});
});
app.delete('/api/saved-opportunities/:id', auth, (req,res) => {
  const opportunityId = Number(req.params.id);
  if (!Number.isSafeInteger(opportunityId) || opportunityId < 1) return res.status(400).json({error:'Invalid opportunity id.'});
  const result = db.prepare('DELETE FROM saved_opportunities WHERE user_id=? AND opportunity_id=?').run(req.user.id,opportunityId);
  if (!result.changes) return res.status(404).json({error:'Saved opportunity not found.'});
  res.json({saved:false,opportunityId});
});

app.post('/api/applications', auth, (req,res) => {
  const opportunityId = Number(req.body.opportunityId);
  if (req.user.role !== 'student') return res.status(403).json({error:'Only student accounts can apply.'});
  if (!db.prepare('SELECT id FROM opportunities WHERE id=?').get(opportunityId)) return res.status(404).json({error:'Opportunity not found.'});
  try {
    const info = db.prepare('INSERT INTO applications(user_id,opportunity_id,cover_note) VALUES(?,?,?)')
      .run(req.user.id,opportunityId,String(req.body.coverNote || '').trim());
    res.status(201).json(db.prepare(`SELECT a.*,o.title,o.company FROM applications a JOIN opportunities o ON o.id=a.opportunity_id WHERE a.id=?`).get(info.lastInsertRowid));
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
app.get('/api/admin/analytics', auth, adminOnly, (req,res) => {
  res.json(getAdminAnalytics(db));
});
app.get('/api/admin/applications/export.csv', auth, adminOnly, (req,res) => {
  const rows = db.prepare(`SELECT a.id,a.status,a.applied_at,a.cover_note,u.name AS student_name,u.email,o.title,o.company
    FROM applications a JOIN users u ON u.id=a.user_id JOIN opportunities o ON o.id=a.opportunity_id
    ORDER BY a.applied_at DESC`).all();
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="skillbridge-applications.csv"');
  res.send(applicationsToCsv(rows));
});
app.get('/api/admin/applications', auth, adminOnly, (req,res) => {
  res.json(db.prepare(`SELECT a.*,u.name AS student_name,u.email,o.title,o.company FROM applications a
    JOIN users u ON u.id=a.user_id JOIN opportunities o ON o.id=a.opportunity_id ORDER BY a.applied_at DESC`).all());
});
app.patch('/api/admin/applications/bulk-status', auth, adminOnly, (req,res) => {
  const validation = validateBulkStatusRequest(req.body);
  if (validation.error) return res.status(400).json({error:validation.error});
  const { ids, status } = validation;
  const placeholders = ids.map(() => '?').join(',');
  try {
    const updated = db.transaction(() => {
      const existing = db.prepare(`SELECT id,user_id,status FROM applications WHERE id IN (${placeholders})`).all(...ids);
      if (existing.length !== ids.length) throw new Error('One or more applications were not found.');
      const update = db.prepare('UPDATE applications SET status=? WHERE id=?');
      const history = db.prepare(`INSERT INTO application_status_history(application_id,previous_status,new_status,changed_by)
        VALUES(?,?,?,?)`);
      const notification = db.prepare('INSERT INTO notifications(user_id,application_id,title,message) VALUES(?,?,?,?)');
      let changed = 0;
      for (const application of existing) {
        if (application.status === status) continue;
        update.run(status,application.id);
        history.run(application.id,application.status,status,req.user.id);
        notification.run(application.user_id,application.id,'Application status updated',`Your application status changed from ${application.status} to ${status}.`);
        changed += 1;
      }
      return changed;
    })();
    res.json({requested:ids.length,changed,status});
  } catch (error) {
    res.status(error.message.includes('not found') ? 404 : 400).json({error:error.message});
  }
});

app.patch('/api/admin/applications/:id', auth, adminOnly, (req,res) => {
  const allowed = ['Applied','Under Review','Shortlisted','Rejected','Selected'];
  if (!allowed.includes(req.body.status)) return res.status(400).json({error:'Invalid application status.'});
  const applicationId = Number(req.params.id);
  const current = db.prepare('SELECT id,status FROM applications WHERE id=?').get(applicationId);
  if (!current) return res.status(404).json({error:'Application not found.'});
  const update = db.transaction(() => {
    if (current.status === req.body.status) return false;
    db.prepare('UPDATE applications SET status=? WHERE id=?').run(req.body.status,applicationId);
    db.prepare(`INSERT INTO application_status_history(application_id,previous_status,new_status,changed_by)
      VALUES(?,?,?,?)`).run(applicationId,current.status,req.body.status,req.user.id);
    const application = db.prepare('SELECT user_id FROM applications WHERE id=?').get(applicationId);
    db.prepare('INSERT INTO notifications(user_id,application_id,title,message) VALUES(?,?,?,?)')
      .run(application.user_id,applicationId,'Application status updated',`Your application status changed from ${current.status} to ${req.body.status}.`);
    return true;
  });
  const changed = update();
  res.json({message:changed ? 'Application status updated.' : 'Application status is unchanged.',changed});
});
app.get('/api/admin/applications/:id/history', auth, adminOnly, (req,res) => {
  const applicationId = Number(req.params.id);
  if (!db.prepare('SELECT id FROM applications WHERE id=?').get(applicationId)) return res.status(404).json({error:'Application not found.'});
  const history = db.prepare(`SELECT h.id,h.previous_status,h.new_status,h.changed_at,u.name AS changed_by
    FROM application_status_history h LEFT JOIN users u ON u.id=h.changed_by
    WHERE h.application_id=? ORDER BY h.changed_at DESC,h.id DESC`).all(applicationId);
  res.json(history);
});
app.get('/api/notifications', auth, (req,res) => {
  const rows = db.prepare(`SELECT id,application_id,title,message,read_at,created_at
    FROM notifications WHERE user_id=? ORDER BY created_at DESC,id DESC LIMIT 100`).all(req.user.id);
  res.json({items:rows,unreadCount:rows.filter(item => !item.read_at).length});
});
app.patch('/api/notifications/:id/read', auth, (req,res) => {
  const result = db.prepare(`UPDATE notifications SET read_at=COALESCE(read_at,CURRENT_TIMESTAMP)
    WHERE id=? AND user_id=?`).run(Number(req.params.id),req.user.id);
  if (!result.changes) return res.status(404).json({error:'Notification not found.'});
  res.json({message:'Notification marked as read.'});
});
app.patch('/api/notifications/read-all', auth, (req,res) => {
  const result = db.prepare('UPDATE notifications SET read_at=CURRENT_TIMESTAMP WHERE user_id=? AND read_at IS NULL').run(req.user.id);
  res.json({updated:result.changes});
});

app.get('/api/profile/completion', auth, (req,res) => {
  const profile = db.prepare('SELECT name,email,department,graduation_year,skills FROM users WHERE id=?').get(req.user.id);
  res.json(calculateProfileCompletion(profile));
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
