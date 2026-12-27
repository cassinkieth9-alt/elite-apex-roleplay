import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import MobileNav from './MobileNav.jsx';
import Footer from './Footer.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Layout() {
  const { profile } = useAuth();

  return (
    <div className="app-shell">
      <Navbar />
      <main className="main-content">
        {profile?.is_banned && (
          <div className="alert alert-error">
            <strong>Account Suspended:</strong> {profile.ban_reason || 'Your account is currently banned.'} You can still submit a Ban Appeal.
          </div>
        )}
        <Outlet />
      </main>
      <Footer />
      <MobileNav />
    </div>
  );
}
