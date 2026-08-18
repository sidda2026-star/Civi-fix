import React, { useState, useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Navigation, MapPin, Locate, Check } from 'lucide-react';

// Custom modern SVG marker for Leaflet
const createCustomMarkerIcon = (color = '#0d9488') => {
  return L.divIcon({
    className: 'custom-div-icon',
    html: `
      <div style="
        position: relative;
        width: 36px;
        height: 36px;
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: ${color};
          border: 3px solid #ffffff;
          box-shadow: 0 4px 14px rgba(0,0,0,0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          animation: bounce 1.5s infinite ease-in-out;
        ">
          <div style="width: 8px; height: 8px; border-radius: 50%; background: #ffffff;"></div>
        </div>
        <div style="
          position: absolute;
          bottom: -4px;
          width: 8px;
          height: 8px;
          background: ${color};
          transform: rotate(45deg);
        "></div>
      </div>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -36],
  });
};

function LocationMarker({ position, setPosition, onChange }) {
  const map = useMap();

  useMapEvents({
    click(e) {
      const newPos = [e.latlng.lat, e.latlng.lng];
      setPosition(newPos);
      onChange(e.latlng.lat, e.latlng.lng);
      map.flyTo(e.latlng, map.getZoom());
    },
  });

  const markerIcon = useMemo(() => createCustomMarkerIcon('#14b8a6'), []);

  const eventHandlers = useMemo(
    () => ({
      dragend(e) {
        const marker = e.target;
        const latLng = marker.getLatLng();
        setPosition([latLng.lat, latLng.lng]);
        onChange(latLng.lat, latLng.lng);
      },
    }),
    [onChange, setPosition]
  );

  return (
    <Marker
      draggable={true}
      eventHandlers={eventHandlers}
      position={position}
      icon={markerIcon}
    />
  );
}

function RecenterController({ center }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, 15, { animate: true });
  }, [center, map]);
  return null;
}

export const MapPicker = ({ 
  latitude = 12.9716, 
  longitude = 77.5946, 
  onChange,
  locationName = '',
  onLocationNameChange
}) => {
  const [position, setPosition] = useState([latitude, longitude]);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState(null);
  const [geoSuccess, setGeoSuccess] = useState(false);

  useEffect(() => {
    if (latitude && longitude) {
      setPosition([latitude, longitude]);
    }
  }, [latitude, longitude]);

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setGeoError('Browser does not support geolocation.');
      return;
    }

    setGeoLoading(true);
    setGeoError(null);
    setGeoSuccess(false);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setPosition([lat, lng]);
        onChange(lat, lng);
        setGeoLoading(false);
        setGeoSuccess(true);
        if (onLocationNameChange && !locationName) {
          onLocationNameChange(`Current Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
        }
        setTimeout(() => setGeoSuccess(false), 3000);
      },
      (err) => {
        setGeoLoading(false);
        setGeoError('Unable to retrieve your location. You can click on the map to place the pin.');
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-sm font-semibold text-slate-200 flex items-center gap-1.5">
          <MapPin className="w-4 h-4 text-teal-400" />
          Location Pin & Coordinates
        </label>
        
        <button
          type="button"
          onClick={handleUseCurrentLocation}
          disabled={geoLoading}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
            geoSuccess 
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' 
              : 'bg-slate-800 hover:bg-slate-700 text-teal-300 border-teal-500/30'
          }`}
        >
          {geoLoading ? (
            <Locate className="w-3.5 h-3.5 animate-spin" />
          ) : geoSuccess ? (
            <Check className="w-3.5 h-3.5 text-emerald-400" />
          ) : (
            <Navigation className="w-3.5 h-3.5" />
          )}
          <span>{geoLoading ? 'Detecting GPS...' : geoSuccess ? 'Location Detected!' : 'Use My Current Location'}</span>
        </button>
      </div>

      {geoError && (
        <p className="text-xs text-amber-400 bg-amber-500/10 p-2 rounded-lg border border-amber-500/20">
          {geoError}
        </p>
      )}

      {/* Interactive Leaflet Map Container */}
      <div className="relative h-64 sm:h-72 w-full rounded-xl overflow-hidden border border-slate-700 shadow-inner">
        <MapContainer
          center={position}
          zoom={14}
          scrollWheelZoom={false}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <LocationMarker
            position={position}
            setPosition={setPosition}
            onChange={onChange}
          />
          <RecenterController center={position} />
        </MapContainer>

        <div className="absolute bottom-2 left-2 z-[400] bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-700 text-[11px] text-slate-300 font-mono shadow-md">
          Lat: <span className="text-teal-400 font-bold">{position[0]?.toFixed(5)}</span> | Lng: <span className="text-teal-400 font-bold">{position[1]?.toFixed(5)}</span>
          <span className="ml-2 text-slate-500 text-[10px] hidden sm:inline">(Click or drag marker)</span>
        </div>
      </div>
    </div>
  );
};

export default MapPicker;
