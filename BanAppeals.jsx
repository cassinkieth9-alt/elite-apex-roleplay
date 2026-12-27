import React, { useEffect, useState } from 'react';
import { supabase, formatTimeAgo, isValidText } from '../lib/supabase.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function BanAppeals() {
  const { user, profile } = useAuth();
  const [appeals, setAppeals] = useState([]);
  const [banReason, setBanReason] = useState(profile?.ban_reason || '');
  const [appealText, setAppealText] = useState('');
  const [msg, setMsg] = useState('');

  async function load() {
    const { data } = await supabase.from('ban_appeals').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
    setAppeals(data || []);
  }

  useEffect(() => {
    if (user) load();
  }, [user?.id]);

  async function handleSubmit(e) {
    e.preventDefault();
    setMsg('');
    if (!isValidText(appealText, 10, 5000)) return;
    const { error } = await supabase.from('ban_appeals').insert({
      user_id: user.id,
      ban_reason: banReason.trim(),
      appeal_text: appealText.trim()
    });
    if (error) return setMsg(error.message);
    setAppealText('');
    setMsg('Appeal submitted.');
    load();
  }

  return (
    <div className="grid-2">
      <div className="card">
        <div className="card-header"><h2>Submit Ban Appeal</h2></div>
        <div className="card-body">
          {msg && <div className="alert alert-success">{msg}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Ban Reason (if known)</label>
              <input className="input" value={banReason} onChange={(e) => setBanReason(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Why should your ban be lifted?</label>
              <textarea className="textarea" value={appealText} onChange={(e) => setAppealText(e.target.value)} required />
            </div>
            <button className="btn btn-primary">Submit Appeal</button>
          </form>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><h2>Your Appeals</h2></div>
        <div className="card-body stack">
          {appeals.length === 0 ? <div className="muted">No appeals submitted.</div> : appeals.map((a) => (
            <div key={a.id} style={{ borderBottom: '1px solid var(--border)', paddingBottom: 10 }}>
              <div className="row between small muted">
                <strong style={{ textTransform: 'uppercase' }}>{a.status}</strong>
                <span>{formatTimeAgo(a.created_at)}</span>
              </div>
              <p className="small" style={{ marginTop: 4 }}>{a.appeal_text}</p>
              {a.staff_response && <div className="muted small" style={{ marginTop: 4 }}>Staff: {a.staff_response}</div>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
