// src/views/JobDetailsView.jsx
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { dbService } from '../services/db';
import { MapPin, DollarSign, Calendar, Clock, User, Briefcase, MessageSquare, AlertCircle, CheckCircle, ShieldAlert, Key, EyeOff, Layout, Sparkles, Star } from 'lucide-react';
import MapPicker from '../components/MapPicker';

export default function JobDetailsView() {
  const { user, currentJob, applyToJob, acceptCandidate, updateJobStatus, navigateTo } = useApp();

  if (!currentJob) {
    return (
      <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
        <AlertCircle size={36} style={{ marginBottom: '10px' }} />
        <p>Trabajo no encontrado.</p>
        <button className="btn btn-secondary" onClick={() => navigateTo(user.role === 'client' ? 'client-dashboard' : 'provider-dashboard')}>
          Volver al Inicio
        </button>
      </div>
    );
  }

  const client = dbService.getUserById(currentJob.clientId);
  const isOwner = currentJob.clientId === user.id;
  const hasApplied = currentJob.candidates.includes(user.id);
  const isAssignedToMe = currentJob.providerId === user.id;

  // Hired provider details if assigned
  const provider = currentJob.providerId ? dbService.getUserById(currentJob.providerId) : null;

  // Determine current timeline step
  const getTimelineStep = () => {
    switch (currentJob.status) {
      case 'open':
        return currentJob.candidates.length > 0 ? 2 : 1; // 1: Publicado, 2: Postulando
      case 'assigned':
        return 3; // Aceptado
      case 'en_camino':
        return 4; // En camino
      case 'iniciado':
        return 5; // Iniciado
      case 'completed':
        return 6; // Finalizado
      case 'rated':
        return 7; // Calificado
      default:
        return 1;
    }
  };

  const activeStep = getTimelineStep();

  const handleApply = () => {
    applyToJob(currentJob.id);
  };

  const handleStatusShift = (nextStatus) => {
    updateJobStatus(currentJob.id, nextStatus);
  };

  const isAccepted = ['assigned', 'en_camino', 'iniciado', 'completed', 'rated'].includes(currentJob.status);
  const showPrivateInstructions = isAccepted && (isOwner || isAssignedToMe);

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '14px', paddingBottom: '30px' }}>
      
      {/* 1. VISUAL STATE TIMELINE (Uber style) */}
      <div className="card" style={{ padding: '12px 16px', gap: '8px' }}>
        <span style={{ fontSize: '0.68rem', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          Estado del Servicio
        </span>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative', margin: '6px 0' }}>
          {/* Connecting line */}
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '4px',
            right: '4px',
            height: '3px',
            backgroundColor: 'var(--border)',
            zIndex: 1,
            transform: 'translateY(-50%)'
          }}></div>
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '4px',
            width: `${((activeStep - 1) / 6) * 100}%`,
            height: '3px',
            backgroundColor: 'var(--success)',
            zIndex: 2,
            transform: 'translateY(-50%)',
            transition: 'width 0.4s ease'
          }}></div>

          {/* Timeline dots */}
          {[1, 2, 3, 4, 5, 6, 7].map(step => {
            let color = 'var(--border)';
            let title = '';
            if (step === 1) title = 'Publicado';
            else if (step === 2) title = 'Postulando';
            else if (step === 3) title = 'Aceptado';
            else if (step === 4) title = 'En camino';
            else if (step === 5) title = 'Iniciado';
            else if (step === 6) title = 'Terminado';
            else if (step === 7) title = 'Calificado';

            const active = step <= activeStep;
            const current = step === activeStep;

            return (
              <div 
                key={step} 
                style={{ 
                  zIndex: 10, 
                  display: 'flex', 
                  flexDirection: 'column', 
                  alignItems: 'center', 
                  width: '14%' 
                }}
                title={title}
              >
                <div style={{
                  width: current ? '16px' : '10px',
                  height: current ? '16px' : '10px',
                  borderRadius: '50%',
                  backgroundColor: active ? (current ? 'var(--trust)' : 'var(--success)') : '#fff',
                  border: `2px solid ${active ? (current ? 'var(--trust)' : 'var(--success)') : 'var(--border)'}`,
                  transition: 'all 0.3s ease',
                  boxShadow: current ? '0 0 8px rgba(74, 118, 201, 0.4)' : 'none'
                }}></div>
                <span style={{ 
                  fontSize: '0.52rem', 
                  fontWeight: '800', 
                  color: current ? 'var(--trust)' : (active ? 'var(--success)' : 'var(--text-muted)'),
                  marginTop: '4px',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  maxWidth: '100%',
                  textAlign: 'center'
                }}>
                  {title}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. HEADER DETAILS */}
      <div className="card" style={{ gap: '10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className={`badge-category badge-${currentJob.category}`}>{currentJob.category}</span>
          <span style={{ fontSize: '1.25rem', fontWeight: '900', color: 'var(--primary)' }}>
            ${currentJob.budget.toLocaleString('es-CL')}
          </span>
        </div>
        <h3 style={{ fontSize: '1.15rem', fontWeight: '800', color: 'var(--primary)', lineHeight: '1.3' }}>
          {currentJob.title}
        </h3>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-main)', lineHeight: '1.4' }}>
          {currentJob.description}
        </p>
      </div>

      {/* 3. DYNAMIC CATEGORY FIELDS (ASEO DETAILS) */}
      {currentJob.category === 'aseo' && currentJob.aseoDetails && (
        <div className="card" style={{ borderLeft: '4px solid var(--trust)', gap: '10px' }}>
          <h4 style={{ fontSize: '0.82rem', fontWeight: '800', color: 'var(--trust)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Detalles de la Propiedad (Aseo)
          </h4>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '8px',
            fontSize: '0.8rem'
          }}>
            <div>Tipo: <strong>{currentJob.aseoDetails.propertyType}</strong></div>
            <div>Tamaño: <strong>{currentJob.aseoDetails.sqMeters} m²</strong></div>
            <div>Dormitorios: <strong>{currentJob.aseoDetails.bedrooms}</strong></div>
            <div>Baños: <strong>{currentJob.aseoDetails.bathrooms}</strong></div>
            <div style={{ gridColumn: 'span 2' }}>
              Duración Estimada del Servicio: <strong>{currentJob.aseoDetails.estimatedDuration}</strong>
            </div>
          </div>
        </div>
      )}

      {/* 4. ADDITIONAL SERVICES SELECTEDS */}
      {currentJob.additionalServices && currentJob.additionalServices.length > 0 && (
        <div className="card" style={{ gap: '8px' }}>
          <h4 style={{ fontSize: '0.82rem', fontWeight: '800', color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Servicios Adicionales Solicitados
          </h4>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {currentJob.additionalServices.map(service => (
              <span 
                key={service} 
                className="badge-category badge-aseo"
                style={{ fontSize: '0.72rem', padding: '4px 10px', borderRadius: '12px' }}
              >
                + {service}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 5. PRIVATE INSTRUCTIONS BLOCK (SECURED) */}
      <div className="card" style={{ 
        borderLeft: `4px solid ${showPrivateInstructions ? 'var(--success)' : 'var(--danger)'}`,
        backgroundColor: showPrivateInstructions ? 'var(--bg-card)' : 'rgba(217, 101, 112, 0.03)',
        gap: '8px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--border)', paddingBottom: '6px' }}>
          {showPrivateInstructions ? <Key size={16} color="var(--success)" /> : <EyeOff size={16} color="var(--danger)" />}
          <h4 style={{ 
            fontSize: '0.82rem', 
            fontWeight: '800', 
            color: showPrivateInstructions ? 'var(--success)' : 'var(--danger)',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
          }}>
            Instrucciones Privadas de Acceso
          </h4>
        </div>

        {showPrivateInstructions ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.8rem', marginTop: '4px' }}>
            <div>🔑 <strong>Entrega de llaves:</strong> {currentJob.privateInstructions.keysLocation}</div>
            <div>🔢 <strong>Código de Acceso:</strong> {currentJob.privateInstructions.accessCode}</div>
            <div>🚨 <strong>Código Alarma:</strong> {currentJob.privateInstructions.alarmCode}</div>
            <div>🐾 <strong>Mascotas:</strong> {currentJob.privateInstructions.pets}</div>
            <div>🧼 <strong>Productos Disponibles:</strong> {currentJob.privateInstructions.productsAvailable}</div>
            {currentJob.privateInstructions.notes && (
              <div style={{ 
                fontStyle: 'italic', 
                backgroundColor: 'var(--bg-app)', 
                padding: '8px', 
                borderRadius: '6px', 
                marginTop: '4px',
                border: '1px solid var(--border)' 
              }}>
                Nota: "{currentJob.privateInstructions.notes}"
              </div>
            )}
          </div>
        ) : (
          <div style={{ padding: '8px 4px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>
              🔒 **Información Confidencial Encapsulada**. El código de alarma, llaves y accesos son privados y solo se liberarán al prestador una vez contratado oficialmente.
            </span>
          </div>
        )}
      </div>

      {/* 6. SCHEDULING DETAILS & GEOLOCALISATION */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
        <div className="card" style={{ padding: '12px', alignItems: 'center', display: 'flex', gap: '8px', flexDirection: 'row' }}>
          <Calendar size={18} color="var(--primary)" />
          <div>
            <span style={{ display: 'block', fontSize: '0.62rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Fecha</span>
            <strong style={{ fontSize: '0.8rem' }}>{currentJob.date}</strong>
          </div>
        </div>
        <div className="card" style={{ padding: '12px', alignItems: 'center', display: 'flex', gap: '8px', flexDirection: 'row' }}>
          <Clock size={18} color="var(--primary)" />
          <div>
            <span style={{ display: 'block', fontSize: '0.62rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Hora</span>
            <strong style={{ fontSize: '0.8rem' }}>{currentJob.time} hrs</strong>
          </div>
        </div>
      </div>

      <div className="card">
        <h4 style={{ fontSize: '0.82rem', fontWeight: '800', color: 'var(--primary)', textTransform: 'uppercase' }}>Ubicación Geográfica</h4>
        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', margin: '-4px 0 4px 0' }}>{currentJob.location.address}</span>
        <MapPicker lat={currentJob.location.lat} lng={currentJob.location.lng} readOnly={true} />
      </div>

      {/* 7. CLIENT/PROVIDER SUMMARY */}
      <div className="card" style={{ flexDirection: 'row', alignItems: 'center', gap: '12px' }}>
        <img 
          src={client?.avatar} 
          alt={client?.name} 
          style={{ width: '40px', height: '40px', borderRadius: '50%', border: '1.5px solid var(--border)' }} 
        />
        <div style={{ flex: 1 }}>
          <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>CLIENTE</span>
          <strong 
            style={{ fontSize: '0.85rem', color: 'var(--primary)', cursor: 'pointer', textDecoration: 'underline' }}
            onClick={() => navigateTo('profile', { userId: client?.id })}
          >
            {client?.name}
          </strong>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>{client?.company || 'Persona Natural'}</span>
        </div>
      </div>

      {/* 8. INTERACTIVE ACTION FLOW */}
      
      {/* OWNER ACTION CARD */}
      {isOwner && (
        <div className="card">
          <h4 style={{ fontSize: '0.82rem', fontWeight: '800', color: 'var(--primary)', borderBottom: '1px solid var(--border)', paddingBottom: '6px' }}>
            Panel de Control del Cliente
          </h4>
          
          {currentJob.status === 'open' && (
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>
                Candidatos postulando ({currentJob.candidates.length}):
              </span>
              {currentJob.candidates.length === 0 ? (
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic', textAlign: 'center' }}>Esperando postulantes calificados...</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {currentJob.candidates.map(candidateId => {
                    const candidate = dbService.getUserById(candidateId);
                    if (!candidate) return null;
                    return (
                      <div key={candidateId} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px', backgroundColor: 'var(--bg-app)', borderRadius: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }} onClick={() => navigateTo('profile', { userId: candidateId })}>
                          <img src={candidate.avatar} style={{ width: '28px', height: '28px', borderRadius: '50%' }} />
                          <div>
                            <strong style={{ fontSize: '0.78rem', display: 'block' }}>{candidate.name}</strong>
                            <span style={{ fontSize: '0.65rem', color: 'var(--accent)' }}>★ {candidate.rating} {candidate.biometricsVerified && '• ✓ Verificado'}</span>
                          </div>
                        </div>
                        <button className="btn btn-primary" onClick={() => acceptCandidate(currentJob.id, candidateId)} style={{ padding: '4px 10px', fontSize: '0.7rem', width: 'auto' }}>
                          Contratar
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {currentJob.status !== 'open' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem' }}>
                <span>Prestador Asignado:</span>
                <strong>{currentJob.providerName}</strong>
              </div>
              
              <button className="btn btn-secondary" onClick={() => navigateTo('chat', { chatJobId: currentJob.id })}>
                <MessageSquare size={16} />
                Chatear con {currentJob.providerName}
              </button>
            </div>
          )}
        </div>
      )}

      {/* PROVIDER ACTION CARD */}
      {!isOwner && user.role === 'provider' && (
        <div>
          {currentJob.status === 'open' ? (
            hasApplied ? (
              <div style={{
                textAlign: 'center',
                padding: '16px',
                backgroundColor: 'var(--primary-glow)',
                borderRadius: 'var(--radius-md)',
                border: '1.5px solid var(--primary)',
                color: 'var(--primary)',
                fontWeight: '800',
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}>
                <CheckCircle size={18} color="var(--success)" />
                Postulación enviada. Esperando aceptación del cliente.
              </div>
            ) : (
              <button className="btn btn-primary" onClick={handleApply}>
                Postularme para este Servicio
              </button>
            )
          ) : isAssignedToMe ? (
            <div className="card" style={{ gap: '10px' }}>
              <h4 style={{ fontSize: '0.82rem', fontWeight: '800', color: 'var(--primary)' }}>Panel de Control del Prestador</h4>
              
              {/* Lifecycle controls for provider */}
              {currentJob.status === 'assigned' && (
                <button className="btn btn-primary" onClick={() => handleStatusShift('en_camino')}>
                  Marcar: En Camino a la Propiedad
                </button>
              )}
              
              {currentJob.status === 'en_camino' && (
                <button className="btn btn-accent" onClick={() => handleStatusShift('iniciado')}>
                  Marcar: Iniciar Trabajo Ahora
                </button>
              )}

              {currentJob.status === 'iniciado' && (
                <button className="btn btn-primary" onClick={() => handleStatusShift('completed')} style={{ backgroundColor: 'var(--success)' }}>
                  Marcar: Trabajo Finalizado
                </button>
              )}

              {currentJob.status === 'completed' && (
                <div style={{ padding: '8px', textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                  Esperando que el cliente libere el pago.
                </div>
              )}

              {currentJob.status === 'rated' && (
                <div style={{ padding: '8px', textAlign: 'center', fontSize: '0.8rem', color: 'var(--success)', fontWeight: '700' }}>
                  ✓ Servicio finalizado y pagado correctamente.
                </div>
              )}

              <button className="btn btn-secondary" onClick={() => navigateTo('chat', { chatJobId: currentJob.id })}>
                <MessageSquare size={16} />
                Chatear con el Cliente
              </button>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '12px', backgroundColor: 'var(--border)', borderRadius: 'var(--radius-md)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Este servicio está asignado a otro prestador.
            </div>
          )}
        </div>
      )}

    </div>
  );
}
