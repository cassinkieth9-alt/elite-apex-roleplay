import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="row" style={{ justifyContent: 'center', marginBottom: 6 }}>
        <Link to="/rules">Server Rules</Link>
        <span>•</span>
        <Link to="/applications">Organizations</Link>
        <span>•</span>
        <Link to="/appeals">Ban Appeals</Link>
        <span>•</span>
        <Link to="/search">Search</Link>
      </div>
      <div>ELITE APEX ROLEPLAY — Independent Gaming Roleplay Community</div>
    </footer>
  );
}
