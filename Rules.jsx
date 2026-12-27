import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

export default function Rules() {
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from('rules').select('*').order('sort_order').then(({ data }) => {
      setRules(data || []);
      setLoading(false);
    });
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="stack">
      <h1 style={{ fontFamily: 'Rajdhani, sans-serif', fontSize: '1.7rem' }}>Rules & Guidelines</h1>
      {rules.map((r) => (
        <div key={r.id} className="card card-body">
          <div className="muted small" style={{ textTransform: 'uppercase' }}>{r.section}</div>
          <h3 style={{ marginTop: 2 }}>{r.title}</h3>
          <p className="muted" style={{ marginTop: 6 }}>{r.description}</p>
        </div>
      ))}
    </div>
  );
}
