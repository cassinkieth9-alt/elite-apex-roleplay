import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Heart, Flag, Edit, Trash2, Pin, Lock, Send } from 'lucide-react';
import { supabase, formatTimeAgo, isValidText } from '../lib/supabase.js';
import { useAuth } from '../context/AuthContext.jsx';
import Avatar from '../components/Avatar.jsx';
import RoleBadge from '../components/RoleBadge.jsx';
import ReportModal from '../components/ReportModal.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

export default function ThreadView() {
  const { threadId } = useParams();
  const { user, profile, isStaff } = useAuth();
  const navigate = useNavigate();

  const [thread, setThread] = useState(null);
  const [replies, setReplies] = useState([]);
  const [reactions, setReactions] = useState([]);
  const [replyText, setReplyText] = useState('');
  const [reportTarget, setReportTarget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  async function loadAll() {
    const [{ data: t }, { data: r }, { data: rx }] = await Promise.all([
      supabase.from('threads').select('*, author:profiles!threads_author_id_fkey(*)').eq('id', threadId).single(),
      supabase.from('replies').select('*, author:profiles!replies_author_id_fkey(*)').eq('thread_id', threadId).order('created_at'),
      supabase.from('reactions').select('*').eq('target_type', 'thread').eq('target_id', threadId)
    ]);
    setThread(t);
    setReplies(r || []);
    setReactions(rx || []);
    setLoading(false);
  }

  useEffect(() => {
    supabase.rpc('increment_thread_views', { thread_uuid: threadId });
    loadAll();
  }, [threadId]);

  async function toggleLike() {
    if (!user) return navigate('/login');
    const existing = reactions.find((x) => x.user_id === user.id);
    if (existing) {
      await supabase.from('reactions').delete().eq('id', existing.id);
    } else {
      await supabase.from('reactions').insert({
        user_id: user.id,
        target_type: 'thread',
        target_id: threadId,
        reaction_type: 'like'
      });
    }
    loadAll();
  }

  async function handleReply(e) {
    e.preventDefault();
    if (!user) return navigate('/login');
    if (!isValidText(replyText, 1, 20000)) return;
    setSending(true);
    const { error } = await supabase.from('replies').insert({
      thread_id: threadId,
      author_id: user.id,
      content: replyText.trim()
    });
    setSending(false);
    if (!error) {
      if (thread.author_id !== user.id) {
        await supabase.from('notifications').insert({
          user_id: thread.author_id,
          title: 'New Reply',
          message: `${profile?.username || 'Someone'} replied to "${thread.title}"`,
          link: `/thread/${threadId}`
        });
      }
      setReplyText('');
      loadAll();
    }
  }

  async function handleDeleteThread() {
    if (!confirm('Delete this discussion?')) return;
    await supabase.from('threads').delete().eq('id', threadId);
    navigate('/');
  }

  async function handleDeleteReply(id) {
    if (!confirm('Delete this reply?')) return;
    await supabase.from('replies').delete().eq('id', id);
    loadAll();
  }

  async function toggleModFlag(field) {
    await supabase.from('threads').update({ [field]: !thread[field] }).eq('id', threadId);
    loadAll();
  }

  if (loading) return <LoadingSpinner />;
  if (!thread) return <div className="card card-body">Thread not found.</div>;

  const canModifyThread = user && (user.id === thread.author_id || isStaff);
  const liked = user && reactions.some((x) => x.user_id === user.id);

  return (
    <div className="stack">
      <div className="card">
        <div className="card-header">
          <div>
            <h1 style={{ fontFamily: 'Rajdhani, sans-serif', fontSize: '1.45rem' }}>{thread.title}</h1>
            <div className="muted small">{thread.views} views • {thread.reply_count} replies</div>
          </div>
          {isStaff && (
            <div className="row">
              <button className="btn btn-secondary btn-sm" onClick={() => toggleModFlag('is_pinned')}>
                <Pin size={14} /> {thread.is_pinned ? 'Unpin' : 'Pin'}
              </button>
              <button className="btn btn-secondary btn-sm" onClick={() => toggleModFlag('is_locked')}>
                <Lock size={14} /> {thread.is_locked ? 'Unlock' : 'Lock'}
              </button>
            </div>
          )}
        </div>
        <div className="card-body">
          <div className="row between" style={{ marginBottom: 12 }}>
            <Link to={`/profile/${thread.author_id}`} className="row">
              <Avatar src={thread.author?.avatar_url} username={thread.author?.username} size={42} />
              <div>
                <div className="row" style={{ gap: 6 }}>
                  <strong>{thread.author?.username}</strong>
                  <RoleBadge role={thread.author?.role} />
                </div>
                <div className="muted small">{formatTimeAgo(thread.created_at)}</div>
              </div>
            </Link>
            <div className="row">
              <button className="btn btn-secondary btn-sm" onClick={toggleLike}>
                <Heart size={14} color={liked ? '#f43f5e' : undefined} /> {reactions.length}
              </button>
              {canModifyThread && (
                <>
                  <Link to={`/edit-thread/${thread.id}`} className="btn btn-secondary btn-sm"><Edit size={14} /></Link>
                  <button className="btn btn-danger btn-sm" onClick={handleDeleteThread}><Trash2 size={14} /></button>
                </>
              )}
              <button className="btn btn-secondary btn-sm" onClick={() => setReportTarget({ type: 'thread', id: thread.id })}>
                <Flag size={14} />
              </button>
            </div>
          </div>
          <p style={{ whiteSpace: 'pre-wrap' }}>{thread.content}</p>
        </div>
      </div>

      {replies.map((rep) => {
        const canModReply = user && (user.id === rep.author_id || isStaff);
        return (
          <div key={rep.id} className="card card-body">
            <div className="row between" style={{ marginBottom: 10 }}>
              <Link to={`/profile/${rep.author_id}`} className="row">
                <Avatar src={rep.author?.avatar_url} username={rep.author?.username} size={36} />
                <div>
                  <div className="row" style={{ gap: 6 }}>
                    <strong>{rep.author?.username}</strong>
                    <RoleBadge role={rep.author?.role} />
                  </div>
                  <div className="muted small">{formatTimeAgo(rep.created_at)}</div>
                </div>
              </Link>
              <div className="row">
                {canModReply && (
                  <button className="btn btn-danger btn-sm" onClick={() => handleDeleteReply(rep.id)}><Trash2 size={13} /></button>
                )}
                <button className="btn btn-secondary btn-sm" onClick={() => setReportTarget({ type: 'reply', id: rep.id })}><Flag size={13} /></button>
              </div>
            </div>
            <p style={{ whiteSpace: 'pre-wrap' }}>{rep.content}</p>
          </div>
        );
      })}

      <div className="card card-body">
        {thread.is_locked ? (
          <div className="muted">This discussion is locked.</div>
        ) : user ? (
          <form onSubmit={handleReply}>
            <div className="form-group">
              <label className="form-label">Write a Reply</label>
              <textarea
                className="textarea"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Join the roleplay discussion..."
                required
              />
            </div>
            <button className="btn btn-primary" disabled={sending}>
              <Send size={15} /> {sending ? 'Posting...' : 'Post Reply'}
            </button>
          </form>
        ) : (
          <div className="muted"><Link to="/login" style={{ color: 'var(--accent-hover)' }}>Sign in</Link> to post a reply.</div>
        )}
      </div>

      {reportTarget && (
        <ReportModal targetType={reportTarget.type} targetId={reportTarget.id} onClose={() => setReportTarget(null)} />
      )}
    </div>
  );
}
