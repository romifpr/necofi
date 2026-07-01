// src/App.jsx
import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import MobileFrame from './components/MobileFrame';
import LoginView from './views/LoginView';
import ClientDashboard from './views/ClientDashboard';
import ProviderDashboard from './views/ProviderDashboard';
import NewJobView from './views/NewJobView';
import JobDetailsView from './views/JobDetailsView';
import ChatView from './views/ChatView';
import ProfileView from './views/ProfileView';
import AdminDashboard from './views/AdminDashboard';

function AppContent() {
  const { view, currentJob, chatJob, viewedUser } = useApp();

  // Dynamically set titles for back navigation headers
  let viewTitle = '';
  if (view === 'job-details') {
    viewTitle = 'Detalles del Trabajo';
  } else if (view === 'chat') {
    viewTitle = 'Chat Coordinación';
  } else if (view === 'new-job') {
    viewTitle = 'Publicar Oferta';
  } else if (view === 'profile') {
    viewTitle = viewedUser ? 'Perfil del Usuario' : 'Mi Perfil';
  } else if (view === 'admin-dashboard') {
    viewTitle = 'Panel de Administración';
  }

  const renderActiveView = () => {
    switch (view) {
      case 'login':
        return <LoginView />;
      case 'client-dashboard':
        return <ClientDashboard />;
      case 'provider-dashboard':
        return <ProviderDashboard />;
      case 'new-job':
        return <NewJobView />;
      case 'job-details':
        return <JobDetailsView />;
      case 'chat':
        return <ChatView />;
      case 'profile':
        return <ProfileView />;
      case 'admin-dashboard':
        return <AdminDashboard />;
      default:
        return <LoginView />;
    }
  };

  return (
    <MobileFrame title={viewTitle}>
      {renderActiveView()}
    </MobileFrame>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
