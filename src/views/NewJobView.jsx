// src/views/NewJobView.jsx
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Sparkles, MapPin, DollarSign, Calendar, Clock, Image, ArrowRight, AlertCircle, Home, Layers, Settings, EyeOff } from 'lucide-react';
import MapPicker from '../components/MapPicker';

const CATEGORIES = ['aseo', 'mantención', 'jardinería', 'gasfitería', 'electricidad'];

const CATEGORY_IMAGES = {
  aseo: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600',
  mantención: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=600',
  jardinería: 'https://images.unsplash.com/photo-1592417817098-8f3d6eb19675?w=600',
  gasfitería: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=600',
  electricidad: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=600'
};

const PROPERTY_TYPES = ['Casa', 'Departamento', 'Cabaña', 'Airbnb', 'Oficina', 'Local comercial'];

const ADDITIONAL_SERVICES = [
  { name: 'Limpieza de vidrios', cost: 12000 },
  { name: 'Limpieza de parrilla', cost: 8000 },
  { name: 'Limpieza de tinaja', cost: 15000 },
  { name: 'Limpieza de terraza', cost: 10000 },
  { name: 'Limpieza de horno', cost: 7000 },
  { name: 'Limpieza de refrigerador', cost: 6000 },
  { name: 'Limpieza profunda', cost: 20000 },
  { name: 'Cambio de sábanas', cost: 5000 },
  { name: 'Lavado de ropa', cost: 12000 },
  { name: 'Reposición de insumos', cost: 9000 },
  { name: 'Retiro de basura', cost: 4000 },
  { name: 'Jardinería básica', cost: 15000 },
  { name: 'Otro', cost: 5000 }
];

