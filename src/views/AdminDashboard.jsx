// src/views/AdminDashboard.jsx
import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { dbService } from '../services/db';
import { useRealFirebase } from '../services/firebase';
import { Shield, Users, Briefcase, Database, RefreshCw, PlusCircle, Play, ArrowLeft, Terminal, DollarSign } from 'lucide-react';

export default function AdminDashboard() {
  const { navigateTo, refreshJobs, approveBiometrics } = useApp();
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [logs, setLogs] = useState([]);
  const [dbMode, setDbMode] = useState('LocalStorage Simulado');

  useEffect(() => {
    loadAdminData();
    addLog('System', 'Panel de Administración cargado correctamente.');
    if (useRealFirebase) {
      setDbMode('Firebase Real (Firestore)');
      addLog('Firebase', 'Conexión establecida con Firestore.');
    } else {
      addLog('Storage', 'Corriendo en modo local LocalStorage.');
    }
  }, []);

  const loadAdminData = () => {
    setUsers(dbService.getUsers());
    setJobs(dbService.getJobs());
  };

  const addLog = (source, message) => {
    const time = new Date().toLocaleTimeString('es-CL');
    setLogs(prev => [`[${time}] [${source}] ${message}`, ...prev.slice(0, 19)]);
  };

  const handleResetDB = () => {
    if (window.confirm('¿Estás seguro de restablecer la base de datos a sus valores iniciales? Se perderán las modificaciones locales.')) {
      localStorage.removeItem('necofi_users');
      localStorage.removeItem('necofi_jobs');
      localStorage.removeItem('necofi_messages');
      localStorage.removeItem('necofi_session');
      addLog('Database', 'Limpieza de LocalStorage ejecutada.');
      
      // Reload and redirect to login
      alert('Base de datos restablecida. Reiniciando sesión.');
      window.location.reload();
    }
  };

  const handleInjectJob = () => {
    const randomTitles = [
      'Reparación de filtración en cocina',
      'Aseo Express departamento en Santiago Centro',
      'Mantención de tablero eléctrico en Providencia',
      'Poda de árboles y desmalezado parcela en Pirque',
      'Instalación de grifería y llaves de paso'
    ];
    
    const randomCategories = ['gasfitería', 'aseo', 'electricidad', 'jardinería', 'gasfitería'];
    const randomBudgets = [30000, 25000, 45000, 60000, 35000];
    const randomIndex = Math.floor(Math.random() * randomTitles.length);

    const mockJob = {
      title: randomTitles[randomIndex],
      description: `Inyección automática desde panel de administración. Se requiere servicio profesional calificado para ${randomTitles[randomIndex].toLowerCase()}. Disponibilidad inmediata.`,
      category: randomCategories[randomIndex],
      budget: randomBudgets[randomIndex],
      date: new Date().toISOString().split('T')[0],
      time: '14:00',
      location: { lat: -33.4489, lng: -70.6693, address: 'Santiago Centro, Región Metropolitana, Chile' },
      image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=600',
      clientId: 'client_1',
      clientName: 'Sofía Rodríguez',
      clientAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150',
      candidates: []
    };

    dbService.createJob(mockJob);
    refreshJobs();
    loadAdminData();
    addLog('Database', `Trabajo inyectado con éxito: "${mockJob.title}".`);
  };

  const handleSimulateApply = () => {
    const openJobs = jobs.filter(j => j.status === 'open');
    if (openJobs.length === 0) {
      alert('No hay trabajos abiertos para simular postulación.');
      return;
    }

    const job = openJobs[0];
    const providers = users.filter(u => u.role === 'provider');
    const randomProvider = providers[Math.floor(Math.random() * providers.length)];

    const res = dbService.applyToJob(job.id, randomProvider.id);
    if (res.success) {
      refreshJobs();
      loadAdminData();
      addLog('Database', `Prestador "${randomProvider.name}" postuló al trabajo "${job.title}".`);
    } else {
      addLog('Error', res.error || 'Fallo en postulación.');
    }
  };

  const handleApproveVerification = (userId) => {
    const res = dbService.approveBiometricsVerification(userId);
    if (res.success) {
      approveBiometrics(userId);
      loadAdminData();
      addLog('Biometrics', `Identidad verificada con éxito para el usuario ID ${userId}.`);
    }
  };

  // Calculate volume
  const totalVolume = jobs.reduce((sum, j) => sum + j.budget, 0);

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '14px', paddingBottom: '30px' }}>
      
      {/* Admin stats */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
        <div className="admin-card-metric">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: '800', opacity: 0.8 }}>USUARIOS</span>
            <Users size={16} />
          </div>
          <strong style={{ fontSize: '1.4rem' }}>{users.length}</strong>
        </div>

        <div className="admin-card-metric">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: '800', opacity: 0.8 }}>TRABAJOS</span>
            <Briefcase size={16} />
          </div>
          <strong style={{ fontSize: '1.4rem' }}>{jobs.length}</strong>
        </div>
      </div>

      <div className="card" style={{ padding: '14px', backgroundColor: 'var(--primary-glow)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
          <span>Estado del Servidor:</span>
          <strong style={{ color: 'var(--primary)' }}>En Línea</strong>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginTop: '6px' }}>
          <span>Base de Datos:</span>
          <strong style={{ color: 'var(--accent)' }}>{dbMode}</strong>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginTop: '6px' }}>
          <span>Volumen Monetario:</span>
          <strong style={{ color: 'var(--success)' }}>${totalVolume.toLocaleString('es-CL')} CLP</strong>
        </div>
      </div>

      {/* Admin Controls */}
      <div className="card">
        <h4 style={{ fontSize: '0.85rem', fontWeight: '800', color: 'var(--primary)', borderBottom: '1px solid var(--border)', paddingBottom: '6px' }}>
          Consola de Control Demo
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '6px' }}>
          <button 
            className="btn btn-secondary" 
            onClick={handleInjectJob}
            style={{ fontSize: '0.8rem', justifyContent: 'flex-start', padding: '10px' }}
          >
            <PlusCircle size={16} color="var(--primary)" />
            Inyectar Trabajo en Chile
          </button>
          
          <button 
            className="btn btn-secondary" 
            onClick={handleSimulateApply}
            style={{ fontSize: '0.8rem', justifyContent: 'flex-start', padding: '10px' }}
          >
            <Play size={16} color="var(--primary)" />
            Simular Postulación Random
          </button>

          {users.filter(u => u.verificationStatus === 'review').map(u => (
            <button 
              key={u.id}
              className="btn btn-secondary" 
              onClick={() => handleApproveVerification(u.id)}
              style={{ fontSize: '0.8rem', justifyContent: 'space-between', padding: '10px', backgroundColor: 'rgba(45, 138, 129, 0.12)', border: '1.5px solid var(--success)' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Shield size={16} color="var(--success)" />
                <span>Aprobar Biometría: {u.name} ({u.rut})</span>
              </div>
              <strong style={{ color: 'var(--success)' }}>APROBAR</strong>
            </button>
          ))}
          
          <button 
            className="btn btn-danger" 
            onClick={handleResetDB}
            style={{ fontSize: '0.8rem', justifyContent: 'flex-start', padding: '10px' }}
          >
            <RefreshCw size={16} />
            Restablecer BD Local (Limpiar)
          </button>
        </div>
      </div>

      {/* Audit Logs Console */}
      <div className="card" style={{ backgroundColor: '#1e1b18', color: '#10b981', border: '1px solid #332d27' }}>
        <h4 style={{ fontSize: '0.8rem', fontWeight: '800', color: '#fff', borderBottom: '1px solid #332d27', paddingBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Terminal size={14} />
          Logs de Transacciones
        </h4>
        <div style={{
          height: '110px',
          overflowY: 'auto',
          fontFamily: 'monospace',
          fontSize: '0.72rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
          padding: '6px 0'
        }}>
          {logs.map((log, i) => (
            <div key={i} style={{ lineBreak: 'anywhere' }}>{log}</div>
          ))}
        </div>
      </div>

      {/* Back button */}
      <button 
        className="btn btn-primary" 
        onClick={() => navigateTo('profile')}
        style={{ marginTop: '10px' }}
      >
        <ArrowLeft size={16} />
        Volver al Perfil
      </button>

    </div>
  );
}
