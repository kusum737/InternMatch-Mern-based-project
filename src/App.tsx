import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';
import InternshipsPage from './pages/InternshipsPage';
import RecommendationsPage from './pages/RecommendationsPage';
import ApplicationsPage from './pages/ApplicationsPage';
import Navbar from './components/Navbar';

type Page = 'dashboard' | 'internships' | 'recommendations' | 'profile' | 'applications';

function AppInner() {
  const { user, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-xl animate-pulse" />
          <p className="text-gray-400 text-sm">Loading InternMatch...</p>
        </div>
      </div>
    );
  }

  if (!user) return <AuthPage />;

  function renderPage() {
    switch (currentPage) {
      case 'dashboard': return <DashboardPage onNavigate={setCurrentPage} />;
      case 'internships': return <InternshipsPage />;
      case 'recommendations': return <RecommendationsPage onNavigate={setCurrentPage} />;
      case 'profile': return <ProfilePage />;
      case 'applications': return <ApplicationsPage onNavigate={setCurrentPage} />;
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar currentPage={currentPage} onNavigate={setCurrentPage} />
      <main>{renderPage()}</main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}
