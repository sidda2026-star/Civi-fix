import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import ResidentDashboard from './pages/ResidentDashboard';
import ReportIssuePage from './pages/ReportIssuePage';
import MyReportsPage from './pages/MyReportsPage';
import IssueDetailPage from './pages/IssueDetailPage';
import MapPage from './pages/MapPage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminIssuesPage from './pages/admin/AdminIssuesPage';
import AdminIssueDetailPage from './pages/admin/AdminIssueDetailPage';
import AdminPriorityQueue from './pages/admin/AdminPriorityQueue';
import AdminAnalyticsPage from './pages/admin/AdminAnalyticsPage';

function App() {
  return (
    <Router>
      <AuthProvider>
        <NotificationProvider>
          <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100 selection:bg-teal-500 selection:text-slate-950 font-sans">
            <Navbar />
            
            <div className="flex-1">
              <Routes>
                {/* Public & Resident Routes */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/resident" element={<ResidentDashboard />} />
                <Route path="/report" element={<ReportIssuePage />} />
                <Route path="/my-reports" element={<MyReportsPage />} />
                <Route path="/issues/:id" element={<IssueDetailPage />} />
                <Route path="/map" element={<MapPage />} />

                {/* Admin Portal Routes */}
                <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/admin/issues" element={<AdminIssuesPage />} />
                <Route path="/admin/issues/:id" element={<AdminIssueDetailPage />} />
                <Route path="/admin/priority-queue" element={<AdminPriorityQueue />} />
                <Route path="/admin/analytics" element={<AdminAnalyticsPage />} />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>

            <Footer />
          </div>
        </NotificationProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
