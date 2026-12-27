import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { useAuth } from '../context/AuthContext.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

export default function AdminDashboard() {
  const { isAdmin } = useAuth();
  const [tab, setTab] = useState('reports');
  const [reports, setReports] = useState([]);
  const [appeals, setAppeals] = useState([]);
  const [apps, setApps] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    const [{ data: r }, { data: ap }, { data: org }, { data: u }] = await Promise.all([
      supabase.from('reports').select('*').order('created_at', { ascending: false }),
      supabase.from('ban_appeals').select('*, profiles(username)').order('created_at', { ascending: false }),
      supabase.from('org_applications').select('*, profiles(username)').order('created_at', { ascending: false }),
      supabase.from('profiles').select('*').order('created_at', { ascending: false }).limit(100)
    ]);
    setReports(r || []);
    setAppeals(ap || []);
    setApps(org || []);
    setUsers(u || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function updateReport(id, status) {
    await supabase.from('reports').update({ status }).eq('id', id);
    load();
  }

  async function updateAppeal(id, userId, status) {
    await supabase.from('ban_appeals').update({ status }).eq('id', id);
    if (status === 'approved' && isAdmin) {
      await supabase.from('profiles').update({ is_banned: false, ban_reason: null }).eq('id', userId);
    }
    load();
  }

  async function updateApp(id, status) {
    await supabase.from('org_applications').update({ status }).eq('id', id);
    load();
  }

  async function setRole(userId, role) {
    await supabase.from('profiles').update({ role }).eq('id', userId);
    load();
  }

  async function toggleBan(u) {
    await supabase.from('profiles').update({
      is_banned: !u.is_banned,
      ban_reason: !u.is_banned ? 'Suspended by staff' : null
    }).eq('id', u.id);
    load();
  }

  if (loading) return <LoadingSpinner />;

  return (
    <div className="stack">
      <h1 style={{ fontFamily: 'Rajdhani, sans-serif', fontSize: '1.7rem' }}>Staff & Admin Dashboard</h1>
      <div className="row">
        <button className={`btn ${tab === 'reports' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('reports')}>Reports ({reports.length})</button>
        <button className={`btn ${tab === 'appeals' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('appeals')}>Appeals ({appeals.length})</button>
        <button className={`btn ${tab === 'apps' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('apps')}>Org Apps ({apps.length})</button>
        {isAdmin && (
          <button className={`btn ${tab === 'users' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('users')}>Users ({users.length})</button>
        )}
      </div>

      {tab === 'reports' && (
        <div className="card table-wrap">
          <table className="table">
            <thead><tr><th>Type</th><th>Target</th><th>Reason</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {reports.map((r) => (
                <tr key={r.id}>
                  <td>{r.target_type}</td>
                  <td>{r.target_id.slice(0, 8)}</td>
                  <td>{r.reason}</td>
                  <td>{r.status}</td>
                  <td className="row">
                    <button className="btn btn-primary btn-sm" onClick={() => updateReport(r.id, 'resolved')}>Resolve</button>
                    <button className="btn btn-secondary btn-sm" onClick={() => updateReport(r.id, 'dismissed')}>Dismiss</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'appeals' && (
        <div className="card table-wrap">
          <table className="table">
            <thead><tr><th>User</th><th>Appeal</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {appeals.map((a) => (
                <tr key={a.id}>
                  <td>{a.profiles?.username || a.user_id.slice(0, 8)}</td>
                  <td>{a.appeal_text}</td>
                  <td>{a.status}</td>
                  <td className="row">
                    <button className="btn btn-primary btn-sm" onClick={() => updateAppeal(a.id, a.user_id, 'approved')}>Approve</button>
                    <button className="btn btn-danger btn-sm" onClick={() => updateAppeal(a.id, a.user_id, 'denied')}>Deny</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'apps' && (
        <div className="card table-wrap">
          <table className="table">
            <thead><tr><th>Org</th><th>Character</th><th>Experience</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {apps.map((a) => (
                <tr key={a.id}>
                  <td>{a.organization}</td>
                  <td>{a.character_name}</td>
                  <td>{a.experience}</td>
                  <td>{a.status}</td>
                  <td className="row">
                    <button className="btn btn-primary btn-sm" onClick={() => updateApp(a.id, 'accepted')}>Accept</button>
                    <button className="btn btn-danger btn-sm" onClick={() => updateApp(a.id, 'rejected')}>Reject</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'users' && isAdmin && (
        <div className="card table-wrap">
          <table className="table">
            <thead><tr><th>Username</th><th>Role</th><th>Ban Status</th><th>Actions</th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.username}</td>
                  <td>
                    <select className="select" value={u.role} onChange={(e) => setRole(u.id, e.target.value)}>
                      <option value="member">member</option>
                      <option value="vip">vip</option>
                      <option value="moderator">moderator</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td>{u.is_banned ? 'Banned' : 'Active'}</td>
                  <td>
                    <button className="btn btn-danger btn-sm" onClick={() => toggleBan(u)}>
                      {u.is_banned ? 'Unban' : 'Ban'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
