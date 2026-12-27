import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { supabase, isUserOnline, formatTimeAgo } from '../lib/supabase.js';
import { useAuth } from '../context/AuthContext.jsx';
import Avatar from '../components/Avatar.jsx';
import RoleBadge from '../components/RoleBadge.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

export default function Profile() {
  const { userId } = useParams();
  const { user, refreshProfile } = useAuth();
  const [member, setMember] = useState(null);
  const [threads, setThreads] = useState([]);
  const [avatarUrl, setAvatarUrl] = useState('');
  const [characterName, setCharacterName] = useState('');
  const [bio, setBio] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [{ data: p }, { data: t }] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', userId).single(),
        supabase.from('threads').select('id, title, created_at').eq('author_id', userId).order('created_at', { ascending: false }).limit(20)
      ]);
      setMember(p);
      setThreads(t || []);
      if (p) {
        setAvatarUrl(p.avatar_url || '');
        setCharacterName(p.character_name || '');
        setBio(p.bio || '');
      }
      setLoading(false);
    }
    load();
  }, [userId]);

  async function saveProfile(e) {
    e.preventDefault();
    setMsg('');
    const { error } = await supabase
      .from('profiles')
      .update({
        avatar_url: avatarUrl.trim() || null,
        character_name: characterName.trim(),
        bio: bio.trim()
      })
      .eq('id', user.id);
    if (error) return setMsg(error.message);
    setMsg('Profile updated.');
    refreshProfile();
    setMember((prev) => ({ ...prev, avatar_url: avatarUrl.trim() || null, character_name: characterName.trim(), bio: bio.trim() }));
  }

  if (loading) return <LoadingSpinner />;
  if (!member) return <div className="card card-body">Profile not found.</div>;

  const isOwn = user?.id === member.id;

  return (
    <div className="stack">
      <div className="card card-body row between">
        <div className="row">
          <Avatar src={member.avatar_url} username={member.username} size={72} />
          <div>
            <div className="row" style={{ gap: 8 }}>
              <h1 style={{ fontFamily: 'Rajdhani, sans-serif', fontSize: '1.6rem' }}>{member.username}</h1>
              <RoleBadge role={member.role} />
            </div>
            <div className="muted small">IC: {member.character_name || 'Unset'} • {member.post_count} posts</div>
            <div className="muted small">
              <span className={isUserOnline(member.last_seen) ? 'online-dot' : 'offline-dot'} style={{ marginRight: 6 }} />
              {isUserOnline(member.last_seen) ? 'Online' : `Last seen ${formatTimeAgo(member.last_seen)}`}
            </div>
          </div>
        </div>
        {!isOwn && user && (
          <Link to={`/messages?to=${member.id}`} className="btn btn-primary">Send Message</Link>
        )}
      </div>

      {member.bio && (
        <div className="card card-body">
          <div className="form-label">Biography</div>
          <p style={{ whiteSpace: 'pre-wrap' }}>{member.bio}</p>
        </div>
      )}

      {isOwn && (
        <div className="card">
          <div className="card-header"><h3>Edit Profile</h3></div>
          <div className="card-body">
            {msg && <div className="alert alert-success">{msg}</div>}
            <form onSubmit={saveProfile}>
              <div className="form-group">
                <label className="form-label">Avatar Image URL</label>
                <input className="input" value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} placeholder="https://..." />
              </div>
              <div className="form-group">
                <label className="form-label">Character Name</label>
                <input className="input" value={characterName} onChange={(e) => setCharacterName(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Bio</label>
                <textarea className="textarea" value={bio} onChange={(e) => setBio(e.target.value)} />
              </div>
              <button className="btn btn-primary">Save Profile</button>
            </form>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-header"><h3>Recent Discussions</h3></div>
        {threads.length === 0 ? (
          <div className="card-body muted">No discussions yet.</div>
        ) : (
          threads.map((t) => (
            <Link key={t.id} to={`/thread/${t.id}`} className="forum-node">
              <div className="node-info">
                <div className="node-title">{t.title}</div>
                <div className="node-desc">{formatTimeAgo(t.created_at)}</div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
