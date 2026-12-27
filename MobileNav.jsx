import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Users, Mail, Bell, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useNotifications } from '../context/NotificationContext.jsx';

export default function MobileNav() {
  const { user, isStaff } = useAuth();
  const { unreadNotifications, unreadMessages } = useNotifications();

  return (
    <nav className="mobile-nav">
      <NavLink to="/" end className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
        <Home size={19} />
        <span>Forums</span>
      </NavLink>
      <NavLink to="/members" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
        <Users size={19} />
        <span>Members</span>
      </NavLink>
      <NavLink to="/messages" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
        <Mail size={19} />
        {unreadMessages > 0 && <span className="badge-count">{unreadMessages}</span>}
        <span>Inbox</span>
      </NavLink>
      <NavLink to="/notifications" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
        <Bell size={19} />
        {unreadNotifications > 0 && <span className="badge-count">{unreadNotifications}</span>}
        <span>Alerts</span>
      </NavLink>
      {isStaff ? (
        <NavLink to="/admin" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
          <Shield size={19} />
          <span>Staff</span>
        </NavLink>
      ) : (
        <NavLink to={user ? `/profile/${user.id}` : '/login'} className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
          <Shield size={19} />
          <span>{user ? 'Profile' : 'Login'}</span>
        </NavLink>
      )}
    </nav>
  );
}
