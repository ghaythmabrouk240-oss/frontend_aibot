// App.jsx - ULTIMATE CLEAN & PROFESSIONAL MEDIAI PRO
'use client';

import { useState } from 'react';

// Component Imports
import FloatingBall from './components/mediAi/floating-ball';
import ChatInterface from './components/mediAi/chat-interface';
import VoiceRecorder from './components/mediAi/voice-recorder';
import PatientManagement from './components/mediAi/patient-management';
import ClinicalDashboard from './components/mediAi/clinical-dashboard';
import ReportGenerator from './components/mediAi/report-generator';
import ConsultationAnalyzer from './components/mediAi/consultation-analyzer';
import RealTimeMonitor from './components/mediAi/real-time-monitor';
import IntegrationGuide from './components/mediAi/integration-guide';

// Configuration Constants
const APP_CONFIG = {
  appName: "MediAI Pro",
  tagline: "Enterprise Medical AI Assistant for Healthcare Professionals",
  instructions: "Click the AI button for quick chat • Double-click for all features"
};

const PATIENT_CONTEXT = {
  name: "John Doe",
  age: 45,
  conditions: ["Hypertension", "Diabetes"],
  medications: ["Lisinopril", "Metformin"],
  allergies: ["Penicillin"]
};

const FEATURE_CONFIG = {
  titles: {
    'chat': 'AI Medical Chat Assistant',
    'voice-recorder': 'Voice Recorder & Transcription',
    'patient-management': 'Patient Management System',
    'clinical-dashboard': 'Clinical Dashboard & Analytics',
    'report-generator': 'Medical Report Generator',
    'consultation-analyzer': 'Consultation Analysis',
    'real-time-monitor': 'Real-Time System Monitor',
    'integration-guide': 'Integration & API Guide'
  },
  components: {
    'chat': ChatInterface,
    'voice-recorder': VoiceRecorder,
    'patient-management': PatientManagement,
    'clinical-dashboard': ClinicalDashboard,
    'report-generator': ReportGenerator,
    'consultation-analyzer': ConsultationAnalyzer,
    'real-time-monitor': RealTimeMonitor,
    'integration-guide': IntegrationGuide
  }
};

// Feature Data
const MAIN_FEATURES = [
  {
    id: 'patient-management',
    icon: '📋',
    title: 'Patient Records',
    description: 'Manage and access patient medical records efficiently'
  },
  {
    id: 'voice-recorder',
    icon: '🎙️',
    title: 'Voice Recording',
    description: 'Record consultations with automatic transcription'
  },
  {
    id: 'report-generator',
    icon: '📊',
    title: 'Reports',
    description: 'Generate comprehensive patient reports instantly'
  }
];

const QUICK_FEATURES = [
  { id: 'chat', icon: '🤖', title: 'AI Diagnosis', subtitle: 'Medical Chat' },
  { id: 'chat', icon: '💊', title: 'Drug Info', subtitle: 'Medication Data' },
  { id: 'clinical-dashboard', icon: '📈', title: 'Clinical Analytics', subtitle: 'Dashboard' },
  { id: 'consultation-analyzer', icon: '⚡', title: 'Consultation Analysis', subtitle: 'AI Analysis' }
];

const BOTTOM_FEATURES = [
  { id: 'real-time-monitor', icon: '📡', title: 'System Monitor', subtitle: 'Real-time Stats' },
  { id: 'integration-guide', icon: '🔌', title: 'Integration', subtitle: 'API & Setup' },
  { id: 'chat', icon: '🩺', title: 'Quick Consult', subtitle: 'AI Assistant' }
];

