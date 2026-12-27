import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Megaphone, MessageSquare, Shield, Flame, Wrench, Scale, PlusCircle } from 'lucide-react';
import { supabase, formatTimeAgo } from '../lib/supabase.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

const ICONS = { Megaphone, MessageSquare, Shield, Flame, Wrench, Scale };

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [stats, setStats] = useState({ threads: 0, replies: 0, members: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [{ data: cats }, { data: subs }, { data: ann }, { count: tCount }, { count: rCount }, { count: mCount }] =
        await Promise.all([
          supabase.from('categories').select('*').order('sort_order'),
          supabase.from('subcategories').select('*').order('sort_order'),
          supabase.from('threads').select('id, title, created_at').eq('is_announcement', true).order('created_at', { ascending: false }).limit(5),
          supabase.from('threads').select('*', { count: 'exact', head: true }),
          supabase.from('replies').select('*', { count: 'exact', head: true }),
          supabase.from('profiles').select('*', { count: 'exact', head: true })
        ]);

      const grouped = (cats || []).map((cat) => ({
        ...cat,
        subcategories: (subs || []).filter((s) => s.category_id === cat.id)
      }));

      setCategories(grouped);
      setAnnouncements(ann || []);
      setStats({ threads: tCount || 0, replies: rCount || 0, members: mCount || 0 });
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return <LoadingSpinner label="Loading ELITE APEX ROLEPLAY..." />;

  return (
    <div className="stack">
      <section className="hero">
        <div>
          <h1>ELITE APEX <span style={{ color: 'var(--accent-hover)' }}>ROLEPLAY</span></h1>
          <p>
            Official community hub for storylines, faction applications, ban appeals, announcements, and live roleplay discussions.
          </p>
        </div>
        <div className="row">
          <Link to="/create-thread" className="btn btn-primary"><PlusCircle size={16} /> New Discussion</Link>
          <Link to="/applications" className="btn btn-secondary">Apply to Org</Link>
        </div>
      </section>

      <div className="grid-4">
        <div className="card card-body"><strong>{stats.threads}</strong><div className="muted small">Discussions</div></div>
        <div className="card card-body"><strong>{stats.replies}</strong><div className="muted small">Replies</div></div>
        <div className="card card-body"><strong>{stats.members}</strong><div className="muted small">Citizens</div></div>
        <div className="card card-body"><strong style={{ color: 'var(--success)' }}>ONLINE</strong><div className="muted small">Forum Status</div></div>
      </div>

      {announcements.length > 0 && (
        <div className="card">
          <div className="card-header"><h3>Announcements</h3></div>
          <div>
            {announcements.map((a) => (
              <Link key={a.id} to={`/thread/${a.id}`} className="forum-node">
                <div className="node-icon"><Megaphone size={18} /></div>
                <div className="node-info">
                  <div className="node-title">{a.title}</div>
                  <div className="node-desc">{formatTimeAgo(a.created_at)}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {categories.map((cat) => (
        <div key={cat.id} className="card">
          <div className="card-header">
            <div>
              <h2>{cat.name}</h2>
              {cat.description && <div className="muted small">{cat.description}</div>}
            </div>
          </div>
          <div>
            {cat.subcategories.map((sub) => {
              const Icon = ICONS[sub.icon] || MessageSquare;
              return (
                <Link key={sub.id} to={`/forum/${sub.id}`} className="forum-node">
                  <div className="node-icon"><Icon size={20} /></div>
                  <div className="node-info">
                    <div className="node-title">{sub.name}</div>
                    <div className="node-desc">{sub.description}</div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
