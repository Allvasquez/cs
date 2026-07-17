import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BookOpen, CheckCircle2, ChevronLeft, ChevronRight, Code2, Copy, Globe2, LockKeyhole, LogOut, Menu, RotateCcw, Search, ShieldCheck, Terminal, User, X } from 'lucide-react';
import { courseModules } from './courseData';
import type { CourseModule, Lang } from './types';
import './index.css';

const PROGRESS_KEY = 'cyber-course-progress-v1';
const LANG_KEY = 'cyber-course-lang-v1';
const LAST_POSITION_KEY = 'cyber-course-last-position-v1';
const AUTH_KEY = 'cyber-course-auth-user-v1';
const EXAM_ANSWERS_KEY = 'cyber-course-exam-answers-v1';
const SAVED_CREDENTIALS_KEY = 'cyber-course-saved-credentials-v1';
const AUTH_USER = 'allvasquez';
const AUTH_PASSWORD = 'Aa0624??';

const codeExamples: Record<string, Array<{ label: string; lines: string[] }>> = {
  'gui-cli': [{ label: 'Terminal', lines: ['mkdir notas-seguridad'] }],
  commands: [{ label: 'Terminal', lines: ['pwd', 'ls', 'cd Documents', 'cp notes.txt backup-notes.txt', 'mv draft.txt final.txt'] }],
  tools: [{ label: 'Network diagnostics', lines: ['ping example.com', 'tracert example.com', 'nslookup example.com', 'netstat -an'] }],
  protocols: [{ label: 'Common ports', lines: ['HTTPS  -> 443/tcp', 'SSH    -> 22/tcp', 'DNS    -> 53/udp', 'SFTP   -> 22/tcp'] }],
  subnet: [{ label: 'CIDR note', lines: ['192.168.1.0/24', 'Network mask: 255.255.255.0', 'Usable hosts: 254'] }],
  programming: [{ label: 'Python', lines: ['failed_logins = 0', 'for line in logs:', '    if "failed password" in line:', '        failed_logins += 1'] }],
  'dependency-security': [{ label: 'Project inventory', lines: ['package.json', 'package-lock.json', 'npm run build'] }],
  'lab-scope': [{ label: 'Lab ROE template', lines: ['Scope: 192.168.56.0/24 only', 'Allowed tools: nmap, browser, scanner UI', 'Forbidden: public IPs, third-party accounts, real credentials', 'Evidence: screenshots, timestamps, remediation notes'] }],
  'lab-network-design': [{ label: 'Private lab addressing', lines: ['Analyst VM: 192.168.56.10', 'Vulnerable VM: 192.168.56.20', 'Windows/Linux VM: 192.168.56.30', 'Network mode: Host-only / Internal'] }],
  'lab-build': [{ label: 'Lab checklist', lines: ['Create VM snapshot: clean-install', 'Verify VM IP address', 'Confirm target is not internet-facing', 'Record OS and tool versions'] }],
  'vuln-scan-lab': [{ label: 'Authorized inventory scan', lines: ['# Only against your lab target', 'nmap -sV 192.168.56.20', 'nmap --top-ports 100 192.168.56.20'] }],
  'account-audit-lab': [{ label: 'Linux account review', lines: ['whoami', 'id', 'getent passwd', 'getent group sudo', 'last -n 10'] }],
  'password-lab': [{ label: 'Policy review prompts', lines: ['Minimum length: 14+', 'MFA: required for important accounts', 'Password manager: recommended', 'Rotation: after exposure or role change'] }],
  'webapp-lab': [{ label: 'Local web lab', lines: ['# Run vulnerable apps only locally or in lab network', 'http://127.0.0.1:3000', 'Document: evidence, impact, remediation'] }],
  'blue-team-lab': [{ label: 'Log review', lines: ['# Linux examples inside your VM', 'sudo tail -n 50 /var/log/auth.log', 'last -n 10', 'journalctl --since "1 hour ago"'] }],
  'reporting-portfolio': [{ label: 'Report outline', lines: ['1. Executive summary', '2. Scope and method', '3. Findings and evidence', '4. Impact and remediation', '5. Verification and lessons learned'] }],
  'ad-basics': [{ label: 'AD inventory questions', lines: ['Domain:', 'OUs:', 'Privileged groups:', 'Service accounts:', 'Critical GPOs:'] }],
  'kerberos-ntlm': [{ label: 'Windows auth evidence', lines: ['Event: successful logon', 'Event: failed logon', 'Time sync status', 'Protocol observed: Kerberos/NTLM'] }],
  'ad-hardening': [{ label: 'GPO baseline', lines: ['Password policy', 'Account lockout', 'Windows Firewall enabled', 'Audit policy enabled', 'Local admin restricted'] }],
  'ad-monitoring': [{ label: 'SOC watchlist', lines: ['New admin account', 'Group membership change', 'Multiple failed logons', 'Log clearing attempt', 'GPO modification'] }],
  'linux-services': [{ label: 'Linux service review', lines: ['systemctl --type=service --state=running', 'ss -tulpn', 'sudo ufw status'] }],
  'ssh-hardening': [{ label: 'SSH review', lines: ['sudo cp /etc/ssh/sshd_config ./sshd_config.backup', 'grep -E "PermitRootLogin|PasswordAuthentication" /etc/ssh/sshd_config', 'sudo tail -n 30 /var/log/auth.log'] }],
  'linux-mac': [{ label: 'Permission review', lines: ['ls -la /var/www', 'stat /etc/passwd', 'sudo aa-status'] }],
  'linux-audit': [{ label: 'Monthly Linux checklist', lines: ['Review sudoers', 'Review active users', 'Review failed logins', 'Apply updates', 'Check firewall rules'] }],
  'iam-core': [{ label: 'IAM decision format', lines: ['Principal: security-auditor', 'Action: read logs', 'Resource: audit logs only', 'Condition: MFA required'] }],
  'aws-iam-lab': [{ label: 'AWS audit prompts', lines: ['CloudTrail enabled?', 'Root MFA enabled?', 'Long-lived access keys?', 'Admin policies assigned?', 'Unused users?'] }],
  'azure-gcp-iam': [{ label: 'Scope comparison', lines: ['AWS: account / OU', 'Azure: management group / subscription / resource group', 'GCP: organization / folder / project'] }],
  'cloud-detection': [{ label: 'Cloud IAM detections', lines: ['Logging disabled', 'Admin policy attached', 'Access key created', 'MFA disabled', 'Public storage exposed'] }],
  'container-basics': [{ label: 'Dockerfile review', lines: ['USER nonroot', 'Pinned base image tag', 'No secrets in image', 'Minimal packages', 'Healthcheck defined'] }],
  'image-scanning': [{ label: 'Image risk table', lines: ['Image | Tag | Critical CVEs | Owner | Remediation date', 'api | 1.2.0 | CVE list | platform | 2026-07-31'] }],
  'k8s-rbac': [{ label: 'K8s RBAC questions', lines: ['Namespace:', 'Service account:', 'Allowed verbs:', 'Allowed resources:', 'Need cluster-wide access?'] }],
  'k8s-secrets-runtime': [{ label: 'Runtime policy checklist', lines: ['runAsNonRoot: true', 'privileged: false', 'readOnlyRootFilesystem: true', 'secrets from external manager', 'resource limits set'] }],
  'malware-safety': [{ label: 'Malware lab rules', lines: ['No shared clipboard', 'No shared folders', 'No real credentials', 'Snapshot before analysis', 'Network isolated'] }],
  'static-triage': [{ label: 'Static triage', lines: ['sha256sum sample.bin', 'file sample.bin', 'strings sample.bin | head', 'Record indicators only'] }],
  'forensic-process': [{ label: 'Chain of custody fields', lines: ['Evidence ID', 'Collector', 'Date/time', 'Hash', 'Storage location', 'Transfer history'] }],
  'disk-memory-triage': [{ label: 'Timeline fields', lines: ['Timestamp', 'Host', 'User', 'Event source', 'Observation', 'Confidence'] }],
  'web-methodology': [{ label: 'Web test scope', lines: ['Target: http://127.0.0.1:3000', 'Accounts: test users only', 'Allowed: mapping and safe validation', 'Forbidden: real data, third-party systems'] }],
  'web-recon-mapping': [{ label: 'App map', lines: ['Route', 'Method', 'Role needed', 'Input parameters', 'Expected control'] }],
  'web-auth-access': [{ label: 'Access control matrix', lines: ['Resource | Admin | User | Guest', 'Orders | read/write | own only | none'] }],
  'web-report-remediate': [{ label: 'Finding template', lines: ['Condition', 'Evidence', 'Impact', 'Safe reproduction', 'Recommendation', 'Verification'] }],
  'security-plus-roadmap': [{ label: 'Certification tracker', lines: ['Domain | Course module | Lab evidence | Practice score', 'Threats | 5,16 | report-01 | 82%'] }],
  'network-ccna-roadmap': [{ label: 'Networking practice loop', lines: ['Subnet 15 min', 'Draw topology', 'Explain protocol', 'Troubleshoot scenario', 'Review mistakes'] }],
  'soc-cysa-roadmap': [{ label: 'SOC scenario answer', lines: ['Signal:', 'Evidence:', 'Severity:', 'Containment:', 'Lessons learned:'] }],
  'ejpt-pentest-roadmap': [{ label: '30-day lab path', lines: ['Week 1: Linux + networking', 'Week 2: web mapping', 'Week 3: vulnerability scanning in lab', 'Week 4: reporting + mock interview'] }],
  'interview-stories': [{ label: 'STAR structure', lines: ['Situation:', 'Task:', 'Action:', 'Result:', 'What I would improve:'] }],
  'expert-roadmap-90': [{ label: '90-day execution plan', lines: ['Days 1-14: fundamentals + evidence', 'Days 15-35: SOC + detection projects', 'Days 36-50: AD + cloud IAM', 'Days 51-70: AppSec + Kubernetes', 'Days 71-90: IR, portfolio, interviews'] }],
  'capstone-soc': [{ label: 'Mini SOC deliverables', lines: ['Architecture diagram', '5 detection rules', '5 triage notes', 'Playbooks', 'MTTD/MTTR summary', 'Executive report'] }],
  'capstone-ad': [{ label: 'AD defense deliverables', lines: ['Domain map', 'OU and group matrix', 'GPO baseline', 'Privileged access review', 'Monitoring plan', 'STAR story'] }],
  'capstone-cloud': [{ label: 'Cloud guardrails', lines: ['MFA enabled', 'Cloud logs enabled', 'Least privilege roles', 'Access key review', 'Dangerous IAM change alerts', 'Posture report'] }],
  'capstone-appsec': [{ label: 'AppSec report package', lines: ['Scope', 'App map', 'Threat model', '3 findings', 'Safe evidence', 'Remediation validation'] }],
  'capstone-ir-forensics': [{ label: 'IR case package', lines: ['Incident summary', 'Timeline', 'Evidence table', 'Containment actions', 'Recovery steps', 'Lessons learned'] }],
  'capstone-k8s-supply': [{ label: 'K8s supply-chain review', lines: ['Dockerfile review', 'Image scan table', 'SBOM notes', 'RBAC matrix', 'Runtime controls', 'CI/CD recommendations'] }],
  'portfolio-manual': [{ label: 'Portfolio structure', lines: ['portfolio/', '  soc-mini-lab/', '  ad-defense-lab/', '  cloud-iam-guardrails/', '  appsec-web-report/', '  ir-forensics-case/', '  k8s-supply-chain-review/'] }],
  'interview-ready-board': [{ label: 'Interview board', lines: ['5 STAR stories', '30 technical questions', '3 project demos', '2 mock interviews', '1 weakness backlog'] }],
  'expert-readiness-check': [{ label: 'Hire-ready checklist', lines: ['6 complete projects', '6 sanitized reports', '5 STAR stories', '2 technical mock interviews', '1 certification plan', '30-day improvement plan'] }]
};