export default function NewJobView() {
  const { createJob } = useApp();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('aseo');
  const [baseBudget, setBaseBudget] = useState(40000);
  const [date, setDate] = useState('2026-07-02');
  const [time, setTime] = useState('09:00');
  const [error, setError] = useState('');

  // Aseo specific fields
  const [propertyType, setPropertyType] = useState('Cabaña');
  const [bedrooms, setBedrooms] = useState(2);
  const [bathrooms, setBathrooms] = useState(1);
  const [sqMeters, setSqMeters] = useState(70);
  const [estimatedDuration, setEstimatedDuration] = useState('4 horas');

  // Additional services checkmarked
  const [selectedAdditionals, setSelectedAdditionals] = useState([]);

  // Private instructions
  const [keysLocation, setKeysLocation] = useState('');
  const [accessCode, setAccessCode] = useState('');
  const [alarmCode, setAlarmCode] = useState('');
  const [pets, setPets] = useState('');
  const [productsAvailable, setProductsAvailable] = useState('Sí, disponibles en el lugar.');
  const [privateNotes, setPrivateNotes] = useState('');

  // Geolocation selection state
  const [location, setLocation] = useState({
    lat: -39.2785,
    lng: -71.9752,
    address: 'Camino al Volcán Km 4, Condominio El Portal, Pucón, Chile'
  });

  const [hasPhotos, setHasPhotos] = useState(false);

  const handleAdditionalToggle = (serviceName) => {
    if (selectedAdditionals.includes(serviceName)) {
      setSelectedAdditionals(selectedAdditionals.filter(s => s !== serviceName));
    } else {
      setSelectedAdditionals([...selectedAdditionals, serviceName]);
    }
  };

  // Calculate total budget (base budget + cost of selected additionals)
  const calculateTotalBudget = () => {
    const additionalsCost = selectedAdditionals.reduce((sum, serviceName) => {
      const service = ADDITIONAL_SERVICES.find(s => s.name === serviceName);
      return sum + (service ? service.cost : 0);
    }, 0);
    return parseInt(baseBudget) + additionalsCost;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!title || title.length < 5) {
      setError('El título debe tener al menos 5 caracteres');
      return;
    }
    if (!description || description.length < 15) {
      setError('La descripción debe detallar al menos 15 caracteres del trabajo');
      return;
    }
    if (!location.address) {
      setError('Por favor selecciona una ubicación en el mapa');
      return;
    }

    const jobData = {
      title,
      description,
      category,
      budget: calculateTotalBudget(),
      date,
      time,
      location,
      image: CATEGORY_IMAGES[category] || CATEGORY_IMAGES.aseo,
      candidates: [],
      additionalServices: selectedAdditionals,
      privateInstructions: {
        keysLocation: keysLocation || 'Coordinar entrega de llaves directamente.',
        accessCode: accessCode || 'No aplica',
        alarmCode: alarmCode || 'No aplica',
        pets: pets || 'No indicadas / No hay',
        productsAvailable: productsAvailable || 'A coordinar',
        notes: privateNotes || ''
      }
    };

    if (category === 'aseo') {
      jobData.aseoDetails = {
        propertyType,
        bedrooms: parseInt(bedrooms),
        bathrooms: parseInt(bathrooms),
        sqMeters: parseInt(sqMeters),
        estimatedDuration
      };
    }

    createJob(jobData);
  };

  const totalBudget = calculateTotalBudget();

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '14px', paddingBottom: '4px' }}>
      
      {error && (
        <div style={{
          backgroundColor: 'var(--danger-glow)',
          color: 'var(--danger)',
          padding: '12px',
          borderRadius: 'var(--radius-sm)',
          fontSize: '0.82rem',
          fontWeight: '700',
          borderLeft: '4px solid var(--danger)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        
        {/* Category Selector Grid */}
        <div className="form-group">
          <label className="form-label">Categoría del Servicio</label>
          <div className="category-selector-grid">
            {CATEGORIES.map(cat => (
              <div
                key={cat}
                className={`category-option-card ${category === cat ? 'selected' : ''}`}
                onClick={() => {
                  setCategory(cat);
                  // Reset additionals if category changes away from aseo
                  if (cat !== 'aseo') {
                    setSelectedAdditionals(selectedAdditionals.filter(s => s === 'Jardinería básica' || s === 'Otro'));
                  }
                }}
                style={{ padding: '12px', textAlign: 'center' }}
              >
                <span className="category-option-name" style={{ textTransform: 'capitalize', fontSize: '0.8rem' }}>{cat}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Title & General Description */}
        <div className="card" style={{ gap: '12px' }}>
          <h3 style={{ fontSize: '0.85rem', fontWeight: '800', color: 'var(--primary)', borderBottom: '1px solid var(--border)', paddingBottom: '6px' }}>
            Información General
          </h3>
          
          <div className="form-group">
            <label className="form-label">Título del Trabajo</label>
            <input
              type="text"
              className="form-input"
              placeholder="Ej. Aseo profundo y planchado para cabaña de turismo"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Descripción Detallada</label>
            <textarea
              className="form-textarea"
              placeholder="Ej. Indique tareas específicas y requerimientos particulares."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>
        </div>

        {/* ASEO SPECIFIC FIELDS BLOCK */}
        {category === 'aseo' && (
          <div className="card" style={{ gap: '12px', borderLeft: '4px solid var(--trust)' }}>
            <h3 style={{ fontSize: '0.85rem', fontWeight: '800', color: 'var(--trust)', display: 'flex', alignItems: 'center', gap: '6px', borderBottom: '1px solid var(--border)', paddingBottom: '6px' }}>
              <Home size={16} />
              Especificaciones de Aseo
            </h3>

            <div className="form-group">
              <label className="form-label">Tipo de Propiedad</label>
              <select 
                className="form-select"
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
              >
                {PROPERTY_TYPES.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">Dormitorios</label>
                <input 
                  type="number" 
                  className="form-input" 
                  min="0" 
                  value={bedrooms}
                  onChange={(e) => setBedrooms(e.target.value)}
                />
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">Baños</label>
                <input 
                  type="number" 
                  className="form-input" 
                  min="0"
                  value={bathrooms}
                  onChange={(e) => setBathrooms(e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">Metros Cuadrados (m²)</label>
                <input 
                  type="number" 
                  className="form-input" 
                  min="10"
                  value={sqMeters}
                  onChange={(e) => setSqMeters(e.target.value)}
                />
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">Duración Estimada</label>
                <select 
                  className="form-select"
                  value={estimatedDuration}
                  onChange={(e) => setEstimatedDuration(e.target.value)}
                >
                  <option value="2 horas">2 horas</option>
                  <option value="3 horas">3 horas</option>
                  <option value="4 horas">4 horas</option>
                  <option value="6 horas">6 horas</option>
                  <option value="Todo el día">Todo el día</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* ADDITIONAL SERVICES BLOCK */}
        <div className="card" style={{ gap: '10px' }}>
          <h3 style={{ fontSize: '0.85rem', fontWeight: '800', color: 'var(--primary)', borderBottom: '1px solid var(--border)', paddingBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Settings size={16} />
            Servicios Adicionales
          </h3>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Selecciona tareas extras para agregar al presupuesto base.</p>
          
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            maxHeight: '180px',
            overflowY: 'auto',
            paddingRight: '4px'
          }}>
            {ADDITIONAL_SERVICES.map(service => {
              const selected = selectedAdditionals.includes(service.name);
              return (
                <div 
                  key={service.name}
                  onClick={() => handleAdditionalToggle(service.name)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: `1.5px solid ${selected ? 'var(--trust)' : 'var(--border)'}`,
                    backgroundColor: selected ? 'var(--trust-glow)' : '#fff',
                    cursor: 'pointer',
                    fontSize: '0.8rem',
                    fontWeight: '700',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <span>{service.name}</span>
                  <span style={{ color: 'var(--text-muted)' }}>+${service.cost.toLocaleString('es-CL')}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* PRIVATE INSTRUCTIONS BLOCK (Encapsulated) */}
        <div className="card" style={{ gap: '12px', borderLeft: '4px solid var(--accent)' }}>
          <h3 style={{ fontSize: '0.85rem', fontWeight: '800', color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: '6px', borderBottom: '1px solid var(--border)', paddingBottom: '6px' }}>
            <EyeOff size={16} />
            Instrucciones Privadas (Solo para contratados)
          </h3>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
            ⚠️ Esta información permanecerá oculta y solo se liberará al prestador cuando aceptes su postulación.
          </p>

          <div className="form-group">
            <label className="form-label">Entrega / Retiro de Llaves</label>
            <input 
              type="text" 
              className="form-input" 
              placeholder="Ej. Dejar en maceta azul en la entrada."
              value={keysLocation}
              onChange={(e) => setKeysLocation(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Código de Acceso / Portón</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="Ej. #1234"
                value={accessCode}
                onChange={(e) => setAccessCode(e.target.value)}
              />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Clave Alarma (si aplica)</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="Ej. 9876"
                value={alarmCode}
                onChange={(e) => setAlarmCode(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">¿Mascotas en el lugar?</label>
            <input 
              type="text" 
              className="form-input" 
              placeholder="Ej. Un perro labrador amigable en el patio."
              value={pets}
              onChange={(e) => setPets(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Productos e Insumos disponibles</label>
            <input 
              type="text" 
              className="form-input" 
              value={productsAvailable}
              onChange={(e) => setProductsAvailable(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Observaciones Privadas Extras</label>
            <input 
              type="text" 
              className="form-input" 
              placeholder="Instrucciones del calefón, riego, etc."
              value={privateNotes}
              onChange={(e) => setPrivateNotes(e.target.value)}
            />
          </div>
        </div>

        {/* Budget calculation display */}
        <div className="card" style={{ gap: '8px' }}>
          <h3 style={{ fontSize: '0.85rem', fontWeight: '800', color: 'var(--primary)' }}>Presupuesto Total de Contratación</h3>
          
          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className="form-label">Costo Base</label>
              <span style={{ fontSize: '0.9rem', fontWeight: '700' }}>
                ${parseInt(baseBudget).toLocaleString('es-CL')} CLP
              </span>
            </div>
            <input
              type="range"
              min="20000"
              max="250000"
              step="5000"
              value={baseBudget}
              onChange={(e) => setBaseBudget(e.target.value)}
              style={{ width: '100%', accentColor: 'var(--trust)' }}
            />
          </div>

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            borderTop: '1px solid var(--border)',
            paddingTop: '10px',
            marginTop: '4px',
            fontSize: '1rem',
            fontWeight: '900',
            color: 'var(--primary)'
          }}>
            <span>Monto Ofrecido Final:</span>
            <span style={{ color: 'var(--accent)' }}>
              ${totalBudget.toLocaleString('es-CL')} CLP
            </span>
          </div>
        </div>

        {/* Date, Time & Map Location Selector */}
        <div className="card" style={{ gap: '12px' }}>
          <h3 style={{ fontSize: '0.85rem', fontWeight: '800', color: 'var(--primary)', borderBottom: '1px solid var(--border)', paddingBottom: '6px' }}>
            Fecha & Ubicación
          </h3>
          <div style={{ display: 'flex', gap: '10px' }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Fecha</label>
              <input type="date" className="form-input" value={date} onChange={(e) => setDate(e.target.value)} required />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Hora</label>
              <input type="time" className="form-input" value={time} onChange={(e) => setTime(e.target.value)} required />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Ubicación</label>
            <div style={{
              fontSize: '0.8rem',
              padding: '12px',
              backgroundColor: '#fff',
              borderRadius: 'var(--radius-md)',
              border: '1.5px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              color: 'var(--text-main)',
              fontWeight: '600'
            }}>
              <MapPin size={16} color="var(--primary)" />
              <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{location.address}</span>
            </div>
            <MapPicker lat={location.lat} lng={location.lng} onChange={(newLoc) => setLocation(newLoc)} readOnly={false} />
          </div>
        </div>

        <button type="submit" className="btn btn-primary" style={{ margin: '10px 0 25px 0' }}>
          Publicar Solicitud de Servicio
          <ArrowRight size={16} />
        </button>

      </form>
    </div>
  );
}
