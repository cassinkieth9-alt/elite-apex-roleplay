import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Bell, Mail, Search, ShieldAlert, LogOut, PlusCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useNotifications } from '../context/NotificationContext.jsx';
import Avatar from './Avatar.jsx';

export default function Navbar() {
  const { user, profile, isStaff, signOut } = useAuth();
  const { unreadNotifications, unreadMessages } = useNotifications();
  const navigate = useNavigate();

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <div className="brand-mark">EA</div>
          <span>ELITE APEX <span className="accent">RP</span></span>
        </Link>

        <nav className="nav-links">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Forums</NavLink>
          <NavLink to="/members" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Members</NavLink>
          <NavLink to="/applications" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Organizations</NavLink>
          <NavLink to="/rules" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Rules</NavLink>
          <NavLink to="/appeals" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Appeals</NavLink>
          {isStaff && (
            <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <ShieldAlert size={15} /> Staff
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          <button className="icon-btn" title="Search" onClick={() => navigate('/search')}>
            <Search size={18} />
          </button>

          {user ? (
            <>
              <Link to="/create-thread" className="btn btn-primary btn-sm">
                <PlusCircle size={15} /> <span className="hidden-sm">Post</span>
              </Link>
              <Link to="/messages" className="icon-btn" title="Messages">
                <Mail size={18} />
                {unreadMessages > 0 && <span className="badge-count">{unreadMessages}</span>}
              </Link>
              <Link to="/notifications" className="icon-btn" title="Notifications">
                <Bell size={18} />
                {unreadNotifications > 0 && <span className="badge-count">{unreadNotifications}</span>}
              </Link>
              <Link to={`/profile/${user.id}`} title={profile?.username || 'Profile'}>
                <Avatar src={profile?.avatar_url} username={profile?.username} size={34} />
              </Link>
              <button className="icon-btn" title="Sign out" onClick={signOut}>
                <LogOut size={17} />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary btn-sm">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Join</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
