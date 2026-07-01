import React from 'react';
import { useApp } from '../context/AppContext';
import { Home, MessageSquare, User, ChevronLeft, LogOut, Plus, Bell, Briefcase } from 'lucide-react';
import LogoSvg from '../assets/logo.svg';

export default function MobileFrame({ children, title }) {
  const { user, view, navigateTo, logout } = useApp();

  // Determine back navigation path
  const handleBack = () => {
    if (view === 'job-details') {
      navigateTo(user.role === 'client' ? 'client-dashboard' : 'provider-dashboard');
    } else if (view === 'chat') {
      navigateTo('job-details');
    } else if (view === 'new-job') {
      navigateTo('client-dashboard');
    } else if (view === 'profile') {
      navigateTo(user.role === 'client' ? 'client-dashboard' : 'provider-dashboard');
    } else if (view === 'admin-dashboard') {
      navigateTo('profile');
    }
  };

  // Hide frame elements on login/register view
  const isAuthView = view === 'login' || view === 'register';

  if (isAuthView) {
    return (
      <div className="app-container">
        {/* Mock Status Bar */}
        <div style={{
          height: '24px',
          padding: '0 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '0.75rem',
          fontWeight: '600',
          color: '#555',
          backgroundColor: '#fff',
          zIndex: 1001,
          position: 'relative'
        }}>
          <span>19:46</span>
          <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
            <span>5G</span>
            <div style={{ width: '16px', height: '9px', border: '1px solid #555', borderRadius: '2px', padding: '1px', display: 'flex' }}>
              <div style={{ flex: 1, backgroundColor: '#555', borderRadius: '1px' }}></div>
            </div>
          </div>
        </div>
        {children}
      </div>
    );
  }

  const showBackButton = ['job-details', 'chat', 'new-job', 'profile', 'admin-dashboard'].includes(view);

  return (
    <div className="app-container">
      {/* Mock Status Bar */}
      <div style={{
        height: '24px',
        padding: '0 20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontSize: '0.75rem',
        fontWeight: '600',
        color: '#555',
        backgroundColor: '#fff',
        zIndex: 1001,
        position: 'relative'
      }}>
        <span>19:46</span>
        <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
          <span>5G</span>
          <div style={{ width: '16px', height: '9px', border: '1px solid #555', borderRadius: '2px', padding: '1px', display: 'flex' }}>
            <div style={{ flex: 1, backgroundColor: '#555', borderRadius: '1px' }}></div>
          </div>
        </div>
      </div>

      {/* App Header */}
      <header className="app-header">
        {showBackButton ? (
          <button className="btn-icon-header" onClick={handleBack}>
            <ChevronLeft size={24} />
          </button>
        ) : (
          <div className="app-logo">
            <img src={LogoSvg} alt="Necofi Isotipo" style={{ width: '24px', height: '24px' }} />
            Neco<span>fi</span>
          </div>
        )}
        
        <h2 style={{ fontSize: '1.05rem', fontWeight: '700', color: varColor('--primary') }}>
          {showBackButton ? title : ''}
        </h2>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          {!showBackButton && (
            <button className="btn-icon-header" onClick={() => {}}>
              <Bell size={20} />
            </button>
          )}
          <button className="btn-icon-header" onClick={logout} title="Cerrar Sesión">
            <LogOut size={20} color="#b23b3b" />
          </button>
        </div>
      </header>

      {/* Main Screen Container */}
      <main className="screen-content">
        {children}
      </main>

      {/* Bottom Nav Bar */}
      <nav className="nav-bar">
        <button 
          className={`nav-item ${view === (user?.role === 'client' ? 'client-dashboard' : 'provider-dashboard') ? 'active' : ''}`}
          onClick={() => navigateTo(user?.role === 'client' ? 'client-dashboard' : 'provider-dashboard')}
        >
          <Home size={22} />
          <span>Inicio</span>
        </button>

        {user?.role === 'client' ? (
          <>
            <button 
              className="nav-center-btn"
              onClick={() => navigateTo('new-job')}
              title="Publicar Trabajo"
            >
              <Plus size={26} />
            </button>
          </>
        ) : (
          <button 
            className={`nav-item ${view === 'explore' ? 'active' : ''}`}
            onClick={() => navigateTo('provider-dashboard', { exploreMap: true })}
          >
            <Briefcase size={22} />
            <span>Trabajos</span>
          </button>
        )}

        <button 
          className={`nav-item ${view === 'profile' && !viewedUser ? 'active' : ''}`}
          onClick={() => navigateTo('profile', { userId: user?.id })}
        >
          <User size={22} />
          <span>Mi Perfil</span>
        </button>
      </nav>
    </div>
  );
}

// Quick helper to read variables from style
function varColor(name) {
  return `var(${name})`;
}
