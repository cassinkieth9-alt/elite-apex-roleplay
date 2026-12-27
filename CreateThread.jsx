import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { supabase, isValidText } from '../lib/supabase.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function CreateThread() {
  const { threadId } = useParams();
  const [searchParams] = useSearchParams();
  const { user, isStaff } = useAuth();
  const navigate = useNavigate();

  const [subcategories, setSubcategories] = useState([]);
  const [subcategoryId, setSubcategoryId] = useState(searchParams.get('sub') || '');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isAnnouncement, setIsAnnouncement] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    supabase.from('subcategories').select('id, name').order('sort_order').then(({ data }) => {
      setSubcategories(data || []);
      if (!subcategoryId && data?.[0]) setSubcategoryId(data[0].id);
    });

    if (threadId) {
      supabase.from('threads').select('*').eq('id', threadId).single().then(({ data }) => {
        if (data) {
          setSubcategoryId(data.subcategory_id);
          setTitle(data.title);
          setContent(data.content);
          setIsAnnouncement(data.is_announcement);
        }
      });
    }
  }, [threadId]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!isValidText(title, 4, 180)) return setError('Title must be 4-180 characters.');
    if (!isValidText(content, 2, 30000)) return setError('Content must be at least 2 characters.');
    setSaving(true);

    if (threadId) {
      const { error: err } = await supabase
        .from('threads')
        .update({
          title: title.trim(),
          content: content.trim(),
          is_announcement: isStaff ? isAnnouncement : false,
          updated_at: new Date().toISOString()
        })
        .eq('id', threadId);
      setSaving(false);
      if (err) return setError(err.message);
      navigate(`/thread/${threadId}`);
    } else {
      const { data, error: err } = await supabase
        .from('threads')
        .insert({
          subcategory_id: subcategoryId,
          author_id: user.id,
          title: title.trim(),
          content: content.trim(),
          is_announcement: isStaff ? isAnnouncement : false
        })
        .select('id')
        .single();
      setSaving(false);
      if (err) return setError(err.message);
      navigate(`/thread/${data.id}`);
    }
  }

  return (
    <div style={{ maxWidth: 760, margin: '0 auto' }} className="card">
      <div className="card-header"><h2>{threadId ? 'Edit Discussion' : 'Create Discussion'}</h2></div>
      <div className="card-body">
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          {!threadId && (
            <div className="form-group">
              <label className="form-label">Forum Section</label>
              <select className="select" value={subcategoryId} onChange={(e) => setSubcategoryId(e.target.value)} required>
                {subcategories.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          )}
          <div className="form-group">
            <label className="form-label">Title</label>
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Content</label>
            <textarea className="textarea" style={{ minHeight: 200 }} value={content} onChange={(e) => setContent(e.target.value)} required />
          </div>
          {isStaff && (
            <div className="form-group">
              <label className="row small">
                <input type="checkbox" checked={isAnnouncement} onChange={(e) => setIsAnnouncement(e.target.checked)} />
                Mark as Official Announcement
              </label>
            </div>
          )}
          <div className="row">
            <button className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : threadId ? 'Save Changes' : 'Publish Thread'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
