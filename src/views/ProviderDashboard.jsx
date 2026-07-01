// src/views/ProviderDashboard.jsx
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { dbService } from '../services/db';
import { Briefcase, MapPin, DollarSign, Calendar, MessageSquare, Star, Search, Map, List, CheckCircle, Clock } from 'lucide-react';
import MapPicker from '../components/MapPicker';

export default function ProviderDashboard() {
  const { user, jobs, navigateTo, applyToJob, completeJob } = useApp();
  const [activeTab, setActiveTab] = useState('search'); // search, applied, active
  const [viewMode, setViewMode] = useState('list'); // list, map
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Filter jobs based on selected category and "open" status
  const openJobs = jobs.filter(j => j.status === 'open');
  const filteredOpenJobs = selectedCategory === 'all' 
    ? openJobs 
    : openJobs.filter(j => j.category === selectedCategory);

  // My Applications (jobs where provider has applied and status is open)
  const appliedJobs = jobs.filter(j => j.status === 'open' && j.candidates.includes(user.id));
  
  // My Active Jobs (assigned to me)
  const activeJobs = jobs.filter(j => j.status === 'assigned' && j.providerId === user.id);
  const completedJobs = jobs.filter(j => j.status === 'completed' && j.providerId === user.id);

  const handleApply = (jobId) => {
    applyToJob(jobId);
  };

  const handleComplete = (jobId) => {
    completeJob(jobId);
  };

  // Build markers list for the Map Explorer
  const mapMarkers = filteredOpenJobs.map(job => ({
    lat: job.location.lat,
    lng: job.location.lng,
    title: job.title,
    category: job.category,
    budget: job.budget,
    onClick: () => navigateTo('job-details', { jobId: job.id })
  }));

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      
      {/* Provider welcome summary */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <img 
          src={user.avatar} 
          alt={user.name} 
          style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#fff', border: '2px solid var(--accent)' }} 
        />
        <div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--primary)' }}>Hola, {user.name}</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--accent)', fontSize: '0.85rem' }}>
            <Star size={14} fill="var(--accent)" />
            <strong>{user.rating}</strong>
            <span style={{ color: 'var(--text-muted)' }}>({user.reviewsCount} reseñas)</span>
          </div>
        </div>
      </div>

      {/* Main Tab buttons */}
      <div style={{
        display: 'flex',
        borderBottom: '2px solid var(--border)',
        marginTop: '8px'
      }}>
        {['search', 'applied', 'active'].map(t => (
          <button
            key={t}
            onClick={() => setActiveTab(t)}
            style={{
              flex: 1,
              padding: '12px 6px',
              border: 'none',
              background: 'none',
              fontSize: '0.82rem',
              fontWeight: '700',
              color: activeTab === t ? 'var(--primary)' : 'var(--text-muted)',
              borderBottom: activeTab === t ? '3px solid var(--primary)' : '3px solid transparent',
              cursor: 'pointer',
              textTransform: 'capitalize',
              transition: 'all 0.2s ease'
            }}
          >
            {t === 'search' ? 'Explorar' : t === 'applied' ? 'Postulaciones' : 'Trabajos Activos'}
          </button>
        ))}
      </div>

      {/* TAB 1: SEARCH / EXPLORE JOBS */}
      {activeTab === 'search' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {/* Category filter list horizontal */}
          <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
            <button
              onClick={() => setSelectedCategory('all')}
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                border: `1px solid ${selectedCategory === 'all' ? 'var(--primary)' : 'var(--border)'}`,
                backgroundColor: selectedCategory === 'all' ? 'var(--primary)' : '#fff',
                color: selectedCategory === 'all' ? '#fff' : 'var(--text-muted)',
                fontSize: '0.75rem',
                fontWeight: '700',
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              Todos
            </button>
            {['aseo', 'mantención', 'jardinería', 'gasfitería', 'electricidad'].map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                style={{
                  padding: '6px 14px',
                  borderRadius: '20px',
                  border: `1px solid ${selectedCategory === cat ? 'var(--primary)' : 'var(--border)'}`,
                  backgroundColor: selectedCategory === cat ? 'var(--primary)' : '#fff',
                  color: selectedCategory === cat ? '#fff' : 'var(--text-muted)',
                  fontSize: '0.75rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  textTransform: 'capitalize'
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* View selector (List / Map) */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-muted)' }}>
              Trabajos Disponibles ({filteredOpenJobs.length})
            </span>
            <div style={{
              display: 'flex',
              backgroundColor: '#fff',
              border: '1px solid var(--border)',
              borderRadius: '20px',
              padding: '2px'
            }}>
              <button
                onClick={() => setViewMode('list')}
                style={{
                  border: 'none',
                  background: viewMode === 'list' ? 'var(--primary)' : 'none',
                  color: viewMode === 'list' ? '#fff' : 'var(--text-muted)',
                  padding: '4px 10px',
                  borderRadius: '16px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '0.7rem',
                  fontWeight: '700'
                }}
              >
                <List size={12} />
                Lista
              </button>
              <button
                onClick={() => setViewMode('map')}
                style={{
                  border: 'none',
                  background: viewMode === 'map' ? 'var(--primary)' : 'none',
                  color: viewMode === 'map' ? '#fff' : 'var(--text-muted)',
                  padding: '4px 10px',
                  borderRadius: '16px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '0.7rem',
                  fontWeight: '700'
                }}
              >
                <Map size={12} />
                Mapa
              </button>
            </div>
          </div>

          {/* RENDER MODE: MAP */}
          {viewMode === 'map' ? (
            <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic', textAlign: 'center' }}>
                Toca los pines amarillos en el mapa para ver detalles y postular.
              </p>
              <MapPicker 
                readOnly={true}
                markers={mapMarkers}
              />
            </div>
          ) : (
            /* RENDER MODE: LIST */
            <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {filteredOpenJobs.length === 0 ? (
                <div style={{
                  textAlign: 'center',
                  padding: '30px 10px',
                  color: 'var(--text-muted)',
                  backgroundColor: '#fff',
                  borderRadius: 'var(--radius-md)',
                  border: '1px dashed var(--border)'
                }}>
                  <Search size={36} style={{ opacity: 0.3, marginBottom: '10px' }} />
                  <p style={{ fontSize: '0.85rem' }}>No hay ofertas disponibles en esta categoría.</p>
                </div>
              ) : (
                filteredOpenJobs.map(job => {
                  const hasApplied = job.candidates.includes(user.id);
                  return (
                    <div 
                      key={job.id} 
                      className="card card-clickable"
                      onClick={() => navigateTo('job-details', { jobId: job.id })}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <span className={`badge-category badge-${job.category}`}>{job.category}</span>
                        <strong style={{ color: 'var(--primary)', fontSize: '0.95rem' }}>
                          ${job.budget.toLocaleString('es-CL')}
                        </strong>
                      </div>
                      
                      <h4 style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--primary)' }}>
                        {job.title}
                      </h4>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <MapPin size={12} />
                          <span>{job.location.address}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Calendar size={12} />
                          <span>{job.date}</span>
                        </div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: '10px', marginTop: '4px' }}>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          Por: <strong>{job.clientName}</strong>
                        </span>
                        
                        {hasApplied ? (
                          <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--primary-light)' }}>
                            ✓ Ya postulaste
                          </span>
                        ) : (
                          <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: '2px' }}>
                            Ver Oferta →
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MY APPLICATIONS */}
      {activeTab === 'applied' && (
        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-muted)' }}>
            Tus postulaciones activas ({appliedJobs.length})
          </span>

          {appliedJobs.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '40px 20px',
              color: 'var(--text-muted)',
              backgroundColor: '#fff',
              borderRadius: 'var(--radius-md)',
              border: '1px dashed var(--border)'
            }}>
              <Clock size={36} style={{ opacity: 0.3, marginBottom: '10px' }} />
              <p style={{ fontSize: '0.85rem' }}>No has postulado a ningún trabajo recientemente.</p>
              <button 
                className="btn btn-secondary" 
                onClick={() => setActiveTab('search')} 
                style={{ width: 'auto', display: 'inline-flex', marginTop: '12px', padding: '8px 16px' }}
              >
                Buscar Trabajos
              </button>
            </div>
          ) : (
            appliedJobs.map(job => (
              <div 
                key={job.id} 
                className="card"
                style={{ opacity: 0.9 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className={`badge-category badge-${job.category}`}>{job.category}</span>
                  <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--warning)', backgroundColor: '#fff8e1', padding: '2px 8px', borderRadius: '10px' }}>
                    PENDIENTE REVISIÓN
                  </span>
                </div>

                <h4 
                  style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--primary)', cursor: 'pointer' }}
                  onClick={() => navigateTo('job-details', { jobId: job.id })}
                >
                  {job.title}
                </h4>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: '8px', marginTop: '4px', fontSize: '0.75rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>
                    Presupuesto: <strong>${job.budget.toLocaleString('es-CL')}</strong>
                  </span>
                  <button 
                    onClick={() => navigateTo('job-details', { jobId: job.id })}
                    style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: '700', cursor: 'pointer' }}
                  >
                    Ver detalles
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 3: MY ACTIVE/ASSIGNED JOBS */}
      {activeTab === 'active' && (
        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-muted)' }}>
            Trabajos en curso asignados ({activeJobs.length})
          </span>

          {activeJobs.length === 0 && completedJobs.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '40px 20px',
              color: 'var(--text-muted)',
              backgroundColor: '#fff',
              borderRadius: 'var(--radius-md)',
              border: '1px dashed var(--border)'
            }}>
              <CheckCircle size={36} style={{ opacity: 0.3, marginBottom: '10px' }} />
              <p style={{ fontSize: '0.85rem' }}>No tienes ningún trabajo asignado en este momento.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {/* Active Jobs */}
              {activeJobs.map(job => (
                <div key={job.id} className="card" style={{ borderLeft: '4px solid var(--accent)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className={`badge-category badge-${job.category}`}>{job.category}</span>
                    <strong style={{ color: 'var(--primary)', fontSize: '0.95rem' }}>
                      ${job.budget.toLocaleString('es-CL')}
                    </strong>
                  </div>

                  <h4 style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--primary)' }}>
                    {job.title}
                  </h4>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <MapPin size={12} />
                      <span>{job.location.address}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Calendar size={12} />
                      <span>Fecha Límite: {job.date}</span>
                    </div>
                  </div>

                  <div style={{ 
                    display: 'flex', 
                    flexDirection: 'column', 
                    gap: '8px', 
                    borderTop: '1px solid var(--border)', 
                    paddingTop: '10px', 
                    marginTop: '4px' 
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        Cliente: <strong>{job.clientName}</strong>
                      </span>
                      <button
                        className="btn btn-secondary"
                        onClick={() => navigateTo('chat', { chatJobId: job.id })}
                        style={{ padding: '6px 10px', fontSize: '0.75rem', width: 'auto' }}
                      >
                        <MessageSquare size={12} />
                        Coordinar por Chat
                      </button>
                    </div>

                    <button
                      className="btn btn-primary"
                      onClick={() => handleComplete(job.id)}
                      style={{ padding: '8px', fontSize: '0.75rem' }}
                    >
                      Completar y Solicitar Pago
                    </button>
                  </div>
                </div>
              ))}

              {/* Completed/History Jobs for Reference */}
              {completedJobs.map(job => (
                <div key={job.id} className="card" style={{ opacity: 0.85, backgroundColor: 'rgba(255,255,255,0.7)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="badge-category badge-completed">Completado</span>
                    <span style={{
                      padding: '2px 8px',
                      borderRadius: '10px',
                      fontSize: '0.7rem',
                      fontWeight: '700',
                      backgroundColor: job.paymentStatus === 'paid' ? '#e8f5e9' : '#fff3e0',
                      color: job.paymentStatus === 'paid' ? 'var(--success)' : 'var(--warning)'
                    }}>
                      {job.paymentStatus === 'paid' ? 'PAGO RECIBIDO' : 'PAGO EN PROCESO'}
                    </span>
                  </div>
                  <h4 style={{ fontSize: '0.9rem', fontWeight: '700', color: 'var(--text-muted)' }}>{job.title}</h4>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Monto a recibir: <strong>${job.budget.toLocaleString('es-CL')}</strong>
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