function readJson<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) || '') as T;
  } catch {
    return fallback;
  }
}

function getInitialPosition() {
  const fallback = { moduleId: courseModules[0].id, lessonId: courseModules[0].lessons[0].id };
  const saved = readJson(LAST_POSITION_KEY, fallback);
  const savedModule = courseModules.find(m => m.id === saved.moduleId);
  const savedLesson = savedModule?.lessons.find(l => l.id === saved.lessonId);
  return savedModule && savedLesson ? saved : fallback;
}

function moduleExamPassed(module: CourseModule, answers: Record<string, number> = {}) {
  if (!module.exam) return false;
  const answered = module.exam.questions.length === Object.keys(answers).length;
  const correct = module.exam.questions.reduce((score, question) => {
    const selected = answers[question.id];
    return score + (selected !== undefined && question.options[selected]?.correct ? 1 : 0);
  }, 0);
  return answered && Math.round((correct / module.exam.questions.length) * 100) >= module.exam.passingScore;
}

function App() {
  const initialPosition = getInitialPosition();
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem(LANG_KEY) as Lang) || 'es');
  const [authenticated, setAuthenticated] = useState(() => localStorage.getItem(AUTH_KEY) === AUTH_USER);
  const [moduleId, setModuleId] = useState(initialPosition.moduleId);
  const [lessonId, setLessonId] = useState(initialPosition.lessonId);
  const [completed, setCompleted] = useState<string[]>(() => JSON.parse(localStorage.getItem(PROGRESS_KEY) || '[]'));
  const [query, setQuery] = useState('');
  const [sidebar, setSidebar] = useState(false);
  const [answer, setAnswer] = useState<number | null>(null);
  const [examAnswers, setExamAnswers] = useState<Record<string, Record<string, number>>>(() => readJson(EXAM_ANSWERS_KEY, {}));

  const module = courseModules.find(m => m.id === moduleId)!;
  const lesson = module.lessons.find(l => l.id === lessonId) || module.lessons[0];
  const allLessons = courseModules.flatMap(m => m.lessons.map(l => ({...l, moduleId:m.id, moduleTitle:m.title})));
  const currentIndex = allLessons.findIndex(l => l.id === lesson.id);
  const total = allLessons.length;
  const percent = Math.round((completed.length / total) * 100);
  const isModuleEnd = module.lessons.at(-1)?.id === lesson.id;
  const isModuleUnlocked = (index: number) => index === 0 || moduleExamPassed(courseModules[index - 1], examAnswers[courseModules[index - 1].id]);
  const canOpenLesson = (mid: string) => {
    const index = courseModules.findIndex(m => m.id === mid);
    return index >= 0 && isModuleUnlocked(index);
  };

  const filtered = useMemo(() => query.trim() ? allLessons.filter(l => canOpenLesson(l.moduleId) && [
    l.title.es,
    l.title.en,
    l.summary.es,
    l.summary.en,
    l.example.es,
    l.example.en,
    l.lab?.es,
    l.lab?.en,
    ...(l.objectives || []).flatMap(o => [o.es, o.en]),
    ...l.keyWords.flatMap(k => [k.term, k.meaning.es, k.meaning.en]),
    ...(l.references || [])
  ].join(' ').toLowerCase().includes(query.toLowerCase())) : [], [query, examAnswers]);

  const choose = (mid:string,lid:string) => {
    if (!canOpenLesson(mid)) return;
    setModuleId(mid); setLessonId(lid); setAnswer(null); setSidebar(false); setQuery(''); window.scrollTo({top:0, behavior:'smooth'});
  };
  const toggleLang = () => { const next = lang === 'es' ? 'en' : 'es'; setLang(next); localStorage.setItem(LANG_KEY,next); };
  const markComplete = () => {
    const next = completed.includes(lesson.id) ? completed.filter(x=>x!==lesson.id) : [...completed, lesson.id];
    setCompleted(next); localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
  };
  const move = (step:number) => { const target = allLessons[currentIndex+step]; if(target && canOpenLesson(target.moduleId)) choose(target.moduleId,target.id); };
  const setExamAnswer = (mid:string, questionId:string, optionIndex:number) => setExamAnswers(current => ({
    ...current,
    [mid]: { ...(current[mid] || {}), [questionId]: optionIndex }
  }));
  const logout = () => {
    localStorage.removeItem(AUTH_KEY);
    setAuthenticated(false);
  };
  const resetCourse = () => {
    localStorage.removeItem(PROGRESS_KEY);
    localStorage.removeItem(LAST_POSITION_KEY);
    localStorage.removeItem(EXAM_ANSWERS_KEY);
    setCompleted([]);
    setExamAnswers({});
    setModuleId(courseModules[0].id);
    setLessonId(courseModules[0].lessons[0].id);
    setAnswer(null);
    setQuery('');
    setSidebar(false);
    window.scrollTo({top:0, behavior:'smooth'});
  };

  useEffect(() => {
    localStorage.setItem(LAST_POSITION_KEY, JSON.stringify({ moduleId, lessonId }));
  }, [moduleId, lessonId]);

  useEffect(() => {
    localStorage.setItem(EXAM_ANSWERS_KEY, JSON.stringify(examAnswers));
  }, [examAnswers]);

  useEffect(() => {
    if (!canOpenLesson(moduleId)) {
      setModuleId(courseModules[0].id);
      setLessonId(courseModules[0].lessons[0].id);
      setAnswer(null);
    }
  }, [examAnswers, moduleId]);

  if (!authenticated) {
    return <LoginScreen onLogin={() => setAuthenticated(true)} />;
  }

  const SidebarContent = () => <div className="h-full overflow-y-auto p-4">
    <div className="mb-5 flex items-center gap-3"><div className="rounded-xl bg-cyan-400/15 p-2"><ShieldCheck className="text-cyan-300"/></div><div><div className="font-bold">CyberKids Academy</div><div className="text-xs text-slate-400">{lang==='es'?'Ciberseguridad desde cero':'Cybersecurity from zero'}</div></div></div>
    <div className="mb-4 rounded-xl bg-slate-800/70 p-3"><div className="mb-2 flex justify-between text-xs"><span>{lang==='es'?'Progreso':'Progress'}</span><span>{percent}%</span></div><div className="h-2 rounded-full bg-slate-700"><div className="h-2 rounded-full bg-cyan-400" style={{width:`${percent}%`}}/></div></div>
    {courseModules.map((m,index)=>{
      const locked = !isModuleUnlocked(index);
      const passed = moduleExamPassed(m, examAnswers[m.id]);
      return <div key={m.id} className="mb-3">
        <button disabled={locked} onClick={()=>choose(m.id,m.lessons[0].id)} className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-45 ${m.id===moduleId?'bg-cyan-400/15 text-cyan-200':'hover:bg-slate-800'}`}>
          <span>{m.icon} {m.title[lang]}</span>
          <span className="shrink-0 text-xs">{locked ? '🔒' : passed ? '✓' : ''}</span>
        </button>
        {!locked && <div className="mt-1 ml-3 border-l border-slate-700 pl-2">{m.lessons.map(l=><button key={l.id} onClick={()=>choose(m.id,l.id)} className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs ${l.id===lesson.id?'bg-slate-800 text-white':'text-slate-400 hover:text-white'}`}><span>{completed.includes(l.id)?'✓':'○'}</span><span>{l.title[lang]}</span></button>)}</div>}
      </div>;
    })}
  </div>;

  return <div className="min-h-screen bg-[radial-gradient(circle_at_top_right,#12304d_0,#07111f_35%)] text-slate-100">
    <aside className="fixed inset-y-0 left-0 hidden w-80 border-r border-slate-800 bg-slate-950/90 backdrop-blur lg:block"><SidebarContent/></aside>
    {sidebar && <div className="fixed inset-0 z-50 bg-black/60 lg:hidden"><aside className="h-full w-[88%] max-w-80 bg-slate-950"><div className="absolute right-4 top-4"><button onClick={()=>setSidebar(false)}><X/></button></div><SidebarContent/></aside></div>}
    <main className="lg:ml-80">
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/75 px-3 py-3 backdrop-blur md:px-8"><div className="mx-auto flex max-w-5xl items-center gap-2 md:gap-3"><button className="rounded-lg p-2 lg:hidden" onClick={()=>setSidebar(true)} aria-label={lang==='es'?'Abrir menú':'Open menu'}><Menu/></button><div className="relative flex-1"><Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={lang==='es'?'Buscar...':'Search...'} className="w-full rounded-xl border border-slate-700 bg-slate-900 py-2 pl-9 pr-3 text-sm outline-none focus:border-cyan-400"/>{filtered.length>0&&<div className="absolute mt-2 w-full rounded-xl border border-slate-700 bg-slate-900 p-2 shadow-2xl">{filtered.slice(0,8).map(l=><button key={l.id} onClick={()=>choose(l.moduleId,l.id)} className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-800">{l.title[lang]}</button>)}</div>}</div><button onClick={resetCourse} className="flex items-center gap-2 rounded-xl border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:text-white" aria-label={lang==='es'?'Resetear curso':'Reset course'}><RotateCcw className="h-4 w-4"/><span className="hidden sm:inline">{lang==='es'?'Reset':'Reset'}</span></button><button onClick={toggleLang} className="flex items-center gap-2 rounded-xl border border-slate-700 px-3 py-2 text-sm"><Globe2 className="h-4 w-4"/>{lang==='es'?'EN':'ES'}</button><button onClick={logout} className="rounded-xl border border-slate-700 p-2 text-slate-300 hover:text-white" aria-label={lang==='es'?'Cerrar sesión':'Log out'}><LogOut className="h-5 w-5"/></button></div></header>

      <div className="mx-auto max-w-5xl p-4 md:p-8">
        <section className="mb-6 rounded-3xl border border-cyan-500/20 bg-gradient-to-br from-cyan-400/10 to-blue-500/5 p-6 md:p-9"><div className="mb-3 text-sm font-semibold text-cyan-300">{module.icon} {module.title[lang]}</div><h1 className="text-3xl font-black tracking-tight md:text-5xl">{lesson.title[lang]}</h1><p className="mt-4 max-w-3xl text-lg text-slate-300">{lesson.summary[lang]}</p></section>

        <section className="prose-course grid gap-5">
          <Card title={lang==='es'?'Explícamelo fácil':'Explain It Simply'} icon="🧠">{lesson.explanation.map((p,i)=><p key={i} className="text-slate-300">{p[lang]}</p>)}</Card>
          {lesson.objectives && <Card title={lang==='es'?'Objetivos':'Objectives'} icon="🎓"><ul className="grid gap-2 text-slate-300 sm:grid-cols-3">{lesson.objectives.map((o,i)=><li key={i} className="rounded-xl border border-slate-800 bg-slate-950/45 p-3">{o[lang]}</li>)}</ul></Card>}
          <div className="grid gap-5 md:grid-cols-2"><Card title={lang==='es'?'Ejemplo':'Example'} icon="🔎"><p className="text-slate-300">{lesson.example[lang]}</p>{codeExamples[lesson.id]?.map(example=><CodeBlock key={example.label} label={example.label} lines={example.lines} lang={lang}/>)}</Card><Card title={lang==='es'?'Imagínalo así':'Think of It This Way'} icon="🧸"><p className="text-slate-300">{lesson.analogy[lang]}</p></Card></div>
          <Card title={lang==='es'?'Palabras clave':'Key Words'} icon="📚"><div className="grid gap-3 sm:grid-cols-2">{lesson.keyWords.map(k=><div key={k.term} className="rounded-xl bg-slate-950/60 p-3"><div className="font-bold text-cyan-300">{k.term}</div><div className="text-sm text-slate-400">{k.meaning[lang]}</div></div>)}</div></Card>
          {lesson.lab && <Card title={lang==='es'?'Laboratorio guiado':'Guided Lab'} icon="🧪"><p className="text-slate-300">{lesson.lab[lang]}</p>{lesson.checklist && <div className="mt-4 grid gap-2">{lesson.checklist.map((item,i)=><div key={i} className="flex gap-3 rounded-xl bg-slate-950/60 p-3 text-sm text-slate-300"><span className="font-bold text-emerald-300">{i+1}</span><span>{item[lang]}</span></div>)}</div>}</Card>}
          {lesson.safePractice && <Card title={lang==='es'?'Práctica segura':'Safe Practice'} icon="✅"><p className="text-slate-300">{lesson.safePractice[lang]}</p></Card>}
          {lesson.references && lesson.references.length > 0 && <Card title={lang==='es'?'Lecturas base':'Source Readings'} icon="🗂️"><div className="flex flex-wrap gap-2">{lesson.references.map(ref=><span key={ref} className="rounded-full border border-slate-700 bg-slate-950/60 px-3 py-1 text-sm text-slate-300">{ref}</span>)}</div></Card>}
          <Card title={lang==='es'?'Mini examen':'Mini Quiz'} icon="🎯"><p className="mb-4 font-semibold">{lesson.quiz.question[lang]}</p><div className="grid gap-2">{lesson.quiz.options.map((o,i)=><button key={i} onClick={()=>setAnswer(i)} className={`rounded-xl border p-3 text-left ${answer===i ? (o.correct?'border-emerald-400 bg-emerald-400/10':'border-rose-400 bg-rose-400/10'):'border-slate-700 hover:border-cyan-500'}`}>{String.fromCharCode(65+i)}. {o.text[lang]}</button>)}</div>{answer!==null&&<div className="mt-4 rounded-xl bg-slate-950/60 p-3 text-sm">{lesson.quiz.options[answer].correct ? '✅ ' : '❌ '}{lesson.quiz.explanation[lang]}</div>}</Card>
          {isModuleEnd && module.exam && <ModuleExamCard module={module} lang={lang} answers={examAnswers[module.id] || {}} onAnswer={setExamAnswer}/>}
        </section>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3"><button disabled={currentIndex===0 || !canOpenLesson(allLessons[currentIndex-1]?.moduleId || '')} onClick={()=>move(-1)} className="flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-3 disabled:opacity-30"><ChevronLeft/> {lang==='es'?'Anterior':'Previous'}</button><button onClick={markComplete} className={`flex items-center gap-2 rounded-xl px-5 py-3 font-bold ${completed.includes(lesson.id)?'bg-emerald-500 text-slate-950':'bg-cyan-400 text-slate-950'}`}><CheckCircle2/>{completed.includes(lesson.id)?(lang==='es'?'Completada':'Completed'):(lang==='es'?'Marcar completada':'Mark Complete')}</button><button disabled={currentIndex===total-1 || !canOpenLesson(allLessons[currentIndex+1]?.moduleId || '')} onClick={()=>move(1)} className="flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-3 disabled:opacity-30">{lang==='es'?'Siguiente':'Next'} <ChevronRight/></button></div>
        <footer className="mt-12 border-t border-slate-800 py-8 text-center text-sm text-slate-500"><BookOpen className="mx-auto mb-2"/>{lang==='es'?'Aprende, practica legalmente y protege a otros.':'Learn, practice legally, and protect others.'}</footer>
      </div>
    </main>
  </div>;
}

