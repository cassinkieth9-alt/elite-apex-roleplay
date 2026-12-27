import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { supabase, formatTimeAgo, isValidText } from '../lib/supabase.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useNotifications } from '../context/NotificationContext.jsx';

export default function Messages() {
  const { user } = useAuth();
  const { refreshNotifications } = useNotifications();
  const [searchParams] = useSearchParams();

  const [members, setMembers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [recipientId, setRecipientId] = useState(searchParams.get('to') || '');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [status, setStatus] = useState('');

  async function load() {
    const [{ data: m }, { data: pm }] = await Promise.all([
      supabase.from('profiles').select('id, username').neq('id', user.id).order('username'),
      supabase
        .from('private_messages')
        .select('*, sender:profiles!private_messages_sender_id_fkey(username), recipient:profiles!private_messages_recipient_id_fkey(username)')
        .or(`sender_id.eq.${user.id},recipient_id.eq.${user.id}`)
        .order('created_at', { ascending: false })
        .limit(60)
    ]);
    setMembers(m || []);
    setMessages(pm || []);
    if (!recipientId && m?.[0]) setRecipientId(m[0].id);

    await supabase.from('private_messages').update({ is_read: true }).eq('recipient_id', user.id).eq('is_read', false);
    refreshNotifications();
  }

  useEffect(() => {
    if (user) load();
  }, [user?.id]);

  async function sendMessage(e) {
    e.preventDefault();
    setStatus('');
    if (!recipientId || !isValidText(body, 1, 10000)) return;
    const { error } = await supabase.from('private_messages').insert({
      sender_id: user.id,
      recipient_id: recipientId,
      subject: subject.trim() || 'Direct Message',
      body: body.trim()
    });
    if (error) return setStatus(error.message);
    setSubject('');
    setBody('');
    setStatus('Message sent.');
    load();
  }

  return (
    <div className="grid-2">
      <div className="card">
        <div className="card-header"><h2>Send Private Message</h2></div>
        <div className="card-body">
          {status && <div className="alert alert-success">{status}</div>}
          <form onSubmit={sendMessage}>
            <div className="form-group">
              <label className="form-label">Recipient</label>
              <select className="select" value={recipientId} onChange={(e) => setRecipientId(e.target.value)} required>
                {members.map((m) => <option key={m.id} value={m.id}>{m.username}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Subject</label>
              <input className="input" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Roleplay trade, alliance..." />
            </div>
            <div className="form-group">
              <label className="form-label">Message</label>
              <textarea className="textarea" value={body} onChange={(e) => setBody(e.target.value)} required />
            </div>
            <button className="btn btn-primary">Send Message</button>
          </form>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><h2>Inbox & Sent</h2></div>
        <div className="card-body stack">
          {messages.length === 0 ? (
            <div className="muted">No messages yet.</div>
          ) : (
            messages.map((m) => (
              <div key={m.id} style={{ borderBottom: '1px solid var(--border)', paddingBottom: 10 }}>
                <div className="row between small muted">
                  <span>{m.sender_id === user.id ? `To ${m.recipient?.username}` : `From ${m.sender?.username}`}</span>
                  <span>{formatTimeAgo(m.created_at)}</span>
                </div>
                <strong>{m.subject}</strong>
                <p className="small" style={{ marginTop: 4, whiteSpace: 'pre-wrap' }}>{m.body}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
