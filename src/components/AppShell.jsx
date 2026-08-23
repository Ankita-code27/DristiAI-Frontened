import { useState } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { useAuth } from '../context/AuthContext';

const TITLES = {
  '/dashboard': 'Dashboard',
  '/screening/new': 'New screening',
  '/patients': 'Patients',
  '/referrals': 'Referrals',
  '/analytics': 'Analytics',
  '/settings': 'Settings',
};

function pageTitle(pathname) {
  if (pathname.startsWith('/patients/')) return 'Patient record';
  if (pathname.includes('/explanation')) return 'AI explanation';
  if (pathname.includes('/review')) return 'Screening review';
  if (pathname.startsWith('/screening/results')) return 'Screening result';
  if (pathname.startsWith('/referrals/new')) return 'Create referral';
  return TITLES[pathname] || 'DrishtiAI';
}

export default function AppShell() {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="flex min-h-screen bg-paper">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar title={pageTitle(location.pathname)} onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 px-4 py-6 lg:px-8 lg:py-8">
          <div key={location.pathname} className="route-fade">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