function Card({title,icon,children}:{title:string;icon:string;children:React.ReactNode}) { return <section className="rounded-2xl border border-slate-800 bg-slate-900/65 p-5 shadow-xl shadow-black/10 md:p-6"><h2 className="mb-4 flex items-center gap-2 text-xl font-bold"><span>{icon}</span>{title}</h2>{children}</section> }

function LoginScreen({onLogin}:{onLogin:()=>void}) {
  const savedCredentials = readJson(SAVED_CREDENTIALS_KEY, { username: '', password: '' });
  const [username, setUsername] = useState(savedCredentials.username);
  const [password, setPassword] = useState(savedCredentials.password);
  const [error, setError] = useState('');

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (username.trim() === AUTH_USER && password === AUTH_PASSWORD) {
      localStorage.setItem(AUTH_KEY, AUTH_USER);
      localStorage.setItem(SAVED_CREDENTIALS_KEY, JSON.stringify({ username: username.trim(), password }));
      setError('');
      onLogin();
      return;
    }
    setError('Usuario o contraseña incorrectos.');
  };

  return <main className="login-screen flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top_right,#12304d_0,#07111f_38%)] px-4 py-8 text-slate-100">
    <section className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-950/85 p-5 shadow-2xl shadow-black/30 backdrop-blur md:p-7">
      <div className="mb-6 flex items-center gap-3">
        <div className="rounded-xl bg-cyan-400/15 p-3"><ShieldCheck className="text-cyan-300"/></div>
        <div>
          <h1 className="text-2xl font-black">CyberKids Academy</h1>
          <p className="text-sm text-slate-400">Acceso privado al curso</p>
        </div>
      </div>

      <form onSubmit={submit} className="grid gap-4">
        <label className="grid gap-2 text-sm font-semibold text-slate-300">
          Usuario
          <div className="relative">
            <User className="absolute left-3 top-3 h-4 w-4 text-slate-500"/>
            <input value={username} onChange={e=>setUsername(e.target.value)} autoComplete="username" className="w-full rounded-xl border border-slate-700 bg-slate-900 px-10 py-3 outline-none focus:border-cyan-400"/>
          </div>
        </label>
        <label className="grid gap-2 text-sm font-semibold text-slate-300">
          Contraseña
          <div className="relative">
            <LockKeyhole className="absolute left-3 top-3 h-4 w-4 text-slate-500"/>
            <input value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password" type="password" className="w-full rounded-xl border border-slate-700 bg-slate-900 px-10 py-3 outline-none focus:border-cyan-400"/>
          </div>
        </label>
        {error && <div className="rounded-xl border border-rose-400/40 bg-rose-400/10 p-3 text-sm text-rose-200">{error}</div>}
        <button className="mt-2 rounded-xl bg-cyan-400 px-4 py-3 font-bold text-slate-950 hover:bg-cyan-300">Entrar al curso</button>
      </form>

      <p className="mt-5 text-xs leading-6 text-slate-500">Esta autenticación es local en el navegador. Sirve para uso personal en esta webapp, no reemplaza seguridad de backend.</p>
    </section>
  </main>;
}

