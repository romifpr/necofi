// src/components/MapPicker.jsx
import React, { useEffect, useRef } from 'react';

// Default Pucón, Chile coordinates
const DEFAULT_LAT = -39.2785;
const DEFAULT_LNG = -71.9752;

export default function MapPicker({ 
  lat = DEFAULT_LAT, 
  lng = DEFAULT_LNG, 
  onChange, 
  readOnly = false,
  markers = [] // optional multiple markers for dashboard explorer
}) {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markerInstance = useRef(null);
  const activeMarkers = useRef([]);

  useEffect(() => {
    // Check if Leaflet is loaded
    if (!window.L) {
      console.error('Leaflet is not loaded');
      return;
    }

    const L = window.L;

    // Initialize map
    if (!mapInstance.current) {
      mapInstance.current = L.map(mapRef.current, {
        zoomControl: false,
        attributionControl: false
      }).setView([lat, lng], 13);

      // Add zoom control in top right
      L.control.zoom({ position: 'topright' }).addTo(mapInstance.current);

      // Add tile layer (OpenStreetMap)
      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        maxZoom: 19
      }).addTo(mapInstance.current);

      // Single editable marker
      if (!readOnly) {
        markerInstance.current = L.marker([lat, lng], {
          draggable: true
        }).addTo(mapInstance.current);

        // Update when marker is dragged
        markerInstance.current.on('dragend', () => {
          const position = markerInstance.current.getLatLng();
          triggerLocationChange(position.lat, position.lng);
        });

        // Update when map is clicked
        mapInstance.current.on('click', (e) => {
          markerInstance.current.setLatLng(e.latlng);
          triggerLocationChange(e.latlng.lat, e.latlng.lng);
        });
      }
    } else {
      // If map already exists, update view
      mapInstance.current.setView([lat, lng]);
      if (markerInstance.current && !readOnly) {
        markerInstance.current.setLatLng([lat, lng]);
      }
    }

    // Leaflet marker icons fixing (otherwise images are broken in built apps)
    delete L.Icon.Default.prototype._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    });

    // Cleanup markers in multi-marker view
    activeMarkers.current.forEach(m => m.remove());
    activeMarkers.current = [];

    // Setup multiple markers (e.g. for provider view dashboard map)
    if (readOnly && markers && markers.length > 0) {
      markers.forEach(m => {
        const marker = L.marker([m.lat, m.lng])
          .addTo(mapInstance.current)
          .bindPopup(`
            <div style="font-family: 'Outfit', sans-serif; padding: 4px;">
              <strong style="color: #1e3d2f; font-size: 0.9rem;">${m.title}</strong><br/>
              <span style="color: #7a8c83; font-size: 0.75rem;">Categoría: ${m.category}</span><br/>
              <strong style="color: #d4af37; font-size: 0.85rem;">$${m.budget.toLocaleString('es-CL')}</strong>
            </div>
          `);
        
        if (m.onClick) {
          marker.on('click', m.onClick);
        }
        activeMarkers.current.push(marker);
      });
      
      // Auto fit bounds if multiple markers
      if (markers.length > 1) {
        const group = new L.featureGroup(activeMarkers.current);
        mapInstance.current.fitBounds(group.getBounds().pad(0.1));
      }
    } else if (readOnly) {
      // Single static marker
      const marker = L.marker([lat, lng]).addTo(mapInstance.current);
      activeMarkers.current.push(marker);
    }

    return () => {
      // Map instance is kept alive, but markers can be updated
    };
  }, [lat, lng, readOnly, markers]);

  // Clean up full map on unmount
  useEffect(() => {
    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  // Geocoding simulation
  const triggerLocationChange = (newLat, newLng) => {
    if (!onChange) return;
    
    // Simulate reverse geocoding to address names in Pucón, Chile
    let address = 'Sector Rural, Pucón';
    const distToCenter = Math.sqrt(Math.pow(newLat - DEFAULT_LAT, 2) + Math.pow(newLng - DEFAULT_LNG, 2));

    if (distToCenter < 0.005) address = 'Centro de Pucón';
    else if (newLat > -39.2790 && newLng < -71.9700) address = 'Camino Internacional Sector Alto';
    else if (newLat < -39.2800 && newLng > -71.9800) address = 'Sector La Pozas / Lago';
    else if (newLat < -39.2700) address = 'Sector Camino a Caburgua';
    else if (newLat > -39.2900) address = 'Sector Camino al Volcán';

    onChange({
      lat: parseFloat(newLat.toFixed(6)),
      lng: parseFloat(newLng.toFixed(6)),
      address: `${address} (Ref: ${newLat.toFixed(4)}, ${newLng.toFixed(4)})`
    });
  };

  return (
    <div className="map-container">
      <div ref={mapRef} style={{ width: '100%', height: '100%' }}></div>
    </div>
  );
}
