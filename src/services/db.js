// src/services/db.js

// Mock initial data with complete startup-grade attributes
const INITIAL_USERS = [
  {
    id: "client_1",
    name: "Sofía Rodríguez",
    email: "sofia@necofi.cl",
    role: "client",
    company: "Administración Portal Pucón",
    rating: 4.8,
    reviewsCount: 12,
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150",
    phone: "9 8765 4321",
    location: { lat: -39.2785, lng: -71.9752, address: "Camino al Volcán Km 4, Pucón, Chile" },
    rut: "15.432.876-K",
    birthdate: "1988-11-20",
    comuna: "Pucón",
    identityVerified: true,
    phoneVerified: true,
    emailVerified: true,
    biometricsVerified: true,
    verificationStatus: "verified", // verified, pending, review, rejected
    // Client profile details
    savedAddresses: [
      { id: "addr_1", name: "Cabaña Principal", address: "Camino al Volcán Km 4, Pucón" },
      { id: "addr_2", name: "Oficina Centro", address: "O'Higgins 450, Pucón" }
    ],
    paymentMethods: [
      { id: "pay_1", type: "Debito", bank: "Banco Estado", lastDigits: "4321" },
      { id: "pay_2", type: "Credito", bank: "Visa Webpay", lastDigits: "9876" }
    ],
    favorites: ["provider_2"],
    frequentServices: ["aseo", "jardinería"]
  },
  {
    id: "client_2",
    name: "Manuel Jara",
    email: "manuel@hotelpalmas.cl",
    role: "client",
    company: "Hotel Las Palmas Pucón",
    rating: 4.5,
    reviewsCount: 8,
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
    phone: "9 1234 5678",
    location: { lat: -39.2812, lng: -71.9680, address: "O'Higgins 325, Pucón, Chile" },
    rut: "12.876.543-5",
    birthdate: "1975-04-12",
    comuna: "Pucón",
    identityVerified: true,
    phoneVerified: true,
    emailVerified: true,
    biometricsVerified: false,
    verificationStatus: "verified",
    savedAddresses: [
      { id: "addr_3", name: "Hotel Las Palmas", address: "O'Higgins 325, Pucón" }
    ],
    paymentMethods: [
      { id: "pay_3", type: "Credito", bank: "Mastercard", lastDigits: "5544" }
    ],
    favorites: ["provider_3"],
    frequentServices: ["mantención"]
  },
  {
    id: "provider_1",
    name: "Carlos Muñoz",
    email: "carlos.jardin@gmail.com",
    role: "provider",
    skills: ["jardinería", "mantención"],
    rating: 4.9,
    reviewsCount: 24,
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
    phone: "9 9876 5432",
    bio: "Especialista en mantención de áreas verdes y piscinas. Más de 10 años de experiencia prestando servicios a cabañas y residencias en la Región de la Araucanía. Responsable, certificado y con herramientas propias.",
    location: { lat: -39.2845, lng: -71.9722, address: "Pasaje Los Arrayanes 14, Pucón, Chile" },
    // Provider specific indicators
    identityVerified: true,
    phoneVerified: true,
    emailVerified: true,
    biometricsVerified: true,
    verificationStatus: "verified",
    rut: "16.890.123-4",
    birthdate: "1985-06-25",
    comuna: "Pucón",
    jobsCount: 42,
    responseTime: "15 minutos",
    comunas: ["Pucón", "Caburgua", "Villarrica"],
    yearsExperience: 10,
    certifications: ["Certificación Paisajismo Inacap", "Técnico en Riego Tecnificado"]
  },
  {
    id: "provider_2",
    name: "María Elena Soto",
    email: "maria.aseo@hotmail.com",
    role: "provider",
    skills: ["aseo", "lavandería"],
    rating: 4.7,
    reviewsCount: 31,
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150",
    phone: "9 6543 2109",
    bio: "Servicio de limpieza profunda para cabañas, oficinas y hogares. Lavado, planchado y sanitización de textiles. Rapidez y prolijidad garantizada. Amplia disponibilidad en toda la zona.",
    location: { lat: -39.2798, lng: -71.9545, address: "Villa San Pedro, Pucón, Chile" },
    identityVerified: true,
    phoneVerified: true,
    emailVerified: true,
    biometricsVerified: true,
    verificationStatus: "verified",
    rut: "18.345.678-2",
    birthdate: "1992-09-14",
    comuna: "Pucón",
    jobsCount: 68,
    responseTime: "10 minutos",
    comunas: ["Pucón", "Villarrica"],
    yearsExperience: 6,
    certifications: ["Curso Sanitización Certificado", "Manejo de Productos Químicos Hojas de Seguridad"]
  },
  {
    id: "provider_3",
    name: "Roberto Tapia",
    email: "roberto.electricista@gmail.com",
    role: "provider",
    skills: ["mantención"],
    rating: 4.6,
    reviewsCount: 15,
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150",
    phone: "9 3456 7890",
    bio: "Técnico eléctrico certificado SEC y climatización. Reparación e instalación de calefactores, iluminación general, cableados y mantenimiento preventivo integral de propiedades.",
    location: { lat: -39.2902, lng: -71.9610, address: "Camino Internacional 1250, Pucón, Chile" },
    identityVerified: true,
    phoneVerified: true,
    emailVerified: true,
    biometricsVerified: true,
    verificationStatus: "verified",
    rut: "14.234.567-9",
    birthdate: "1978-02-08",
    comuna: "Pucón",
    jobsCount: 31,
    responseTime: "30 minutos",
    comunas: ["Pucón", "Villarrica"],
    yearsExperience: 15,
    certifications: ["Instalador Eléctrico Certificado SEC Clase B", "Técnico Universitario en Climatización"]
  }
];

