import React, { useState } from 'react';
import { X, Flag } from 'lucide-react';
import { supabase, isValidText } from '../lib/supabase.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function ReportModal({ targetType, targetId, onClose }) {
  const { user } = useAuth();
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!user) return setError('You must be signed in to report.');
    if (!isValidText(reason, 5, 1500)) return setError('Please provide at least 5 characters.');
    setSubmitting(true);
    setError('');
    const { error: err } = await supabase.from('reports').insert({
      reporter_id: user.id,
      target_type: targetType,
      target_id: String(targetId),
      reason: reason.trim()
    });
    setSubmitting(false);
    if (err) return setError(err.message);
    setDone(true);
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="card-header">
          <div className="row"><Flag size={16} /><h3>Report {targetType}</h3></div>
          <button onClick={onClose}><X size={18} /></button>
        </div>
        <div className="card-body">
          {done ? (
            <div className="stack">
              <div className="alert alert-success">Report submitted to the moderation team.</div>
              <button className="btn btn-primary" onClick={onClose}>Close</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              {error && <div className="alert alert-error">{error}</div>}
              <div className="form-group">
                <label className="form-label">Reason for report</label>
                <textarea
                  className="textarea"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Describe rule violations, spam, or abusive behavior..."
                  required
                />
              </div>
              <div className="row" style={{ justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Sending...' : 'Submit Report'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
