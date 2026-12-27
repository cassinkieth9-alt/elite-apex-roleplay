import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search as SearchIcon } from 'lucide-react';
import { supabase } from '../lib/supabase.js';
import Avatar from '../components/Avatar.jsx';

export default function Search() {
  const [query, setQuery] = useState('');
  const [threads, setThreads] = useState([]);
  const [members, setMembers] = useState([]);
  const [searched, setSearched] = useState(false);

  async function handleSearch(e) {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    const [{ data: t }, { data: m }] = await Promise.all([
      supabase.from('threads').select('id, title, content').ilike('title', `%${q}%`).limit(25),
      supabase.from('profiles').select('id, username, character_name, avatar_url').ilike('username', `%${q}%`).limit(25)
    ]);
    setThreads(t || []);
    setMembers(m || []);
    setSearched(true);
  }

  return (
    <div className="stack">
      <form onSubmit={handleSearch} className="row">
        <input className="input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search discussions or members..." />
        <button className="btn btn-primary"><SearchIcon size={16} /> Search</button>
      </form>

      {searched && (
        <div className="grid-2">
          <div className="card">
            <div className="card-header"><h3>Discussions ({threads.length})</h3></div>
            {threads.length === 0 ? (
              <div className="card-body muted">No matching discussions.</div>
            ) : (
              threads.map((t) => (
                <Link key={t.id} to={`/thread/${t.id}`} className="forum-node">
                  <div className="node-info"><div className="node-title">{t.title}</div></div>
                </Link>
              ))
            )}
          </div>
          <div className="card">
            <div className="card-header"><h3>Members ({members.length})</h3></div>
            {members.length === 0 ? (
              <div className="card-body muted">No matching members.</div>
            ) : (
              members.map((m) => (
                <Link key={m.id} to={`/profile/${m.id}`} className="forum-node">
                  <Avatar src={m.avatar_url} username={m.username} size={34} />
                  <div className="node-info"><div className="node-title">{m.username}</div></div>
                </Link>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
