// src/views/ProfileView.jsx
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { dbService } from '../services/db';
import { 
  User, Mail, Phone, Briefcase, Award, Calendar, Star, MapPin, 
  ShieldCheck, ShieldAlert, Shield, ArrowLeft, Save, Edit2, 
  Map, CreditCard, Heart, CheckCircle2, AlertTriangle, FileText, Camera, RefreshCw 
} from 'lucide-react';

export default function ProfileView() {
  const { 
    user, 
    viewedUser, 
    navigateTo, 
    submitIdentityVerification, 
    approveBiometrics 
  } = useApp();

  // If viewedUser exists, we are viewing someone else's profile. Otherwise, our own.
  const isOwnProfile = !viewedUser || viewedUser.id === user.id;
  const profileUser = isOwnProfile ? user : viewedUser;

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(profileUser.name || '');
  const [phone, setPhone] = useState(profileUser.phone || '');
  const [company, setCompany] = useState(profileUser.company || '');
  const [bio, setBio] = useState(profileUser.bio || '');
  const [skills, setSkills] = useState(profileUser.skills || []);

  // Verification flow states
  const [showVerifyForm, setShowVerifyForm] = useState(false);
  const [rut, setRut] = useState('');
  const [birthdate, setBirthdate] = useState('1990-01-01');
  const [comuna, setComuna] = useState('Pucón');
  const [selfieMocked, setSelfieMocked] = useState(false);
  const [idFilesMocked, setIdFilesMocked] = useState(false);

  const handleStartEdit = () => {
    setName(profileUser.name);
    setPhone(profileUser.phone);
    setCompany(profileUser.company || '');
    setBio(profileUser.bio || '');
    setSkills(profileUser.skills || []);
    setIsEditing(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const updatedData = {
      name,
      phone,
      company: profileUser.role === 'client' ? company : '',
      bio: profileUser.role === 'provider' ? bio : '',
      skills: profileUser.role === 'provider' ? skills : []
    };
    dbService.updateUserProfile(profileUser.id, updatedData);
    setIsEditing(false);
    // Reload page session state
    window.location.reload();
  };

  const handleVerifySubmit = (e) => {
    e.preventDefault();
    if (!rut || !comuna || !selfieMocked || !idFilesMocked) {
      alert('Por favor, completa el RUT, Comuna, sube las fotos de la cédula y realiza la selfie.');
      return;
    }
    submitIdentityVerification({
      rut,
      birthdate,
      comuna
    });
    setShowVerifyForm(false);
  };

  const simulateBiometricMatch = () => {
    setSelfieMocked(true);
    alert('Simulación de Escaneo Facial: Selfie capturada y registrada para validación.');
  };

  const simulateIDUpload = () => {
    setIdFilesMocked(true);
    alert('Simulación de Archivos: Cédula de identidad (anverso y reverso) cargada con éxito.');
  };

  const handleSkillToggle = (skill) => {
    if (skills.includes(skill)) {
      setSkills(skills.filter(s => s !== skill));
    } else {
      setSkills([...skills, skill]);
    }
  };

  const isProvider = profileUser.role === 'provider';
  
  // Fetch reviews for the provider
  const allJobs = dbService.getJobs();
  const reviews = allJobs
    .filter(j => j.providerId === profileUser.id && j.ratingByClient)
    .map(j => ({
      id: j.id,
      author: j.clientName,
      stars: j.ratingByClient,
      comment: j.description.slice(0, 40) + "...",
      date: j.date
    }));

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '14px', paddingBottom: '30px' }}>
      
      {/* 1. PROFILE CARD HEADER */}
      <div className="card" style={{ alignItems: 'center', textAlign: 'center', padding: '24px 16px' }}>
        <div style={{ position: 'relative' }}>
          <img 
            src={profileUser.avatar} 
            alt={profileUser.name} 
            style={{ width: '80px', height: '80px', borderRadius: '50%', backgroundColor: '#fff', border: '3px solid var(--primary)', marginBottom: '8px' }} 
          />
          {isOwnProfile && !isEditing && (
            <button
              onClick={handleStartEdit}
              style={{
                position: 'absolute',
                bottom: '8px',
                right: '2px',
                backgroundColor: 'var(--primary)',
                color: '#fff',
                border: '2px solid #fff',
                borderRadius: '50%',
                width: '28px',
                height: '28px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: 'var(--shadow-sm)'
              }}
              title="Editar Perfil"
            >
              <Edit2 size={12} />
            </button>
          )}
        </div>
        
        <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--primary)' }}>{profileUser.name}</h3>
        
        <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginTop: '2px' }}>
          <span style={{ 
            fontSize: '0.72rem', 
            fontWeight: '800', 
            textTransform: 'uppercase',
            backgroundColor: profileUser.role === 'client' ? 'var(--trust-glow)' : 'var(--accent-glow)',
            color: profileUser.role === 'client' ? 'var(--trust)' : 'var(--accent)',
            padding: '4px 12px',
            borderRadius: '20px'
          }}>
            {profileUser.role === 'client' ? 'Cliente' : 'Prestador de Oficios'}
          </span>

          {profileUser.verificationStatus === 'verified' && (
            <span style={{ 
              fontSize: '0.72rem', 
              fontWeight: '800', 
              backgroundColor: 'var(--success-glow)',
              color: 'var(--success)',
              padding: '4px 12px',
              borderRadius: '20px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '3px'
            }}>
              <ShieldCheck size={12} />
              Verificado
            </span>
          )}
        </div>

        {isProvider && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--accent)', marginTop: '8px', fontSize: '0.85rem', fontWeight: '700' }}>
            <Star size={14} fill="var(--accent)" />
            <span>{profileUser.rating} ({profileUser.reviewsCount} reseñas)</span>
          </div>
        )}
      </div>

      {/* 2. SECURITY VERIFICATION MODULE (Mock biometric integration setup) */}
      {isOwnProfile && (
        <div className="card" style={{ borderLeft: `4px solid ${
          profileUser.verificationStatus === 'verified' ? 'var(--success)' : 
          profileUser.verificationStatus === 'review' ? 'var(--warning)' : 'var(--danger)'
        }` }}>
          <h4 style={{ fontSize: '0.85rem', fontWeight: '800', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Shield size={16} color="var(--primary)" />
            Seguridad & Verificación Biométrica
          </h4>

          {profileUser.verificationStatus === 'verified' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.8rem', marginTop: '4px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success)' }}>
                <CheckCircle2 size={16} />
                <span>Identidad oficial verificada (RUT registrado: {profileUser.rut})</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success)' }}>
                <CheckCircle2 size={16} />
                <span>Teléfono verificado (+56 {profileUser.phone})</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success)' }}>
                <CheckCircle2 size={16} />
                <span>Comparación biométrica facial aprobada</span>
              </div>
            </div>
          ) : profileUser.verificationStatus === 'review' ? (
            <div style={{ marginTop: '4px' }}>
              <div style={{ display: 'flex', gap: '8px', backgroundColor: 'var(--warning-glow)', padding: '10px', borderRadius: '8px', border: '1px solid var(--warning)' }}>
                <AlertTriangle size={22} color="var(--warning)" style={{ flexShrink: 0 }} />
                <p style={{ fontSize: '0.78rem', color: 'var(--text-main)', lineHeight: '1.4' }}>
                  <strong>Documentación En Revisión:</strong> Tus fotos de cédula y escaneo facial biométrico están siendo validados. Tu cuenta estará verificada en breve.
                </p>
              </div>
            </div>
          ) : showVerifyForm ? (
            /* Subform to submit verify credentials */
            <form onSubmit={handleVerifySubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '6px' }}>
              
              <div className="form-group">
                <label className="form-label">RUT Chileno</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="12.345.678-K" 
                  value={rut} 
                  onChange={(e) => setRut(e.target.value)} 
                  required 
                />
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">Fecha Nacimiento</label>
                  <input 
                    type="date" 
                    className="form-input" 
                    value={birthdate} 
                    onChange={(e) => setBirthdate(e.target.value)} 
                    required 
                  />
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">Comuna Residencia</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={comuna} 
                    onChange={(e) => setComuna(e.target.value)} 
                    required 
                  />
                </div>
              </div>

              {/* ID photo mock upload buttons */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={simulateIDUpload}
                  style={{ padding: '8px', fontSize: '0.72rem', display: 'flex', gap: '4px' }}
                >
                  <FileText size={14} />
                  {idFilesMocked ? 'Cédula Subida ✓' : 'Subir Cédula (Anverso/Reverso)'}
                </button>
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={simulateBiometricMatch}
                  style={{ padding: '8px', fontSize: '0.72rem', display: 'flex', gap: '4px' }}
                >
                  <Camera size={14} />
                  {selfieMocked ? 'Selfie Capturada ✓' : 'Escanear Rostro (Selfie)'}
                </button>
              </div>

              <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                <button type="submit" className="btn btn-primary" style={{ padding: '10px', fontSize: '0.8rem' }}>
                  Enviar Documentos
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowVerifyForm(false)} style={{ padding: '10px', fontSize: '0.8rem', width: 'auto' }}>
                  Cancelar
                </button>
              </div>
            </form>
          ) : (
            <div style={{ marginTop: '4px' }}>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                Verifica tu RUT y sube una selfie biométrica para habilitar el sello de confianza y postular con prioridad.
              </p>
              <button 
                className="btn btn-primary" 
                onClick={() => setShowVerifyForm(true)}
                style={{ padding: '10px', fontSize: '0.8rem', width: 'auto' }}
              >
                Comenzar Verificación de Identidad
              </button>
            </div>
          )}
        </div>
      )}

      {/* 3. PROFILE DATA LISTING OR EDIT FORM */}
      {isEditing ? (
        <form onSubmit={handleSave} className="card" style={{ gap: '14px' }}>
          <h4 style={{ fontSize: '0.85rem', fontWeight: '800', color: 'var(--primary)', borderBottom: '1px solid var(--border)', paddingBottom: '6px' }}>
            Editar Datos del Perfil
          </h4>
          
          <div className="form-group">
            <label className="form-label">Nombre</label>
            <input type="text" className="form-input" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>

          <div className="form-group">
            <label className="form-label">Teléfono</label>
            <input type="text" className="form-input" value={phone} onChange={(e) => setPhone(e.target.value)} required />
          </div>

          {!isProvider ? (
            <div className="form-group">
              <label className="form-label">Empresa / Razón Social</label>
              <input type="text" className="form-input" value={company} onChange={(e) => setCompany(e.target.value)} />
            </div>
          ) : (
            <>
              <div className="form-group">
                <label className="form-label">Mis Oficios</label>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {['aseo', 'mantención', 'jardinería', 'gasfitería', 'electricidad'].map(s => {
                    const selected = skills.includes(s);
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => handleSkillToggle(s)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '20px',
                          border: `1px solid ${selected ? 'var(--primary)' : 'var(--border)'}`,
                          backgroundColor: selected ? 'var(--primary)' : '#fff',
                          color: selected ? '#fff' : 'var(--text-muted)',
                          fontSize: '0.75rem',
                          fontWeight: '700',
                          cursor: 'pointer',
                          textTransform: 'capitalize'
                        }}
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Biografía / Presentación</label>
                <textarea className="form-textarea" value={bio} onChange={(e) => setBio(e.target.value)} />
              </div>
            </>
          )}

          <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
              <Save size={16} />
              Guardar Cambios
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => setIsEditing(false)}>
              Cancelar
            </button>
          </div>
        </form>
      ) : (
        /* DISPLAY PROFILE MODE DETAILS */
        <>
          {/* PROVIDER DETAILS BLOCK */}
          {isProvider && (
            <>
              {/* Provider core indicators card */}
              <div className="card" style={{ gap: '10px' }}>
                <h4 style={{ fontSize: '0.85rem', fontWeight: '800', color: 'var(--primary)', borderBottom: '1px solid var(--border)', paddingBottom: '6px' }}>
                  Indicadores de Servicio
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '0.8rem' }}>
                  <div style={{ backgroundColor: 'var(--bg-app)', padding: '10px', borderRadius: '8px' }}>
                    <span style={{ display: 'block', fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Trabajos Realizados</span>
                    <strong style={{ fontSize: '1rem', color: 'var(--primary)' }}>{profileUser.jobsCount || 0}</strong>
                  </div>
                  <div style={{ backgroundColor: 'var(--bg-app)', padding: '10px', borderRadius: '8px' }}>
                    <span style={{ display: 'block', fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Tiempo Respuesta</span>
                    <strong style={{ fontSize: '1rem', color: 'var(--primary)' }}>{profileUser.responseTime || '15 minutos'}</strong>
                  </div>
                  <div style={{ backgroundColor: 'var(--bg-app)', padding: '10px', borderRadius: '8px' }}>
                    <span style={{ display: 'block', fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Años de Experiencia</span>
                    <strong style={{ fontSize: '1rem', color: 'var(--primary)' }}>{profileUser.yearsExperience || 2} años</strong>
                  </div>
                  <div style={{ backgroundColor: 'var(--bg-app)', padding: '10px', borderRadius: '8px' }}>
                    <span style={{ display: 'block', fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Calificación Media</span>
                    <strong style={{ fontSize: '1rem', color: 'var(--accent)' }}>★ {profileUser.rating}</strong>
                  </div>
                </div>
              </div>

              {/* Specialties & Working comunas */}
              <div className="card" style={{ gap: '8px' }}>
                <h4 style={{ fontSize: '0.85rem', fontWeight: '800', color: 'var(--primary)', borderBottom: '1px solid var(--border)', paddingBottom: '6px' }}>
                  Especialidades & Cobertura
                </h4>
                <div>
                  <span style={{ display: 'block', fontSize: '0.7rem', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>Oficios</span>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {skills.map(s => (
                      <span key={s} className={`badge-category badge-${s}`} style={{ fontSize: '0.72rem' }}>{s}</span>
                    ))}
                  </div>
                </div>
                <div style={{ marginTop: '6px' }}>
                  <span style={{ display: 'block', fontSize: '0.7rem', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>Comunas de Trabajo</span>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {(profileUser.comunas || ['Pucón']).map(c => (
                      <span key={c} style={{ fontSize: '0.72rem', backgroundColor: 'var(--bg-sand)', padding: '4px 10px', borderRadius: '12px', color: 'var(--text-main)', fontWeight: '700' }}>
                        📍 {c}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Certifications list */}
              <div className="card" style={{ gap: '8px' }}>
                <h4 style={{ fontSize: '0.85rem', fontWeight: '800', color: 'var(--primary)', borderBottom: '1px solid var(--border)', paddingBottom: '6px' }}>
                  Certificaciones Registradas
                </h4>
                {profileUser.certifications && profileUser.certifications.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {profileUser.certifications.map((cert, idx) => (
                      <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.78rem' }}>
                        <Award size={14} color="var(--success)" />
                        <span>{cert}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>Sin certificaciones verificadas aún.</span>
                )}
              </div>
            </>
          )}

          {/* CLIENT DETAILS BLOCK */}
          {!isProvider && (
            <>
              {/* Saved addresses list */}
              <div className="card" style={{ gap: '8px' }}>
                <h4 style={{ fontSize: '0.85rem', fontWeight: '800', color: 'var(--primary)', borderBottom: '1px solid var(--border)', paddingBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Map size={16} />
                  Direcciones Guardadas
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {(profileUser.savedAddresses || []).map(addr => (
                    <div key={addr.id} style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '0.78rem', padding: '6px 8px', backgroundColor: 'var(--bg-app)', borderRadius: '8px' }}>
                      <MapPin size={14} color="var(--primary)" />
                      <div>
                        <strong>{addr.name}:</strong> <span style={{ color: 'var(--text-muted)' }}>{addr.address}</span>
                      </div>
                    </div>
                  ))}
                  {(!profileUser.savedAddresses || profileUser.savedAddresses.length === 0) && (
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>No registras direcciones guardadas.</span>
                  )}
                </div>
              </div>

              {/* Payment methods saved */}
              <div className="card" style={{ gap: '8px' }}>
                <h4 style={{ fontSize: '0.85rem', fontWeight: '800', color: 'var(--primary)', borderBottom: '1px solid var(--border)', paddingBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <CreditCard size={16} />
                  Métodos de Pago Vinculados
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {(profileUser.paymentMethods || []).map(pay => (
                    <div key={pay.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', padding: '8px', backgroundColor: 'var(--bg-app)', borderRadius: '8px' }}>
                      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                        <CreditCard size={14} color="var(--trust)" />
                        <strong>{pay.bank} ({pay.type})</strong>
                      </div>
                      <span style={{ color: 'var(--text-muted)' }}>•••• {pay.lastDigits}</span>
                    </div>
                  ))}
                  {(!profileUser.paymentMethods || profileUser.paymentMethods.length === 0) && (
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>No registras métodos de pago activos.</span>
                  )}
                </div>
              </div>

              {/* Favorites & Frequent services */}
              <div className="card" style={{ gap: '8px' }}>
                <h4 style={{ fontSize: '0.85rem', fontWeight: '800', color: 'var(--primary)', borderBottom: '1px solid var(--border)', paddingBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Heart size={16} />
                  Favoritos & Frecuentes
                </h4>
                <div>
                  <span style={{ display: 'block', fontSize: '0.68rem', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>Servicios Frecuentes</span>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {(profileUser.frequentServices || []).map(serv => (
                      <span key={serv} className={`badge-category badge-${serv}`} style={{ fontSize: '0.72rem' }}>{serv}</span>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* BIO CARD */}
          {profileUser.bio && (
            <div className="card">
              <h4 style={{ fontSize: '0.85rem', fontWeight: '800', color: 'var(--primary)', borderBottom: '1px solid var(--border)', paddingBottom: '6px' }}>
                Presentación
              </h4>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-main)', lineHeight: '1.4', fontStyle: 'italic' }}>
                "{profileUser.bio}"
              </p>
            </div>
          )}

          {/* REVIEWS CARD LIST */}
          {isProvider && (
            <div className="card">
              <h4 style={{ fontSize: '0.85rem', fontWeight: '800', color: 'var(--primary)', borderBottom: '1px solid var(--border)', paddingBottom: '6px', marginBottom: '4px' }}>
                Reseñas de Clientes ({reviews.length})
              </h4>
              {reviews.length === 0 ? (
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic', textAlign: 'center', padding: '12px 0' }}>
                  Aún no registra reseñas de servicios.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '6px' }}>
                  {reviews.map(rev => (
                    <div key={rev.id} style={{ borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                        <strong style={{ fontSize: '0.8rem', color: 'var(--primary)' }}>{rev.author}</strong>
                        <div style={{ display: 'flex', color: 'var(--accent)', alignItems: 'center', gap: '2px', fontSize: '0.75rem' }}>
                          <Star size={10} fill="var(--accent)" />
                          <span>{rev.stars}</span>
                        </div>
                      </div>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-main)', lineHeight: '1.3' }}>
                        {rev.comment}
                      </p>
                      <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'block', marginTop: '4px', textAlign: 'right' }}>
                        {rev.date}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ADMIN CONSOLE ENTRY FOR OWNS */}
          {isOwnProfile && (
            <div className="card" style={{ border: '1px dashed var(--primary)', backgroundColor: 'var(--primary-glow)', marginTop: '8px' }}>
              <h4 style={{ fontSize: '0.85rem', fontWeight: '800', color: 'var(--primary)' }}>Consola de Desarrollo</h4>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Panel de administración para simular transacciones, inyectar datos en Chile y gestionar variables.</p>
              <button 
                type="button"
                className="btn btn-primary" 
                onClick={() => navigateTo('admin-dashboard')}
                style={{ padding: '10px', fontSize: '0.8rem' }}
              >
                Acceder a Consola Admin
              </button>
            </div>
          )}
        </>
      )}

    </div>
  );
}
