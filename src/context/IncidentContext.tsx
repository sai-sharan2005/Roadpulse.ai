import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Incident, IncidentCategory, IncidentStatus, SeverityLevel } from '../types/incident';
import { incidentService } from '../services/incidentService';
import { soundEffects } from '../utils/soundEffects';

interface IncidentContextType {
  incidents: Incident[];
  loading: boolean;
  selectedIncident: Incident | null;
  setSelectedIncident: (inc: Incident | null) => void;
  reportIncident: (data: Parameters<typeof incidentService.reportIncident>[0]) => Promise<Incident>;
  updateStatus: (id: string, status: IncidentStatus, comment?: string) => Promise<Incident>;
  updateSeverity: (id: string, severity: SeverityLevel, comment?: string) => Promise<Incident>;
  verifyIncident: (id: string) => Promise<Incident>;
  resolveIncident: (id: string, notes: string) => Promise<Incident>;
  simulateIncoming: () => Promise<Incident>;
  resetData: () => void;
  soundEnabled: boolean;
  toggleSound: () => void;
  latestAlert: Incident | null;
  dismissAlert: () => void;
  isStreaming: boolean;
  toggleStreaming: () => void;
}

const IncidentContext = createContext<IncidentContextType | undefined>(undefined);

export const IncidentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [latestAlert, setLatestAlert] = useState<Incident | null>(null);
  const [isStreaming, setIsStreaming] = useState<boolean>(false);

  const fetchIncidents = useCallback(async () => {
    try {
      setLoading(true);
      const data = await incidentService.getAllIncidents();
      setIncidents(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchIncidents();
  }, [fetchIncidents]);

  // Periodic streaming simulation if enabled
  useEffect(() => {
    if (!isStreaming) return;
    const interval = setInterval(async () => {
      try {
        const newInc = await incidentService.simulateIncomingIncident();
        setIncidents(prev => [newInc, ...prev]);
        if (newInc.severity === 'CRITICAL') {
          setLatestAlert(newInc);
        }
      } catch (e) {
        console.error("Simulation error", e);
      }
    }, 35000); // every 35s

    return () => clearInterval(interval);
  }, [isStreaming]);

  const toggleSound = () => {
    const next = soundEffects.toggleSound();
    setSoundEnabled(next);
  };

  const toggleStreaming = () => {
    setIsStreaming(prev => !prev);
  };

  const dismissAlert = () => {
    setLatestAlert(null);
  };

  const reportIncident = async (data: Parameters<typeof incidentService.reportIncident>[0]) => {
    const created = await incidentService.reportIncident(data);
    setIncidents(prev => [created, ...prev]);
    if (created.severity === 'CRITICAL') {
      setLatestAlert(created);
    }
    return created;
  };

  const updateStatus = async (id: string, status: IncidentStatus, comment?: string) => {
    const updated = await incidentService.updateStatus(id, status, comment);
    setIncidents(prev => prev.map(inc => inc.id === id ? updated : inc));
    if (selectedIncident?.id === id) {
      setSelectedIncident(updated);
    }
    return updated;
  };

  const updateSeverity = async (id: string, severity: SeverityLevel, comment?: string) => {
    const updated = await incidentService.updateSeverity(id, severity, comment);
    setIncidents(prev => prev.map(inc => inc.id === id ? updated : inc));
    if (selectedIncident?.id === id) {
      setSelectedIncident(updated);
    }
    return updated;
  };

  const verifyIncident = async (id: string) => {
    const updated = await incidentService.verifyIncident(id, "Inspector V. Rathod");
    setIncidents(prev => prev.map(inc => inc.id === id ? updated : inc));
    if (selectedIncident?.id === id) {
      setSelectedIncident(updated);
    }
    return updated;
  };

  const resolveIncident = async (id: string, notes: string) => {
    const updated = await incidentService.resolveIncident(id, notes, "Inspector V. Rathod");
    setIncidents(prev => prev.map(inc => inc.id === id ? updated : inc));
    if (selectedIncident?.id === id) {
      setSelectedIncident(updated);
    }
    return updated;
  };

  const simulateIncoming = async () => {
    const newInc = await incidentService.simulateIncomingIncident();
    setIncidents(prev => [newInc, ...prev]);
    if (newInc.severity === 'CRITICAL') {
      setLatestAlert(newInc);
    }
    return newInc;
  };

  const resetData = () => {
    incidentService.resetDemoData();
    fetchIncidents();
  };

  return (
    <IncidentContext.Provider
      value={{
        incidents,
        loading,
        selectedIncident,
        setSelectedIncident,
        reportIncident,
        updateStatus,
        updateSeverity,
        verifyIncident,
        resolveIncident,
        simulateIncoming,
        resetData,
        soundEnabled,
        toggleSound,
        latestAlert,
        dismissAlert,
        isStreaming,
        toggleStreaming
      }}
    >
      {children}
    </IncidentContext.Provider>
  );
};

export const useIncidents = () => {
  const context = useContext(IncidentContext);
  if (!context) throw new Error('useIncidents must be used within an IncidentProvider');
  return context;
};
