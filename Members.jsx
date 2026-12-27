import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase, isUserOnline, formatTimeAgo } from '../lib/supabase.js';
import Avatar from '../components/Avatar.jsx';
import RoleBadge from '../components/RoleBadge.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

export default function Members() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from('profiles').select('*').order('post_count', { ascending: false }).limit(100).then(({ data }) => {
      setMembers(data || []);
      setLoading(false);
    });
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="stack">
      <h1 style={{ fontFamily: 'Rajdhani, sans-serif', fontSize: '1.7rem' }}>Community Members</h1>
      <div className="grid-2">
        {members.map((m) => {
          const online = isUserOnline(m.last_seen);
          return (
            <Link key={m.id} to={`/profile/${m.id}`} className="card card-body row between">
              <div className="row">
                <Avatar src={m.avatar_url} username={m.username} size={46} />
                <div>
                  <div className="row" style={{ gap: 6 }}>
                    <strong>{m.username}</strong>
                    <RoleBadge role={m.role} />
                  </div>
                  <div className="muted small">
                    <span className={online ? 'online-dot' : 'offline-dot'} style={{ marginRight: 6 }} />
                    {online ? 'Online' : `Seen ${formatTimeAgo(m.last_seen)}`}
                  </div>
                </div>
              </div>
              <div className="muted small">{m.post_count} posts</div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
