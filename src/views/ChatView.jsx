// src/views/ChatView.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { dbService } from '../services/db';
import { Send, ArrowLeft, MessageSquare, Shield, Clock, Camera, MapPin, Check, CheckCheck, Loader2 } from 'lucide-react';

export default function ChatView() {
  const { user, chatJob, navigateTo } = useApp();
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  if (!chatJob) {
    return (
      <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
        <p>Conversación no encontrada.</p>
        <button className="btn btn-secondary" onClick={() => navigateTo(user.role === 'client' ? 'client-dashboard' : 'provider-dashboard')}>
          Volver al Inicio
        </button>
      </div>
    );
  }

  const isClient = user.role === 'client';
  const recipientId = isClient ? chatJob.providerId : chatJob.clientId;
  const recipient = dbService.getUserById(recipientId);
  const recipientName = isClient ? chatJob.providerName : chatJob.clientName;

  // Check if contract is accepted/assigned
  const isAccepted = ['assigned', 'en_camino', 'iniciado', 'completed', 'rated'].includes(chatJob.status);

  // Load chat messages and mark read
  useEffect(() => {
    loadMessages();
    dbService.markMessagesRead(chatJob.id, user.id);

    const interval = setInterval(() => {
      loadMessages();
      dbService.markMessagesRead(chatJob.id, user.id);
    }, 3000);

    return () => clearInterval(interval);
  }, [chatJob.id]);

  const loadMessages = () => {
    const list = dbService.getMessages(chatJob.id);
    setMessages(list);
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    dbService.sendMessage(chatJob.id, user.id, user.name, inputText);
    setInputText('');
    loadMessages();
    triggerChatbotReply(inputText);
  };

  const handleSendPhoto = () => {
    const mockPhotos = [
      'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=500',
      'https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?w=500',
      'https://images.unsplash.com/photo-1592417817098-8f3d6eb19675?w=500'
    ];
    const photo = mockPhotos[Math.floor(Math.random() * mockPhotos.length)];
    
    dbService.sendMessage(chatJob.id, user.id, user.name, "📷 Foto enviada: Registro de estado del lugar.", photo);
    loadMessages();
    triggerChatbotReply("foto");
  };

  const handleSendLocation = () => {
    const loc = {
      address: 'Calle O\'Higgins 450, Pucón, Región de la Araucanía',
      lat: -39.2785,
      lng: -71.9752
    };
    dbService.sendMessage(chatJob.id, user.id, user.name, "📍 Ubicación compartida.", null, loc);
    loadMessages();
    triggerChatbotReply("ubicacion");
  };

  const triggerChatbotReply = (userMsg) => {
    setIsTyping(true);
    const textLower = userMsg.toLowerCase();

    setTimeout(() => {
      let replyText = "Entendido, quedamos así. ¡Nos vemos en la fecha acordada!";
      if (textLower.includes("foto")) {
        replyText = "Excelente foto de registro, se ve todo en orden. Muchas gracias por compartirla.";
      } else if (textLower.includes("ubicacion") || textLower.includes("donde")) {
        replyText = "Ubicación recibida. Ya la registré en mi mapa de ruta.";
      } else if (textLower.includes("hola") || textLower.includes("buen")) {
        replyText = `Hola ${user.name}, un gusto saludarte. Sí, estoy atento a la coordinación.`;
      } else if (textLower.includes("precio") || textLower.includes("pag") || textLower.includes("presupuesto")) {
        replyText = "Excelente. El pago queda retenido de forma segura en Necofi y se libera al finalizar.";
      } else if (textLower.includes("herramientas") || textLower.includes("insumos")) {
        replyText = "Perfecto, yo llevaré los insumos correspondientes. Si necesitas que compre algo extra me avisas.";
      } else if (textLower.includes("hora") || textLower.includes("llegar")) {
        replyText = "Llegaré puntual a la hora pactada. Te avisaré por aquí apenas vaya en camino.";
      }

      dbService.sendMessage(chatJob.id, recipientId, recipientName, replyText);
      setIsTyping(false);
      loadMessages();
    }, 2800);
  };

  return (
    <div className="animate-fade-in" style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      position: 'relative'
    }}>
      
      {/* Pre-accept / Post-accept banner indicator */}
      <div style={{
        backgroundColor: isAccepted ? 'var(--success-glow)' : 'var(--trust-glow)',
        color: isAccepted ? 'var(--success)' : 'var(--trust)',
        padding: '6px 14px',
        fontSize: '0.72rem',
        fontWeight: '800',
        borderRadius: '8px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '6px',
        marginBottom: '8px',
        border: `1px dashed ${isAccepted ? 'var(--success)' : 'var(--trust)'}`
      }}>
        <Shield size={14} />
        <span>
          {isAccepted ? '🔒 Chat Pos-Contratación: Canal de coordinación seguro' : '💬 Chat Pre-Contratación: Consultas y cotizaciones'}
        </span>
      </div>

      {/* Recipient info subheader */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '10px 14px',
        backgroundColor: '#fff',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border)',
        marginBottom: '10px'
      }}>
        <img 
          src={recipient?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100"} 
          alt={recipientName} 
          style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#fff', border: '1.5px solid var(--border)', cursor: 'pointer' }}
          onClick={() => navigateTo('profile', { userId: recipientId })}
        />
        <div style={{ flex: 1 }}>
          <strong 
            style={{ fontSize: '0.85rem', color: 'var(--primary)', cursor: 'pointer', textDecoration: 'underline' }}
            onClick={() => navigateTo('profile', { userId: recipientId })}
          >
            {recipientName}
          </strong>
          <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-muted)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
            Ref: {chatJob.title}
          </span>
        </div>
      </div>

      {/* Messages Scroll Box */}
      <div className="chat-messages-box" style={{ maxHeight: 'calc(100% - 160px)', paddingBottom: '70px' }}>
        {messages.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '40px 20px',
            color: 'var(--text-muted)'
          }}>
            <MessageSquare size={32} style={{ opacity: 0.3, marginBottom: '8px' }} />
            <p style={{ fontSize: '0.8rem' }}>No hay mensajes. Envía una consulta para iniciar.</p>
          </div>
        ) : (
          messages.map((msg, index) => {
            const isSelf = msg.senderId === user.id;
            const isSystem = msg.senderId === 'system';
            
            if (isSystem) {
              return (
                <div key={msg.id || index} className="chat-bubble-system">
                  {msg.text}
                </div>
              );
            }

            const formattedTime = new Date(msg.timestamp).toLocaleTimeString('es-CL', {
              hour: '2-digit',
              minute: '2-digit'
            });

            return (
              <div 
                key={msg.id || index} 
                className={`chat-bubble ${isSelf ? 'chat-bubble-self' : 'chat-bubble-other'}`}
                style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}
              >
                {!isSelf && (
                  <span style={{ display: 'block', fontSize: '0.68rem', fontWeight: '800', color: 'var(--accent)', opacity: 0.9 }}>
                    {msg.senderName}
                  </span>
                )}
                
                {/* Photo rendering if present */}
                {msg.image && (
                  <img 
                    src={msg.image} 
                    alt="Imagen enviada" 
                    style={{ width: '100%', maxHeight: '150px', objectFit: 'cover', borderRadius: '8px', margin: '4px 0' }} 
                  />
                )}

                {/* Location rendering if present */}
                {msg.location && (
                  <div style={{
                    padding: '8px',
                    backgroundColor: isSelf ? 'rgba(255,255,255,0.15)' : 'var(--bg-app)',
                    borderRadius: '8px',
                    margin: '4px 0',
                    border: isSelf ? 'none' : '1px solid var(--border)',
                    fontSize: '0.75rem'
                  }}>
                    📍 <strong>Ubicación compartida:</strong>
                    <div style={{ fontSize: '0.7rem', opacity: 0.9, marginTop: '2px' }}>{msg.location.address}</div>
                    <div style={{ fontSize: '0.65rem', opacity: 0.7, marginTop: '2px' }}>Lat: {msg.location.lat}, Lng: {msg.location.lng}</div>
                  </div>
                )}

                <span>{msg.text}</span>
                
                <div style={{ display: 'flex', alignSelf: 'flex-end', alignItems: 'center', gap: '3px', marginTop: '2px' }}>
                  <span style={{ fontSize: '0.62rem', opacity: 0.75 }}>{formattedTime}</span>
                  {isSelf && (
                    msg.read ? (
                      <CheckCheck size={12} color="var(--success)" />
                    ) : (
                      <Check size={12} style={{ opacity: 0.7 }} />
                    )
                  )}
                </div>
              </div>
            );
          })
        )}

        {/* Typing indicator */}
        {isTyping && (
          <div className="chat-bubble chat-bubble-other" style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 14px' }}>
            <Loader2 size={12} className="animate-spin" />
            <span style={{ fontSize: '0.78rem', fontStyle: 'italic' }}>{recipientName} está escribiendo...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Chat bottom input area */}
      <form 
        onSubmit={handleSend}
        className="chat-input-area"
        style={{
          borderBottomLeftRadius: '32px',
          borderBottomRightRadius: '32px',
          display: 'flex',
          alignItems: 'center',
          gap: '6px'
        }}
      >
        {/* Mock attachments buttons */}
        <button 
          type="button" 
          onClick={handleSendPhoto}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            padding: '8px',
            borderRadius: '50%'
          }}
          title="Compartir Foto"
        >
          <Camera size={20} />
        </button>

        <button 
          type="button" 
          onClick={handleSendLocation}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            padding: '8px',
            borderRadius: '50%'
          }}
          title="Compartir Ubicación"
        >
          <MapPin size={20} />
        </button>

        <input
          type="text"
          className="form-input"
          placeholder="Escribe tu mensaje..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          style={{ borderRadius: '24px', padding: '10px 16px', fontSize: '0.85rem', flex: 1 }}
        />

        <button 
          type="submit" 
          className="nav-center-btn" 
          style={{ 
            width: '38px', 
            height: '38px', 
            transform: 'none', 
            boxShadow: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 0
          }}
          disabled={!inputText.trim()}
        >
          <Send size={16} color="#fff" />
        </button>
      </form>
    </div>
  );
}