export default function Home() {
  // State Management
  const [showChat, setShowChat] = useState(false);
  const [activeFeature, setActiveFeature] = useState(null);
  const [selectedPatient] = useState(PATIENT_CONTEXT);

  // Event Handlers
  const handleOpenFeature = (featureId) => {
    if (featureId === 'chat') {
      setShowChat(true);
      setActiveFeature(null);
    } else {
      setActiveFeature(featureId);
      setShowChat(false);
    }
  };

  const handleCloseFeature = () => {
    setActiveFeature(null);
    setShowChat(false);
  };

  // Modal Renderer
  const renderFeatureModal = () => {
    const currentFeature = showChat ? 'chat' : activeFeature;
    if (!currentFeature) return null;

    const FeatureComponent = FEATURE_CONFIG.components[currentFeature];
    const featureTitle = FEATURE_CONFIG.titles[currentFeature];

    return (
      <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
        <div className="bg-white rounded-2xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden animate-scaleIn">
          {/* Modal Header */}
          <div className="flex justify-between items-center p-6 border-b border-gray-200 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
            <h2 className="text-2xl font-bold">{featureTitle}</h2>
            <button 
              onClick={handleCloseFeature}
              className="text-white hover:bg-white/20 p-2 rounded-full transition-all duration-200 hover:scale-110"
              aria-label="Close modal"
            >
              ✕
            </button>
          </div>
          
          {/* Modal Content */}
          <div className="max-h-[70vh] overflow-y-auto">
            <FeatureComponent 
              onClose={handleCloseFeature} 
              patientContext={selectedPatient} 
            />
          </div>
        </div>
      </div>
    );
  };

  // Component Renderers
  const renderHeroSection = () => (
    <div className="text-center mb-12">
      <h1 className="text-5xl font-bold text-gray-900 mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
        {APP_CONFIG.appName}
      </h1>
      <p className="text-xl text-gray-600 mb-2">
        {APP_CONFIG.tagline}
      </p>
      <p className="text-gray-500">
        {APP_CONFIG.instructions}
      </p>
    </div>
  );

  const renderFeatureCard = (feature, isMain = false) => (
    <div 
      key={feature.id}
      className={`
        bg-white rounded-xl shadow-lg border border-gray-100 cursor-pointer 
        transition-all duration-300 hover:shadow-xl
        ${isMain ? 'p-6 hover:scale-105' : 'p-4 hover:shadow-md'}
        backdrop-blur-sm bg-white/80 hover:bg-white
      `}
      onClick={() => handleOpenFeature(feature.id)}
    >
      <div className={`${isMain ? 'text-3xl mb-3' : 'text-2xl mb-2'}`}>
        {feature.icon}
      </div>
      <h3 className={`font-semibold text-gray-900 ${isMain ? 'text-lg mb-2' : 'text-sm mb-1'}`}>
        {feature.title}
      </h3>
      <p className={`text-gray-600 ${isMain ? 'text-sm' : 'text-xs mt-1'}`}>
        {feature.description || feature.subtitle}
      </p>
    </div>
  );

  const renderMainFeatures = () => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto mb-12">
      {MAIN_FEATURES.map(feature => renderFeatureCard(feature, true))}
    </div>
  );

  const renderQuickFeatures = () => (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 max-w-6xl mx-auto mb-8">
      {QUICK_FEATURES.map(feature => renderFeatureCard(feature))}
    </div>
  );

  const renderBottomFeatures = () => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto">
      {BOTTOM_FEATURES.map(feature => renderFeatureCard(feature))}
    </div>
  );

  // Main Render
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-100 p-4">
      <div className="container mx-auto px-4 py-12">
        
        {/* Hero Section */}
        {renderHeroSection()}
        
        {/* Main Features Grid */}
        {renderMainFeatures()}
        
        {/* Additional Features Grid */}
        {renderQuickFeatures()}
        
        {/* Bottom Features Row */}
        {renderBottomFeatures()}
      </div>

      {/* Floating AI Assistant */}
      <FloatingBall onClick={() => handleOpenFeature('chat')} />
      
      {/* Feature Modals */}
      {renderFeatureModal()}

      {/* Custom CSS for animations */}
      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scaleIn {
          from { 
            opacity: 0;
            transform: scale(0.9) translateY(-10px);
          }
          to { 
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
        .animate-scaleIn {
          animation: scaleIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
      `}</style>
    </main>
  );
}