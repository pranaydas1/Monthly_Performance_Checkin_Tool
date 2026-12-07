'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { USERS } from '../lib/users';

const thisMonth = () => new Date().toISOString().slice(0, 7); // "2026-12"

async function callAI(mode, data) {
  const res = await fetch('/api/ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mode, data }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'AI request failed');
  return json.result;
}

/* ---------- Login ---------- */
function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  function submit() {
    const user = USERS.find((u) => u.username === username.trim().toLowerCase() && u.password === password);
    if (user) onLogin(user);
    else setError('Wrong username or password.');
  }

  return (
    <div className="wrap" style={{ maxWidth: 400 }}>
      <div className="card">
        <h1>Crystal People</h1>
        <p className="muted">Sign in to see monthly check-ins.</p>
        <label>Username</label>
        <input value={username} onChange={(e) => setUsername(e.target.value)} />
        <label>Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()} />
        <button onClick={submit}>Sign in</button>
        {error && <div className="err">{error}</div>}
        <p className="muted" style={{ marginTop: 16 }}>
          Demo: <b>manager</b> or <b>aarav</b> (any employee first name), password <b>pass123</b>
        </p>
      </div>
    </div>
  );
}

/* ---------- Manager ---------- */
function Manager() {
  const employees = USERS.filter((u) => u.role === 'employee');
  const [empId, setEmpId] = useState(employees[0].id);
  const [month, setMonth] = useState(thisMonth());
  const [scores, setScores] = useState({ output_quality: 3, attendance: 3, teamwork: 3 });
  const [comment, setComment] = useState('');
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [aiText, setAiText] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [reviewedIds, setReviewedIds] = useState([]);

  async function loadReviewed() {
    const { data } = await supabase.from('reviews').select('employee_id').eq('month', month);
    setReviewedIds((data || []).map((r) => r.employee_id));
  }
  useEffect(() => { loadReviewed(); }, [month]);

  async function submit() {
    if (!comment.trim()) return setMsg({ type: 'err', text: 'Please write a comment.' });
    const emp = employees.find((e) => e.id === empId);
    const { error } = await supabase.from('reviews').upsert(
      { employee_id: emp.id, employee_name: emp.name, month, ...scores, comment },
      { onConflict: 'employee_id,month' }
    );
    if (error) return setMsg({ type: 'err', text: error.message });
    setMsg({ type: 'ok', text: `Review saved for ${emp.name} (${month}).` });
    setComment(''); setAiText('');
    loadReviewed();
  }

  async function checkFeedback() {
    if (!comment.trim()) return setMsg({ type: 'err', text: 'Write a draft comment first.' });
    setAiLoading(true); setAiText(''); setMsg({ type: '', text: '' });
    try { setAiText(await callAI('check', { ...scores, comment })); }
    catch (e) { setMsg({ type: 'err', text: e.message }); }
    setAiLoading(false);
  }

  const pending = employees.filter((e) => !reviewedIds.includes(e.id));

  return (
    <>
      <div className="card">
        <h2>Score an employee</h2>
        <div className="row" style={{ gridTemplateColumns: '2fr 1fr' }}>
          <div>
            <label>Employee</label>
            <select value={empId} onChange={(e) => setEmpId(e.target.value)}>
              {employees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
          </div>
          <div>
            <label>Month</label>
            <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
          </div>
        </div>
        <div className="row">
          {[['output_quality', 'Output quality'], ['attendance', 'Attendance'], ['teamwork', 'Teamwork']].map(([key, label]) => (
            <div key={key}>
              <label>{label}</label>
              <select value={scores[key]} onChange={(e) => setScores({ ...scores, [key]: Number(e.target.value) })}>
                {[1, 2, 3, 4, 5].map((n) => <option key={n}>{n}</option>)}
              </select>
            </div>
          ))}
        </div>
        <label>Comment</label>
        <textarea value={comment} onChange={(e) => setComment(e.target.value)}
          placeholder="What went well? What should improve next month?" />
        <button className="ghost" onClick={checkFeedback} disabled={aiLoading}>
          {aiLoading ? 'Checking…' : 'Check my feedback with AI'}
        </button>
        <button onClick={submit}>Save review</button>
        {aiText && <div className="ai">{aiText}</div>}
        {msg.text && <div className={msg.type}>{msg.text}</div>}
      </div>

      <div className="card">
        <h2>Not reviewed for {month} ({pending.length} of {employees.length})</h2>
        {pending.length === 0
          ? <p className="muted">Everyone has been reviewed.</p>
          : <p className="muted">{pending.map((p) => p.name).join(', ')}</p>}
      </div>
    </>
  );
}

/* ---------- Employee ---------- */
function Employee({ user }) {
  const [reviews, setReviews] = useState(null);
  const [aiText, setAiText] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    supabase.from('reviews').select('*').eq('employee_id', user.id)
      .order('month', { ascending: false })
      .then(({ data, error }) => {
        if (error) setError(error.message);
        setReviews(data || []);
      });
  }, [user.id]);

  async function summarise() {
    setAiLoading(true); setError('');
    try { setAiText(await callAI('summary', reviews)); }
    catch (e) { setError(e.message); }
    setAiLoading(false);
  }

  if (!reviews) return <p className="muted">Loading…</p>;

  return (
    <>
      <div className="card">
        <h2>Your trend in plain English</h2>
        <p className="muted">Based on your last 3 reviews.</p>
        <button onClick={summarise} disabled={aiLoading || reviews.length === 0}>
          {aiLoading ? 'Thinking…' : 'Summarise my progress'}
        </button>
        {aiText && <div className="ai">{aiText}</div>}
        {error && <div className="err">{error}</div>}
      </div>

      <div className="card">
        <h2>Your timeline</h2>
        {reviews.length === 0 && <p className="muted">No reviews yet. Your manager will add one soon.</p>}
        <div className="timeline">
          {reviews.map((r) => (
            <div className="entry" key={r.id}>
              <div className="month">{r.month}</div>
              <div className="scores">
                Output {r.output_quality}/5 · Attendance {r.attendance}/5 · Teamwork {r.teamwork}/5
              </div>
              <div>{r.comment}</div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

/* ---------- App shell ---------- */
export default function Home() {
  const [user, setUser] = useState(null);
  if (!user) return <Login onLogin={setUser} />;
  return (
    <div className="wrap">
      <div className="top">
        <h1>{user.role === 'manager' ? 'Manager dashboard' : `Hi ${user.name}`}</h1>
        <button className="ghost" style={{ margin: 0 }} onClick={() => setUser(null)}>Sign out</button>
      </div>
      {user.role === 'manager' ? <Manager /> : <Employee user={user} />}
    </div>
  );
}
