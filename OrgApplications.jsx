import React, { useEffect, useState } from 'react';
import { supabase, formatTimeAgo, isValidText } from '../lib/supabase.js';
import { useAuth } from '../context/AuthContext.jsx';

const ORGS = ['LSPD', 'EMS', 'DOJ', 'Mechanic Guild', 'Syndicate'];

export default function OrgApplications() {
  const { user, profile } = useAuth();
  const [apps, setApps] = useState([]);
  const [organization, setOrganization] = useState('LSPD');
  const [characterName, setCharacterName] = useState(profile?.character_name || '');
  const [experience, setExperience] = useState('');
  const [msg, setMsg] = useState('');

  async function load() {
    const { data } = await supabase.from('org_applications').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
    setApps(data || []);
  }

  useEffect(() => {
    if (user) load();
  }, [user?.id]);

  async function handleSubmit(e) {
    e.preventDefault();
    setMsg('');
    if (!isValidText(experience, 10, 5000)) return;
    const { error } = await supabase.from('org_applications').insert({
      user_id: user.id,
      organization,
      character_name: characterName.trim() || profile?.username || 'Citizen',
      experience: experience.trim()
    });
    if (error) return setMsg(error.message);
    setExperience('');
    setMsg('Application submitted!');
    load();
  }

  return (
    <div className="grid-2">
      <div className="card">
        <div className="card-header"><h2>Organization Application</h2></div>
        <div className="card-body">
          {msg && <div className="alert alert-success">{msg}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Organization</label>
              <select className="select" value={organization} onChange={(e) => setOrganization(e.target.value)}>
                {ORGS.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Character Name</label>
              <input className="input" value={characterName} onChange={(e) => setCharacterName(e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Roleplay Experience & Backstory</label>
              <textarea className="textarea" value={experience} onChange={(e) => setExperience(e.target.value)} required />
            </div>
            <button className="btn btn-primary">Apply</button>
          </form>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><h2>My Applications</h2></div>
        <div className="card-body stack">
          {apps.length === 0 ? <div className="muted">No applications yet.</div> : apps.map((a) => (
            <div key={a.id} style={{ borderBottom: '1px solid var(--border)', paddingBottom: 10 }}>
              <div className="row between small muted">
                <strong>{a.organization} — {a.character_name}</strong>
                <span>{formatTimeAgo(a.created_at)}</span>
              </div>
              <div className="small" style={{ marginTop: 4 }}>Status: <strong style={{ textTransform: 'uppercase' }}>{a.status}</strong></div>
              {a.staff_notes && <div className="muted small">Notes: {a.staff_notes}</div>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
