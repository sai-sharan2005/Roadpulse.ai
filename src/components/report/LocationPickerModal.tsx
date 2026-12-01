import React, { useEffect, useRef, useState, useCallback } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { X, MapPin, Search, Navigation, Check, Loader2 } from 'lucide-react';

interface LocationPickerModalProps {
  isOpen: boolean;
  initialLat: number;
  initialLng: number;
  initialAddress?: string;
  onClose: () => void;
  onSelectLocation: (lat: number, lng: number, address: string) => void;
}

export const LocationPickerModal: React.FC<LocationPickerModalProps> = ({
  isOpen,
  initialLat,
  initialLng,
  initialAddress = '',
  onClose,
  onSelectLocation
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  const [currentLat, setCurrentLat] = useState<number>(initialLat || 17.4435);
  const [currentLng, setCurrentLng] = useState<number>(initialLng || 78.3772);
  const [currentAddress, setCurrentAddress] = useState<string>(initialAddress);
  const [isResolvingAddress, setIsResolvingAddress] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [isLocatingGPS, setIsLocatingGPS] = useState<boolean>(false);

  // Reverse geocoding function
  const reverseGeocode = useCallback(async (lat: number, lng: number) => {
    setIsResolvingAddress(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
      if (res.ok) {
        const data = await res.json();
        const road = data.address?.road || data.address?.suburb || data.address?.neighbourhood || '';
        const city = data.address?.city || data.address?.town || data.address?.county || data.address?.state || '';
        const formatted = road && city ? `${road}, ${city}` : data.display_name?.split(',').slice(0, 3).join(',') || `Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
        setCurrentAddress(formatted);
      }
    } catch (err) {
      console.warn('Reverse geocoding error:', err);
      setCurrentAddress(`Lat: ${lat.toFixed(5)}, Lng: ${lng.toFixed(5)}`);
    } finally {
      setIsResolvingAddress(false);
    }
  }, []);

  // Update marker position and reverse geocode
  const setPosition = useCallback((lat: number, lng: number, shouldPan = false) => {
    setCurrentLat(lat);
    setCurrentLng(lng);

    if (markerRef.current) {
      markerRef.current.setLatLng([lat, lng]);
    }

    if (shouldPan && mapInstanceRef.current) {
      mapInstanceRef.current.panTo([lat, lng], { animate: true });
    }

    reverseGeocode(lat, lng);
  }, [reverseGeocode]);

  // Initialize Map when modal opens
  useEffect(() => {
    if (!isOpen) return;

    setCurrentLat(initialLat);
    setCurrentLng(initialLng);
    setCurrentAddress(initialAddress);

    // Timeout to ensure DOM container is rendered and sized
    const timer = setTimeout(() => {
      if (!mapContainerRef.current) return;

      if (!mapInstanceRef.current) {
        const map = L.map(mapContainerRef.current, {
          zoomControl: true,
          attributionControl: false
        }).setView([initialLat || 17.4435, initialLng || 78.3772], 14);

        // CartoDB Dark Matter tile layer
        const cartoKey = import.meta.env.VITE_CARTO_API_KEY || 'cb1_59dh_1_28aecbcd8c848755a01a97cc';
        const tileUrl = cartoKey
          ? `https://{s}.basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}.png?key=${cartoKey}`
          : 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';

        L.tileLayer(tileUrl, {
          maxZoom: 19,
          subdomains: 'abcd',
          attribution: '&copy; OpenStreetMap contributors &copy; CARTO'
        }).addTo(map);

        // Create glowing location picker pin
        const pinIcon = L.divIcon({
          html: `
            <div class="relative flex items-center justify-center" style="width: 36px; height: 36px;">
              <div class="absolute w-8 h-8 rounded-full bg-aws-orange/40 animate-ping"></div>
              <div class="relative flex items-center justify-center w-7 h-7 rounded-full bg-[#0A0F1D] border-2 border-aws-orange shadow-[0_0_16px_rgba(255,153,0,0.9)] cursor-grab">
                <div class="w-2.5 h-2.5 rounded-full bg-aws-orange"></div>
              </div>
            </div>
          `,
          className: 'custom-location-picker-pin',
          iconSize: [36, 36],
          iconAnchor: [18, 18]
        });

        const marker = L.marker([initialLat || 17.4435, initialLng || 78.3772], {
          icon: pinIcon,
          draggable: true
        }).addTo(map);

        marker.on('dragend', () => {
          const pos = marker.getLatLng();
          setPosition(pos.lat, pos.lng, false);
        });

        map.on('click', (e: L.LeafletMouseEvent) => {
          setPosition(e.latlng.lat, e.latlng.lng, true);
        });

        markerRef.current = marker;
        mapInstanceRef.current = map;
      } else {
        mapInstanceRef.current.invalidateSize();
        mapInstanceRef.current.setView([initialLat, initialLng], 14);
        if (markerRef.current) {
          markerRef.current.setLatLng([initialLat, initialLng]);
        }
      }
    }, 150);

    return () => {
      clearTimeout(timer);
    };
  }, [isOpen, initialLat, initialLng, initialAddress, setPosition]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        markerRef.current = null;
      }
    };
  }, []);

  // Search address handler
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setSearchError(null);

    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1`);
      if (res.ok) {
        const results = await res.json();
        if (results && results.length > 0) {
          const lat = parseFloat(results[0].lat);
          const lon = parseFloat(results[0].lon);
          setPosition(lat, lon, true);
          mapInstanceRef.current?.flyTo([lat, lon], 15, { duration: 1.2 });
        } else {
          setSearchError('Location not found. Try another search term.');
        }
      }
    } catch {
      setSearchError('Failed to search location.');
    } finally {
      setIsSearching(false);
    }
  };

  // GPS Locate me
  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    setIsLocatingGPS(true);
    navigator.geolocation.getCurrentPosition(
      pos => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setPosition(lat, lng, true);
        mapInstanceRef.current?.flyTo([lat, lng], 16, { duration: 1 });
        setIsLocatingGPS(false);
      },
      err => {
        console.warn('GPS location failed:', err);
        setIsLocatingGPS(false);
      },
      { timeout: 7000 }
    );
  };

  // Confirm selection
  const handleConfirm = () => {
    onSelectLocation(currentLat, currentLng, currentAddress);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="bg-[#0B1120] border border-white/15 rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-white/10 bg-slate-900/60">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-aws-orange/15 text-aws-orange border border-aws-orange/30">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Select Incident Location on Map</h3>
              <p className="text-xs text-slate-400">Click anywhere on the map or drag the pin to pinpoint the exact hazard spot</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Action Bar */}
        <div className="p-3 bg-slate-900/40 border-b border-white/10 flex flex-col sm:flex-row gap-2">
          <form onSubmit={handleSearch} className="flex-1 flex gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search street, area, or landmark (e.g. Ameerpet, Hitec City)..."
                className="w-full bg-slate-900/90 border border-white/15 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-aws-orange"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            </div>
            <button
              type="submit"
              disabled={isSearching}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors shrink-0"
            >
              {isSearching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Search'}
            </button>
          </form>

          <button
            type="button"
            onClick={handleLocateMe}
            disabled={isLocatingGPS}
            className="px-3.5 py-2 bg-cyan-950/70 hover:bg-cyan-900/80 text-cyan-300 border border-cyan-500/30 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shrink-0"
          >
            <Navigation className={`w-3.5 h-3.5 ${isLocatingGPS ? 'animate-spin' : ''}`} />
            <span>{isLocatingGPS ? 'Locating...' : 'My Location'}</span>
          </button>
        </div>

        {searchError && (
          <div className="px-4 py-1.5 bg-rose-950/50 border-b border-rose-500/20 text-rose-300 text-xs">
            {searchError}
          </div>
        )}

        {/* Leaflet Map Canvas */}
        <div className="relative flex-1 min-h-[360px] sm:min-h-[420px] bg-slate-950">
          <div ref={mapContainerRef} className="absolute inset-0 w-full h-full" />
          
          <div className="absolute top-3 right-3 z-[1000] bg-slate-900/85 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/15 text-[11px] text-slate-300 pointer-events-none shadow-md">
            💡 Click anywhere or drag the pin
          </div>
        </div>

        {/* Footer with selected location info & confirm button */}
        <div className="p-4 border-t border-white/10 bg-slate-900/80 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex-1 min-w-0 w-full sm:w-auto">
            <div className="flex items-center gap-2 text-xs text-slate-300 truncate">
              <span className="font-semibold text-white">Selected:</span>
              {isResolvingAddress ? (
                <span className="flex items-center gap-1 text-slate-400">
                  <Loader2 className="w-3 h-3 animate-spin" /> Resolving address...
                </span>
              ) : (
                <span className="truncate text-cyan-300 font-medium">{currentAddress || 'Coordinates selected'}</span>
              )}
            </div>
            <div className="text-[11px] font-mono text-slate-400 mt-0.5">
              Lat: <span className="text-white font-semibold">{currentLat.toFixed(5)}</span> • Long: <span className="text-white font-semibold">{currentLng.toFixed(5)}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className="px-5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-aws-orange to-amber-500 hover:from-amber-500 hover:to-aws-orange text-slate-950 shadow-lg shadow-aws-orange/20 flex items-center justify-center gap-1.5 transition-all"
            >
              <Check className="w-4 h-4 stroke-[2.5]" />
              <span>Confirm Location</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
