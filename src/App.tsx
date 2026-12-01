import React, { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { IncidentProvider, useIncidents } from './context/IncidentContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { AlertBanner } from './components/common/AlertBanner';
import { CloudWatchLogViewer } from './components/aws/CloudWatchLogViewer';

import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { MapPage } from './pages/MapPage';
import { ReportPage } from './pages/ReportPage';
import { IncidentDetailsPage } from './pages/IncidentDetailsPage';
import { AdminPage } from './pages/AdminPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { ArchitecturePage } from './pages/ArchitecturePage';

import { X, Terminal } from 'lucide-react';

const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('landing');
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(null);
  const [isCloudWatchOpen, setIsCloudWatchOpen] = useState<boolean>(false);

  const handleSelectIncident = (id: string) => {
    setSelectedIncidentId(id);
    setActiveTab('incident_details');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (tab: string) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#070B14] text-slate-100 selection:bg-aws-orange selection:text-slate-950 font-sans">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={handleNavigate}
        onOpenCloudWatch={() => setIsCloudWatchOpen(true)}
      />

      {/* Main Page Content */}
      <main className="flex-1">
        {activeTab === 'landing' && (
          <LandingPage
            onNavigate={handleNavigate}
            onSelectIncident={handleSelectIncident}
          />
        )}

        {activeTab === 'dashboard' && (
          <DashboardPage
            onSelectIncident={handleSelectIncident}
            onNavigateToMap={() => handleNavigate('map')}
            onNavigateToReport={() => handleNavigate('report')}
          />
        )}

        {activeTab === 'map' && (
          <MapPage
            onSelectIncident={handleSelectIncident}
            onNavigateToReport={() => handleNavigate('report')}
          />
        )}

        {activeTab === 'report' && (
          <ReportPage
            onIncidentCreated={inc => handleSelectIncident(inc.id)}
            onCancel={() => handleNavigate('dashboard')}
          />
        )}

        {activeTab === 'incident_details' && selectedIncidentId && (
          <IncidentDetailsPage
            incidentId={selectedIncidentId}
            onBack={() => handleNavigate('dashboard')}
            onSelectIncident={handleSelectIncident}
          />
        )}

        {activeTab === 'admin' && (
          <AdminPage
            onSelectIncident={handleSelectIncident}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsPage />
        )}

        {activeTab === 'architecture' && (
          <ArchitecturePage />
        )}
      </main>

      {/* Floating Emergency Toast Alert Banner */}
      <AlertBanner onViewIncident={handleSelectIncident} />

      {/* CloudWatch Live Terminal Drawer Modal */}
      {isCloudWatchOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <div className="max-w-4xl w-full bg-slate-950 rounded-2xl border border-white/20 shadow-2xl overflow-hidden relative">
            <button
              onClick={() => setIsCloudWatchOpen(false)}
              className="absolute top-4 right-4 z-10 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="p-4">
              <CloudWatchLogViewer />
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <Footer onNavigate={handleNavigate} />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <IncidentProvider>
        <AppContent />
      </IncidentProvider>
    </AuthProvider>
  );
}
