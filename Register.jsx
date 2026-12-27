import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';

export default function Register() {
  const [username, setUsername] = useState('');
  const [characterName, setCharacterName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    const cleanUser = username.trim();
    if (!/^[a-zA-Z0-9_]{3,24}$/.test(cleanUser)) {
      return setError('Username must be 3-24 characters (letters, numbers, underscores).');
    }
    setLoading(true);
    const { data, error: err } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { username: cleanUser, character_name: characterName.trim() || cleanUser }
      }
    });
    setLoading(false);
    if (err) return setError(err.message);
    if (data.session) {
      navigate('/');
    } else {
      setInfo('Account created! Check your email to confirm your account before signing in.');
    }
  }

  return (
    <div style={{ maxWidth: 460, margin: '24px auto' }} className="card">
      <div className="card-header"><h2>Create Account</h2></div>
      <div className="card-body">
        {error && <div className="alert alert-error">{error}</div>}
        {info && <div className="alert alert-success">{info}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Username</label>
            <input className="input" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="ApexViper" required />
          </div>
          <div className="form-group">
            <label className="form-label">In-Character Name (Optional)</label>
            <input className="input" value={characterName} onChange={(e) => setCharacterName(e.target.value)} placeholder="Marcus Vance" />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Password (min 6 chars)</label>
            <input className="input" type="password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <button className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Creating...' : 'Register'}
          </button>
        </form>
        <div className="muted small" style={{ marginTop: 14, textAlign: 'center' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--accent-hover)' }}>Sign in</Link>
        </div>
      </div>
    </div>
  );
}