const INITIAL_JOBS = [
  {
    id: "job_1",
    title: "Limpieza profunda para 3 cabañas de turismo",
    description: "Necesitamos aseo profundo con recambio de sábanas, toallas y limpieza de cocina/baño para 3 cabañas vacacionales de 60m2 en Pucón, preparadas para recambio de pasajeros. Insumos generales provistos.",
    category: "aseo",
    budget: 90000,
    status: "open", // open (Publicado/Postulando), assigned (Aceptado), en_camino, iniciado, completed (Finalizado), rated (Calificado)
    clientId: "client_1",
    clientName: "Sofía Rodríguez",
    clientAvatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150",
    providerId: null,
    providerName: null,
    location: { lat: -39.2785, lng: -71.9752, address: "Camino al Volcán Km 4, Condominio El Portal, Pucón" },
    date: "2026-07-03",
    time: "10:00",
    candidates: ["provider_2"],
    image: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600",
    paymentStatus: "pending",
    // Expanded hire specifications
    aseoDetails: {
      propertyType: "Cabaña",
      bedrooms: 3,
      bathrooms: 2,
      sqMeters: 60,
      estimatedDuration: "4 horas"
    },
    additionalServices: ["Cambio de sábanas", "Limpieza profunda", "Retiro de basura"],
    privateInstructions: {
      keysLocation: "Retirar llave en conserjería del portal.",
      accessCode: "Código portón: #4321",
      alarmCode: "No aplica",
      pets: "No hay mascotas",
      productsAvailable: "Sí, en gabinete bajo el lavaplatos.",
      notes: "Por favor vaciar el refrigerador por completo."
    }
  },
  {
    id: "job_2",
    title: "Corte de pasto y perfilado en parcela grande",
    description: "Se requiere cortar césped en terreno plano de 1500m2. Incluye perfilado de orillas y desmalezado de huerto. Se exige cortadora de pasto a bencina propia y orilladora.",
    category: "jardinería",
    budget: 45000,
    status: "open",
    clientId: "client_1",
    clientName: "Sofía Rodríguez",
    clientAvatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150",
    providerId: null,
    providerName: null,
    location: { lat: -39.2785, lng: -71.9752, address: "Camino al Volcán Km 4, Condominio El Portal, Pucón" },
    date: "2026-07-05",
    time: "09:00",
    candidates: [],
    image: "https://images.unsplash.com/photo-1592417817098-8f3d6eb19675?w=600",
    paymentStatus: "pending",
    additionalServices: ["Jardinería básica"],
    privateInstructions: {
      keysLocation: "Acceso libre a jardín exterior, llaves de bodega junto al estanque.",
      accessCode: "Sin clave",
      alarmCode: "No aplica",
      pets: "Perro grande en canil cerrado",
      productsAvailable: "Herramientas en bodega exterior",
      notes: "El pasto está húmedo por la mañana, preferible iniciar a las 11."
    }
  },
  {
    id: "job_3",
    title: "Reparación urgente de filtración en calefón",
    description: "El calefón de nuestra cabaña suite está goteando agua por la base y la llama no enciende de manera constante. Se requiere técnico gasfiter certificado SEC para visita inmediata hoy.",
    category: "mantención",
    budget: 35000,
    status: "assigned", // Aceptado
    clientId: "client_2",
    clientName: "Manuel Jara",
    clientAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
    providerId: "provider_3",
    providerName: "Roberto Tapia",
    location: { lat: -39.2812, lng: -71.9680, address: "O'Higgins 325, Hotel Las Palmas, Pucón" },
    date: "2026-07-01",
    time: "15:00",
    candidates: ["provider_3"],
    image: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=600",
    paymentStatus: "pending",
    privateInstructions: {
      keysLocation: "Solicitar llaves de Cabaña Suite en recepción con Don Pedro.",
      accessCode: "Notificar en recepción",
      alarmCode: "Sin clave",
      pets: "No hay mascotas",
      productsAvailable: "El técnico debe proveer teflón y abrazaderas.",
      notes: "El calefón es marca Junkers de 13 litros."
    }
  }
];

