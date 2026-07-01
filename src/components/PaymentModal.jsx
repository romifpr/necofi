// src/components/PaymentModal.jsx
import React, { useState } from 'react';
import { CreditCard, Shield, CheckCircle, Loader } from 'lucide-react';

export default function PaymentModal({ job, onClose, onSuccess }) {
  const [step, setStep] = useState('form'); // form, processing, success
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');

  const formatCardNumber = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length > 0) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  const handleCardNumberChange = (e) => {
    setCardNumber(formatCardNumber(e.target.value));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (cardNumber.length < 19 || !cardName || expiry.length < 5 || cvv.length < 3) {
      alert('Por favor, rellena todos los campos correctamente.');
      return;
    }
    
    setStep('processing');
    
    // Simulate processing delay
    setTimeout(() => {
      setStep('success');
    }, 2000);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content animate-fade-in" style={{ maxWidth: '380px', margin: '0 auto' }}>
        {step === 'form' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--primary)' }}>Pago Seguro</h3>
              <Shield size={20} color="var(--success)" />
            </div>

            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Estás liberando el pago del trabajo <strong>"{job.title}"</strong> por un monto de <strong>${job.budget.toLocaleString('es-CL')}</strong>.
            </p>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="form-group">
                <label className="form-label">Nombre en la Tarjeta</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Ej. Sofía Rodríguez"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Número de Tarjeta</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="0000 0000 0000 0000"
                  maxLength="19"
                  value={cardNumber}
                  onChange={handleCardNumberChange}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">Vencimiento</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="MM/AA"
                    maxLength="5"
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">CVV</label>
                  <input
                    type="password"
                    className="form-input"
                    placeholder="123"
                    maxLength="3"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                <button type="button" className="btn btn-secondary" onClick={onClose} style={{ flex: 1 }}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1.5 }}>
                  Pagar ${job.budget.toLocaleString('es-CL')}
                </button>
              </div>
            </form>
          </>
        )}

        {step === 'processing' && (
          <div style={{ textAlign: 'center', padding: '30px 10px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
            <div style={{ animation: 'spin 1.5s linear infinite' }} className="spinner">
              <Loader size={48} color="var(--primary)" />
            </div>
            <strong style={{ fontSize: '1rem', color: 'var(--primary)' }}>Procesando Pago Seguro...</strong>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Esto tomará solo unos segundos. No cierres la ventana.</p>
            <style>{`
              @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
              }
            `}</style>
          </div>
        )}

        {step === 'success' && (
          <div style={{ textAlign: 'center', padding: '30px 10px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
            <CheckCircle size={56} color="var(--success)" />
            <div>
              <strong style={{ fontSize: '1.2rem', color: 'var(--primary)', display: 'block', marginBottom: '4px' }}>
                ¡Pago Exitoso!
              </strong>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Se ha liberado la cantidad de <strong>${job.budget.toLocaleString('es-CL')}</strong> a {job.providerName}.
              </span>
            </div>
            <button className="btn btn-primary" onClick={onSuccess} style={{ width: '100%' }}>
              Continuar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