function ModuleExamCard({module, lang, answers, onAnswer}:{module:CourseModule;lang:Lang;answers:Record<string, number>;onAnswer:(moduleId:string, questionId:string, optionIndex:number)=>void}) {
  const exam = module.exam!;
  const answered = Object.keys(answers).length;
  const correct = exam.questions.reduce((score, question) => {
    const selected = answers[question.id];
    return score + (selected !== undefined && question.options[selected]?.correct ? 1 : 0);
  }, 0);
  const complete = answered === exam.questions.length;
  const percent = complete ? Math.round((correct / exam.questions.length) * 100) : Math.round((answered / exam.questions.length) * 100);
  const passed = complete && percent >= exam.passingScore;

  return <Card title={exam.title[lang]} icon="🧾">
    <div className="mb-5 grid gap-4 rounded-2xl border border-cyan-500/20 bg-cyan-400/10 p-4 md:grid-cols-[1fr_auto] md:items-center">
      <div>
        <p className="text-slate-300">{exam.intro[lang]}</p>
        <p className="mt-2 text-sm text-slate-400">{lang==='es'?'Puntaje mínimo':'Passing score'}: {exam.passingScore}%</p>
      </div>
      <div className={`rounded-xl px-4 py-3 text-center ${complete ? (passed ? 'bg-emerald-400/15 text-emerald-200' : 'bg-rose-400/15 text-rose-200') : 'bg-slate-950/60 text-cyan-200'}`}>
        <div className="text-2xl font-black">{complete ? `${percent}%` : `${answered}/${exam.questions.length}`}</div>
        <div className="text-xs font-semibold uppercase tracking-wide">{complete ? (passed ? (lang==='es'?'Aprobado':'Passed') : (lang==='es'?'Repasar':'Review')) : (lang==='es'?'Respondidas':'Answered')}</div>
      </div>
    </div>

    <div className="grid gap-4">
      {exam.questions.map((question, qIndex) => {
        const selected = answers[question.id];
        return <div key={question.id} className="rounded-2xl border border-slate-800 bg-slate-950/45 p-4">
          <div className="mb-3 flex gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-cyan-400/15 text-sm font-bold text-cyan-200">{qIndex + 1}</span>
            <p className="font-semibold text-slate-100">{question.question[lang]}</p>
          </div>
          <div className="grid gap-2">
            {question.options.map((option, optionIndex) => {
              const active = selected === optionIndex;
              const revealed = selected !== undefined;
              const tone = active ? (option.correct ? 'border-emerald-400 bg-emerald-400/10 text-emerald-100' : 'border-rose-400 bg-rose-400/10 text-rose-100') : revealed && option.correct ? 'border-emerald-500/50 bg-emerald-500/5 text-slate-200' : 'border-slate-700 hover:border-cyan-500';
              return <button key={optionIndex} onClick={()=>onAnswer(module.id, question.id, optionIndex)} className={`rounded-xl border p-3 text-left text-sm ${tone}`}>
                <span className="mr-2 font-bold">{String.fromCharCode(65 + optionIndex)}.</span>{option.text[lang]}
              </button>;
            })}
          </div>
          {selected !== undefined && <div className="mt-3 rounded-xl bg-slate-900/80 p-3 text-sm text-slate-300">{question.options[selected]?.correct ? '✅ ' : '❌ '}{question.explanation[lang]}</div>}
        </div>;
      })}
    </div>
  </Card>;
}