const INITIAL_MESSAGES = [
  {
    id: "msg_1",
    jobId: "job_3",
    senderId: "client_2",
    senderName: "Manuel Jara",
    text: "Hola Roberto, muchas gracias por postular. ¿A qué hora estimas que podrías llegar hoy al hotel?",
    timestamp: "2026-07-01T10:15:00Z",
    read: true
  },
  {
    id: "msg_2",
    jobId: "job_3",
    senderId: "provider_3",
    senderName: "Roberto Tapia",
    text: "Hola Don Manuel, tengo un trabajo en el sector alto de Pucón y luego voy directo para allá. Llegaría tipo 15:00 hrs. ¿Le acomoda?",
    timestamp: "2026-07-01T10:20:00Z",
    read: true
  },
  {
    id: "msg_3",
    jobId: "job_3",
    senderId: "client_2",
    senderName: "Manuel Jara",
    text: "Excelente, te esperamos. Pregunta en recepción por la cabaña 2.",
    timestamp: "2026-07-01T10:22:00Z",
    read: true
  }
];

const getStoredData = (key, initial) => {
  const data = localStorage.getItem(key);
  if (!data) {
    localStorage.setItem(key, JSON.stringify(initial));
    return initial;
  }
  return JSON.parse(data);
};

const setStoredData = (key, data) => {
  localStorage.setItem(key, JSON.stringify(data));
};

