import React from 'react';
import { Link } from 'react-router-dom';
import { useNotifications } from '../context/NotificationContext.jsx';
import { formatTimeAgo } from '../lib/supabase.js';

export default function Notifications() {
  const { notifications, markAllRead } = useNotifications();

  return (
    <div className="card">
      <div className="card-header">
        <h2>Notifications</h2>
        <button className="btn btn-secondary btn-sm" onClick={markAllRead}>Mark all read</button>
      </div>
      <div>
        {notifications.length === 0 ? (
          <div className="card-body muted">No notifications yet.</div>
        ) : (
          notifications.map((n) => (
            <Link key={n.id} to={n.link || '/'} className="forum-node" style={{ opacity: n.is_read ? 0.7 : 1 }}>
              <div className="node-info">
                <div className="node-title">{n.title}</div>
                <div className="node-desc">{n.message} • {formatTimeAgo(n.created_at)}</div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