function CodeBlock({label, lines, lang}:{label:string;lines:string[];lang:Lang}) {
  const [copied, setCopied] = useState(false);
  const code = lines.join('\n');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1200);
    } catch {
      setCopied(false);
    }
  };

  return <div className="notion-code mt-4 overflow-hidden rounded-xl border border-slate-700/80 bg-[#111827] shadow-2xl shadow-black/20">
    <div className="flex items-center justify-between border-b border-slate-700/70 bg-slate-950/75 px-3 py-2">
      <div className="flex min-w-0 items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
        <Terminal className="h-4 w-4 text-cyan-300"/>
        <span className="truncate">{label}</span>
      </div>
      <button onClick={copy} className="flex items-center gap-1 rounded-md px-2 py-1 text-xs text-slate-400 hover:bg-slate-800 hover:text-slate-100" aria-label={lang==='es'?'Copiar código':'Copy code'}>
        {copied ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300"/> : <Copy className="h-3.5 w-3.5"/>}
        <span>{copied ? (lang==='es'?'Copiado':'Copied') : (lang==='es'?'Copiar':'Copy')}</span>
      </button>
    </div>
    <pre className="overflow-x-auto p-4 text-sm leading-7 text-slate-100"><code>{lines.map((line, index)=><span key={`${line}-${index}`} className="block"><span className="mr-4 select-none text-slate-600">{String(index + 1).padStart(2, '0')}</span><Code2 className="mr-2 inline h-3.5 w-3.5 text-cyan-400/70"/>{line}</span>)}</code></pre>
  </div>;
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
