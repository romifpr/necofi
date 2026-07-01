# Necofi (Necesidad + Oficio)

Necofi es una plataforma móvil responsiva (MVP) enfocada en Chile que conecta de manera directa y rápida a personas y empresas que necesitan solucionar una necesidad (clientes) con trabajadores calificados en diferentes oficios y servicios (aseo, lavandería, jardinería, mantención, reparaciones y más).

## 🚀 Características del MVP

- **Dos Flujos de Acceso Claros**:
  - **Necesito un servicio**: Para personas y empresas que desean publicar ofertas y contratar técnicos.
  - **Quiero trabajar**: Para prestadores de servicios que desean buscar ofertas y postular a trabajos.
- **Geolocalización en Chile**: Mapa interactivo basado en Leaflet.js para posicionar trabajos geográficamente y calcular ubicaciones.
- **Chat Interactivo**: Mensajería directa entre cliente y prestador para acordar los detalles.
- **Flujo de Pago Seguro**: Simulación de pasarela de pago seguro (Escrow) que retiene los fondos y los libera una vez finalizado el trabajo.
- **Calificaciones y Reseñas**: Sistema bidireccional de valoración por estrellas y reseñas para mantener la confianza en la red.
- **Acceso Rápido Demo**: Selección rápida de perfiles de prueba para alternar fácilmente entre flujos de cliente y prestador en segundos.

## 🛠️ Tecnologías Utilizadas

- **Frontend**: React (Vite) + Vanilla CSS para un diseño premium responsivo.
- **Backend/Base de Datos**: Integración flexible con **Firebase** (Auth, Firestore) + soporte automático de base de datos simulada en **LocalStorage** en caso de no contar con credenciales de Firebase configuradas.

## 💻 Ejecución del Proyecto

1. Clona o abre el proyecto en tu editor.
2. Abre tu terminal en el directorio del proyecto y ejecuta:
   ```bash
   npm install
   npm run dev
   ```
3. Configura tus llaves de Firebase en `.env.local` usando como referencia [.env.example](file:///.env.example).
