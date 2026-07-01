// src/views/ClientDashboard.jsx
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { dbService } from '../services/db';
import { Briefcase, MapPin, DollarSign, Calendar, MessageSquare, Award, CreditCard, ChevronRight, Star, Plus, CheckCircle2, ShieldAlert } from 'lucide-react';
import PaymentModal from '../components/PaymentModal';

export default function ClientDashboard() {
  const { 
    user, 
    jobs, 
    navigateTo, 
    acceptCandidate, 
    payJob, 
    submitDetailedReview 
  } = useApp();
  
  const [activeTab, setActiveTab] = useState('open'); // open, assigned, completed
  const [selectedJobForPay, setSelectedJobForPay] = useState(null);
  
  // Detailed Rating form state
  const [ratingJobId, setRatingJobId] = useState(null);
  const [ratingComment, setRatingComment] = useState('');
  const [scores, setScores] = useState({
    punctuality: 5,
    quality: 5,
    politeness: 5,
    communication: 5,
    result: 5
  });

  const clientJobs = jobs.filter(j => j.clientId === user.id);
  
  // Map job status to tabs
  // - open -> tab "open"
  // - assigned, en_camino, iniciado -> tab "assigned"
  // - completed, rated -> tab "completed"
  const getTabCategory = (status) => {
    if (status === 'open') return 'open';
    if (['assigned', 'en_camino', 'iniciado'].includes(status)) return 'assigned';
    return 'completed';
  };

  const filteredJobs = clientJobs.filter(j => getTabCategory(j.status) === activeTab);

  // Statistics counts
  const openCount = clientJobs.filter(j => getTabCategory(j.status) === 'open').length;
  const assignedCount = clientJobs.filter(j => getTabCategory(j.status) === 'assigned').length;
  const completedCount = clientJobs.filter(j => getTabCategory(j.status) === 'completed').length;

  const handleAssign = (jobId, providerId) => {
    const res = acceptCandidate(jobId, providerId);
    if (res.success) {
      setActiveTab('assigned');
    }
  };

  const triggerPayment = (job) => {
    setSelectedJobForPay(job);
  };

  const finishPayment = () => {
    if (selectedJobForPay) {
      payJob(selectedJobForPay.id);
      setSelectedJobForPay(null);
    }
  };

  const handleDetailedReviewSubmit = (e, jobId, providerId) => {
    e.preventDefault();
    const res = submitDetailedReview(jobId, providerId, scores, ratingComment);
    if (res.success) {
      setRatingJobId(null);
      setRatingComment('');
      setScores({ punctuality: 5, quality: 5, politeness: 5, communication: 5, result: 5 });
    }
  };

  const updateCriteriaScore = (criteria, value) => {
    setScores(prev => ({ ...prev, [criteria]: value }));
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'assigned': return 'Aceptado';
      case 'en_camino': return 'En Camino';
      case 'iniciado': return 'Iniciado';
      case 'completed': return 'Finalizado';
      case 'rated': return 'Calificado';
      default: return 'Publicado';
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      
      {/* User Header Summary */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <img 
            src={user.avatar} 
            alt={user.name} 
            style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#fff', border: '2.5px solid var(--primary)' }} 
          />
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--primary)' }}>{user.name}</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{user.company || 'Persona Natural'}</p>
          </div>
        </div>

        {/* Identity verification status badge */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          backgroundColor: user.verificationStatus === 'verified' ? 'var(--success-glow)' : 'var(--warning-glow)',
          color: user.verificationStatus === 'verified' ? 'var(--success)' : 'var(--warning)',
          padding: '4px 10px',
          borderRadius: '20px',
          fontSize: '0.7rem',
          fontWeight: '800'
        }}>
          {user.verificationStatus === 'verified' ? (
            <>
              <CheckCircle2 size={12} />
              <span>Verificado</span>
            </>
          ) : (
            <>
              <ShieldAlert size={12} />
              <span>Verificar ID</span>
            </>
          )}
        </div>
      </div>

      {/* Stats summary board */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '10px',
        backgroundColor: 'var(--primary)',
        color: '#fff',
        padding: '16px',
        borderRadius: 'var(--radius-md)',
        boxShadow: 'var(--shadow-sm)'
      }}>
        <div style={{ textAlign: 'center', borderRight: '1px solid rgba(255,255,255,0.15)' }}>
          <span style={{ display: 'block', fontSize: '1.4rem', fontWeight: '800', color: 'var(--accent)' }}>{openCount}</span>
          <span style={{ fontSize: '0.65rem', opacity: 0.8, textTransform: 'uppercase' }}>Publicados</span>
        </div>
        <div style={{ textAlign: 'center', borderRight: '1px solid rgba(255,255,255,0.15)' }}>
          <span style={{ display: 'block', fontSize: '1.4rem', fontWeight: '800', color: 'var(--accent)' }}>{assignedCount}</span>
          <span style={{ fontSize: '0.65rem', opacity: 0.8, textTransform: 'uppercase' }}>Activos</span>
        </div>
        <div style={{ textAlign: 'center' }}>
          <span style={{ display: 'block', fontSize: '1.4rem', fontWeight: '800', color: 'var(--accent)' }}>{completedCount}</span>
          <span style={{ fontSize: '0.65rem', opacity: 0.8, textTransform: 'uppercase' }}>Historial</span>
        </div>
      </div>

      {/* Quick Action - Post New Job Card link */}
      <button 
        className="btn btn-primary animate-pulse"
        onClick={() => navigateTo('new-job')}
        style={{ display: 'flex', gap: '8px', padding: '13px' }}
      >
        <Plus size={18} />
        Publicar Oferta de Servicio
      </button>

      {/* Navigation tabs */}
      <div style={{
        display: 'flex',
        borderBottom: '2px solid var(--border)',
        marginTop: '8px'
      }}>
        {['open', 'assigned', 'completed'].map(t => (
          <button
            key={t}
            onClick={() => setActiveTab(t)}
            style={{
              flex: 1,
              padding: '12px 6px',
              border: 'none',
              background: 'none',
              fontSize: '0.85rem',
              fontWeight: '700',
              color: activeTab === t ? 'var(--primary)' : 'var(--text-muted)',
              borderBottom: activeTab === t ? '3px solid var(--primary)' : '3px solid transparent',
              cursor: 'pointer',
              textTransform: 'capitalize',
              transition: 'all 0.2s ease'
            }}
          >
            {t === 'open' ? 'Buscando' : t === 'assigned' ? 'Activos' : 'Finalizados'}
          </button>
        ))}
      </div>

      {/* Listings of jobs */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {filteredJobs.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '40px 20px',
            color: 'var(--text-muted)',
            backgroundColor: '#fff',
            borderRadius: 'var(--radius-md)',
            border: '1px dashed var(--border)'
          }}>
            <Briefcase size={36} style={{ opacity: 0.3, marginBottom: '10px' }} />
            <p style={{ fontSize: '0.85rem' }}>No registras solicitudes en este estado.</p>
          </div>
        ) : (
          filteredJobs.map(job => (
            <div key={job.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <span className={`badge-category badge-${job.category}`}>{job.category}</span>
                  {job.status !== 'open' && (
                    <span className="badge-status status-assigned">{getStatusLabel(job.status)}</span>
                  )}
                </div>
                <span style={{ fontSize: '1rem', fontWeight: '900', color: 'var(--primary)' }}>
                  ${job.budget.toLocaleString('es-CL')}
                </span>
              </div>

              <h4 
                style={{ fontSize: '1rem', fontWeight: '800', color: 'var(--primary)', cursor: 'pointer', letterSpacing: '-0.3px' }}
                onClick={() => navigateTo('job-details', { jobId: job.id })}
              >
                {job.title}
              </h4>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <MapPin size={14} />
                  <span>{job.location.address}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Calendar size={14} />
                  <span>{job.date} a las {job.time} hrs</span>
                </div>
              </div>

              {/* ACTION BLOCK BASED ON TAB CATEGORY */}

              {/* TAB: OPEN (Postulando) */}
              {activeTab === 'open' && (
                <div style={{ borderTop: '1px solid var(--border)', paddingTop: '10px', marginTop: '4px' }}>
                  <h5 style={{ fontSize: '0.8rem', fontWeight: '800', marginBottom: '8px', color: 'var(--primary)' }}>
                    Postulantes ({job.candidates.length})
                  </h5>
                  {job.candidates.length === 0 ? (
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>Buscando prestadores en la zona...</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {job.candidates.map(candidateId => {
                        const candidate = dbService.getUserById(candidateId);
                        if (!candidate) return null;
                        return (
                          <div 
                            key={candidateId} 
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              backgroundColor: 'var(--bg-app)',
                              padding: '10px',
                              borderRadius: '12px',
                              border: '1px solid var(--border)'
                            }}
                          >
                            <div 
                              style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
                              onClick={() => navigateTo('profile', { userId: candidateId })}
                            >
                              <img 
                                src={candidate.avatar} 
                                alt={candidate.name} 
                                style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#fff' }} 
                              />
                              <div>
                                <span style={{ display: 'block', fontSize: '0.8rem', fontWeight: '800', color: 'var(--primary)' }}>
                                  {candidate.name}
                                </span>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '2px', color: 'var(--accent)', fontSize: '0.7rem' }}>
                                  <Star size={10} fill="var(--accent)" />
                                  <span>{candidate.rating} ({candidate.reviewsCount})</span>
                                  {candidate.biometricsVerified && (
                                    <span style={{ color: 'var(--success)', fontWeight: '800', marginLeft: '4px' }}>✓ Verificado</span>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div style={{ display: 'flex', gap: '6px' }}>
                              <button
                                className="btn btn-secondary"
                                onClick={() => navigateTo('job-details', { jobId: job.id })}
                                style={{ padding: '6px 10px', fontSize: '0.75rem', width: 'auto' }}
                              >
                                Ver
                              </button>
                              <button
                                className="btn btn-primary"
                                onClick={() => handleAssign(job.id, candidateId)}
                                style={{ padding: '6px 10px', fontSize: '0.75rem', width: 'auto' }}
                              >
                                Contratar
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* TAB: ASSIGNED (Activos) */}
              {activeTab === 'assigned' && (
                <div style={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: '8px', 
                  borderTop: '1px solid var(--border)', 
                  paddingTop: '10px', 
                  marginTop: '4px' 
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <img 
                        src={dbService.getUserById(job.providerId)?.avatar} 
                        alt={job.providerName} 
                        style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#fff', border: '1.5px solid var(--border)' }} 
                      />
                      <div>
                        <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)' }}>Prestador:</span>
                        <strong style={{ fontSize: '0.82rem', color: 'var(--primary)' }}>{job.providerName}</strong>
                      </div>
                    </div>
                    
                    <button
                      className="btn btn-secondary"
                      onClick={() => navigateTo('chat', { chatJobId: job.id })}
                      style={{ padding: '6px 12px', fontSize: '0.75rem', width: 'auto' }}
                    >
                      <MessageSquare size={14} />
                      Chat
                    </button>
                  </div>
                  <button
                    className="btn btn-primary"
                    onClick={() => navigateTo('job-details', { jobId: job.id })}
                    style={{ padding: '10px', fontSize: '0.8rem' }}
                  >
                    Ver Detalles & Timeline del Servicio
                  </button>
                </div>
              )}

              {/* TAB: COMPLETED (Finalizados / Historial) */}
              {activeTab === 'completed' && (
                <div style={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: '10px', 
                  borderTop: '1px solid var(--border)', 
                  paddingTop: '10px', 
                  marginTop: '4px' 
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      Prestador: <strong>{job.providerName}</strong>
                    </span>
                    <span style={{
                      padding: '4px 10px',
                      borderRadius: '12px',
                      fontSize: '0.7rem',
                      fontWeight: '800',
                      backgroundColor: job.paymentStatus === 'paid' ? 'var(--success-glow)' : 'var(--danger-glow)',
                      color: job.paymentStatus === 'paid' ? 'var(--success)' : 'var(--danger)'
                    }}>
                      {job.paymentStatus === 'paid' ? 'PAGADO' : 'PAGO PENDIENTE'}
                    </span>
                  </div>

                  {job.paymentStatus === 'pending' ? (
                    <button
                      className="btn btn-accent"
                      onClick={() => triggerPayment(job)}
                      style={{ padding: '10px', fontSize: '0.8rem' }}
                    >
                      <CreditCard size={14} />
                      Liberar Pago Seguro (${job.budget.toLocaleString('es-CL')})
                    </button>
                  ) : !job.ratingByClient ? (
                    /* Detailed Rating Form for Client rating Provider */
                    ratingJobId === job.id ? (
                      <form 
                        onSubmit={(e) => handleDetailedReviewSubmit(e, job.id, job.providerId)} 
                        style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: '10px', backgroundColor: 'var(--bg-app)', borderRadius: '12px', border: '1px solid var(--border)' }}
                      >
                        <span style={{ fontSize: '0.75rem', fontWeight: '800', color: 'var(--primary)', textTransform: 'uppercase' }}>Evaluar Prestador</span>
                        
                        {/* 5 Criteria Star selectors */}
                        {[
                          { key: 'punctuality', label: 'Puntualidad' },
                          { key: 'quality', label: 'Calidad del servicio' },
                          { key: 'politeness', label: 'Amabilidad / Trato' },
                          { key: 'communication', label: 'Comunicación' },
                          { key: 'result', label: 'Resultado final' }
                        ].map(crit => (
                          <div key={crit.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-main)' }}>{crit.label}:</span>
                            <div style={{ display: 'flex', gap: '3px' }}>
                              {[1, 2, 3, 4, 5].map(star => (
                                <button
                                  key={star}
                                  type="button"
                                  onClick={() => updateCriteriaScore(crit.key, star)}
                                  style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 0 }}
                                >
                                  <Star size={18} fill={star <= scores[crit.key] ? 'var(--accent)' : 'none'} color="var(--accent)" />
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}

                        <div className="form-group" style={{ marginTop: '4px' }}>
                          <input
                            type="text"
                            className="form-input"
                            placeholder="Comentario sobre el servicio..."
                            value={ratingComment}
                            onChange={(e) => setRatingComment(e.target.value)}
                            style={{ padding: '10px', fontSize: '0.8rem' }}
                            required
                          />
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ padding: '8px', fontSize: '0.75rem' }}>
                          Enviar Evaluación Detallada
                        </button>
                      </form>
                    ) : (
                      <button
                        className="btn btn-secondary"
                        onClick={() => setRatingJobId(job.id)}
                        style={{ padding: '10px', fontSize: '0.8rem' }}
                      >
                        <Award size={14} />
                        Evaluar Prestador
                      </button>
                    )
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      <span>Servicio calificado con:</span>
                      <div style={{ display: 'flex', color: 'var(--accent)' }}>
                        {[...Array(Math.round(job.ratingByClient))].map((_, i) => (
                          <Star key={i} size={12} fill="var(--accent)" color="var(--accent)" />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Interactive payment Modal simulation */}
      {selectedJobForPay && (
        <PaymentModal
          job={selectedJobForPay}
          onClose={() => setSelectedJobForPay(null)}
          onSuccess={finishPayment}
        />
      )}
    </div>
  );
}