export const dbService = {
  // USERS
  getUsers: () => getStoredData("necofi_users", INITIAL_USERS),
  
  getUserById: (id) => {
    const users = dbService.getUsers();
    return users.find(u => u.id === id) || null;
  },

  login: (email, password) => {
    const users = dbService.getUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (user) {
      return { success: true, user };
    }
    return { success: false, error: "Credenciales incorrectas" };
  },

  register: (userData) => {
    const users = dbService.getUsers();
    if (users.find(u => u.email.toLowerCase() === userData.email.toLowerCase())) {
      return { success: false, error: "El correo ya está registrado" };
    }
    const newUser = {
      id: `user_${Date.now()}`,
      rating: 5.0,
      reviewsCount: 0,
      avatar: userData.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(userData.name)}`,
      identityVerified: false,
      phoneVerified: true,
      emailVerified: true,
      biometricsVerified: false,
      verificationStatus: "pending", // pending, verified, review, rejected
      savedAddresses: [],
      paymentMethods: [],
      favorites: [],
      frequentServices: [],
      jobsCount: 0,
      ...userData
    };
    users.push(newUser);
    setStoredData("necofi_users", users);
    return { success: true, user: newUser };
  },

  updateUserProfile: (userId, data) => {
    const users = dbService.getUsers();
    const index = users.findIndex(u => u.id === userId);
    if (index !== -1) {
      users[index] = { ...users[index], ...data };
      setStoredData("necofi_users", users);
      return { success: true, user: users[index] };
    }
    return { success: false, error: "Usuario no encontrado" };
  },

  submitIdentityVerification: (userId, data) => {
    const users = dbService.getUsers();
    const index = users.findIndex(u => u.id === userId);
    if (index !== -1) {
      users[index] = {
        ...users[index],
        rut: data.rut,
        birthdate: data.birthdate,
        comuna: data.comuna,
        verificationStatus: "review", // goes to "En revisión" state
        identityVerified: true, // Mock verify step 1
        biometricsVerified: false // awaits selfie comparison
      };
      setStoredData("necofi_users", users);
      return { success: true, user: users[index] };
    }
    return { success: false, error: "Usuario no encontrado" };
  },

  approveBiometricsVerification: (userId) => {
    const users = dbService.getUsers();
    const index = users.findIndex(u => u.id === userId);
    if (index !== -1) {
      users[index] = {
        ...users[index],
        verificationStatus: "verified",
        biometricsVerified: true
      };
      setStoredData("necofi_users", users);
      return { success: true, user: users[index] };
    }
    return { success: false, error: "Usuario no encontrado" };
  },

  // JOBS
  getJobs: () => getStoredData("necofi_jobs", INITIAL_JOBS),
  
  getJobById: (id) => {
    const jobs = dbService.getJobs();
    return jobs.find(j => j.id === id) || null;
  },

  createJob: (jobData) => {
    const jobs = dbService.getJobs();
    const newJob = {
      id: `job_${Date.now()}`,
      status: "open",
      providerId: null,
      providerName: null,
      candidates: [],
      paymentStatus: "pending",
      additionalServices: [],
      privateInstructions: {
        keysLocation: "A coordinar con el prestador.",
        accessCode: "",
        alarmCode: "",
        pets: "No indicadas",
        productsAvailable: "No indicados",
        notes: ""
      },
      ...jobData
    };
    jobs.unshift(newJob);
    setStoredData("necofi_jobs", jobs);
    return newJob;
  },

  updateJobStatus: (jobId, newStatus) => {
    const jobs = dbService.getJobs();
    const index = jobs.findIndex(j => j.id === jobId);
    if (index !== -1) {
      jobs[index].status = newStatus;
      setStoredData("necofi_jobs", jobs);
      
      // Auto system chat messages when status shifts
      let statusSpanish = newStatus;
      if (newStatus === 'en_camino') statusSpanish = "¡En camino!";
      else if (newStatus === 'iniciado') statusSpanish = "Iniciado";
      else if (newStatus === 'completed') statusSpanish = "Finalizado";
      
      dbService.sendMessage(jobId, "system", "Sistema", `El estado del servicio cambió a: "${statusSpanish.toUpperCase()}".`);
      
      return { success: true, job: jobs[index] };
    }
    return { success: false, error: "Trabajo no encontrado" };
  },

  applyToJob: (jobId, providerId) => {
    const jobs = dbService.getJobs();
    const index = jobs.findIndex(j => j.id === jobId);
    if (index !== -1) {
      if (!jobs[index].candidates.includes(providerId)) {
        jobs[index].candidates.push(providerId);
        setStoredData("necofi_jobs", jobs);
        return { success: true, job: jobs[index] };
      }
      return { success: false, error: "Ya has postulado a este trabajo" };
    }
    return { success: false, error: "Trabajo no encontrado" };
  },

  acceptCandidate: (jobId, providerId, providerName) => {
    const jobs = dbService.getJobs();
    const index = jobs.findIndex(j => j.id === jobId);
    if (index !== -1) {
      jobs[index].status = "assigned"; // Aceptado
      jobs[index].providerId = providerId;
      jobs[index].providerName = providerName;
      setStoredData("necofi_jobs", jobs);
      
      dbService.sendMessage(jobId, "system", "Sistema", `¡Trabajo asignado a ${providerName}! Ahora pueden revisar las Instrucciones Privadas y coordinar por chat.`);
      
      return { success: true, job: jobs[index] };
    }
    return { success: false, error: "Trabajo no encontrado" };
  },

  payJob: (jobId) => {
    const jobs = dbService.getJobs();
    const index = jobs.findIndex(j => j.id === jobId);
    if (index !== -1) {
      jobs[index].paymentStatus = "paid";
      setStoredData("necofi_jobs", jobs);
      return { success: true, job: jobs[index] };
    }
    return { success: false, error: "Trabajo no encontrado" };
  },

  submitDetailedReview: (jobId, reviewerId, targetId, ratingDetails, comment) => {
    const jobs = dbService.getJobs();
    const jobIndex = jobs.findIndex(j => j.id === jobId);
    if (jobIndex === -1) return { success: false, error: "Trabajo no encontrado" };

    const users = dbService.getUsers();
    const targetIndex = users.findIndex(u => u.id === targetId);
    
    // Calculate average from details
    const scores = Object.values(ratingDetails);
    const averageRating = parseFloat((scores.reduce((a,b) => a+b, 0) / scores.length).toFixed(1));

    if (targetIndex !== -1) {
      const user = users[targetIndex];
      const currentReviews = user.reviewsCount || 0;
      const currentRating = user.rating || 5.0;
      
      const newReviews = currentReviews + 1;
      const newRating = parseFloat(((currentRating * currentReviews + averageRating) / newReviews).toFixed(1));
      
      users[targetIndex] = {
        ...user,
        rating: newRating,
        reviewsCount: newReviews,
        jobsCount: (user.jobsCount || 0) + 1
      };
      setStoredData("necofi_users", users);
    }

    // Update job review state
    const job = jobs[jobIndex];
    if (job.clientId === reviewerId) {
      job.ratingByClient = averageRating;
      job.ratingDetailsByClient = ratingDetails;
    } else {
      job.ratingByProvider = averageRating;
      job.ratingDetailsByProvider = ratingDetails;
    }
    
    // If both have rated, mark status as fully 'rated' (Calificado)
    if ((job.ratingByClient && job.ratingByProvider) || (job.clientId === reviewerId && job.role === 'provider')) {
      job.status = 'rated';
    } else {
      job.status = 'rated'; // For simplification in single flow demo, mark rated on client rate
    }

    setStoredData("necofi_jobs", jobs);
    return { success: true, job };
  },

  // CHAT MESSAGES
  getMessages: (jobId) => {
    const msgs = getStoredData("necofi_messages", INITIAL_MESSAGES);
    return msgs.filter(m => m.jobId === jobId).sort((a,b) => new Date(a.timestamp) - new Date(b.timestamp));
  },

  sendMessage: (jobId, senderId, senderName, text, image = null, location = null) => {
    const msgs = getStoredData("necofi_messages", INITIAL_MESSAGES);
    const newMsg = {
      id: `msg_${Date.now()}`,
      jobId,
      senderId,
      senderName,
      text,
      image, // base64 photo mockup URL
      location, // { lat, lng, address }
      timestamp: new Date().toISOString(),
      read: false
    };
    msgs.push(newMsg);
    setStoredData("necofi_messages", msgs);
    return newMsg;
  },

  markMessagesRead: (jobId, readerId) => {
    const msgs = getStoredData("necofi_messages", INITIAL_MESSAGES);
    let updated = false;
    msgs.forEach(m => {
      if (m.jobId === jobId && m.senderId !== readerId && !m.read) {
        m.read = true;
        updated = true;
      }
    });
    if (updated) {
      setStoredData("necofi_messages", msgs);
    }
  }
};
