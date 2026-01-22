import React, { useState } from 'react';
import { APIProvider, Map, Marker } from '@vis.gl/react-google-maps';

interface LocationPickerProps {
  onLocationSelect: (location: { lat: number; lng: number; address: string }) => void;
  initialLocation?: { lat: number; lng: number };
}

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

export function LocationPicker({ onLocationSelect, initialLocation }: LocationPickerProps) {
  const [position, setPosition] = useState(
    initialLocation || { lat: 50.4501, lng: 30.5234 } // Kyiv default
  );
  const [address, setAddress] = useState('');

  const handleMapClick = async (e: any) => {
    if (!e.latLng) return;
    const lat = e.latLng.lat();
    const lng = e.latLng.lng();
    setPosition({ lat, lng });

    // Reverse geocode to get address
    try {
      const Geocoder = (window as any).google?.maps?.Geocoder;
      if (!Geocoder) return;
      const geocoder = new Geocoder();
      const result = await geocoder.geocode({ location: { lat, lng } });
      if (result.results[0]) {
        const addr = result.results[0].formatted_address;
        setAddress(addr);
        onLocationSelect({ lat, lng, address: addr });
      }
    } catch (err) {
      console.error('Geocoding failed', err);
    }
  };

  if (!GOOGLE_MAPS_API_KEY || GOOGLE_MAPS_API_KEY === 'your_google_maps_api_key_here') {
    return (
      <div className="map-placeholder">
        <p>Google Maps API ключ не налаштовано.</p>
        <p className="muted small">
          Додайте VITE_GOOGLE_MAPS_API_KEY у .env файл (поточне: {GOOGLE_MAPS_API_KEY || 'порожнє'})
        </p>
      </div>
    );
  }

  return (
    <div className="location-picker">
      <APIProvider apiKey={GOOGLE_MAPS_API_KEY}>
        <Map
          style={{ width: '100%', height: '300px', borderRadius: '8px' }}
          defaultCenter={position}
          defaultZoom={12}
          gestureHandling="greedy"
          disableDefaultUI={false}
          onClick={handleMapClick}
        >
          <Marker position={position} />
        </Map>
      </APIProvider>
      {address && (
        <p className="selected-address">
          <strong>Вибрано:</strong> {address}
        </p>
      )}
    </div>
  );
}
