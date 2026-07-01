// src/views/LoginView.jsx
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { dbService } from '../services/db';
import { Mail, Lock, User, ChevronRight, LogIn, Sparkles, MapPin, ArrowLeft, ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import LogoSvg from '../assets/logo.svg';

export default function LoginView() {
  const { login, register } = useApp();
  const [step, setStep] = useState('landing'); // landing, login, register
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('password123'); // Default mock password
  const [name, setName] = useState('');
  const [role, setRole] = useState('client'); // client or provider
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [skills, setSkills] = useState([]);
  const [error, setError] = useState('');

  const demoUsers = dbService.getUsers();

  const handleChooseRole = (chosenRole) => {
    setRole(chosenRole);
    setStep('login');
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (step === 'register') {
      if (!name || !email || !phone) {
        setError('Por favor completa los campos obligatorios');
        return;
      }
      const data = {
        name,
        email,
        role,
        phone,
        phoneCode: '+56', // Chile focus
        bio: role === 'provider' ? 'Prestador de oficios calificados en Necofi.' : '',
        company: role === 'client' ? company : '',
        skills: role === 'provider' ? skills : []
      };
      const result = register(data);
      if (!result.success) {
        setError(result.error);
      }
    } else {
      if (!email) {
        setError('Por favor ingresa tu correo electrónico');
        return;
      }
      const result = login(email, password);
      if (!result.success) {
        setError(result.error);
      }
    }
  };

  const handleDemoLogin = (user) => {
    login(user.email, 'password123');
  };

  const handleSkillToggle = (skill) => {
    if (skills.includes(skill)) {
      setSkills(skills.filter(s => s !== skill));
    } else {
      setSkills([...skills, skill]);
    }
  };

  // 1. LANDING PORTAL VIEW
  if (step === 'landing') {
    return (
      <div className="animate-fade-in" style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        height: '100%',
        padding: '24px 0 10px 0'
      }}>
        {/* Startup Header Logo & Slogan */}
        <div style={{ textAlign: 'center', marginTop: '10px' }}>
          <div style={{
            width: '84px',
            height: '84px',
            backgroundColor: '#ffffff',
            borderRadius: '24px',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'var(--shadow-md)',
            marginBottom: '14px',
            border: '1.5px solid var(--border)',
            padding: '12px'
          }}>
            <img src={LogoSvg} alt="Necofi Isotipo" style={{ width: '100%', height: '100%' }} />
          </div>
          
          <h1 style={{ 
            fontSize: '2.5rem', 
            fontWeight: '900', 
            color: 'var(--primary)', 
            letterSpacing: '-1.5px',
            lineHeight: '1.1'
          }}>
            Neco<span style={{ color: 'var(--accent)' }}>fi</span>
          </h1>
          
          <h2 style={{ 
            color: 'var(--primary-light)', 
            fontSize: '1.1rem', 
            fontWeight: '700', 
            marginTop: '6px',
            letterSpacing: '-0.3px'
          }}>
            “Conectamos necesidades con soluciones.”
          </h2>
          
          <p style={{ 
            color: 'var(--text-muted)', 
            fontSize: '0.85rem', 
            fontWeight: '500', 
            marginTop: '8px', 
            padding: '0 16px',
            lineHeight: '1.4'
          }}>
            Encuentra personas de confianza para resolver servicios de aseo, mantención, jardinería, gasfitería, electricidad y más.
          </p>
        </div>

        {/* Minimalist Coast/Matanzas SVG Illustration */}
        <div style={{ padding: '0 10px' }}>
          <svg viewBox="0 0 200 80" width="100%" height="70" style={{ display: 'block', margin: '0 auto', opacity: 0.9 }}>
            {/* Soft Warm Sun */}
            <circle cx="45" cy="35" r="14" fill="rgba(217, 101, 112, 0.12)" />
            <circle cx="45" cy="35" r="9" fill="var(--accent)" opacity="0.75" />
            
            {/* Sea Waves layer 1 */}
            <path d="M 0 58 Q 30 48 60 58 T 120 58 T 180 58 T 200 58 L 200 80 L 0 80 Z" fill="rgba(74, 118, 201, 0.1)" />
            {/* Sea Waves layer 2 (Teal) */}
            <path d="M 0 64 Q 30 56 60 64 T 120 64 T 180 64 T 200 64 L 200 80 L 0 80 Z" fill="rgba(45, 138, 129, 0.15)" />
            
            {/* Sand dune line */}
            <path d="M 0 72 Q 70 58 130 70 T 200 68 L 200 80 L 0 80 Z" fill="var(--border)" opacity="0.5" />
            <path d="M 0 74 Q 60 62 120 73 T 200 71 L 200 80 L 0 80 Z" fill="#f3eae1" />

            {/* Cypress Tree (Minimalist Wood Style) */}
            <g transform="translate(150, 18)">
              <line x1="12" y1="56" x2="12" y2="10" stroke="var(--text-main)" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M 12 10 L 4 24 L 20 24 Z" fill="var(--success)" />
              <path d="M 12 20 L 1 36 L 23 36 Z" fill="var(--success)" opacity="0.95" />
              <path d="M 12 32 L -2 48 L 26 48 Z" fill="var(--success)" opacity="0.9" />
            </g>
          </svg>
        </div>

        {/* Access Role Buttons (Two Premium Cards) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '0 4px' }}>
          
          {/* Card 1: Client flow */}
          <div 
            onClick={() => handleChooseRole('client')}
            className="card card-clickable"
            style={{
              padding: '18px 20px',
              border: '1.5px solid var(--border)',
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '14px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{ fontSize: '1.8rem' }}>🏡</div>
              <div>
                <strong style={{ fontSize: '1rem', fontWeight: '800', color: 'var(--text-main)', display: 'block' }}>
                  Necesito un servicio
                </strong>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginTop: '2px' }}>
                  Quiero publicar un trabajo y contratar expertos de confianza.
                </span>
              </div>
            </div>
            <ArrowRight size={18} color="var(--primary)" />
          </div>

          {/* Card 2: Provider flow */}
          <div 
            onClick={() => handleChooseRole('provider')}
            className="card card-clickable"
            style={{
              padding: '18px 20px',
              border: '1.5px solid var(--border)',
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '14px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{ fontSize: '1.8rem' }}>💼</div>
              <div>
                <strong style={{ fontSize: '1rem', fontWeight: '800', color: 'var(--text-main)', display: 'block' }}>
                  Quiero trabajar
                </strong>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginTop: '2px' }}>
                  Quiero encontrar ofertas laborales y realizar servicios.
                </span>
              </div>
            </div>
            <ArrowRight size={18} color="var(--primary)" />
          </div>

        </div>

        {/* Foot checkmarks badges */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          padding: '8px 10px',
          borderTop: '1px solid var(--border)',
          marginTop: '12px',
          fontSize: '0.7rem',
          fontWeight: '800',
          color: 'var(--primary)'
        }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
            <CheckCircle2 size={12} color="var(--success)" />
            Verificados
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
            <CheckCircle2 size={12} color="var(--success)" />
            Reales
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
            <CheckCircle2 size={12} color="var(--success)" />
            Chile
          </span>
        </div>

        {/* Demo Fast Login list */}
        <div style={{ 
          marginTop: '10px', 
          backgroundColor: 'var(--bg-sand)', 
          borderRadius: 'var(--radius-md)', 
          padding: '10px', 
          border: '1px solid var(--border)' 
        }}>
          <p style={{
            textAlign: 'center',
            fontSize: '0.72rem',
            fontWeight: '800',
            color: 'var(--text-muted)',
            marginBottom: '6px',
            letterSpacing: '0.5px'
          }}>
            ACCESO RÁPIDO DEMO
          </p>
          <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '2px' }}>
            {demoUsers.map(u => (
              <button
                key={u.id}
                onClick={() => handleDemoLogin(u)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  borderRadius: '20px',
                  border: '1px solid var(--border)',
                  backgroundColor: '#fff',
                  color: 'var(--text-main)',
                  fontSize: '0.7rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  boxShadow: 'var(--shadow-sm)'
                }}
              >
                <img src={u.avatar} style={{ width: '16px', height: '16px', borderRadius: '50%', backgroundColor: 'var(--bg-app)' }} />
                <span>{u.name.split(' ')[0]} ({u.role === 'client' ? 'Client' : 'Work'})</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 2. REGULAR LOGIN / REGISTER FORM STEP
  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '10px 0' }}>
      
      {/* Back button to split portal */}
      <button
        onClick={() => setStep('landing')}
        style={{
          background: 'none',
          border: 'none',
          color: 'var(--primary)',
          fontSize: '0.85rem',
          fontWeight: '800',
          cursor: 'pointer',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '4px',
          alignSelf: 'flex-start',
          marginBottom: '6px'
        }}
      >
        <ArrowLeft size={16} />
        Volver al portal principal
      </button>

      <div className="card" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--primary)', letterSpacing: '-0.5px' }}>
            {step === 'register' ? 'Registrarse en Necofi' : 'Ingresar a Necofi'}
          </h2>
          <img src={LogoSvg} alt="Isotipo" style={{ width: '28px', height: '28px' }} />
        </div>
        
        <span style={{
          fontSize: '0.72rem',
          fontWeight: '800',
          color: role === 'client' ? 'var(--trust)' : 'var(--accent)',
          backgroundColor: role === 'client' ? 'var(--trust-glow)' : 'var(--accent-glow)',
          padding: '4px 12px',
          borderRadius: '20px',
          display: 'inline-block',
          marginBottom: '16px',
          textTransform: 'uppercase',
          letterSpacing: '0.5px'
        }}>
          {role === 'client' ? 'Necesito un servicio' : 'Quiero trabajar'}
        </span>

        {error && (
          <div style={{
            backgroundColor: 'var(--danger-glow)',
            color: 'var(--danger)',
            padding: '12px',
            borderRadius: 'var(--radius-sm)',
            fontSize: '0.82rem',
            fontWeight: '700',
            borderLeft: '4px solid var(--danger)',
            marginBottom: '14px'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {step === 'register' && (
            <>
              <div className="form-group">
                <label className="form-label">Nombre Completo</label>
                <input
                  type="text"
                  className="form-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Juan Pérez"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Teléfono Móvil (Chile)</label>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <span style={{
                    padding: '13px 12px',
                    borderRadius: 'var(--radius-md)',
                    border: '1.5px solid var(--border)',
                    backgroundColor: 'var(--bg-sand)',
                    fontSize: '0.92rem',
                    fontWeight: '700',
                    color: 'var(--text-muted)'
                  }}>+56</span>
                  <input
                    type="tel"
                    className="form-input"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9 1234 5678"
                    style={{ flex: 1 }}
                    required
                  />
                </div>
              </div>

              {role === 'client' ? (
                <div className="form-group">
                  <label className="form-label">Empresa / Razón Social (Opcional)</label>
                  <input
                    type="text"
                    className="form-input"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Ej: Constructora del Litoral"
                  />
                </div>
              ) : (
                <div className="form-group">
                  <label className="form-label">Tus Oficios / Especialidades</label>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '4px' }}>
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
              )}
            </>
          )}

          <div className="form-group">
            <label className="form-label">Correo Electrónico</label>
            <input
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="correo@ejemplo.cl"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Contraseña</label>
            <input
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ marginTop: '10px' }}>
            <LogIn size={18} />
            {step === 'register' ? 'Registrarse' : 'Ingresar'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '16px' }}>
          <button
            onClick={() => setStep(step === 'login' ? 'register' : 'login')}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--primary-light)',
              fontSize: '0.85rem',
              fontWeight: '700',
              cursor: 'pointer',
              textDecoration: 'underline'
            }}
          >
            {step === 'login' ? '¿No tienes cuenta? Regístrate aquí' : '¿Ya tienes cuenta? Inicia Sesión'}
          </button>
        </div>
      </div>
    </div>
  );
}
