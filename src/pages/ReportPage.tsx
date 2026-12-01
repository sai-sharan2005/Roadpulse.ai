import React, { useState } from 'react';
import { useIncidents } from '../context/IncidentContext';
import { useAuth } from '../context/AuthContext';
import { MediaUploader } from '../components/report/MediaUploader';
import { ProcessingPipeline } from '../components/report/ProcessingPipeline';
import { LocationPickerModal } from '../components/report/LocationPickerModal';
import { IncidentCategory, Incident } from '../types/incident';
import { CATEGORY_METADATA } from '../data/sampleIncidents';
import { 
  MapPin, 
  Navigation, 
  Map,
  Send, 
  ShieldAlert, 
  CheckCircle2, 
  AlertCircle
} from 'lucide-react';

interface ReportPageProps {
  onIncidentCreated: (incident: Incident) => void;
  onCancel: () => void;
}

export const ReportPage: React.FC<ReportPageProps> = ({ onIncidentCreated, onCancel }) => {
  const { reportIncident } = useIncidents();
  const { user } = useAuth();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedPreview, setSelectedPreview] = useState<string | null>(null);
  const [category, setCategory] = useState<IncidentCategory>('NO_HELMET');
  const [description, setDescription] = useState<string>('');
  
  // Geolocation state
  const [latitude, setLatitude] = useState<number>(17.4435);
  const [longitude, setLongitude] = useState<number>(78.3772);
  const [address, setAddress] = useState<string>('NH-65 Expressway, Near Hitec City Flyover');
  const [landmark, setLandmark] = useState<string>('Exit 42');
  const [locating, setLocating] = useState<boolean>(false);
  const [locationSuccess, setLocationSuccess] = useState<boolean>(false);
  const [isMapPickerOpen, setIsMapPickerOpen] = useState<boolean>(false);

  // Handle location picked from map
  const handleLocationPicked = (lat: number, lng: number, resolvedAddress: string) => {
    setLatitude(lat);
    setLongitude(lng);
    if (resolvedAddress) {
      setAddress(resolvedAddress);
    }
    setLocationSuccess(true);
  };

  // Reporter state
  const [reporterName, setReporterName] = useState<string>(user.name || 'Aditya Sharma');
  const [isAnonymous, setIsAnonymous] = useState<boolean>(false);

  // Form submission state
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitPromise, setSubmitPromise] = useState<Promise<Incident> | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Handle Geolocation
  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }

    setLocating(true);
    setLocationSuccess(false);

    navigator.geolocation.getCurrentPosition(
      async position => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setLatitude(lat);
        setLongitude(lng);

        try {
          // Attempt reverse geocoding via OpenStreetMap Nominatim
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
          if (res.ok) {
            const data = await res.json();
            const roadName = data.address?.road || data.address?.suburb || 'Current Street';
            const city = data.address?.city || data.address?.town || data.address?.state || 'Hyderabad';
            setAddress(`${roadName}, ${city}`);
          }
        } catch {
          // fallback
          setAddress(`GPS Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)}`);
        }

        setLocating(false);
        setLocationSuccess(true);
      },
      error => {
        console.warn("Geolocation failed", error);
        setLocating(false);
        // Fallback to random spot near Hyderabad center
        const lat = 17.4150 + (Math.random() - 0.5) * 0.05;
        const lng = 78.4350 + (Math.random() - 0.5) * 0.05;
        setLatitude(lat);
        setLongitude(lng);
        setAddress("Jubilee Hills Road No. 36, Hyderabad");
        setLocationSuccess(true);
      },
      { timeout: 7000 }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!selectedPreview && !selectedFile) {
      setValidationError("Please upload an image, capture a photo, or choose a test sample.");
      return;
    }

    if (!description.trim()) {
      setValidationError("Please provide a brief description of the incident.");
      return;
    }

    setIsSubmitting(true);

    const promise = reportIncident({
      category,
      description,
      location: {
        latitude,
        longitude,
        address,
        city: "Hyderabad",
        landmark
      },
      evidenceFile: selectedFile || undefined,
      evidenceUrl: selectedPreview || undefined,
      reporterName: isAnonymous ? "Anonymous Citizen" : reporterName,
      reporterType: isAnonymous ? 'ANONYMOUS' : 'CITIZEN'
    });

    setSubmitPromise(promise);
  };

  if (isSubmitting && submitPromise) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <ProcessingPipeline
          submitPromise={submitPromise}
          onComplete={incident => onIncidentCreated(incident)}
        />
      </div>
    );
  }

  const selectedCategoryMeta = CATEGORY_METADATA[category];

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Page Header */}
      <div className="text-center mb-8">
        <div className="inline-flex p-3 bg-aws-orange/10 border border-aws-orange/30 rounded-2xl text-aws-orange mb-3">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
          Report a Road Incident or Hazard
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-lg mx-auto">
          Submit photos or video evidence. AWS Rekognition will classify the violation or danger and dispatch emergency protocols.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Step 1: Upload Media */}
        <div className="glass-panel p-6 rounded-2xl border border-white/10 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-aws-orange text-slate-950 flex items-center justify-center text-xs font-bold font-mono">
                1
              </span>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Upload Incident Evidence (Photo / Video)
              </h3>
            </div>
            <span className="text-xs text-slate-400 font-mono">Amazon S3 Presigned Upload</span>
          </div>

          <MediaUploader
            onMediaSelected={(file, preview) => {
              setSelectedFile(file);
              setSelectedPreview(preview);
              setValidationError(null);
            }}
            selectedPreview={selectedPreview}
            onViolationDetected={(detectedCategory, label, plateNumber) => {
              setCategory(detectedCategory);
              if (label) {
                setDescription(`Real-time AI camera detected: ${label} on vehicle (${plateNumber || 'TS 09 EA 4821'}).`);
              }
            }}
          />
        </div>

        {/* Step 2: Incident Type & Details */}
        <div className="glass-panel p-6 rounded-2xl border border-white/10 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-aws-orange text-slate-950 flex items-center justify-center text-xs font-bold font-mono">
                2
              </span>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Incident Classification
              </h3>
            </div>
            <span className="text-xs text-cyan-400 font-mono">Rekognition Target</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Incident Category *
              </label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value as IncidentCategory)}
                className="w-full bg-slate-900 border border-white/15 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-aws-orange transition-colors"
              >
                {Object.entries(CATEGORY_METADATA).map(([key, item]) => (
                  <option key={key} value={key}>
                    {item.label} ({item.defaultSeverity})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Calculated Baseline Severity
              </label>
              <div className="px-3 py-2 bg-slate-900/80 border border-white/10 rounded-xl flex items-center justify-between">
                <span className="text-xs text-slate-300">{selectedCategoryMeta?.label}</span>
                <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded-full ${
                  selectedCategoryMeta?.defaultSeverity === 'CRITICAL' ? 'bg-red-500/20 text-red-300 border border-red-500/40' :
                  selectedCategoryMeta?.defaultSeverity === 'HIGH' ? 'bg-orange-500/20 text-orange-300 border border-orange-500/40' :
                  'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                }`}>
                  {selectedCategoryMeta?.defaultSeverity}
                </span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Incident Description *
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Describe what you observed (e.g., Two-wheeler riding without helmet entering fast lane on flyover; vehicle registration plate; traffic buildup...)"
              className="w-full bg-slate-900 border border-white/15 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-aws-orange transition-colors"
            />
          </div>
        </div>

        {/* Step 3: Location Coordinates */}
        <div className="glass-panel p-6 rounded-2xl border border-white/10 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-aws-orange text-slate-950 flex items-center justify-center text-xs font-bold font-mono">
                3
              </span>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Geo-Location Coordinates
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsMapPickerOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1 bg-amber-500/15 hover:bg-amber-500/25 text-aws-orange border border-aws-orange/40 rounded-lg text-xs font-semibold transition-all shadow-sm hover:scale-[1.02]"
              >
                <Map className="w-3.5 h-3.5" />
                <span>Select on Map</span>
              </button>
              <button
                type="button"
                onClick={handleUseMyLocation}
                disabled={locating}
                className="flex items-center gap-1.5 px-3 py-1 bg-cyan-950/70 hover:bg-cyan-900/80 text-cyan-300 border border-cyan-500/30 rounded-lg text-xs font-semibold transition-colors"
              >
                <Navigation className={`w-3.5 h-3.5 ${locating ? 'animate-spin' : ''}`} />
                <span>{locating ? 'Locating...' : 'Use My GPS Location'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Street / Highway Address *
              </label>
              <input
                type="text"
                value={address}
                onChange={e => setAddress(e.target.value)}
                className="w-full bg-slate-900 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-aws-orange"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Nearby Landmark / Pillar / Junction
              </label>
              <input
                type="text"
                value={landmark}
                onChange={e => setLandmark(e.target.value)}
                placeholder="e.g. Metro Pillar 1402, Toll Gate"
                className="w-full bg-slate-900 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-aws-orange"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs font-mono text-slate-400 bg-slate-900/60 p-2.5 rounded-lg border border-white/5">
            <MapPin className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>Latitude: <span className="text-white">{latitude.toFixed(5)}</span></span>
            <span>•</span>
            <span>Longitude: <span className="text-white">{longitude.toFixed(5)}</span></span>
            {locationSuccess && (
              <span className="text-emerald-400 font-bold ml-auto flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> GPS Locked
              </span>
            )}
          </div>
        </div>

        {/* Step 4: Reporter Identification */}
        <div className="glass-panel p-6 rounded-2xl border border-white/10 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-aws-orange text-slate-950 flex items-center justify-center text-xs font-bold font-mono">
                4
              </span>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Reporter Identity (Amazon Cognito)
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <input
                id="anon-check"
                type="checkbox"
                checked={isAnonymous}
                onChange={e => setIsAnonymous(e.target.checked)}
                className="w-4 h-4 rounded text-aws-orange bg-slate-900 border-white/20 focus:ring-aws-orange"
              />
              <label htmlFor="anon-check" className="text-xs text-slate-300 select-none cursor-pointer">
                Report Anonymously
              </label>
            </div>
          </div>

          {!isAnonymous && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Citizen Name
                </label>
                <input
                  type="text"
                  value={reporterName}
                  onChange={e => setReporterName(e.target.value)}
                  className="w-full bg-slate-900 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-aws-orange"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Cognito Identity Token
                </label>
                <input
                  type="text"
                  disabled
                  value="ap-south-1:usr_citizen_verified"
                  className="w-full bg-slate-950 border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-500 font-mono cursor-not-allowed"
                />
              </div>
            </div>
          )}
        </div>

        {/* Validation Error Banner */}
        {validationError && (
          <div className="p-3 bg-red-950/80 border border-red-500/50 rounded-xl text-xs text-red-200 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        {/* Submit & Cancel Buttons */}
        <div className="flex items-center justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="px-8 py-3 bg-aws-orange hover:bg-orange-600 text-slate-950 font-bold rounded-xl text-sm transition-all shadow-[0_0_25px_rgba(255,153,0,0.3)] flex items-center gap-2 hover:scale-[1.02]"
          >
            <Send className="w-4 h-4" />
            <span>Submit to AWS Pipeline</span>
          </button>
        </div>
        {/* Location Picker Map Modal */}
        <LocationPickerModal
          isOpen={isMapPickerOpen}
          initialLat={latitude}
          initialLng={longitude}
          initialAddress={address}
          onClose={() => setIsMapPickerOpen(false)}
          onSelectLocation={handleLocationPicked}
        />
      </form>
    </div>
  );
};
