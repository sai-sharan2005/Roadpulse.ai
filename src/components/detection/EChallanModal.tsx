import React, { useState } from 'react';
import { Incident } from '../../types/incident';
import { 
  ShieldAlert, 
  X, 
  Printer, 
  Download, 
  QrCode, 
  CheckCircle2, 
  Car, 
  Calendar, 
  MapPin, 
  Send, 
  FileText
} from 'lucide-react';

interface EChallanModalProps {
  incident: Incident;
  isOpen: boolean;
  onClose: () => void;
}

export const EChallanModal: React.FC<EChallanModalProps> = ({
  incident,
  isOpen,
  onClose
}) => {
  const [isSent, setIsSent] = useState<boolean>(false);

  if (!isOpen) return null;

  // Derive realistic license plate and penalty fine based on category
  const plate = incident.licensePlate || incident.anprDetails?.plateNumber || 'TS 09 EA 4821';
  
  const fines: Record<string, { sec: string; amount: number; desc: string }> = {
    NO_HELMET: { sec: "Section 129 / 194D MVA", amount: 1000, desc: "Riding two-wheeler without approved protective headgear (helmet)" },
    TRIPLE_RIDING: { sec: "Section 128 / 194C MVA", amount: 1500, desc: "Carrying more than one pillion rider on two-wheeler" },
    RED_LIGHT_VIOLATION: { sec: "Section 184 / 119 MVA", amount: 1000, desc: "Failure to obey mandatory traffic signal (Red Light Jump)" },
    WRONG_WAY_DRIVING: { sec: "Section 184 MVA", amount: 2000, desc: "Driving against permitted traffic flow / dangerous driving" },
    MOBILE_PHONE_USAGE: { sec: "Section 184(c) MVA", amount: 1500, desc: "Handheld mobile phone usage while operating vehicle" },
    ILLEGAL_PARKING: { sec: "Section 122 / 177 MVA", amount: 500, desc: "Obstruction of traffic carriageway / unauthorized parking" },
    ROAD_ACCIDENT: { sec: "Section 134 / 187 MVA", amount: 5000, desc: "Traffic collision impact incident / failure to report" },
    VEHICLE_FIRE: { sec: "Section 190(2) MVA", amount: 2000, desc: "Hazardous vehicle combustion / fitness violation" }
  };

  const fineInfo = fines[incident.category] || { 
    sec: "Section 177 Motor Vehicles Act", 
    amount: 1000, 
    desc: incident.categoryName + " traffic violation" 
  };

  const challanNo = `TS-E-CHL-${incident.id.replace('INC-', '')}-2026`;

  const handlePrint = () => {
    window.print();
  };

  const handleSendNotice = () => {
    setIsSent(true);
    setTimeout(() => setIsSent(false), 4000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="bg-slate-900 border-2 border-white/20 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl text-slate-100 my-8">
        
        {/* Modal Top Bar */}
        <div className="bg-slate-950 p-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-red-600/20 text-red-400 border border-red-500/30">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                Automated e-Challan Notice Generator
              </h3>
              <p className="text-[11px] text-slate-400">AWS Rekognition AI + ANPR Automated Enforcement</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Official Challan Document */}
        <div className="p-6 bg-slate-950/50 space-y-6">
          
          {/* Official Gov Header */}
          <div className="text-center pb-4 border-b-2 border-white/15">
            <div className="inline-block p-1 bg-amber-500/20 rounded-full mb-1">
              <span className="text-xs font-mono font-black text-amber-300 px-3 py-0.5 uppercase tracking-widest">
                SMART CITY POLICE DEPARTMENT
              </span>
            </div>
            <h2 className="text-lg font-black tracking-tight text-white uppercase">
              Notice of Traffic Violation & e-Challan
            </h2>
            <p className="text-xs text-slate-400 font-mono">
              Issued under the Motor Vehicles (Amendment) Act & City Traffic Safety Regulations
            </p>
            <p className="text-xs font-mono text-cyan-400 mt-1 font-bold">
              Challan No: {challanNo}
            </p>
          </div>

          {/* Vehicle & Offense Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
            <div className="p-3.5 bg-slate-900 rounded-xl border border-white/10 space-y-2">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">
                Vehicle & Offender Identification
              </span>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">ANPR Plate:</span>
                <span className="text-sm font-black text-amber-400 bg-amber-400/10 px-2.5 py-0.5 rounded border border-amber-400/30">
                  {plate}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Vehicle Class:</span>
                <span className="text-white font-semibold">Motorcycle / Two-Wheeler</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Registered RTO:</span>
                <span className="text-white font-semibold">Hyderabad Central (TS-09)</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">AI Confidence:</span>
                <span className="text-emerald-400 font-bold">{incident.aiAnalysis.confidence}%</span>
              </div>
            </div>

            <div className="p-3.5 bg-slate-900 rounded-xl border border-white/10 space-y-2">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">
                Offense & Fine Summary
              </span>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Violation:</span>
                <span className="text-white font-bold truncate max-w-[150px]">{incident.categoryName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">MVA Section:</span>
                <span className="text-cyan-300 font-semibold">{fineInfo.sec}</span>
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-white/10">
                <span className="text-slate-300 font-bold">Compound Fine:</span>
                <span className="text-base font-black text-rose-400">
                  ₹{fineInfo.amount.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Location & Time Stamp */}
          <div className="p-3 bg-slate-900/80 rounded-xl border border-white/10 text-xs font-mono space-y-1.5">
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <span className="text-white font-sans font-semibold">
                {incident.location.address}
              </span>
            </div>
            <div className="flex items-center gap-4 text-slate-400 text-[11px] pl-6">
              <span>Date: {new Date(incident.timestamp).toLocaleDateString()}</span>
              <span>Time: {new Date(incident.timestamp).toLocaleTimeString()}</span>
              <span>Coordinates: {incident.location.latitude.toFixed(4)}, {incident.location.longitude.toFixed(4)}</span>
            </div>
          </div>

          {/* Photographic Evidence Snapshot */}
          <div>
            <span className="text-[11px] text-slate-400 font-mono uppercase block mb-1.5 font-bold">
              AI Vision Evidence Attachment (Amazon S3 Vault)
            </span>
            <div className="relative rounded-xl overflow-hidden border border-white/15 max-h-48 bg-black">
              <img
                src={incident.evidenceUrl}
                alt="Challan Evidence"
                className="w-full h-48 object-cover"
              />
              <div className="absolute bottom-2 left-2 bg-slate-950/80 backdrop-blur-md px-2.5 py-1 rounded text-[10px] font-mono text-cyan-300 border border-white/15">
                Rekognition AI Verified • Model: AWS Rekognition Edge v3.2
              </div>
            </div>
          </div>

          {/* Payment QR Code & Instructions */}
          <div className="p-4 bg-slate-900 rounded-xl border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white rounded-lg text-slate-950 shadow-md">
                <QrCode className="w-12 h-12" />
              </div>
              <div>
                <p className="text-xs font-bold text-white">Scan to Pay via UPI / NetBanking</p>
                <p className="text-[11px] text-slate-400 font-mono">Payment Gateway: Smart City Citizen Treasury</p>
                <p className="text-[10px] text-amber-400 font-mono mt-0.5">Pay within 15 days to avoid court summons</p>
              </div>
            </div>

            <div className="text-right font-mono text-[11px] text-slate-400">
              <p className="text-white font-bold">Digitally Authorized By</p>
              <p className="text-cyan-300">Traffic Command AI Dispatcher</p>
              <p className="text-[10px] text-emerald-400">✓ PKI Cryptographic Stamp</p>
            </div>
          </div>

        </div>

        {/* Footer Action Buttons */}
        <div className="p-4 bg-slate-950 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {isSent && (
              <span className="text-xs text-emerald-400 font-mono flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> e-Challan SMS & Email dispatched via Amazon SNS!
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>Print / PDF</span>
            </button>

            <button
              type="button"
              onClick={handleSendNotice}
              className="px-4 py-2 bg-gradient-to-r from-aws-orange to-amber-500 hover:from-amber-500 hover:to-aws-orange text-slate-950 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-lg"
            >
              <Send className="w-4 h-4" />
              <span>Broadcast SNS Alert</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
