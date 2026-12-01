import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, Upload, X, RefreshCw, Image as ImageIcon, Video, Sparkles } from 'lucide-react';
import { soundEffects } from '../../utils/soundEffects';
import { LiveCameraAiScanner } from '../detection/LiveCameraAiScanner';
import { IncidentCategory } from '../../types/incident';

interface MediaUploaderProps {
  onMediaSelected: (file: File | null, previewUrl: string | null) => void;
  selectedPreview: string | null;
  onViolationDetected?: (category: IncidentCategory, label: string, plateNumber?: string) => void;
}

export const MediaUploader: React.FC<MediaUploaderProps> = ({
  onMediaSelected,
  selectedPreview,
  onViolationDetected
}) => {
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Connect stream to video element as soon as it mounts
  const setVideoRef = useCallback((element: HTMLVideoElement | null) => {
    videoRef.current = element;
    if (element && streamRef.current) {
      element.srcObject = streamRef.current;
      element.play().catch(err => {
        console.warn("Video play interrupted:", err);
      });
    }
  }, []);

  // Ensure stream is bound when camera becomes active
  useEffect(() => {
    if (isCameraActive && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(err => {
        console.warn("Video play interrupted:", err);
      });
    }
  }, [isCameraActive]);

  // Clean up camera stream on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
    };
  }, []);

  // Sample quick test images for demonstration
  const demoSamples = [
    { label: "🏍️ No Helmet", url: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1000&q=80" },
    { label: "🚨 Road Accident", url: "https://images.unsplash.com/photo-1543465077-db45d34b88a5?auto=format&fit=crop&w=1000&q=80" },
    { label: "🕳️ Pothole", url: "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=1000&q=80" },
    { label: "🔥 Vehicle Fire", url: "https://images.unsplash.com/photo-1527786356703-4b100091cd2c?auto=format&fit=crop&w=1000&q=80" },
    { label: "🌊 Flooded Road", url: "https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=1000&q=80" }
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      onMediaSelected(file, url);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      onMediaSelected(file, url);
    }
  };

  const startCamera = async (overrideFacingMode?: 'user' | 'environment') => {
    setCameraError(null);
    const mode = overrideFacingMode || facingMode;

    // Stop existing stream if switching
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: mode }, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false
        });
      } catch {
        // Fallback for devices without multiple cameras or strict constraints
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false
        });
      }

      streamRef.current = stream;
      setIsCameraActive(true);

      // If video element is already mounted
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(err => {
          console.warn("Video play interrupted:", err);
        });
      }
    } catch (err) {
      console.error("Camera access failed:", err);
      setCameraError("Camera permission denied or camera not found on this device.");
      setIsCameraActive(false);
    }
  };

  const flipCamera = () => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextMode);
    startCamera(nextMode);
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    soundEffects.playCameraShutter();

    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 1280;
    canvas.height = videoRef.current.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(blob => {
        if (blob) {
          const file = new File([blob], `camera-capture-${Date.now()}.jpg`, { type: 'image/jpeg' });
          const previewUrl = URL.createObjectURL(blob);
          onMediaSelected(file, previewUrl);
          stopCamera();
        }
      }, 'image/jpeg', 0.92);
    }
  };

  const selectDemoSample = async (url: string) => {
    soundEffects.playRadarBlip();
    onMediaSelected(null, url);
  };

  const clearSelection = () => {
    onMediaSelected(null, null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    stopCamera();
  };

  return (
    <div className="space-y-4">
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,video/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Main Upload / Camera / Preview Area */}
      {!selectedPreview && !isCameraActive && (
        <div
          onDragOver={e => e.preventDefault()}
          onDrop={handleDrop}
          className="border-2 border-dashed border-white/20 hover:border-aws-orange/60 rounded-xl p-8 text-center transition-all bg-slate-900/40 hover:bg-slate-900/70"
        >
          <div className="max-w-md mx-auto space-y-4">
            <div className="flex justify-center gap-3">
              <div className="p-3 bg-aws-orange/10 border border-aws-orange/30 rounded-xl text-aws-orange">
                <Upload className="w-6 h-6" />
              </div>
              <div className="p-3 bg-cyan-500/10 border border-cyan-500/30 rounded-xl text-cyan-400">
                <Camera className="w-6 h-6" />
              </div>
            </div>

            <div>
              <h3 className="text-base font-semibold text-white">Upload Incident Photo or Video</h3>
              <p className="text-xs text-slate-400 mt-1">
                Drag and drop your evidence, or capture live using your camera
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold rounded-lg border border-white/10 transition-colors flex items-center gap-2"
              >
                <ImageIcon className="w-4 h-4 text-cyan-400" />
                <span>Browse Files</span>
              </button>

              <button
                type="button"
                onClick={() => startCamera()}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold rounded-lg border border-white/10 transition-colors flex items-center gap-2"
              >
                <Camera className="w-4 h-4 text-aws-orange" />
                <span>Use Device Camera</span>
              </button>
            </div>

            {cameraError && (
              <p className="text-xs text-rose-400 mt-2">{cameraError}</p>
            )}
          </div>
        </div>
      )}

      {/* Active Camera Viewfinder */}
      {isCameraActive && (
        <div className="relative rounded-xl overflow-hidden border-2 border-cyan-500/50 bg-black aspect-video max-h-[420px]">
          <video
            ref={setVideoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
          />

          {/* Real-time AI Computer Vision & ANPR Overlay */}
          <LiveCameraAiScanner
            videoRef={videoRef}
            isActive={isCameraActive}
            onViolationDetected={onViolationDetected}
          />

          {/* Viewfinder crosshairs and HUD */}
          <div className="absolute inset-6 pointer-events-none border border-cyan-500/25 rounded-lg">
            <div className="w-10 h-10 border-t-2 border-l-2 border-cyan-400 absolute top-0 left-0" />
            <div className="w-10 h-10 border-t-2 border-r-2 border-cyan-400 absolute top-0 right-0" />
            <div className="w-10 h-10 border-b-2 border-l-2 border-cyan-400 absolute bottom-0 left-0" />
            <div className="w-10 h-10 border-b-2 border-r-2 border-cyan-400 absolute bottom-0 right-0" />
          </div>

          {/* Live recording indicator badge */}
          <div className="absolute top-4 left-4 z-20 flex items-center gap-2 bg-slate-950/80 backdrop-blur-md px-3 py-1 rounded-full border border-red-500/40">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
            <span className="w-2 h-2 rounded-full bg-red-500 -ml-4" />
            <span className="text-[11px] font-mono font-bold text-red-400 uppercase tracking-wider">
              LIVE CAMERA FEED
            </span>
          </div>

          {/* Camera Controls */}
          <div className="absolute bottom-4 left-0 right-0 flex items-center justify-center gap-4 z-20">
            <button
              type="button"
              onClick={flipCamera}
              className="p-3 bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-white rounded-full border border-white/20 transition-all shadow-lg hover:scale-105"
              title="Flip Camera (Front/Rear)"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={capturePhoto}
              className="p-4 bg-aws-orange hover:bg-orange-600 text-slate-950 font-bold rounded-full shadow-[0_0_25px_rgba(255,153,0,0.6)] transition-transform hover:scale-110 active:scale-95"
              title="Capture Photo"
            >
              <Camera className="w-7 h-7" />
            </button>
            <button
              type="button"
              onClick={stopCamera}
              className="p-3 bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-white rounded-full border border-white/20 transition-all shadow-lg hover:scale-105"
              title="Cancel Camera"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Selected Preview */}
      {selectedPreview && (
        <div className="relative rounded-xl overflow-hidden border border-white/20 bg-slate-950 max-h-[380px] group">
          <img
            src={selectedPreview}
            alt="Evidence preview"
            className="w-full h-64 object-cover"
          />

          <div className="absolute top-3 right-3 z-10 flex items-center gap-2">
            <button
              type="button"
              onClick={clearSelection}
              className="p-2 bg-slate-950/80 hover:bg-rose-900 text-white rounded-lg border border-white/20 transition-colors backdrop-blur-md"
              title="Remove evidence"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="absolute bottom-3 left-3 bg-slate-950/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 text-xs font-mono text-cyan-300 flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Ready for AWS S3 & Rekognition Pipeline</span>
          </div>
        </div>
      )}

      {/* Quick Demo Samples Bar */}
      <div className="pt-1">
        <div className="flex items-center justify-between text-xs text-slate-400 mb-2 font-mono">
          <span>Or load test evidence for instant AI demo:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {demoSamples.map((sample, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => selectDemoSample(sample.url)}
              className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 border border-white/10 hover:border-aws-orange/50 rounded-lg text-xs text-slate-300 transition-colors flex items-center gap-1.5"
            >
              <span>{sample.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
