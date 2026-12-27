import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ForumCategory from './pages/ForumCategory.jsx';
import ThreadView from './pages/ThreadView.jsx';
import CreateThread from './pages/CreateThread.jsx';
import Members from './pages/Members.jsx';
import Profile from './pages/Profile.jsx';
import Messages from './pages/Messages.jsx';
import Notifications from './pages/Notifications.jsx';
import Search from './pages/Search.jsx';
import Rules from './pages/Rules.jsx';
import BanAppeals from './pages/BanAppeals.jsx';
import OrgApplications from './pages/OrgApplications.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forum/:categoryId" element={<ForumCategory />} />
        <Route path="/thread/:threadId" element={<ThreadView />} />
        <Route path="/members" element={<Members />} />
        <Route path="/profile/:userId" element={<Profile />} />
        <Route path="/search" element={<Search />} />
        <Route path="/rules" element={<Rules />} />

        <Route path="/create-thread" element={<ProtectedRoute><CreateThread /></ProtectedRoute>} />
        <Route path="/edit-thread/:threadId" element={<ProtectedRoute><CreateThread /></ProtectedRoute>} />
        <Route path="/messages" element={<ProtectedRoute><Messages /></ProtectedRoute>} />
        <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
        <Route path="/appeals" element={<ProtectedRoute><BanAppeals /></ProtectedRoute>} />
        <Route path="/applications" element={<ProtectedRoute><OrgApplications /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute roles={['admin', 'moderator']}><AdminDashboard /></ProtectedRoute>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
