import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Pin, Lock, PlusCircle, MessageSquare, Eye } from 'lucide-react';
import { supabase, formatTimeAgo } from '../lib/supabase.js';
import RoleBadge from '../components/RoleBadge.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

export default function ForumCategory() {
  const { categoryId } = useParams();
  const [subcat, setSubcat] = useState(null);
  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [{ data: sub }, { data: list }] = await Promise.all([
        supabase.from('subcategories').select('*').eq('id', categoryId).single(),
        supabase
          .from('threads')
          .select('*, author:profiles!threads_author_id_fkey(id, username, role)')
          .eq('subcategory_id', categoryId)
          .order('is_pinned', { ascending: false })
          .order('last_reply_at', { ascending: false })
      ]);
      setSubcat(sub);
      setThreads(list || []);
      setLoading(false);
    }
    load();
  }, [categoryId]);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="stack">
      <div className="row between">
        <div>
          <h1 style={{ fontFamily: 'Rajdhani, sans-serif', fontSize: '1.7rem' }}>{subcat?.name || 'Forum'}</h1>
          <div className="muted small">{subcat?.description}</div>
        </div>
        <Link to={`/create-thread?sub=${categoryId}`} className="btn btn-primary">
          <PlusCircle size={16} /> New Thread
        </Link>
      </div>

      <div className="card">
        <div className="card-header"><h3>Discussions ({threads.length})</h3></div>
        {threads.length === 0 ? (
          <div className="card-body muted">No discussions in this section yet.</div>
        ) : (
          threads.map((t) => (
            <Link key={t.id} to={`/thread/${t.id}`} className="forum-node">
              <div className="node-info">
                <div className="row" style={{ gap: 6 }}>
                  {t.is_pinned && <Pin size={14} color="#f43f5e" />}
                  {t.is_locked && <Lock size={14} color="#9ca3af" />}
                  <span className="node-title">{t.title}</span>
                </div>
                <div className="row small muted" style={{ marginTop: 4 }}>
                  <span>{t.author?.username || 'Unknown'}</span>
                  {t.author?.role && <RoleBadge role={t.author.role} />}
                  <span>• {formatTimeAgo(t.last_reply_at)}</span>
                </div>
              </div>
              <div className="row small muted">
                <span><MessageSquare size={14} style={{ display: 'inline' }} /> {t.reply_count}</span>
                <span><Eye size={14} style={{ display: 'inline' }} /> {t.views}</span>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
